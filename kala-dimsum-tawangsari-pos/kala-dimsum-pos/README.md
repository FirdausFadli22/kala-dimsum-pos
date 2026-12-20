# KALA DIMSUM Tawangsari POS

Starter website POS menggunakan React + Vite + Supabase, siap dibangun dan di-host di Netlify.

## Fitur pada paket awal

- Login dengan User ID dan password (email internal tidak ditampilkan di halaman login).
- Tampilan Owner dan Karyawan sesuai role pada `profiles`.
- Kasir: pilih produk, keranjang, pembayaran tunai/QRIS/transfer, unggah foto bukti QRIS/transfer, riwayat transaksi sendiri.
- Owner: ringkasan omzet/transaksi, riwayat transaksi, produk & stok, pencatatan pengeluaran.
- RPC `create_sale` untuk validasi harga dan transaksi secara atomik serta pengurangan stok.
- Bukti pembayaran disimpan di bucket private `payment-proofs`.

> Status QRIS/transfer pada aplikasi berarti bukti diunggah dan dicatat lunas oleh aplikasi. Website ini tidak memverifikasi settlement atau penerimaan dana secara otomatis dari bank/provider QRIS.

## 1. Prasyarat Supabase

Paket ini mengasumsikan skema awal telah dibuat menggunakan SQL awal yang sudah dijalankan di project. Pastikan tabel `profiles` memiliki kolom `username`, dan bucket private `payment-proofs` sudah ada.

### Membuat empat akun awal

Supabase Auth membutuhkan identitas email atau nomor telepon untuk autentikasi password; karena itu website memetakan User ID ke alamat email internal yang tidak ditampilkan kepada pengguna. Ini mengikuti pola autentikasi password Supabase. Lihat [dokumentasi Supabase](https://supabase.com/docs/guides/auth/passwords).

Di Supabase Dashboard → Authentication → Users → Add user, buat akun berikut satu per satu. Pilih **Auto Confirm User** bila opsi tersedia.

| Pengguna | Email internal untuk Supabase Auth | User ID di website | Role |
|---|---|---|---|
| Fifi | `fifi@kala-login.invalid` | `fifi` | owner |
| Tata | `tata@kala-login.invalid` | `tata` | cashier |
| Reva | `reva@kala-login.invalid` | `reva` | cashier |
| Jihan | `jihan@kala-login.invalid` | `jihan` | cashier |

Alamat `.invalid` hanya identitas internal untuk pemetaan User ID. Bukan email kontak dan tidak perlu dipakai saat login di website. Jika dashboard Supabase menolak domain tersebut, jangan menggantinya dengan email pribadi secara asal; hentikan dan minta penyesuaian mekanisme login sebelum membuat akun.

Buat password awal sementara yang berbeda untuk setiap akun. Setelah berhasil login, masing-masing pengguna dapat masuk ke menu **Ganti password** dan menetapkan password pribadinya sendiri.

Setelah keempat akun berhasil dibuat, jalankan file `supabase/next-step.sql` sekali di Supabase SQL Editor. File tersebut membuat fungsi transaksi `create_sale`, mengatur izin hapus file bukti milik kasir, lalu mengisi username/nama/role untuk keempat akun. Pastikan `profiles` menampilkan `fifi` sebagai `owner` dan `tata`, `reva`, `jihan` sebagai `cashier`.

## 2. Konfigurasi lokal (opsional)

```bash
npm install
cp .env.example .env
```

Isi `.env` dengan nilai dari Supabase → Project Settings → API:

```env
VITE_SUPABASE_URL=https://PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_PUBLIC_KEY
```

Gunakan **publishable key** atau legacy **anon public key** saja di browser. Jangan pernah memakai `service_role` / secret key di aplikasi frontend.

Lalu jalankan:

```bash
npm run dev
```

## 3. Deploy ke GitHub dan Netlify

1. Unggah isi folder ini ke repository GitHub yang sudah dibuat (file `package.json` harus berada di root repository).
2. Di Netlify pilih **Add new site → Import an existing project → GitHub**, lalu pilih repository tersebut.
3. Build command: `npm run build`.
4. Publish directory: `dist`.
5. Di Site configuration → Environment variables, tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy / trigger deploy ulang setelah environment variables diisi.

## Catatan keamanan dan batasan starter

- RLS Supabase harus tetap aktif. Jangan pernah menonaktifkan RLS agar aplikasi tampak bekerja.
- Aturan database awal mengizinkan owner melihat semua transaksi dan kasir membaca transaksi miliknya. Fungsi `create_sale` memakai user login sebagai `cashier_id`, bukan menerima ID kasir dari browser.
- Penambahan akun karyawan dilakukan lewat Supabase Auth untuk tahap awal. Fitur pengelolaan akun dari dashboard Owner memerlukan Edge Function/backend admin yang aman dan belum disertakan dalam paket awal ini.
- Login menggunakan User ID dipetakan ke email internal Supabase Auth; pengguna hanya mengetik User ID pada layar login.
- Pastikan kebijakan Storage private bucket telah dibuat dari SQL awal. Uji unggah/lihat bukti dengan akun Owner dan kasir.
- Sebelum digunakan untuk transaksi sungguhan, uji dengan produk percobaan dan periksa kembali seluruh kebijakan akses (terutama role `owner`).
