import React, { useEffect, useState, createContext, useContext, useMemo } from 'react';
import { Routes, Route, Link, NavLink, useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ShoppingCart, Plus, Minus, Truck, ShieldCheck, Leaf, Search, Lock, LogOut,
  CheckCircle2, Clock, Sparkles, X, Eye, PackageCheck, PhoneCall, ChevronDown,
  MapPin, Award, Trash2, ArrowRight, Receipt
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function req(path, opt = {}) {
  const r = await fetch(API + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opt
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error || 'Request failed');
  return d;
}

const cash = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const C = createContext(null);
const useC = () => useContext(C);

const emojiFor = cat => {
  const c = (cat || '').toLowerCase();
  if (c.includes('milk')) return '🥛';
  if (c.includes('curd') || c.includes('butter')) return '🥣';
  if (c.includes('paneer') || c.includes('cheese')) return '🧀';
  if (c.includes('ghee')) return '🫙';
  return '🥛';
};

const demoProducts = [
  {
    id: 1,
    name: 'Full Cream Farm Milk',
    slug: 'full-cream-milk',
    category: 'Milk',
    pack_size: '1 Litre',
    price: 68,
    mrp: 72,
    badge: 'Bestseller',
    emoji: '🥛',
    stock: 120,
    description: 'Farm-collected each dawn from union member farms, pasteurized and chilled within 2 hours to lock in natural creaminess.',
    highlights: '6.0% Min Fat | 9.0% SNF | Homogenized & Pasteurized',
    storage_info: 'Refrigerate below 4°C immediately upon delivery',
    shelf_life: '48 Hours from packing'
  },
  {
    id: 2,
    name: 'Standardized Daily Milk',
    slug: 'standardized-milk',
    category: 'Milk',
    pack_size: '500 ml',
    price: 32,
    mrp: 34,
    badge: 'Fresh Today',
    emoji: '🥛',
    stock: 150,
    description: 'Balanced daily milk ideal for tea, coffee, breakfast cereals, and everyday family cooking.',
    highlights: '4.5% Min Fat | 8.5% SNF | Zero Preservatives',
    storage_info: 'Refrigerate below 4°C immediately upon delivery',
    shelf_life: '48 Hours from packing'
  },
  {
    id: 3,
    name: 'Probiotic Set Curd (Dahi)',
    slug: 'probiotic-curd',
    category: 'Curd & Buttermilk',
    pack_size: '500 g',
    price: 45,
    mrp: 50,
    badge: 'Thick & Creamy',
    emoji: '🥣',
    stock: 85,
    description: 'Cultured from pure union milk with active probiotic strains for a naturally thick, smooth texture.',
    highlights: 'Live Active Cultures | Rich in Calcium & Protein',
    storage_info: 'Keep refrigerated at 2°C - 4°C',
    shelf_life: '5 Days from packing'
  },
  {
    id: 4,
    name: 'Spiced Chaas (Buttermilk)',
    slug: 'spiced-buttermilk',
    category: 'Curd & Buttermilk',
    pack_size: '500 ml',
    price: 25,
    mrp: 28,
    badge: 'Refreshing',
    emoji: '🥤',
    stock: 90,
    description: 'Churned buttermilk seasoned with roasted cumin, rock salt, ginger, and fresh curry leaves.',
    highlights: 'Low Calorie | Digestive Aid | Chilled Pouch',
    storage_info: 'Serve chilled; keep refrigerated below 4°C',
    shelf_life: '4 Days from packing'
  },
  {
    id: 5,
    name: 'Fresh Malai Paneer',
    slug: 'fresh-malai-paneer',
    category: 'Paneer & Cheese',
    pack_size: '200 g',
    price: 98,
    mrp: 110,
    badge: 'Soft & Fresh',
    emoji: '🧀',
    stock: 50,
    description: 'Handcrafted cottage cheese pressed gently for melt-in-the-mouth softness in curries and tikkas.',
    highlights: 'High Protein (18g/100g) | Pure Milk Solids',
    storage_info: 'Keep refrigerated; soak in warm water 10 mins before cooking',
    shelf_life: '6 Days from packing'
  },
  {
    id: 6,
    name: 'Artisan Cheddar Block',
    slug: 'artisan-cheddar-cheese',
    category: 'Paneer & Cheese',
    pack_size: '200 g',
    price: 195,
    mrp: 220,
    badge: '',
    emoji: '🧀',
    stock: 35,
    description: 'Naturally aged dairy cheddar with a rich, savory finish that melts evenly over sandwiches and bakes.',
    highlights: '100% Real Milk Cheese | Vegetarian Rennet',
    storage_info: 'Keep refrigerated below 4°C; wrap tightly after opening',
    shelf_life: '30 Days from packing'
  },
  {
    id: 7,
    name: 'Table White Unsalted Butter',
    slug: 'white-unsalted-butter',
    category: 'Butter & Ghee',
    pack_size: '200 g',
    price: 118,
    mrp: 130,
    badge: 'Pure Cream',
    emoji: '🧈',
    stock: 45,
    description: 'Churned from fresh sweet pasteurized cream with zero added salt or artificial coloring.',
    highlights: '82% Milk Fat | Ideal for Toast & Baking',
    storage_info: 'Refrigerate below 4°C',
    shelf_life: '21 Days from packing'
  },
  {
    id: 8,
    name: 'Traditional Danedar Pure Ghee',
    slug: 'danedar-pure-ghee',
    category: 'Butter & Ghee',
    pack_size: '500 ml',
    price: 445,
    mrp: 490,
    badge: 'Union Gold',
    emoji: '🫙',
    stock: 40,
    description: 'Slow-simmered cultured butterfat with a rich golden aroma and classic granular texture.',
    highlights: '99.7% Pure Milk Fat | Vitamin A, D, E & K Rich',
    storage_info: 'Store in a cool, dry place away from direct sunlight',
    shelf_life: '6 Months from packing'
  }
];

function Header() {
  const { cart, setDrawerOpen, search, setSearch, config } = useC();
  const nav = useNavigate();
  const count = cart.reduce((n, p) => n + p.qty, 0);

  function handleSearch(e) {
    setSearch(e.target.value);
    if (window.location.pathname !== '/products') {
      nav('/products');
    }
  }

  return (
    <>
      <div className="announcement-bar">
        <span><Sparkles size={13} /> Farm-Fresh Morning & Evening Delivery</span>
        <span>•</span>
        <span><strong>FREE Delivery</strong> on orders above {cash(config.free_delivery_min)}</span>
        <span>•</span>
        <span>💵 <strong>100% Cash on Delivery</strong> — No Login Required</span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <div className="brand-mark">RP</div>
            <div className="brand-text">
              <span className="brand-title">RP MILK UNION <em>LTD.</em></span>
              <span className="brand-sub">FARMER-OWNED DAIRY COOPERATIVE</span>
            </div>
          </Link>

          <div className="header-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search fresh milk, curd, paneer, ghee..."
              value={search}
              onChange={handleSearch}
            />
          </div>

          <nav className="main-nav">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/products">Shop Dairy</NavLink>
            <NavLink to="/track">Track Order</NavLink>
            <NavLink to="/about">Our Union</NavLink>
            <NavLink to="/contact">Help & FAQ</NavLink>
          </nav>

          <div className="header-actions">
            <button className="cart-trigger" onClick={() => setDrawerOpen(true)} aria-label="Open shopping cart">
              <ShoppingCart size={17} />
              <span>Cart</span>
              <span className="cart-badge">{count}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, add, qty, remove, subtotal, deliveryFee, grandTotal, config } = useC();
  const nav = useNavigate();

  if (!drawerOpen) return null;

  const remainingForFree = Math.max(0, config.free_delivery_min - subtotal);
  const progress = config.free_delivery_min > 0
    ? Math.min(100, (subtotal / config.free_delivery_min) * 100)
    : 100;

  return (
    <div className="backdrop" onClick={() => setDrawerOpen(false)}>
      <aside className="drawer" onClick={e => e.stopPropagation()}>
        <div className="drawer-head">
          <h3>Your Dairy Basket ({cart.reduce((n, i) => n + i.qty, 0)})</h3>
          <button className="close-btn" onClick={() => setDrawerOpen(false)}><X size={17} /></button>
        </div>

        <div className="delivery-meter">
          {remainingForFree > 0 ? (
            <span>Add <strong>{cash(remainingForFree)}</strong> more to unlock <strong>FREE Delivery</strong></span>
          ) : (
            <span style={{ color: '#4ade80' }}>🎉 You unlocked <strong>FREE Doorstep Delivery!</strong></span>
          )}
          <div className="meter-bar">
            <div className="meter-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {!cart.length ? (
            <div style={{ textAlign: 'center', padding: '50px 10px' }}>
              <div style={{ fontSize: 54, marginBottom: 10 }}>🧺</div>
              <h4 style={{ margin: '0 0 6px' }}>Your basket is empty</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 18 }}>
                Add farm-fresh milk, curd, paneer, or pure ghee to get started.
              </p>
              <button
                className="btn"
                onClick={() => {
                  setDrawerOpen(false);
                  nav('/products');
                }}
              >
                Browse Dairy Products
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div className="drawer-item" key={item.id}>
                <div className="drawer-thumb">
                  {item.image_url ? <img src={item.image_url} alt={item.name} /> : (item.emoji || emojiFor(item.category))}
                </div>
                <div className="drawer-info">
                  <strong>{item.name}</strong>
                  <small>{item.pack_size} · {cash(item.price)} each</small>
                </div>
                <div className="stepper">
                  <button onClick={() => qty(item.id, -1)} aria-label="Decrease"><Minus size={13} /></button>
                  <span>{item.qty}</span>
                  <button onClick={() => add(item)} aria-label="Increase"><Plus size={13} /></button>
                </div>
                <button
                  onClick={() => remove(item.id)}
                  style={{ background: 'transparent', border: 0, color: 'var(--text-dim)', padding: 4 }}
                  aria-label="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="bill-row">
              <span>Item Subtotal</span>
              <span>{cash(subtotal)}</span>
            </div>
            <div className="bill-row">
              <span>Cold-Chain Delivery</span>
              <span style={{ color: deliveryFee === 0 ? '#4ade80' : 'inherit' }}>
                {deliveryFee === 0 ? 'FREE' : cash(deliveryFee)}
              </span>
            </div>
            <div className="bill-row grand">
              <span>To Pay (Cash on Delivery)</span>
              <span>{cash(grandTotal)}</span>
            </div>
            <button
              className="btn"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => {
                setDrawerOpen(false);
                nav('/checkout');
              }}
            >
              Proceed to Guest Checkout <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function QuickViewModal() {
  const { quickProduct, setQuickProduct, cart, add, qty } = useC();
  const nav = useNavigate();

  if (!quickProduct) return null;
  const p = quickProduct;
  const inCart = cart.find(i => i.id === p.id);

  return (
    <div className="backdrop center" onClick={() => setQuickProduct(null)}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button
          className="close-btn"
          style={{ position: 'absolute', top: 14, right: 14, zIndex: 5 }}
          onClick={() => setQuickProduct(null)}
        >
          <X size={17} />
        </button>
        <div className="modal-grid">
          <div className="modal-media">
            {p.image_url ? <img src={p.image_url} alt={p.name} /> : (p.emoji || emojiFor(p.category))}
          </div>
          <div className="modal-content">
            <span className="eyebrow">{p.category} · {p.pack_size}</span>
            <h2 style={{ font: '800 24px/1.2 Manrope, sans-serif', margin: '12px 0 8px' }}>{p.name}</h2>
            <div className="price-box" style={{ marginBottom: 12 }}>
              <span className="price-now" style={{ fontSize: 24 }}>{cash(p.price)}</span>
              {p.mrp && Number(p.mrp) > Number(p.price) && (
                <span className="price-mrp">{cash(p.mrp)}</span>
              )}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, margin: '0 0 14px' }}>{p.description}</p>

            <div className="spec-box" style={{ margin: '12px 0 18px' }}>
              {p.highlights && <div className="spec-row"><span>Quality</span><strong>{p.highlights}</strong></div>}
              {p.shelf_life && <div className="spec-row"><span>Shelf Life</span><strong>{p.shelf_life}</strong></div>}
              {p.storage_info && <div className="spec-row"><span>Storage</span><strong>{p.storage_info}</strong></div>}
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              {p.stock <= 0 ? (
                <button className="btn" disabled>Out of Stock</button>
              ) : inCart ? (
                <div className="stepper" style={{ height: 42 }}>
                  <button onClick={() => qty(p.id, -1)}><Minus size={15} /></button>
                  <span style={{ padding: '0 8px' }}>{inCart.qty}</span>
                  <button onClick={() => add(p)}><Plus size={15} /></button>
                </div>
              ) : (
                <button className="btn" onClick={() => add(p)}>
                  <Plus size={16} /> Add to Basket
                </button>
              )}
              <button
                className="btn-outline"
                onClick={() => {
                  setQuickProduct(null);
                  nav('/product/' + p.slug);
                }}
              >
                Full Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ p }) {
  const { cart, add, qty, setQuickProduct } = useC();
  const nav = useNavigate();
  const inCart = cart.find(i => i.id === p.id);
  const out = p.stock <= 0;

  return (
    <article className="product-card">
      <div className="card-media" onClick={() => nav('/product/' + p.slug)}>
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} />
        ) : (
          <span className="card-emoji">{p.emoji || emojiFor(p.category)}</span>
        )}
        {out ? (
          <span className="card-badge out">Out of Stock</span>
        ) : p.badge ? (
          <span className="card-badge">{p.badge}</span>
        ) : null}
        <button
          className="quickview-btn"
          onClick={e => {
            e.stopPropagation();
            setQuickProduct(p);
          }}
        >
          <Eye size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Quick View
        </button>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span>{p.category}</span>
          <span className="pack-pill">{p.pack_size}</span>
        </div>
        <h3 className="card-title" onClick={() => nav('/product/' + p.slug)}>{p.name}</h3>
        <p className="card-desc">{p.description || 'Farm-fresh dairy product crafted for your everyday table.'}</p>

        <div className="card-footer">
          <div className="price-box">
            <span className="price-now">{cash(p.price)}</span>
            {p.mrp && Number(p.mrp) > Number(p.price) && (
              <span className="price-mrp">{cash(p.mrp)}</span>
            )}
          </div>

          {out ? (
            <button className="add-btn" disabled>Sold Out</button>
          ) : inCart ? (
            <div className="stepper">
              <button onClick={() => qty(p.id, -1)} aria-label="Decrease quantity"><Minus size={14} /></button>
              <span>{inCart.qty}</span>
              <button onClick={() => add(p)} aria-label="Increase quantity"><Plus size={14} /></button>
            </div>
          ) : (
            <button className="add-btn" onClick={() => add(p)}>
              <Plus size={15} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);
  const faqs = [
    {
      q: 'How does Cash on Delivery (COD) work?',
      a: 'Simply add your dairy items to the basket, enter your delivery address and preferred slot, and place your order without creating an account. Pay in cash directly to our delivery executive when your chilled order arrives.'
    },
    {
      q: 'What are your daily delivery slots and cut-off timings?',
      a: 'We deliver twice daily: Morning Slot (6:00 AM – 8:30 AM) for orders placed before 10:00 PM the previous night, and Evening Slot (5:00 PM – 7:30 PM) for orders placed before 2:00 PM the same day.'
    },
    {
      q: 'How do you ensure milk and paneer stay fresh during transit?',
      a: 'Milk is collected at dawn from union farmers, pasteurized, and chilled below 4°C. All orders travel in insulated cold-chain crates right to your doorstep.'
    },
    {
      q: 'Can I track my order without logging in?',
      a: 'Yes! Once you place an order, you receive a unique Order ID (e.g., RPM-1234567). Use the Track Order page with your Order ID and mobile number anytime to see live status updates.'
    }
  ];

  return (
    <div className="faq-list">
      {faqs.map((item, idx) => (
        <div className="faq-item" key={idx}>
          <button className="faq-q" onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}>
            <span>{item.q}</span>
            <ChevronDown
              size={18}
              style={{
                transform: openIdx === idx ? 'rotate(180deg)' : 'none',
                transition: '0.2s',
                flexShrink: 0
              }}
            />
          </button>
          {openIdx === idx && <div className="faq-a">{item.a}</div>}
        </div>
      ))}
    </div>
  );
}

function Home({ products }) {
  const { config } = useC();

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><Sparkles size={13} /> Direct From Local Dairy Farmers</span>
            <h1>
              Pure Goodness in <em>Every Drop.</em>
            </h1>
            <p className="hero-lead">
              Morning-collected milk, thick probiotic curd, soft malai paneer, and slow-simmered pure ghee—tested for purity and delivered chilled to your doorstep.
            </p>
            <div className="hero-ctas">
              <Link className="btn" to="/products">
                Shop Fresh Dairy <ArrowRight size={17} />
              </Link>
              <Link className="btn-outline" to="/track">
                Track Existing Order
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>100% Pure</strong>
                <span>Adulteration-Free Tested</span>
              </div>
              <div>
                <strong>4°C Chilled</strong>
                <span>End-to-End Cold Chain</span>
              </div>
              <div>
                <strong>Cash Only</strong>
                <span>Pay After Doorstep Delivery</span>
              </div>
            </div>
          </div>

          <div className="hero-showcase">
            <span className="showcase-badge">✓ Morning Batch Ready</span>
            <div className="showcase-visual">
              <div className="showcase-main-emoji">🥛</div>
              <p style={{ margin: '10px 0 0', fontWeight: 700, fontSize: 16 }}>
                Farm-to-Doorstep Within Hours
              </p>
              <small style={{ color: 'var(--text-muted)' }}>
                Free delivery above {cash(config.free_delivery_min)} · No signup needed
              </small>
            </div>
            <div className="showcase-trio">
              <div className="showcase-pill">
                <span>🥣</span>
                <small>Probiotic Curd</small>
              </div>
              <div className="showcase-pill">
                <span>🧀</span>
                <small>Malai Paneer</small>
              </div>
              <div className="showcase-pill">
                <span>🫙</span>
                <small>Danedar Ghee</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <div className="trust-item">
            <div className="trust-icon"><ShieldCheck size={20} /></div>
            <div>
              <strong>26-Point Quality Check</strong>
              <span>Tested for fat, SNF & zero preservatives</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><Clock size={20} /></div>
            <div>
              <strong>Morning & Evening Slots</strong>
              <span>6:00 AM dawn drop or 5:00 PM evening</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><Truck size={20} /></div>
            <div>
              <strong>Cash on Delivery Only</strong>
              <span>Inspect your chilled pack before paying</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><Award size={20} /></div>
            <div>
              <strong>Farmer Union Direct</strong>
              <span>Fair prices for local dairy producers</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Daily Essentials</span>
              <h2>Popular Union Products</h2>
              <p>Freshly packed each morning for your family’s breakfast, tea, and kitchen.</p>
            </div>
            <Link className="btn-outline" to="/products">
              View Full Catalogue ({products.length}) →
            </Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 8).map(p => (
              <ProductCard p={p} key={p.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="story-band">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">How It Works</span>
              <h2>Simple, Transparent Dairy Ordering</h2>
              <p>Designed for hassle-free household ordering—no passwords, apps, or prepayments required.</p>
            </div>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">1</div>
              <h3>Pick Your Fresh Essentials</h3>
              <p>Choose from full-cream milk, standardized milk, thick dahi, soft paneer, white butter, and pure ghee.</p>
            </div>
            <div className="step-card">
              <div className="step-num">2</div>
              <h3>Select Morning or Evening Slot</h3>
              <p>Enter your address, PIN code, and preferred delivery window in under 30 seconds as a guest.</p>
            </div>
            <div className="step-card">
              <div className="step-num">3</div>
              <h3>Receive Chilled & Pay Cash</h3>
              <p>Our route executive delivers your sealed items right to your door. Pay cash upon delivery.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Common Questions</span>
              <h2>Frequently Asked Questions</h2>
            </div>
          </div>
          <FaqSection />
        </div>
      </section>
    </>
  );
}

function Products({ products }) {
  const { search, setSearch } = useC();
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('featured');

  const categories = useMemo(
    () => ['All', ...new Set(products.map(p => p.category))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter(p => {
      const matchCat = cat === 'All' || p.category === cat;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, cat, search, sort]);

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Full Dairy Store</span>
            <h2>Shop All Dairy Products</h2>
            <p>Showing {filtered.length} fresh items available for Cash on Delivery.</p>
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="category-pills">
            {categories.map(c => (
              <button
                key={c}
                className={`pill-btn ${cat === c ? 'active' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="search"
              placeholder="Filter items..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                color: '#fff',
                padding: '9px 13px',
                borderRadius: 8,
                fontSize: 13
              }}
            />
            <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {!filtered.length ? (
          <div className="panel" style={{ textAlign: 'center', padding: 48 }}>
            <h3>No matching products found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try clearing your search or switching category filters.</p>
            <button
              className="btn-outline"
              onClick={() => {
                setSearch('');
                setCat('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map(p => (
              <ProductCard p={p} key={p.id} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function Detail({ products }) {
  const { slug } = useParams();
  const { cart, add, qty, setDrawerOpen } = useC();
  const p = products.find(x => x.slug === slug);

  if (!p) {
    return (
      <main className="section">
        <div className="container panel" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Product not found</h2>
          <Link className="btn" to="/products">Back to Shop</Link>
        </div>
      </main>
    );
  }

  const inCart = cart.find(i => i.id === p.id);

  return (
    <main className="section">
      <div className="container">
        <div style={{ marginBottom: 20, fontSize: 13, color: 'var(--text-muted)' }}>
          <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <span style={{ color: '#fff' }}>{p.name}</span>
        </div>

        <div className="detail-grid">
          <div className="detail-visual">
            {p.image_url ? <img src={p.image_url} alt={p.name} /> : (p.emoji || emojiFor(p.category))}
          </div>

          <div>
            <span className="eyebrow">{p.category} · {p.pack_size}</span>
            <h1 style={{ font: '800 34px/1.15 Manrope, sans-serif', margin: '14px 0 10px' }}>{p.name}</h1>

            <div className="price-box" style={{ marginBottom: 16 }}>
              <span className="price-now" style={{ fontSize: 30 }}>{cash(p.price)}</span>
              {p.mrp && Number(p.mrp) > Number(p.price) && (
                <span className="price-mrp" style={{ fontSize: 16 }}>{cash(p.mrp)}</span>
              )}
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>/ {p.pack_size} (Incl. of taxes)</span>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.7 }}>{p.description}</p>

            <div className="spec-box">
              <div className="spec-row"><span>Pack Size</span><strong>{p.pack_size}</strong></div>
              {p.highlights && <div className="spec-row"><span>Quality & Nutrition</span><strong>{p.highlights}</strong></div>}
              {p.shelf_life && <div className="spec-row"><span>Shelf Life</span><strong>{p.shelf_life}</strong></div>}
              {p.storage_info && <div className="spec-row"><span>Storage</span><strong>{p.storage_info}</strong></div>}
              <div className="spec-row">
                <span>Availability</span>
                <strong style={{ color: p.stock > 0 ? '#4ade80' : '#f87171' }}>
                  {p.stock > 0 ? `In Stock (${p.stock} packs ready)` : 'Currently Out of Stock'}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              {p.stock <= 0 ? (
                <button className="btn" disabled>Out of Stock</button>
              ) : inCart ? (
                <>
                  <div className="stepper" style={{ height: 46 }}>
                    <button onClick={() => qty(p.id, -1)} style={{ width: 38, height: 44 }}><Minus size={16} /></button>
                    <span style={{ padding: '0 12px', fontSize: 15 }}>{inCart.qty}</span>
                    <button onClick={() => add(p)} style={{ width: 38, height: 44 }}><Plus size={16} /></button>
                  </div>
                  <button className="btn" onClick={() => setDrawerOpen(true)}>
                    Open Basket ({inCart.qty}) →
                  </button>
                </>
              ) : (
                <button className="btn" onClick={() => add(p)}>
                  <Plus size={17} /> Add to Basket
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Checkout() {
  const { cart, subtotal, deliveryFee, grandTotal, clear, saveRecentOrder } = useC();
  const nav = useNavigate();
  const [slot, setSlot] = useState('Morning (6:00 AM - 8:30 AM)');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submitOrder(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const d = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const order = await req('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: d.name,
          phone: d.phone,
          address: d.address,
          landmark: d.landmark,
          city: d.city,
          pin_code: d.pin,
          delivery_slot: slot,
          notes: d.notes,
          items: cart.map(p => ({ product_id: p.id, quantity: p.qty }))
        })
      });
      saveRecentOrder(order);
      clear();
      nav('/success', { state: order });
    } catch (e) {
      setErr(e.message || 'Could not place order. Ensure the server and database are running.');
    } finally {
      setBusy(false);
    }
  }

  if (!cart.length) {
    return (
      <main className="section">
        <div className="container panel" style={{ maxWidth: 560, textAlign: 'center', padding: 44 }}>
          <h2>Your basket is empty</h2>
          <p style={{ color: 'var(--text-muted)' }}>Add dairy products before proceeding to checkout.</p>
          <Link className="btn" to="/products">Shop Dairy Products</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Fast Guest Checkout</span>
            <h2>Delivery Details & Cash on Delivery</h2>
            <p>No account or password needed. Pay cash when your fresh order arrives.</p>
          </div>
        </div>

        <div className="checkout-grid">
          <form className="panel form" onSubmit={submitOrder}>
            <h3 style={{ margin: '0 0 4px', font: '700 18px Manrope, sans-serif' }}>1. Contact & Delivery Address</h3>
            <div className="twocol">
              <label>
                Full Name *
                <input name="name" placeholder="e.g. Rajesh Kumar" required minLength="2" />
              </label>
              <label>
                10-Digit Mobile Number *
                <input name="phone" placeholder="e.g. 9876543210" required pattern="[0-9+() -]{10,15}" />
              </label>
            </div>

            <label>
              House / Flat No., Building & Street *
              <input name="address" placeholder="e.g. #42, 2nd Cross, Gokulam 3rd Stage" required minLength="6" />
            </label>

            <div className="twocol">
              <label>
                Nearby Landmark (Optional)
                <input name="landmark" placeholder="e.g. Near Vinayaka Temple" />
              </label>
              <label>
                City / Town *
                <input name="city" placeholder="e.g. Mysuru" required />
              </label>
            </div>

            <div className="twocol">
              <label>
                6-Digit PIN Code *
                <input name="pin" placeholder="e.g. 570002" required pattern="[0-9]{6}" maxLength="6" />
              </label>
              <label>
                Delivery Instructions (Optional)
                <input name="notes" placeholder="e.g. Ring bell or leave in milk box" />
              </label>
            </div>

            <h3 style={{ margin: '10px 0 2px', font: '700 18px Manrope, sans-serif' }}>2. Preferred Delivery Slot</h3>
            <div className="slot-grid">
              {[
                { label: 'Morning (6:00 AM - 8:30 AM)', sub: 'Fresh dawn collection drop' },
                { label: 'Evening (5:00 PM - 7:30 PM)', sub: 'Same-day evening batch' }
              ].map(s => (
                <button
                  type="button"
                  key={s.label}
                  className={`slot-option ${slot === s.label ? 'selected' : ''}`}
                  onClick={() => setSlot(s.label)}
                >
                  <strong>{s.label}</strong>
                  <small>{s.sub}</small>
                </button>
              ))}
            </div>

            <div className="cod-box">
              <strong>💵 Payment Method: Cash on Delivery (COD)</strong>
              Pay {cash(grandTotal)} in cash to our delivery executive upon receiving your chilled order.
            </div>

            {err && <p className="error">{err}</p>}

            <button className="btn" disabled={busy}>
              {busy ? 'Confirming Your Order...' : `Confirm COD Order · ${cash(grandTotal)}`}
            </button>
          </form>

          <aside className="panel">
            <h3 style={{ margin: '0 0 14px', font: '700 18px Manrope, sans-serif' }}>Order Summary</h3>
            {cart.map(p => (
              <div className="bill-row" key={p.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: '#fff' }}>{p.name} ({p.pack_size}) × {p.qty}</span>
                <span>{cash(p.price * p.qty)}</span>
              </div>
            ))}
            <div className="bill-row" style={{ marginTop: 12 }}>
              <span>Items Subtotal</span>
              <span>{cash(subtotal)}</span>
            </div>
            <div className="bill-row">
              <span>Cold-Chain Delivery</span>
              <span style={{ color: deliveryFee === 0 ? '#4ade80' : 'inherit' }}>
                {deliveryFee === 0 ? 'FREE' : cash(deliveryFee)}
              </span>
            </div>
            <div className="bill-row grand">
              <span>Total Payable (COD)</span>
              <span>{cash(grandTotal)}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Success() {
  const { state } = useLocation();
  return (
    <main className="section">
      <div className="container panel" style={{ maxWidth: 640, textAlign: 'center', padding: 40 }}>
        <CheckCircle2 size={58} color="#22c55e" style={{ margin: '0 auto 12px' }} />
        <span className="eyebrow">Order Confirmed</span>
        <h1 style={{ font: '800 30px Manrope, sans-serif', margin: '12px 0 8px' }}>Thank you for ordering fresh!</h1>
        {state ? (
          <>
            <p style={{ color: 'var(--text-muted)' }}>
              Your order <strong style={{ color: '#fff' }}>{state.code}</strong> has been received and scheduled for{' '}
              <strong style={{ color: '#fff' }}>{state.delivery_slot}</strong>.
            </p>
            <div className="spec-box" style={{ textAlign: 'left', margin: '20px 0' }}>
              <div className="spec-row"><span>Order ID</span><strong>{state.code}</strong></div>
              <div className="spec-row"><span>Deliver To</span><strong>{state.customer_name} ({state.phone})</strong></div>
              <div className="spec-row"><span>Address</span><strong>{state.address}, {state.city} - {state.pin_code}</strong></div>
              <div className="spec-row"><span>Payment Mode</span><strong>Cash on Delivery ({cash(state.total)})</strong></div>
            </div>
          </>
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>Your Cash on Delivery order has been placed successfully.</p>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn" to="/track">Track Order Status</Link>
          <Link className="btn-outline" to="/products">Continue Shopping</Link>
        </div>
      </div>
    </main>
  );
}

function Track() {
  const { recentOrders } = useC();
  const [code, setCode] = useState(recentOrders[0]?.code || '');
  const [phone, setPhone] = useState(recentOrders[0]?.phone || '');
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const stages = ['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const stageLabels = {
    PLACED: 'Order Placed',
    CONFIRMED: 'Confirmed',
    PACKED: 'Chilled & Packed',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered'
  };

  async function lookup(targetCode, targetPhone) {
    setErr('');
    setBusy(true);
    try {
      const data = await req(
        `/orders/track/${encodeURIComponent(targetCode)}?phone=${encodeURIComponent(targetPhone)}`
      );
      setResult(data);
    } catch (e) {
      setResult(null);
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    lookup(code, phone);
  }

  const currentIdx = result ? stages.indexOf(result.status) : -1;

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="section-header">
          <div>
            <span className="eyebrow">Live Order Lookup</span>
            <h2>Track Your Dairy Delivery</h2>
            <p>Enter your Order ID and mobile number to check real-time packing and delivery status.</p>
          </div>
        </div>

        {recentOrders.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <small style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
              Recent orders on this device:
            </small>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {recentOrders.map(o => (
                <button
                  key={o.code}
                  className="pill-btn"
                  onClick={() => {
                    setCode(o.code);
                    setPhone(o.phone);
                    lookup(o.code, o.phone);
                  }}
                >
                  <Receipt size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {o.code} ({cash(o.total)})
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="panel form" onSubmit={handleSubmit}>
          <div className="twocol">
            <label>
              Order ID *
              <input
                placeholder="e.g. RPM-1234567"
                required
                value={code}
                onChange={e => setCode(e.target.value)}
              />
            </label>
            <label>
              Mobile Number *
              <input
                placeholder="10-digit mobile used at checkout"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </label>
          </div>
          <button className="btn" disabled={busy}>
            {busy ? 'Checking Status...' : 'Track Order'}
          </button>
          {err && <p className="error">{err}</p>}
        </form>

        {result && (
          <div className="panel" style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span className="eyebrow">{result.code}</span>
                <h3 style={{ margin: '8px 0 2px' }}>Status: {result.status.replaceAll('_', ' ')}</h3>
                <small style={{ color: 'var(--text-muted)' }}>Slot: {result.delivery_slot}</small>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong style={{ fontSize: 20 }}>{cash(result.total)}</strong>
                <div style={{ fontSize: 12, color: '#4ade80' }}>COD · {result.payment_status}</div>
              </div>
            </div>

            {result.status === 'CANCELLED' ? (
              <p className="error" style={{ marginTop: 16 }}>This order was cancelled. Contact support if you need help.</p>
            ) : (
              <div className="track-steps">
                {stages.map((st, idx) => (
                  <div className={`track-step ${idx <= currentIdx ? 'done' : ''}`} key={st}>
                    {stageLabels[st]}
                  </div>
                ))}
              </div>
            )}

            {result.items?.length > 0 && (
              <div className="spec-box">
                {result.items.map((it, idx) => (
                  <div className="spec-row" key={idx}>
                    <span>{it.product_name} {it.pack_size ? `(${it.pack_size})` : ''} × {it.qty}</span>
                    <strong>{cash(it.unit_price * it.qty)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Admin() {
  const [me, setMe] = useState(null);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('Dashboard');
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  async function load() {
    const m = await req('/admin/me');
    setMe(m);
    setSummary(await req('/admin/summary'));
    setProducts(await req('/admin/products'));
    setOrders(await req('/admin/orders'));
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function login(e) {
    e.preventDefault();
    setErr('');
    try {
      await req('/admin/login', { method: 'POST', body: JSON.stringify({ email, password: pass }) });
      await load();
    } catch (e) {
      setErr(e.message);
    }
  }

  if (!me) {
    return (
      <main className="section">
        <div className="container" style={{ maxWidth: 460 }}>
          <form className="panel form" onSubmit={login}>
            <Lock size={26} color="var(--red)" />
            <h2 style={{ margin: '4px 0' }}>Union Admin Portal</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 13 }}>
              Sign in to manage daily dairy inventory, pricing, and Cash on Delivery orders.
            </p>
            <label>
              Admin Email
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={pass} onChange={e => setPass(e.target.value)} required />
            </label>
            {err && <p className="error">{err}</p>}
            <button className="btn">Sign In to Console</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="container admin-layout">
        <aside className="admin-nav">
          <div style={{ padding: '6px 10px 12px', borderBottom: '1px solid var(--border)' }}>
            <strong>RP UNION ADMIN</strong>
            <small style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>{me.email}</small>
          </div>
          {['Dashboard', 'Orders', 'Products'].map(t => (
            <button key={t} className={tab === t ? 'chosen' : ''} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
          <button
            onClick={async () => {
              await req('/admin/logout', { method: 'POST' });
              setMe(null);
            }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </aside>

        <div>
          <span className="eyebrow">Operations Console</span>
          <h2 style={{ font: '800 28px Manrope, sans-serif', margin: '8px 0 20px' }}>{tab}</h2>

          {tab === 'Dashboard' && (
            <div className="metrics-grid">
              <div className="metric-card">
                <small>Active Products</small>
                <h2>{summary?.products ?? '—'}</h2>
              </div>
              <div className="metric-card">
                <small>Active COD Orders</small>
                <h2>{summary?.active_orders ?? '—'}</h2>
              </div>
              <div className="metric-card">
                <small>Total Orders</small>
                <h2>{summary?.orders ?? '—'}</h2>
              </div>
              <div className="metric-card">
                <small>Gross COD Value</small>
                <h2>{cash(summary?.sales)}</h2>
              </div>
            </div>
          )}

          {tab === 'Orders' && (
            <div className="panel">
              {!orders.length ? (
                <p style={{ color: 'var(--text-muted)' }}>No customer orders yet.</p>
              ) : (
                orders.map(o => (
                  <div className="admin-row" key={o.id}>
                    <div>
                      <strong>{o.code}</strong> · {o.customer_name} ({o.phone})
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {o.address}, {o.city} - {o.pin_code} · <strong>{o.delivery_slot}</strong>
                      </div>
                      {o.items?.length > 0 && (
                        <div style={{ fontSize: 12, color: '#a1a1aa', marginTop: 4 }}>
                          Items: {o.items.map(i => `${i.product_name} ×${i.qty}`).join(', ')}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <strong>{cash(o.total)}</strong>
                      <select
                        value={o.status}
                        onChange={async e => {
                          await req('/admin/orders/' + o.id, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: e.target.value })
                          });
                          setOrders(await req('/admin/orders'));
                          setSummary(await req('/admin/summary'));
                        }}
                        style={{
                          background: 'var(--surface-2)',
                          color: '#fff',
                          border: '1px solid var(--border)',
                          padding: '7px 10px',
                          borderRadius: 6
                        }}
                      >
                        {['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'Products' && (
            <>
              <ProductAdd reload={() => req('/admin/products').then(setProducts)} />
              <div className="panel" style={{ marginTop: 20 }}>
                {products.map(p => (
                  <div className="admin-row" key={p.id}>
                    <div>
                      <strong>{p.name}</strong> ({p.pack_size}) · {cash(p.price)}
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Category: {p.category} · Stock: {p.stock} {p.active ? '' : '· (Archived)'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        className="btn-outline"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        onClick={async () => {
                          await req('/admin/products/' + p.id, {
                            method: 'PATCH',
                            body: JSON.stringify({ stock: p.stock + 20 })
                          });
                          setProducts(await req('/admin/products'));
                        }}
                      >
                        +20 Stock
                      </button>
                      {p.active && (
                        <button
                          className="btn"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={async () => {
                            await req('/admin/products/' + p.id, { method: 'DELETE' });
                            setProducts(await req('/admin/products'));
                          }}
                        >
                          Archive
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function ProductAdd({ reload }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Milk',
    pack_size: '',
    price: '',
    mrp: '',
    badge: '',
    stock: '50',
    shelf_life: '',
    highlights: '',
    description: ''
  });

  async function save(e) {
    e.preventDefault();
    await req('/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : null,
        stock: Number(form.stock)
      })
    });
    setForm({
      name: '',
      category: 'Milk',
      pack_size: '',
      price: '',
      mrp: '',
      badge: '',
      stock: '50',
      shelf_life: '',
      highlights: '',
      description: ''
    });
    reload();
  }

  return (
    <form className="panel form" onSubmit={save}>
      <h3 style={{ margin: 0 }}>Add New Dairy Product</h3>
      <div className="twocol">
        <label>Product Name *<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>Category *<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
      </div>
      <div className="twocol">
        <label>Pack Size (e.g. 500 ml, 1 Litre) *<input required value={form.pack_size} onChange={e => setForm({ ...form, pack_size: e.target.value })} /></label>
        <label>Selling Price (₹) *<input type="number" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
      </div>
      <div className="twocol">
        <label>MRP (Optional strikethrough)<input type="number" value={form.mrp} onChange={e => setForm({ ...form, mrp: e.target.value })} /></label>
        <label>Initial Stock *<input type="number" required value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></label>
      </div>
      <div className="twocol">
        <label>Badge (e.g. Bestseller, Fresh Today)<input value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })} /></label>
        <label>Shelf Life (e.g. 48 Hours)<input value={form.shelf_life} onChange={e => setForm({ ...form, shelf_life: e.target.value })} /></label>
      </div>
      <label>Nutrition / Quality Highlights<input value={form.highlights} onChange={e => setForm({ ...form, highlights: e.target.value })} /></label>
      <label>Description<textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
      <button className="btn">Save Product to Storefront</button>
    </form>
  );
}

function About() {
  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 880 }}>
        <span className="eyebrow">Our Cooperative Story</span>
        <h1 style={{ font: '800 36px/1.15 Manrope, sans-serif', margin: '12px 0 16px' }}>
          Connecting Local Dairy Farmers Directly to Your Table.
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>
          RP Milk Union Ltd. was built on a straightforward promise: families deserve pure, unadulterated dairy every single morning, and dairy farmers deserve fair, transparent returns without middlemen.
        </p>
        <div className="steps-grid" style={{ marginTop: 30 }}>
          <div className="step-card">
            <div className="step-num"><Leaf size={16} /></div>
            <h3>Morning Village Collection</h3>
            <p>Milk is collected twice daily from registered village dairy societies and tested immediately at chilling centers.</p>
          </div>
          <div className="step-card">
            <div className="step-num"><ShieldCheck size={16} /></div>
            <h3>Strict Lab Testing</h3>
            <p>Every batch undergoes fat, SNF, microbiology, and purity checks before pasteurization and hygienic pouch sealing.</p>
          </div>
          <div className="step-card">
            <div className="step-num"><PackageCheck size={16} /></div>
            <h3>Zero-Preservative Freshness</h3>
            <p>We never add milk powder, preservatives, or synthetic thickeners—just real, farm-fresh dairy delivered cold.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

function Contact() {
  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 880 }}>
        <span className="eyebrow">Customer Care & FAQs</span>
        <h1 style={{ font: '800 36px/1.15 Manrope, sans-serif', margin: '12px 0 16px' }}>
          We’re Here to Help Every Morning.
        </h1>
        <div className="twocol" style={{ marginBottom: 36 }}>
          <div className="panel">
            <PhoneCall size={22} color="var(--red)" />
            <h3 style={{ margin: '10px 0 6px' }}>Customer Support Desk</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>
              Available daily from 6:00 AM to 9:00 PM for delivery updates, damaged pouch replacements, or bulk event orders.
            </p>
            <p style={{ marginTop: 12, fontWeight: 700 }}>Helpline: +91 80000 12345 (Update before launch)</p>
          </div>
          <div className="panel">
            <MapPin size={22} color="var(--red)" />
            <h3 style={{ margin: '10px 0 6px' }}>Central Chilling & Dispatch Plant</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>
              RP Milk Union Ltd., Dairy Industrial Estate. Replace with your registered union address and FSSAI license number prior to going live.
            </p>
          </div>
        </div>
        <FaqSection />
      </div>
    </main>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 12 }}>
              <div className="brand-mark">RP</div>
              <div className="brand-text">
                <span className="brand-title">RP MILK UNION <em>LTD.</em></span>
                <span className="brand-sub">PURE DAIRY · CASH ON DELIVERY</span>
              </div>
            </div>
            <p>
              Farm-collected milk, probiotic curd, soft paneer, white butter, and pure danedar ghee delivered chilled to your doorstep.
            </p>
          </div>

          <div>
            <h4>Shop Categories</h4>
            <Link to="/products">Fresh Milk</Link>
            <Link to="/products">Curd & Buttermilk</Link>
            <Link to="/products">Paneer & Cheese</Link>
            <Link to="/products">Butter & Pure Ghee</Link>
          </div>

          <div>
            <h4>Customer Care</h4>
            <Link to="/track">Track Your Order</Link>
            <Link to="/about">About Our Union</Link>
            <Link to="/contact">Delivery Slots & FAQs</Link>
            <Link to="/admin">Staff Portal</Link>
          </div>

          <div>
            <h4>Delivery Promise</h4>
            <p>Morning Slot: 6:00 AM – 8:30 AM</p>
            <p>Evening Slot: 5:00 PM – 7:30 PM</p>
            <p>Payment: 100% Cash on Delivery</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} RP Milk Union Ltd. All rights reserved.</span>
          <span>Guest Checkout · Cold-Chain Delivery · Cash on Delivery Only</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [products, setProducts] = useState(demoProducts);
  const [config, setConfig] = useState({ delivery_fee: 25, free_delivery_min: 250 });
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('rpmilk-cart') || '[]'));
  const [recentOrders, setRecentOrders] = useState(() =>
    JSON.parse(localStorage.getItem('rpmilk-recent-orders') || '[]')
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    req('/products').then(rows => {
      if (Array.isArray(rows) && rows.length) setProducts(rows);
    }).catch(() => {});
    req('/config').then(setConfig).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('rpmilk-cart', JSON.stringify(cart));
  }, [cart]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(t => (t === msg ? '' : t)), 2600);
  }

  const subtotal = cart.reduce((n, p) => n + Number(p.price) * p.qty, 0);
  const deliveryFee = subtotal === 0 || subtotal >= config.free_delivery_min ? 0 : config.delivery_fee;
  const grandTotal = subtotal + deliveryFee;

  const value = {
    cart,
    subtotal,
    deliveryFee,
    grandTotal,
    config,
    drawerOpen,
    setDrawerOpen,
    quickProduct,
    setQuickProduct,
    search,
    setSearch,
    recentOrders,
    saveRecentOrder: order => {
      const next = [{ code: order.code, phone: order.phone, total: order.total }, ...recentOrders].slice(0, 5);
      setRecentOrders(next);
      localStorage.setItem('rpmilk-recent-orders', JSON.stringify(next));
    },
    add: p => {
      setCart(c => {
        const existing = c.find(i => i.id === p.id);
        if (existing) {
          return c.map(i => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
        }
        return [...c, { ...p, qty: 1 }];
      });
      showToast(`Added ${p.name} to basket`);
    },
    qty: (id, delta) => {
      setCart(c =>
        c.map(p => (p.id === id ? { ...p, qty: p.qty + delta } : p)).filter(p => p.qty > 0)
      );
    },
    remove: id => setCart(c => c.filter(p => p.id !== id)),
    clear: () => setCart([])
  };

  return (
    <C.Provider value={value}>
      <Header />
      <CartDrawer />
      <QuickViewModal />
      <Routes>
        <Route path="/" element={<Home products={products} />} />
        <Route path="/products" element={<Products products={products} />} />
        <Route path="/product/:slug" element={<Detail products={products} />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/success" element={<Success />} />
        <Route path="/track" element={<Track />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Footer />
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} color="#22c55e" />
          <span>{toast}</span>
        </div>
      )}
    </C.Provider>
  );
}
