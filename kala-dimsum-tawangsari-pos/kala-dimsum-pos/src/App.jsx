import { useCallback, useEffect, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, Banknote, BarChart3, Boxes, Check,
  CircleAlert, ClipboardList, CreditCard, ImagePlus, KeyRound, LogOut, Package,
  Plus, ReceiptText, Search, ShoppingBag, ShoppingCart, Store, TrendingUp,
  UserRound, UserPlus, Wallet,
} from 'lucide-react';
import { isSupabaseConfigured, supabase, usernameToAuthEmail } from './lib/supabase';

const money = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(Number(value || 0));

const dateTime = (value) => new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short',
}).format(new Date(value));

const todayStart = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}>
    <div className="brand-mark">K</div>
    <div><strong>KALA DIMSUM</strong><span>TAWANGSARI</span></div>
  </div>;
}

function ConfigScreen() {
  return <div className="setup-screen">
    <div className="setup-card">
      <Brand />
      <div className="setup-icon"><Store size={26} /></div>
      <h1>Hubungkan database Supabase</h1>
      <p>Website awal sudah siap. Masukkan konfigurasi publik Supabase melalui Environment Variables di Netlify sebelum aplikasi digunakan.</p>
      <div className="setup-steps">
        <div><b>1</b><span>Buka Supabase → Project Settings → API.</span></div>
        <div><b>2</b><span>Salin Project URL dan publishable key (atau anon public key).</span></div>
        <div><b>3</b><span>Di Netlify, tambahkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>, lalu deploy ulang.</span></div>
      </div>
      <div className="security-note"><CircleAlert size={17} /> Jangan pernah memasukkan service_role key ke website atau mengirimkannya kepada siapa pun.</div>
    </div>
  </div>;
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{2,40}$/.test(cleanUsername)) {
      setError('User ID gunakan huruf kecil, angka, titik, garis bawah, atau strip.');
      return;
    }
    if (!password) {
      setError('Masukkan password.');
      return;
    }
    setBusy(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: usernameToAuthEmail(cleanUsername), password,
    });
    setBusy(false);
    if (authError) setError('Login gagal. Periksa User ID dan password, lalu coba lagi.');
    else onLogin?.();
  };

  return <div className="login-screen">
    <div className="login-art">
      <div className="art-glow" />
      <div className="art-copy"><span className="eyebrow">POINT OF SALE SYSTEM</span><h1>Setiap pesanan,<br /><em>lebih mudah</em>.</h1><p>Sistem kasir dan pemantauan penjualan KALA DIMSUM Tawangsari.</p>
        <div className="art-stats"><div><strong>01</strong><span>Satu outlet</span></div><div><strong>REALTIME</strong><span>Pantau penjualan</span></div></div>
      </div>
      <div className="art-bottom">KALA DIMSUM <span>·</span> TAWANGSARI</div>
    </div>
    <div className="login-panel">
      <div className="login-box"><Brand />
        <div className="login-heading"><span className="eyebrow">SELAMAT DATANG</span><h2>Masuk ke akun</h2><p>Gunakan User ID dan password yang sudah dibuat oleh Owner.</p></div>
        <form onSubmit={submit} className="login-form">
          <label htmlFor="username">User ID</label>
          <div className="input-wrap"><UserRound size={18} /><input id="username" autoComplete="username" placeholder="Contoh: fifi" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
          <label htmlFor="password">Password</label>
          <div className="input-wrap"><span className="lock-dot">●</span><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" className="text-button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Sembunyi' : 'Lihat'}</button></div>
          {error && <div className="form-error"><CircleAlert size={16} />{error}</div>}
          <button className="primary-btn login-submit" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'} <ArrowUpRight size={18} /></button>
        </form>
        <p className="login-foot">Akses khusus Owner dan karyawan KALA DIMSUM.</p>
      </div>
    </div>
  </div>;
}


function Sidebar({ page, setPage, profile, onSignOut }) {
  const items = profile.role === 'owner'
    ? [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'cashier', label: 'Kasir / Penjualan', icon: ShoppingBag },
      { id: 'history', label: 'Riwayat Transaksi', icon: ClipboardList },
      { id: 'products', label: 'Produk & Stok', icon: Package },
      { id: 'expenses', label: 'Pengeluaran', icon: Wallet },
      { id: 'users', label: 'Manajemen Pengguna', icon: UserPlus },
      { id: 'security', label: 'Ganti password', icon: KeyRound },
    ]
    : [
      { id: 'cashier', label: 'Kasir / Penjualan', icon: ShoppingBag },
      { id: 'history', label: 'Riwayat Transaksi', icon: ClipboardList },
    ];

  return (
    <aside className="sidebar">
      <Brand />
      <div className="side-caption">MENU UTAMA</div>

      <nav>
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      <div className="user-mini">
        <div className="avatar">
          {(profile.full_name || profile.username || '?').slice(0, 1).toUpperCase()}
        </div>
        <div className="user-mini-copy">
          <strong>{profile.full_name || profile.username}</strong>
          <span>{profile.role === 'owner' ? 'Owner' : 'Karyawan'}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          width: '100%',
          minHeight: '48px',
          marginTop: '12px',
          padding: '12px',
          border: '1px solid #d4af37',
          borderRadius: '10px',
          background: '#2a1717',
          color: '#f5d58a',
          fontSize: '15px',
          fontWeight: '700',
          cursor: 'pointer',
        }}
      >
        <LogOut size={18} />
        KELUAR
      </button>
    </aside>
  );
}

function StatCard({ label, value, note, icon: Icon, tone = '' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19} /></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div>;
}

function Dashboard({ transactions, expenses, products, profile, onRefresh }) {
  const start = todayStart();
  const today = transactions.filter((t) => new Date(t.created_at) >= start);
  const revenue = today.reduce((sum, t) => sum + Number(t.total_amount || 0), 0);
  const unitsToday = today.length;
  const outOfStock = products.filter((p) => Number(p.stock) <= 5).length;
  const expenseTotal = expenses.filter((e) => new Date(`${e.expense_date}T00:00:00`) >= start).reduce((s, e) => s + Number(e.amount || 0), 0);
  const recent = transactions.slice(0, 6);
  return <>
    <div className="page-heading"><div><span className="eyebrow">RINGKASAN TOKO</span><h1>Dashboard Owner</h1><p>Pantau aktivitas KALA DIMSUM Tawangsari hari ini.</p></div><button className="secondary-btn" onClick={onRefresh}><Activity size={16} /> Perbarui data</button></div>
    <div className="stats-grid">
      <StatCard label="Omzet hari ini" value={money(revenue)} note="Total transaksi berstatus lunas" icon={TrendingUp} tone="red" />
      <StatCard label="Transaksi hari ini" value={unitsToday} note="Jumlah pesanan masuk" icon={ReceiptText} tone="gold" />
      <StatCard label="Pengeluaran hari ini" value={money(expenseTotal)} note="Pengeluaran yang dicatat" icon={ArrowDownRight} tone="blue" />
      <StatCard label="Stok perlu dicek" value={`${outOfStock} produk`} note="Stok 5 atau kurang" icon={Boxes} tone="green" />
    </div>
    <div className="content-card table-card"><div className="section-heading"><div><h3>Transaksi terbaru</h3><p>Transaksi dari seluruh kasir.</p></div><span className="live-tag"><i /> DATA TERBARU</span></div>
      <TransactionTable rows={recent} showCashier /></div>
    <div className="dashboard-footnote"><CircleAlert size={16} /> Status QRIS/transfer pada aplikasi berarti bukti sudah diunggah, bukan konfirmasi otomatis dari bank.</div>
  </>;
}

function TransactionTable({ rows, showCashier = false }) {
  if (!rows.length) return <div className="empty-state"><ReceiptText size={28} /><strong>Belum ada transaksi</strong><span>Transaksi yang dibuat akan tampil di sini.</span></div>;
  return <div className="table-scroll"><table><thead><tr><th>Invoice</th>{showCashier && <th>Kasir</th>}<th>Waktu</th><th>Total</th><th>Status</th></tr></thead><tbody>{rows.map((t) => <tr key={t.id}><td><strong className="invoice">{t.invoice_number}</strong></td>{showCashier && <td>{t.cashier_name || 'Kasir'}</td>}<td>{dateTime(t.created_at)}</td><td className="amount-cell">{money(t.total_amount)}</td><td><span className={`status-pill ${t.payment_status === 'paid' ? 'paid' : 'pending'}`}>{t.payment_status === 'paid' ? 'Lunas' : t.payment_status}</span></td></tr>)}</tbody></table></div>;
}

function CashierPage({ products, profile, onRefresh }) {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [method, setMethod] = useState('cash');
  const [proof, setProof] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [lastInvoice, setLastInvoice] = useState('');
  const total = cart.reduce((s, item) => s + Number(item.price) * item.quantity, 0);
  const visibleProducts = products.filter((p) => p.is_active && p.name.toLowerCase().includes(search.toLowerCase()));

  const add = (product) => setCart((old) => {
    const found = old.find((item) => item.id === product.id);
    if (found) return old.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    return [...old, { id: product.id, name: product.name, price: Number(product.price), quantity: 1 }];
  });
  const changeQty = (id, delta) => setCart((old) => old.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));

  const checkout = async () => {
    setError(''); setMessage('');
    if (!cart.length) return setError('Keranjang masih kosong.');
    if (method !== 'cash' && !proof) return setError('Unggah foto bukti pembayaran terlebih dahulu.');
    setBusy(true);
    let proofPath = null;
    try {
      if (proof) {
        const safeName = proof.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-');
        proofPath = `${profile.id}/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from('payment-proofs').upload(proofPath, proof, { contentType: proof.type, upsert: false });
        if (uploadError) throw uploadError;
      }
      const { data, error: saleError } = await supabase.rpc('create_sale', {
        p_items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity })),
        p_payment_method: method,
        p_proof_image_url: proofPath,
      });
      if (saleError) throw saleError;
      setLastInvoice(typeof data === 'string' ? data : data?.id || '');
      setMessage('Transaksi berhasil disimpan. Pembayaran ditandai lunas oleh aplikasi.');
      setCart([]); setProof(null); setMethod('cash');
      await onRefresh();
    } catch (e) {
      if (proofPath) await supabase.storage.from('payment-proofs').remove([proofPath]);
      setError(e.message || 'Transaksi gagal. Periksa koneksi dan konfigurasi database.');
    } finally { setBusy(false); }
  };

  return <>
    <div className="page-heading"><div><span className="eyebrow">PENJUALAN</span><h1>Kasir</h1><p>Pilih menu, atur jumlah, lalu selesaikan pembayaran.</p></div><div className="cashier-label"><UserRound size={16} /> {profile.full_name || profile.username}</div></div>
    <div className="pos-layout">
      <section className="content-card product-panel"><div className="section-heading"><div><h3>Pilih menu</h3><p>{visibleProducts.length} produk tersedia</p></div></div>
        <div className="search-box"><Search size={17} /><input placeholder="Cari menu dimsum..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((p) => <button key={p.id} className="product-tile" onClick={() => add(p)} disabled={Number(p.stock) <= 0}><div className="product-visual"><ShoppingBag size={24} /><span>{Number(p.stock) <= 0 ? 'Habis' : `Stok ${p.stock}`}</span></div><strong>{p.name}</strong><b>{money(p.price)}</b></button>)}</div> : <div className="empty-state"><Package size={28} /><strong>Menu belum tersedia</strong><span>Owner perlu menambahkan produk dan stok terlebih dahulu.</span></div>}
      </section>
      <section className="content-card cart-panel"><div className="section-heading"><div><h3>Keranjang</h3><p>{cart.reduce((s, i) => s + i.quantity, 0)} item dipilih</p></div><ShoppingCart size={20} /></div>
        {!cart.length ? <div className="cart-empty"><ShoppingCart size={30} /><span>Pilih menu untuk memulai pesanan.</span></div> : <div className="cart-items">{cart.map((item) => <div className="cart-row" key={item.id}><div className="cart-item-info"><strong>{item.name}</strong><span>{money(item.price)} / item</span></div><div className="qty-control"><button onClick={() => changeQty(item.id, -1)} aria-label="Kurangi">−</button><b>{item.quantity}</b><button onClick={() => changeQty(item.id, 1)} aria-label="Tambah">+</button></div><strong className="cart-subtotal">{money(item.price * item.quantity)}</strong></div>)}</div>}
        <div className="cart-total"><span>Total pembayaran</span><strong>{money(total)}</strong></div>
        <div className="payment-select"><label>Metode pembayaran</label><div className="payment-options">{[{id:'cash',name:'Tunai',icon:Banknote},{id:'QRIS',name:'QRIS',icon:QrIcon},{id:'transfer',name:'Transfer',icon:CreditCard}].map(({id,name,icon:Icon}) => <button key={id} className={method === id ? 'selected' : ''} onClick={() => {setMethod(id);setProof(null);}}><Icon size={17}/>{name}</button>)}</div></div>
        {method !== 'cash' && <div className="proof-upload"><label htmlFor="proof-file"><ImagePlus size={18}/><span>{proof ? proof.name : 'Pilih foto bukti pembayaran'}</span><small>{proof ? 'Ganti foto' : 'JPG, PNG, atau WebP'}</small></label><input id="proof-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setProof(e.target.files?.[0] || null)} /></div>}
        {error && <div className="form-error"><CircleAlert size={16}/>{error}</div>}{message && <div className="form-success"><Check size={16}/>{message}{lastInvoice && <small>ID transaksi: {lastInvoice}</small>}</div>}
        <button className="primary-btn checkout-btn" disabled={busy || !cart.length} onClick={checkout}>{busy ? 'Menyimpan transaksi...' : 'Selesaikan pembayaran'} <ArrowUpRight size={18}/></button>
        {method !== 'cash' && <p className="fine-print">Status akan menjadi lunas setelah bukti berhasil diunggah. Aplikasi tidak memeriksa saldo atau settlement bank secara otomatis.</p>}
      </section>
    </div>
  </>;
}

function QrIcon({ size = 18 }) { return <div className="qr-icon" style={{ width:size, height:size }}><i/><i/><i/><i/></div>; }

function HistoryPage({ transactions, profile, paymentProofs }) {
  const [query, setQuery] = useState('');
  const rows = transactions.filter((t) => t.invoice_number.toLowerCase().includes(query.toLowerCase()));
  return <>
    <div className="page-heading"><div><span className="eyebrow">CATATAN PENJUALAN</span><h1>Riwayat transaksi</h1><p>{profile.role === 'owner' ? 'Seluruh transaksi KALA DIMSUM.' : 'Transaksi yang dibuat oleh akun kamu.'}</p></div></div>
    <div className="content-card table-card"><div className="section-heading"><div><h3>Daftar transaksi</h3><p>{rows.length} transaksi ditampilkan</p></div><div className="search-box compact"><Search size={16}/><input placeholder="Cari nomor invoice" value={query} onChange={(e) => setQuery(e.target.value)}/></div></div>
      <div className="table-scroll"><table><thead><tr><th>Invoice</th><th>Tanggal</th><th>Total</th><th>Status</th><th>Bukti bayar</th></tr></thead><tbody>{rows.length ? rows.map((t) => <tr key={t.id}><td><strong className="invoice">{t.invoice_number}</strong></td><td>{dateTime(t.created_at)}</td><td className="amount-cell">{money(t.total_amount)}</td><td><span className="status-pill paid">Lunas</span></td><td>{paymentProofs[t.id] ? <a className="proof-link" href={paymentProofs[t.id]} target="_blank" rel="noreferrer">Lihat bukti</a> : <span className="muted">—</span>}</td></tr>) : <tr><td colSpan="5" className="table-empty">Tidak ada transaksi yang cocok.</td></tr>}</tbody></table></div>
    </div>
  </>;
}

function ProductsPage({ products, onRefresh }) {
  const [name, setName] = useState(''); const [price, setPrice] = useState(''); const [cost, setCost] = useState(''); const [stock, setStock] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [ok, setOk] = useState('');
  const addProduct = async (e) => {
    e.preventDefault(); setError(''); setOk('');
    if (!name.trim() || Number(price) <= 0 || Number(stock) < 0) return setError('Isi nama, harga di atas 0, dan stok dengan benar.');
    setBusy(true);
    const { error: insertError } = await supabase.from('products').insert({ name: name.trim(), price: Number(price), cost_price: Number(cost || 0), stock: Number(stock), is_active: true });
    setBusy(false);
    if (insertError) setError(insertError.message); else { setName(''); setPrice(''); setCost(''); setStock(''); setOk('Produk berhasil ditambahkan.'); await onRefresh(); }
  };
  const toggleActive = async (p) => {
    const { error: updateError } = await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    if (updateError) setError(updateError.message); else await onRefresh();
  };
  return <>
    <div className="page-heading"><div><span className="eyebrow">KATALOG MENU</span><h1>Produk & stok</h1><p>Atur menu, harga jual, HPP, dan persediaan.</p></div></div>
    <div className="split-layout">
      <div className="content-card form-card"><div className="section-heading"><div><h3>Tambah produk</h3><p>Produk baru langsung tersedia di kasir.</p></div><Plus size={20}/></div>
        <form onSubmit={addProduct} className="data-form"><label>Nama produk<input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Contoh: Dimsum Mentai"/></label><div className="form-two"><label>Harga jual (Rp)<input type="number" min="1" value={price} onChange={(e)=>setPrice(e.target.value)} placeholder="15000"/></label><label>HPP (Rp)<input type="number" min="0" value={cost} onChange={(e)=>setCost(e.target.value)} placeholder="8000"/></label></div><label>Stok awal<input type="number" min="0" value={stock} onChange={(e)=>setStock(e.target.value)} placeholder="50"/></label>{error && <div className="form-error">{error}</div>}{ok && <div className="form-success">{ok}</div>}<button className="primary-btn" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan produk'} <Plus size={17}/></button></form>
      </div>
      <div className="content-card table-card product-list-card"><div className="section-heading"><div><h3>Daftar produk</h3><p>{products.length} produk tersimpan</p></div></div><div className="product-list">{products.length ? products.map((p)=><div className="product-list-row" key={p.id}><div className="product-small-icon"><Package size={18}/></div><div className="product-list-copy"><strong>{p.name}</strong><span>{money(p.price)} · HPP {money(p.cost_price)}</span></div><span className={`stock-badge ${p.stock <= 5 ? 'low' : ''}`}>Stok {p.stock}</span><button className={`mini-toggle ${p.is_active ? 'on' : ''}`} onClick={()=>toggleActive(p)}>{p.is_active ? 'Aktif' : 'Nonaktif'}</button></div>) : <div className="empty-state"><Package size={28}/><strong>Belum ada produk</strong><span>Tambahkan produk pertama.</span></div>}</div></div>
    </div>
  </>;
}

function ExpensesPage({ expenses, onRefresh }) {
  const [description, setDescription] = useState(''); const [amount, setAmount] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!description.trim() || Number(amount) <= 0) return setError('Isi keterangan dan nominal pengeluaran.');
    setBusy(true); const { error: saveError } = await supabase.from('expenses').insert({ description: description.trim(), amount: Number(amount) }); setBusy(false);
    if (saveError) setError(saveError.message); else { setDescription(''); setAmount(''); await onRefresh(); }
  };
  return <>
    <div className="page-heading"><div><span className="eyebrow">ARUS KAS KELUAR</span><h1>Pengeluaran</h1><p>Catat biaya operasional toko.</p></div></div>
    <div className="split-layout"><div className="content-card form-card"><div className="section-heading"><div><h3>Catat pengeluaran</h3><p>Pengeluaran hanya dapat dikelola Owner.</p></div><Wallet size={20}/></div><form className="data-form" onSubmit={submit}><label>Keterangan<input value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Contoh: Belanja bahan baku"/></label><label>Nominal (Rp)<input type="number" min="1" value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="100000"/></label>{error && <div className="form-error">{error}</div>}<button className="primary-btn" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan pengeluaran'} <Plus size={17}/></button></form></div>
      <div className="content-card table-card"><div className="section-heading"><div><h3>Riwayat pengeluaran</h3><p>{expenses.length} catatan</p></div></div><div className="expense-list">{expenses.length ? expenses.map((e)=><div className="expense-row" key={e.id}><div className="expense-icon"><ArrowDownRight size={18}/></div><div className="expense-copy"><strong>{e.description}</strong><span>{new Date(`${e.expense_date}T00:00:00`).toLocaleDateString('id-ID')}</span></div><b>{money(e.amount)}</b></div>) : <div className="empty-state"><Wallet size={28}/><strong>Belum ada pengeluaran</strong><span>Catatan biaya akan muncul di sini.</span></div>}</div></div></div>
  </>;
}



function UsersPage() {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [employees, setEmployees] = useState([]);
  const [updatingId, setUpdatingId] = useState('');

  const loadEmployees = async () => {
    setLoadingUsers(true);
    setError('');

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) throw new Error('Sesi login tidak ditemukan.');

      const response = await fetch('/.netlify/functions/users', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Gagal mengambil daftar karyawan.');
      }

      setEmployees(result.employees || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar karyawan.');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9._-]{2,40}$/.test(cleanUsername)) {
      return setError('Format User ID tidak valid.');
    }

    if (!fullName.trim()) {
      return setError('Nama lengkap wajib diisi.');
    }

    if (password.length < 8) {
      return setError('Password minimal 8 karakter.');
    }

    setBusy(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) throw new Error('Sesi login tidak ditemukan.');

      const response = await fetch('/.netlify/functions/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: cleanUsername,
          full_name: fullName.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Gagal membuat akun.');
      }

      setSuccess(`Akun ${result.username} berhasil dibuat.`);
      setUsername('');
      setFullName('');
      setPassword('');

      await loadEmployees();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (employee) => {
    const nextStatus = employee.is_active === false;

    const confirmation = window.confirm(
      nextStatus
        ? `Aktifkan kembali akun ${employee.username}?`
        : `Nonaktifkan akun ${employee.username}?`
    );

    if (!confirmation) return;

    setError('');
    setSuccess('');
    setUpdatingId(employee.id);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) throw new Error('Sesi login tidak ditemukan.');

      const response = await fetch('/.netlify/functions/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          employee_id: employee.id,
          is_active: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Gagal mengubah status akun.');
      }

      setSuccess(
        nextStatus
          ? `Akun ${employee.username} berhasil diaktifkan.`
          : `Akun ${employee.username} berhasil dinonaktifkan.`
      );

      await loadEmployees();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setUpdatingId('');
    }
  };

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">ADMINISTRASI AKUN</span>
        <h1>Manajemen Pengguna</h1>
        <p>Buat dan pantau akun karyawan KALA DIMSUM.</p>
      </div>
      <button
        className="secondary-btn"
        onClick={loadEmployees}
        disabled={loadingUsers}
      >
        <Activity size={16} />
        {loadingUsers ? 'Memuat...' : 'Perbarui daftar'}
      </button>
    </div>

    <div className="content-card form-card">
      <div className="section-heading">
        <div>
          <h3>Buat akun karyawan</h3>
          <p>Akun baru otomatis memiliki akses sebagai Kasir.</p>
        </div>
        <UserPlus size={20} />
      </div>

      <form className="data-form" onSubmit={createUser}>
        <label>
          User ID
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Contoh: tata"
            autoComplete="off"
          />
        </label>

        <label>
          Nama lengkap
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama karyawan"
          />
        </label>

        <label>
          Password awal
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
          />
        </label>

        {error && <div className="form-error">{error}</div>}
        {success && <div className="form-success">{success}</div>}

        <button className="primary-btn" disabled={busy}>
          {busy ? 'Membuat akun...' : 'Buat akun karyawan'}
          <UserPlus size={17} />
        </button>
      </form>
    </div>

    <div className="content-card table-card">
      <div className="section-heading">
        <div>
          <h3>Daftar karyawan</h3>
          <p>{employees.length} akun karyawan terdaftar.</p>
        </div>
        <UserRound size={20} />
      </div>

      {loadingUsers ? (
        <div className="empty-state">
          <span>Memuat daftar karyawan...</span>
        </div>
      ) : employees.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>User ID</th>
                <th>Nama lengkap</th>
                <th>Hak akses</th>
                <th>Status akun</th>
                <th>Tanggal dibuat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee, index) => {
                const active = employee.is_active !== false;

                return (
                  <tr key={employee.id}>
                    <td>{index + 1}</td>
                    <td><strong>{employee.username}</strong></td>
                    <td>{employee.full_name}</td>
                    <td>
                      <span className="status-pill paid">Kasir</span>
                    </td>
                    <td>
                      <span className={`status-pill ${active ? 'paid' : 'unpaid'}`}>
                        {active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td>{dateTime(employee.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => toggleStatus(employee)}
                        disabled={updatingId === employee.id}
                      >
                        {updatingId === employee.id
                          ? 'Memproses...'
                          : active
                            ? 'Nonaktifkan'
                            : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <UserRound size={28} />
          <strong>Belum ada karyawan</strong>
          <span>Akun karyawan yang dibuat akan muncul di sini.</span>
        </div>
      )}
    </div>
  </>;
}

function PasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const updatePassword = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    if (password.length < 8) return setError('Password minimal 8 karakter.');
    if (password !== confirm) return setError('Konfirmasi password belum sama.');
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(updateError.message); else { setPassword(''); setConfirm(''); setSuccess('Password berhasil diperbarui. Simpan password baru dengan aman.'); }
  };
  return <>
    <div className="page-heading"><div><span className="eyebrow">KEAMANAN AKUN</span><h1>Ganti password</h1><p>Setiap pengguna dapat mengatur password pribadinya setelah login.</p></div></div>
    <div className="content-card form-card password-card"><div className="section-heading"><div><h3>Password akun</h3><p>Gunakan password unik yang tidak dibagikan ke orang lain.</p></div><KeyRound size={20}/></div>
      <form className="data-form" onSubmit={updatePassword}>
        <label>Password baru<input type="password" autoComplete="new-password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Minimal 8 karakter"/></label>
        <label>Ulangi password baru<input type="password" autoComplete="new-password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} placeholder="Ketik ulang password"/></label>
        {error && <div className="form-error">{error}</div>}{success && <div className="form-success">{success}</div>}
        <button className="primary-btn" disabled={busy}>{busy ? 'Memperbarui...' : 'Simpan password'} <Check size={17}/></button>
      </form>
    </div>
  </>;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [page, setPage] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [paymentProofs, setPaymentProofs] = useState({});
  const [loadError, setLoadError] = useState('');

  const loadProfile = useCallback(async (user) => {
  if (!user) {
    setProfile(null);
    setProfileLoading(false);
    return;
  }

  setProfileLoading(true);

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, username, role, is_active')
    .eq('id', user.id)
    .single();

  if (error) {
    setLoadError(`Profil pengguna tidak dapat dibaca: ${error.message}`);
    setProfile(null);
  } else if (data.is_active !== true) {
    setProfile(null);
    setLoadError('Akun Anda telah dinonaktifkan. Silakan hubungi Owner.');
    await supabase.auth.signOut();
  } else {
    setProfile(data);
    setPage(data.role === 'owner' ? 'dashboard' : 'cashier');
    setLoadError('');
  }

  setProfileLoading(false);
}, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      loadProfile(data.session?.user || null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) setTimeout(() => loadProfile(nextSession.user), 0);
      else { setProfile(null); setProfileLoading(false); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [loadProfile]);

  const refresh = useCallback(async () => {
    if (!session?.user || !profile) return;
    setLoadError('');
    const [productResult, transactionResult, expenseResult] = await Promise.all([
      supabase.from('products').select('*').order('name'),
      supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(200),
      profile.role === 'owner' ? supabase.from('expenses').select('*').order('expense_date', { ascending: false }).limit(100) : Promise.resolve({ data: [], error: null }),
    ]);
    const firstError = productResult.error || transactionResult.error || expenseResult.error;
    if (firstError) setLoadError(firstError.message);
    setProducts(productResult.data || []);
    let transactionRows = transactionResult.data || [];
    if (profile.role === 'owner' && transactionRows.length) {
      const cashierIds = [...new Set(transactionRows.map((t) => t.cashier_id).filter(Boolean))];
      if (cashierIds.length) {
        const { data: cashierProfiles } = await supabase.from('profiles').select('id, full_name, username').in('id', cashierIds);
        const cashierNames = Object.fromEntries((cashierProfiles || []).map((p) => [p.id, p.full_name || p.username || 'Kasir']));
        transactionRows = transactionRows.map((t) => ({ ...t, cashier_name: cashierNames[t.cashier_id] || 'Kasir' }));
      }
    }
    setTransactions(transactionRows);
    setExpenses(expenseResult.data || []);

    const txIds = transactionRows.map((t) => t.id);
    if (txIds.length) {
      const { data: payments } = await supabase.from('payments').select('transaction_id, proof_image_url').in('transaction_id', txIds);
      const pathMap = {};
      for (const payment of payments || []) if (payment.proof_image_url) pathMap[payment.transaction_id] = payment.proof_image_url;
      const signed = {};
      await Promise.all(Object.entries(pathMap).map(async ([id, path]) => {
        const { data } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 3600);
        if (data?.signedUrl) signed[id] = data.signedUrl;
      }));
      setPaymentProofs(signed);
    } else setPaymentProofs({});
  }, [session, profile]);

  useEffect(() => { if (profile && session) refresh(); }, [profile, session, refresh]);

  const signOut = async () => { await supabase.auth.signOut(); setPage('dashboard'); };
  if (!isSupabaseConfigured) return <ConfigScreen />;
  if (profileLoading) return <div className="loading-screen"><div className="loader"/><span>Menyiapkan KALA DIMSUM POS...</span></div>;
  if (!session) return <Login onLogin={() => setPage('dashboard')} />;
  if (!profile) return <div className="loading-screen"><div className="setup-card"><CircleAlert/><h2>Profil belum tersedia</h2><p>{loadError || 'Pastikan akun sudah terdaftar pada tabel profiles.'}</p><button className="primary-btn" onClick={signOut}>Kembali ke login</button></div></div>;

  const title = ({ dashboard: 'Dashboard Owner', cashier: 'Kasir', history: 'Riwayat transaksi', products: 'Produk & stok', expenses: 'Pengeluaran', users: 'Manajemen Pengguna', security: 'Ganti password' })[page] || 'KALA DIMSUM';
  return <div className="app-shell">
    <Sidebar page={page} setPage={setPage} profile={profile} onSignOut={signOut}/>
    <main className="main-area"><header className="topbar"><div className="mobile-brand"><Brand compact/></div><div className="breadcrumb">KALA DIMSUM <span>/</span> {title}</div><div className="topbar-right"><span className="online-dot"/> Terhubung</div></header>
      <div className="page-content">{loadError && <div className="page-alert"><CircleAlert size={16}/>{loadError}</div>}
        {page === 'dashboard' && profile.role === 'owner' && <Dashboard transactions={transactions} expenses={expenses} products={products} profile={profile} onRefresh={refresh}/>}
        {page === 'cashier' && <CashierPage products={products} profile={profile} onRefresh={refresh}/>}
        {page === 'history' && <HistoryPage transactions={transactions} profile={profile} paymentProofs={paymentProofs}/>}
        {page === 'products' && profile.role === 'owner' && <ProductsPage products={products} onRefresh={refresh}/>}
        {page === 'expenses' && profile.role === 'owner' && <ExpensesPage expenses={expenses} onRefresh={refresh}/>}
        {page === 'users' && profile.role === 'owner' && <UsersPage/>}
        {page === 'security' && profile.role === 'owner' && <PasswordPage/>}
      </div>
      <footer className="app-footer"><span>© {new Date().getFullYear()} KALA DIMSUM Tawangsari by FrdsFdl</span><span>POS · Owner & Kasir</span></footer>
    </main>
  </div>;
}
