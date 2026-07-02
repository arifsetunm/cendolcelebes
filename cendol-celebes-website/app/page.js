'use client';

import { useEffect, useMemo, useState } from 'react';

const STORE = {
  name: 'Cendol Celebes',
  tagline: 'Cendol segar khas Celebes, cocok untuk takeaway, delivery, dan paket rame-rame.',
  instagram: 'https://www.instagram.com/cendolcelebes/',
  maps: 'https://www.google.com/maps/place/Cendol+Celebes+Toddopuli/data=!4m2!3m1!1s0x0:0xa4a04d6ea053fc93?sa=X&ved=1t:2428&ictx=111',
  phone: '08114162020',
  whatsapp: '628114162020',
  address: 'Cendol Celebes Toddopuli, Makassar',
  adminPin: '12345'
};

const CATEGORIES = ['Cendol Original', 'Topping', 'Paket Hemat'];

const DEFAULT_ITEMS = [
  {
    id: 'ori-medium',
    name: 'Ori Medium',
    category: 'Cendol Original',
    price: 10000,
    description: 'Cup medium cendol original dengan rasa creamy, segar, dan tidak berlebihan.',
    badge: 'Best Seller',
    icon: '🥤',
    active: true
  },
  {
    id: 'ori-large',
    name: 'Ori Large',
    category: 'Cendol Original',
    price: 12000,
    description: 'Porsi large untuk yang ingin lebih puas menikmati Cendol Celebes.',
    badge: 'Large Cup',
    icon: '🥤',
    active: true
  },
  {
    id: 'topping-nangka',
    name: 'Topping Nangka',
    category: 'Topping',
    price: 3000,
    description: 'Tambahan nangka manis untuk aroma dan tekstur yang lebih kaya.',
    badge: '+ Topping',
    icon: '🍈',
    active: true
  },
  {
    id: 'topping-alpukat',
    name: 'Topping Alpukat',
    category: 'Topping',
    price: 3000,
    description: 'Tambahan alpukat lembut untuk rasa yang lebih creamy.',
    badge: '+ Topping',
    icon: '🥑',
    active: true
  },
  {
    id: 'topping-tape',
    name: 'Topping Tape',
    category: 'Topping',
    price: 3000,
    description: 'Tambahan tape dengan rasa manis-asam khas.',
    badge: '+ Topping',
    icon: '🟣',
    active: true
  },
  {
    id: 'topping-mix',
    name: 'Mix 2 Topping',
    category: 'Topping',
    price: 5000,
    description: 'Pilih dua topping favorit dalam satu cup.',
    badge: 'Mix',
    icon: '✨',
    active: true
  },
  {
    id: 'paket-3-medium',
    name: '3 Cup Ori Medium',
    category: 'Paket Hemat',
    price: 28000,
    description: 'Paket hemat 3 cup medium untuk teman kantor atau keluarga kecil.',
    badge: 'Hemat',
    icon: '🥤🥤🥤',
    active: true
  },
  {
    id: 'paket-3-large',
    name: '3 Cup Ori Large',
    category: 'Paket Hemat',
    price: 33000,
    description: 'Paket 3 cup large untuk porsi yang lebih puas.',
    badge: 'Hemat',
    icon: '🥤🥤🥤',
    active: true
  },
  {
    id: 'paket-5-medium',
    name: '5 Cup Ori Medium',
    category: 'Paket Hemat',
    price: 45000,
    description: 'Pilihan praktis untuk acara kecil, rapat, atau kumpul keluarga.',
    badge: 'Group',
    icon: '🥤🥤🥤',
    active: true
  },
  {
    id: 'paket-5-large',
    name: '5 Cup Ori Large',
    category: 'Paket Hemat',
    price: 55000,
    description: 'Paket rame-rame dengan porsi large yang lebih mantap.',
    badge: 'Group',
    icon: '🥤🥤🥤',
    active: true
  }
];

const ITEM_KEY = 'cc_menu_items_v1';
const ORDER_KEY = 'cc_orders_v1';
const CART_KEY = 'cc_cart_v1';
const DELIVERY_FEE = 7000;

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function slugId(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function buildWhatsAppMessage(order) {
  const itemLines = order.items
    .map((item) => `- ${item.name} x${item.qty} = ${formatRupiah(item.price * item.qty)}`)
    .join('\n');

  return `Halo Cendol Celebes, saya mau pesan:\n\n${itemLines}\n\nSubtotal: ${formatRupiah(order.subtotal)}\nOngkir: ${formatRupiah(order.deliveryFee)}\nTotal: ${formatRupiah(order.total)}\n\nMetode: ${order.fulfillment}\nPembayaran: ${order.payment}\nNama: ${order.customer.name}\nNo. HP: ${order.customer.phone}\nAlamat/Catatan: ${order.customer.address || '-'}\nCatatan tambahan: ${order.customer.note || '-'}\n\nKode order: ${order.id}`;
}

export default function HomePage() {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [category, setCategory] = useState('Semua');
  const [checkout, setCheckout] = useState({
    name: '',
    phone: '',
    fulfillment: 'Takeaway',
    payment: 'COD',
    address: '',
    note: ''
  });
  const [successOrder, setSuccessOrder] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Cendol Original',
    price: '',
    description: '',
    badge: '',
    icon: '🥤',
    active: true
  });

  useEffect(() => {
    setItems(readStorage(ITEM_KEY, DEFAULT_ITEMS));
    setOrders(readStorage(ORDER_KEY, []));
    setCart(readStorage(CART_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStorage(ITEM_KEY, items);
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) writeStorage(ORDER_KEY, orders);
  }, [orders, hydrated]);
  useEffect(() => {
    if (hydrated) writeStorage(CART_KEY, cart);
  }, [cart, hydrated]);

  const activeItems = useMemo(() => items.filter((item) => item.active), [items]);
  const filteredItems = useMemo(() => {
    if (category === 'Semua') return activeItems;
    return activeItems.filter((item) => item.category === category);
  }, [activeItems, category]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, cartItem) => sum + cartItem.price * cartItem.qty, 0);
  }, [cart]);
  const deliveryFee = checkout.fulfillment === 'Delivery' && cart.length ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  function addToCart(item) {
    setSuccessOrder(null);
    setCart((prev) => {
      const existing = prev.find((cartItem) => cartItem.id === item.id);
      if (existing) {
        return prev.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, qty: cartItem.qty + 1 } : cartItem
        );
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  }

  function updateCartQty(id, qty) {
    const parsedQty = Number(qty);
    if (parsedQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, qty: parsedQty } : item)));
  }

  function removeCartItem(id) {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }

  function submitOrder(event) {
    event.preventDefault();
    if (!cart.length) {
      alert('Keranjang masih kosong. Pilih menu dulu.');
      return;
    }
    if (!checkout.name || !checkout.phone) {
      alert('Nama dan nomor HP wajib diisi.');
      return;
    }
    if (checkout.fulfillment === 'Delivery' && !checkout.address) {
      alert('Alamat wajib diisi untuk delivery.');
      return;
    }

    const order = {
      id: `CC-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      items: cart,
      subtotal,
      deliveryFee,
      total,
      fulfillment: checkout.fulfillment,
      payment: checkout.payment,
      customer: {
        name: checkout.name,
        phone: checkout.phone,
        address: checkout.address,
        note: checkout.note
      }
    };

    setOrders((prev) => [order, ...prev]);
    setSuccessOrder(order);
    setCart([]);
  }

  function loginAdmin(event) {
    event.preventDefault();
    if (pinInput === STORE.adminPin) {
      setIsAdmin(true);
      setPinInput('');
    } else {
      alert('PIN admin salah. Default PIN: 12345. Silakan ganti di kode sebelum produksi.');
    }
  }

  function startEdit(item) {
    setEditing(item.id);
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      badge: item.badge || '',
      icon: item.icon || '🥤',
      active: item.active
    });
  }

  function resetForm() {
    setEditing(null);
    setForm({
      name: '',
      category: 'Cendol Original',
      price: '',
      description: '',
      badge: '',
      icon: '🥤',
      active: true
    });
  }

  function saveMenuItem(event) {
    event.preventDefault();
    if (!form.name || !form.price) {
      alert('Nama dan harga wajib diisi.');
      return;
    }

    const payload = {
      id: editing || `${slugId(form.name)}-${Date.now().toString().slice(-4)}`,
      name: form.name,
      category: form.category,
      price: Number(form.price),
      description: form.description,
      badge: form.badge,
      icon: form.icon,
      active: Boolean(form.active)
    };

    setItems((prev) => {
      if (editing) {
        return prev.map((item) => (item.id === editing ? payload : item));
      }
      return [payload, ...prev];
    });
    resetForm();
  }

  function deleteMenuItem(id) {
    const confirmed = window.confirm('Hapus menu ini?');
    if (!confirmed) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.id !== id));
  }

  function changeOrderStatus(orderId, status) {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  }

  function resetDemoData() {
    const confirmed = window.confirm('Reset semua menu ke data awal? Pesanan tetap disimpan.');
    if (!confirmed) return;
    setItems(DEFAULT_ITEMS);
  }

  function clearOrders() {
    const confirmed = window.confirm('Hapus semua riwayat pesanan di browser ini?');
    if (!confirmed) return;
    setOrders([]);
  }

  const whatsappHref = successOrder
    ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(buildWhatsAppMessage(successOrder))}`
    : `https://wa.me/${STORE.whatsapp}`;

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Cendol Celebes Home">
          <span className="brand-mark">CC</span>
          <span>
            <strong>{STORE.name}</strong>
            <small>Fresh • Takeaway • Delivery</small>
          </span>
        </a>
        <nav>
          <a href="#menu">Menu</a>
          <a href="#order">Order</a>
          <a href={STORE.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href={STORE.maps} target="_blank" rel="noreferrer">Maps</a>
          <button className="cart-pill" onClick={() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })}>
            Keranjang {cartCount}
          </button>
        </nav>
      </header>

      <section id="home" className="hero section-wrap">
        <div className="hero-copy">
          <p className="eyebrow">Cendol Celebes Toddopuli</p>
          <h1>Pesan cendol segar langsung dari website.</h1>
          <p>{STORE.tagline}</p>
          <div className="hero-actions">
            <a className="btn primary" href="#menu">Lihat Menu</a>
            <a className="btn ghost" href={STORE.maps} target="_blank" rel="noreferrer">Buka Lokasi</a>
          </div>
          <div className="stats-grid" aria-label="Keunggulan toko">
            <div><strong>COD/QRIS</strong><span>Pembayaran fleksibel</span></div>
            <div><strong>Takeaway</strong><span>Ambil di outlet</span></div>
            <div><strong>Delivery</strong><span>Kirim area sekitar</span></div>
          </div>
        </div>
        <div className="hero-card">
          <img src="/menu-cendol-celebes.webp" alt="Daftar menu Cendol Celebes" />
          <div className="floating-card">
            <span>Mulai dari</span>
            <strong>{formatRupiah(10000)}</strong>
          </div>
        </div>
      </section>

      <section className="section-wrap about-grid">
        <div className="about-card highlight">
          <p className="eyebrow">Kenapa order di sini?</p>
          <h2>Alur beli dibuat cepat: pilih menu, isi data, pilih COD/QRIS.</h2>
          <p>
            Website ini dibuat untuk memudahkan pelanggan membeli cendol tanpa perlu tanya harga satu per satu.
            Admin juga bisa menambah, mengubah, dan menghapus menu dari panel CRUD.
          </p>
        </div>
        <div className="about-card">
          <strong>Jam & Kontak</strong>
          <p>Hubungi admin untuk konfirmasi stok, jadwal pickup, dan area delivery.</p>
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp: {STORE.phone}</a>
        </div>
      </section>

      <section id="menu" className="section-wrap menu-section">
        <div className="section-title">
          <p className="eyebrow">Menu Cendol Celebes</p>
          <h2>Pilih menu favoritmu</h2>
          <p>Harga mengikuti daftar menu pada poster. Data bisa dikelola lewat Admin CRUD.</p>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Filter kategori menu">
          {['Semua', ...CATEGORIES].map((tab) => (
            <button
              key={tab}
              className={category === tab ? 'active' : ''}
              onClick={() => setCategory(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="menu-grid">
          {filteredItems.map((item) => (
            <article className="menu-card" key={item.id}>
              <div className="menu-icon" aria-hidden="true">{item.icon}</div>
              <div>
                <div className="menu-card-head">
                  <span>{item.badge}</span>
                  <small>{item.category}</small>
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <div className="menu-card-foot">
                <strong>{formatRupiah(item.price)}</strong>
                <button className="btn small" onClick={() => addToCart(item)} type="button">+ Keranjang</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="order" className="section-wrap order-grid">
        <div className="order-panel">
          <div className="section-title compact">
            <p className="eyebrow">Keranjang</p>
            <h2>Ringkasan pesanan</h2>
          </div>
          {!cart.length ? (
            <div className="empty-state">Keranjang masih kosong. Tambahkan menu dari bagian atas.</div>
          ) : (
            <div className="cart-list">
              {cart.map((item) => (
                <div className="cart-row" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{formatRupiah(item.price)} / item</small>
                  </div>
                  <div className="qty-control">
                    <button onClick={() => updateCartQty(item.id, item.qty - 1)} type="button">−</button>
                    <input
                      value={item.qty}
                      min="1"
                      type="number"
                      onChange={(event) => updateCartQty(item.id, event.target.value)}
                    />
                    <button onClick={() => updateCartQty(item.id, item.qty + 1)} type="button">+</button>
                  </div>
                  <strong>{formatRupiah(item.price * item.qty)}</strong>
                  <button className="link-danger" onClick={() => removeCartItem(item.id)} type="button">Hapus</button>
                </div>
              ))}
            </div>
          )}

          <div className="total-box">
            <div><span>Subtotal</span><strong>{formatRupiah(subtotal)}</strong></div>
            <div><span>Ongkir</span><strong>{formatRupiah(deliveryFee)}</strong></div>
            <div className="grand-total"><span>Total</span><strong>{formatRupiah(total)}</strong></div>
          </div>
        </div>

        <form className="order-panel checkout-form" onSubmit={submitOrder}>
          <div className="section-title compact">
            <p className="eyebrow">Checkout</p>
            <h2>Data pembeli</h2>
          </div>

          <label>
            Nama pembeli
            <input
              value={checkout.name}
              onChange={(event) => setCheckout({ ...checkout, name: event.target.value })}
              placeholder="Contoh: Andi"
            />
          </label>
          <label>
            Nomor HP/WhatsApp
            <input
              value={checkout.phone}
              onChange={(event) => setCheckout({ ...checkout, phone: event.target.value })}
              placeholder="Contoh: 0812xxxx"
            />
          </label>

          <div className="choice-grid">
            <label className={checkout.fulfillment === 'Takeaway' ? 'choice active' : 'choice'}>
              <input
                type="radio"
                name="fulfillment"
                checked={checkout.fulfillment === 'Takeaway'}
                onChange={() => setCheckout({ ...checkout, fulfillment: 'Takeaway' })}
              />
              Takeaway
              <small>Ambil di outlet</small>
            </label>
            <label className={checkout.fulfillment === 'Delivery' ? 'choice active' : 'choice'}>
              <input
                type="radio"
                name="fulfillment"
                checked={checkout.fulfillment === 'Delivery'}
                onChange={() => setCheckout({ ...checkout, fulfillment: 'Delivery' })}
              />
              Delivery
              <small>Diantar ke alamat</small>
            </label>
          </div>

          <div className="choice-grid">
            <label className={checkout.payment === 'COD' ? 'choice active' : 'choice'}>
              <input
                type="radio"
                name="payment"
                checked={checkout.payment === 'COD'}
                onChange={() => setCheckout({ ...checkout, payment: 'COD' })}
              />
              COD
              <small>Bayar saat terima/ambil</small>
            </label>
            <label className={checkout.payment === 'QRIS' ? 'choice active' : 'choice'}>
              <input
                type="radio"
                name="payment"
                checked={checkout.payment === 'QRIS'}
                onChange={() => setCheckout({ ...checkout, payment: 'QRIS' })}
              />
              QRIS
              <small>Scan setelah order</small>
            </label>
          </div>

          {checkout.fulfillment === 'Delivery' && (
            <label>
              Alamat delivery
              <textarea
                value={checkout.address}
                onChange={(event) => setCheckout({ ...checkout, address: event.target.value })}
                placeholder="Tulis alamat lengkap, patokan, dan jam pengantaran."
              />
            </label>
          )}

          <label>
            Catatan pesanan
            <textarea
              value={checkout.note}
              onChange={(event) => setCheckout({ ...checkout, note: event.target.value })}
              placeholder="Contoh: es sedikit, gula normal, pickup jam 16.00."
            />
          </label>

          {checkout.payment === 'QRIS' && (
            <div className="qris-box">
              <img src="/qris-placeholder.svg" alt="Placeholder QRIS Cendol Celebes" />
              <p>Ganti file <strong>public/qris-placeholder.svg</strong> dengan QRIS asli sebelum website dipakai publik.</p>
            </div>
          )}

          <button className="btn primary full" type="submit">Buat Pesanan</button>

          {successOrder && (
            <div className="success-box">
              <strong>Pesanan berhasil dibuat: {successOrder.id}</strong>
              <p>Total {formatRupiah(successOrder.total)}. Klik tombol berikut untuk kirim detail order ke WhatsApp admin.</p>
              <a className="btn whatsapp full" href={whatsappHref} target="_blank" rel="noreferrer">Kirim ke WhatsApp</a>
            </div>
          )}
        </form>
      </section>

      <section className="section-wrap admin-section">
        <div className="admin-heading">
          <div>
            <p className="eyebrow">Admin CRUD</p>
            <h2>Kelola menu dan pesanan</h2>
            <p>Panel ini menggunakan localStorage untuk demo. Untuk produksi lintas perangkat, hubungkan ke database seperti Supabase/Neon.</p>
          </div>
          <button className="btn ghost" onClick={() => setAdminOpen((open) => !open)} type="button">
            {adminOpen ? 'Tutup Admin' : 'Buka Admin'}
          </button>
        </div>

        {adminOpen && !isAdmin && (
          <form className="login-card" onSubmit={loginAdmin}>
            <label>
              PIN Admin
              <input
                value={pinInput}
                onChange={(event) => setPinInput(event.target.value)}
                type="password"
                placeholder="Default: 12345"
              />
            </label>
            <button className="btn primary" type="submit">Masuk</button>
          </form>
        )}

        {adminOpen && isAdmin && (
          <div className="admin-grid">
            <form className="admin-card" onSubmit={saveMenuItem}>
              <h3>{editing ? 'Edit menu' : 'Tambah menu'}</h3>
              <label>
                Nama menu
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <label>
                Kategori
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
                </select>
              </label>
              <label>
                Harga
                <input type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
              </label>
              <label>
                Badge
                <input value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} placeholder="Best Seller, Hemat, dll." />
              </label>
              <label>
                Ikon/Emoji
                <input value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} />
              </label>
              <label>
                Deskripsi
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
                Tampilkan menu di halaman pelanggan
              </label>
              <div className="button-row">
                <button className="btn primary" type="submit">{editing ? 'Simpan Edit' : 'Tambah Menu'}</button>
                {editing && <button className="btn ghost" onClick={resetForm} type="button">Batal</button>}
                <button className="btn ghost" onClick={resetDemoData} type="button">Reset Menu</button>
              </div>
            </form>

            <div className="admin-card wide">
              <h3>Daftar menu</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Menu</th>
                      <th>Kategori</th>
                      <th>Harga</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.icon} {item.name}</td>
                        <td>{item.category}</td>
                        <td>{formatRupiah(item.price)}</td>
                        <td>{item.active ? 'Aktif' : 'Nonaktif'}</td>
                        <td>
                          <button onClick={() => startEdit(item)} type="button">Edit</button>
                          <button onClick={() => deleteMenuItem(item.id)} type="button">Hapus</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-card orders-card wide-all">
              <div className="order-admin-head">
                <h3>Riwayat pesanan</h3>
                <button className="btn ghost" onClick={clearOrders} type="button">Hapus Riwayat</button>
              </div>
              {!orders.length ? (
                <div className="empty-state">Belum ada pesanan tersimpan.</div>
              ) : (
                <div className="order-admin-list">
                  {orders.map((order) => (
                    <article className="order-admin-item" key={order.id}>
                      <div>
                        <strong>{order.id}</strong>
                        <small>{new Date(order.createdAt).toLocaleString('id-ID')} • {order.fulfillment} • {order.payment}</small>
                        <p>{order.customer.name} — {order.customer.phone}</p>
                        <p>{order.items.map((item) => `${item.name} x${item.qty}`).join(', ')}</p>
                      </div>
                      <div>
                        <strong>{formatRupiah(order.total)}</strong>
                        <select value={order.status} onChange={(event) => changeOrderStatus(order.id, event.target.value)}>
                          <option>Pending</option>
                          <option>Confirmed</option>
                          <option>Completed</option>
                          <option>Canceled</option>
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="site-footer">
        <div>
          <strong>{STORE.name}</strong>
          <p>{STORE.address}</p>
        </div>
        <div className="footer-links">
          <a href={STORE.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href={STORE.maps} target="_blank" rel="noreferrer">Google Maps</a>
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </footer>
    </main>
  );
}
