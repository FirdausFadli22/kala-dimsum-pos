-- KALA DIMSUM Tawangsari POS
-- Jalankan sekali di Supabase SQL Editor setelah skema awal selesai.
-- Fungsi ini membuat transaksi, snapshot harga, pembayaran, dan pengurangan stok
-- secara atomik; harga tidak diambil dari browser.

create or replace function public.create_sale(
  p_items jsonb,
  p_payment_method text,
  p_proof_image_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_transaction_id uuid;
  v_invoice text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_method text := lower(coalesce(p_payment_method, ''));
begin
  if v_user_id is null then
    raise exception 'Silakan login terlebih dahulu.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang transaksi kosong.';
  end if;

  if v_method not in ('cash', 'qris', 'transfer') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;

  if v_method <> 'cash' and coalesce(trim(p_proof_image_url), '') = '' then
    raise exception 'Bukti pembayaran wajib diunggah untuk QRIS atau transfer.';
  end if;

  if v_method <> 'cash' and split_part(p_proof_image_url, '/', 1) <> v_user_id::text then
    raise exception 'Lokasi file bukti pembayaran tidak sesuai dengan akun kasir.';
  end if;

  -- Gabungkan produk duplikat dan kunci stoknya agar dua kasir tidak
  -- dapat menjual stok yang sama melebihi jumlah tersedia.
  for v_item in
    select jsonb_build_object(
      'product_id', elem->>'product_id',
      'quantity', sum((elem->>'quantity')::integer)
    )
    from jsonb_array_elements(p_items) as x(elem)
    group by elem->>'product_id'
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Jumlah produk tidak valid.';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and is_active = true
    for update;

    if not found then
      raise exception 'Salah satu produk tidak ditemukan atau sudah nonaktif.';
    end if;
    if v_product.stock < v_qty then
      raise exception 'Stok produk % tidak mencukupi. Stok tersedia: %.', v_product.name, v_product.stock;
    end if;
    v_total := v_total + (v_product.price * v_qty);
  end loop;

  v_invoice := 'KD-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(gen_random_uuid()::text, 1, 8));

  insert into public.transactions (
    invoice_number, cashier_id, total_amount, payment_status
  ) values (
    v_invoice, v_user_id, v_total, 'paid'
  ) returning id into v_transaction_id;

  for v_item in
    select jsonb_build_object(
      'product_id', elem->>'product_id',
      'quantity', sum((elem->>'quantity')::integer)
    )
    from jsonb_array_elements(p_items) as x(elem)
    group by elem->>'product_id'
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    insert into public.transaction_items (
      transaction_id, product_id, product_name, quantity, price, subtotal
    ) values (
      v_transaction_id, v_product.id, v_product.name, v_qty,
      v_product.price, v_product.price * v_qty
    );

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;

    insert into public.stock_movements (
      product_id, quantity_change, description
    ) values (
      v_product.id, -v_qty, 'Penjualan ' || v_invoice
    );
  end loop;

  insert into public.payments (
    transaction_id, payment_method, amount, proof_image_url, payment_status
  ) values (
    v_transaction_id,
    case when v_method = 'qris' then 'QRIS' else v_method end,
    v_total,
    p_proof_image_url,
    'paid'
  );

  return v_transaction_id;
end;
$$;
revoke all on function public.create_sale(jsonb, text, text) from public;
grant execute on function public.create_sale(jsonb, text, text) to authenticated;

-- Izinkan pengguna menghapus file miliknya sendiri, misalnya saat transaksi gagal.
drop policy if exists "Delete own payment proof" on storage.objects;
create policy "Delete own payment proof"
on storage.objects for delete to authenticated
using (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Akun Supabase Auth dibuat terlebih dahulu melalui Authentication > Users.
-- Gunakan alamat internal berikut sebagai login backend; karyawan tetap masuk
-- ke website hanya dengan User ID (fifi/tata/reva/jihan), bukan alamat email.
-- Aktifkan Auto Confirm User. Password dibuat masing-masing dan jangan dibagikan.
-- Setelah keempat user dibuat, jalankan pembaruan profil di bawah ini.

update public.profiles p
set username = lower(split_part(u.email, '@', 1)),
    full_name = initcap(split_part(u.email, '@', 1)),
    role = case when lower(split_part(u.email, '@', 1)) = 'fifi' then 'owner' else 'cashier' end
from auth.users u
where p.id = u.id
  and lower(u.email) in (
    'fifi@kala-login.invalid',
    'tata@kala-login.invalid',
    'reva@kala-login.invalid',
    'jihan@kala-login.invalid'
  );
