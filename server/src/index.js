import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const app = express();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw Error('JWT_SECRET must be 32+ chars');
}

const DELIVERY_FEE = Math.max(0, Number(process.env.DELIVERY_FEE ?? 25));
const FREE_DELIVERY_MIN = Math.max(0, Number(process.env.FREE_DELIVERY_MIN ?? 250));

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api/admin/login', rateLimit({ windowMs: 900000, limit: 8 }));

const cookie = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: 'strict',
  path: '/',
  maxAge: 28800000
};

const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.cookies.rp_admin, process.env.JWT_SECRET);
    next();
  } catch {
    res.clearCookie('rp_admin', cookie);
    res.status(401).json({ error: 'Admin sign-in required' });
  }
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

app.get('/api/health', (q, s) => s.json({ ok: true }));

app.get('/api/config', (q, s) => {
  s.json({
    delivery_fee: DELIVERY_FEE,
    free_delivery_min: FREE_DELIVERY_MIN,
    payment_mode: 'COD'
  });
});

app.get('/api/products', async (q, s) => {
  try {
    const r = await pool.query(
      `SELECT id, name, slug, description, category, pack_size,
              price::float, mrp::float, badge, highlights, storage_info, shelf_life,
              stock, image_url
       FROM products
       WHERE active = TRUE
       ORDER BY category, id ASC`
    );
    s.json(r.rows);
  } catch {
    s.status(500).json({ error: 'Unable to load products' });
  }
});

app.post('/api/orders', async (q, s) => {
  const d = q.body || {};
  const cleanPhone = String(d.phone || '').replace(/\D/g, '');
  if (
    !d.customer_name ||
    String(d.customer_name).trim().length < 2 ||
    cleanPhone.length < 10 ||
    !d.address ||
    String(d.address).trim().length < 6 ||
    !d.city ||
    !/^\d{6}$/.test(String(d.pin_code || '').trim()) ||
    !Array.isArray(d.items) ||
    !d.items.length
  ) {
    return s.status(400).json({ error: 'Please complete all required delivery details properly.' });
  }

  const allowedSlots = [
    'Morning (6:00 AM - 8:30 AM)',
    'Evening (5:00 PM - 7:30 PM)'
  ];
  const deliverySlot = allowedSlots.includes(d.delivery_slot)
    ? d.delivery_slot
    : allowedSlots[0];

  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    let subtotal = 0;
    const lines = [];

    for (const i of d.items) {
      if (!Number.isInteger(i.product_id) || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 50) {
        throw Error('Invalid cart quantity');
      }
      const r = await c.query('SELECT * FROM products WHERE id=$1 AND active FOR UPDATE', [i.product_id]);
      if (!r.rowCount || r.rows[0].stock < i.quantity) {
        throw Error(`${r.rows[0]?.name || 'A product'} is out of stock or has insufficient quantity.`);
      }
      const p = r.rows[0];
      subtotal += Number(p.price) * i.quantity;
      lines.push({ p, qty: i.quantity });
    }

    const deliveryFee = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
    const total = subtotal + deliveryFee;
    const code = 'RPM-' + Date.now().toString().slice(-7);

    const o = (
      await c.query(
        `INSERT INTO orders(code, customer_name, phone, address, landmark, city, pin_code, delivery_slot, notes, subtotal, delivery_fee, total)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         RETURNING id, code, customer_name, phone, address, landmark, city, pin_code, delivery_slot, subtotal::float, delivery_fee::float, total::float, status, created_at`,
        [
          code,
          String(d.customer_name).trim().slice(0, 100),
          cleanPhone.slice(-10),
          String(d.address).trim().slice(0, 500),
          String(d.landmark || '').trim().slice(0, 200),
          String(d.city).trim().slice(0, 100),
          String(d.pin_code).trim(),
          deliverySlot,
          String(d.notes || '').trim().slice(0, 300),
          subtotal,
          deliveryFee,
          total
        ]
      )
    ).rows[0];

    for (const l of lines) {
      await c.query(
        'INSERT INTO order_items(order_id, product_id, product_name, pack_size, qty, unit_price) VALUES($1,$2,$3,$4,$5,$6)',
        [o.id, l.p.id, l.p.name, l.p.pack_size || '', l.qty, l.p.price]
      );
      await c.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [l.qty, l.p.id]);
    }

    await c.query('COMMIT');
    s.status(201).json({
      ...o,
      items: lines.map(l => ({
        product_name: l.p.name,
        pack_size: l.p.pack_size,
        qty: l.qty,
        unit_price: Number(l.p.price)
      })),
      payment_method: 'COD',
      message: 'Order placed successfully. Pay cash on delivery.'
    });
  } catch (e) {
    await c.query('ROLLBACK');
    s.status(409).json({ error: e.message || 'Could not place order' });
  } finally {
    c.release();
  }
});

app.get('/api/orders/track/:code', async (q, s) => {
  try {
    const cleanPhone = String(q.query.phone || '').replace(/\D/g, '').slice(-10);
    const cleanCode = String(q.params.code || '').trim().toUpperCase();
    const r = await pool.query(
      `SELECT id, code, customer_name, address, landmark, city, pin_code, delivery_slot,
              subtotal::float, delivery_fee::float, total::float, status, payment_status, created_at
       FROM orders
       WHERE UPPER(code) = $1 AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 10) = $2`,
      [cleanCode, cleanPhone]
    );
    if (!r.rowCount) {
      return s.status(404).json({ error: 'Order not found. Please check your Order ID and 10-digit mobile number.' });
    }
    const order = r.rows[0];
    const items = await pool.query(
      'SELECT product_name, pack_size, qty, unit_price::float FROM order_items WHERE order_id = $1',
      [order.id]
    );
    s.json({ ...order, items: items.rows });
  } catch {
    s.status(500).json({ error: 'Tracking unavailable' });
  }
});

app.post('/api/admin/login', async (q, s) => {
  try {
    const r = await pool.query('SELECT * FROM admins WHERE email=$1', [String(q.body.email || '').toLowerCase()]);
    if (!r.rowCount || !(await bcrypt.compare(String(q.body.password || ''), r.rows[0].password_hash))) {
      return s.status(401).json({ error: 'Invalid credentials' });
    }
    s.cookie(
      'rp_admin',
      jwt.sign({ id: r.rows[0].id, email: r.rows[0].email }, process.env.JWT_SECRET, { expiresIn: '8h' }),
      cookie
    );
    s.json({ email: r.rows[0].email });
  } catch {
    s.status(500).json({ error: 'Sign-in failed' });
  }
});

app.post('/api/admin/logout', auth, (q, s) => {
  s.clearCookie('rp_admin', { ...cookie, maxAge: undefined });
  s.json({ ok: true });
});

app.get('/api/admin/me', auth, (q, s) => s.json({ email: q.user.email }));

app.get('/api/admin/summary', auth, async (q, s) => {
  const [a, b, c] = await Promise.all([
    pool.query('SELECT COUNT(*)::int n FROM products WHERE active=TRUE'),
    pool.query("SELECT COUNT(*)::int n, COALESCE(SUM(total),0)::float sales FROM orders WHERE status != 'CANCELLED'"),
    pool.query("SELECT COUNT(*)::int pending FROM orders WHERE status IN ('PLACED','CONFIRMED','PACKED','OUT_FOR_DELIVERY')")
  ]);
  s.json({
    products: a.rows[0].n,
    orders: b.rows[0].n,
    sales: b.rows[0].sales,
    active_orders: c.rows[0].pending
  });
});

app.get('/api/admin/products', auth, async (q, s) => {
  s.json((await pool.query('SELECT * FROM products ORDER BY active DESC, id DESC')).rows);
});

app.post('/api/admin/products', auth, async (q, s) => {
  const d = q.body || {};
  if (!d.name || !d.pack_size || !d.category || Number(d.price) <= 0 || !Number.isInteger(Number(d.stock)) || Number(d.stock) < 0) {
    return s.status(400).json({ error: 'Check product fields' });
  }
  try {
    const mrpVal = d.mrp && Number(d.mrp) > Number(d.price) ? Number(d.mrp) : null;
    const r = await pool.query(
      `INSERT INTO products(name, slug, description, category, pack_size, price, mrp, badge, highlights, storage_info, shelf_life, stock, image_url)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING *`,
      [
        d.name,
        slug(d.name) + '-' + Date.now().toString().slice(-4),
        d.description || '',
        d.category,
        d.pack_size,
        Number(d.price),
        mrpVal,
        d.badge || '',
        d.highlights || '',
        d.storage_info || 'Keep refrigerated at 4°C or below',
        d.shelf_life || '',
        Number(d.stock),
        d.image_url || ''
      ]
    );
    s.status(201).json(r.rows[0]);
  } catch {
    s.status(400).json({ error: 'Could not save product' });
  }
});

app.patch('/api/admin/products/:id', auth, async (q, s) => {
  const stock = Number(q.body?.stock);
  if (!Number.isInteger(stock) || stock < 0) {
    return s.status(400).json({ error: 'Invalid stock value' });
  }
  const r = await pool.query('UPDATE products SET stock=$1 WHERE id=$2 RETURNING *', [stock, q.params.id]);
  if (!r.rowCount) return s.status(404).json({ error: 'Product not found' });
  s.json(r.rows[0]);
});

app.delete('/api/admin/products/:id', auth, async (q, s) => {
  await pool.query('UPDATE products SET active=false WHERE id=$1', [q.params.id]);
  s.json({ ok: true });
});

app.get('/api/admin/orders', auth, async (q, s) => {
  const orders = (await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 300')).rows;
  if (!orders.length) return s.json([]);
  const ids = orders.map(o => o.id);
  const items = (await pool.query('SELECT * FROM order_items WHERE order_id = ANY($1::bigint[])', [ids])).rows;
  const map = {};
  for (const it of items) {
    (map[it.order_id] ||= []).push(it);
  }
  s.json(orders.map(o => ({ ...o, items: map[o.id] || [] })));
});

app.patch('/api/admin/orders/:id', auth, async (q, s) => {
  const allowed = ['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
  if (!allowed.includes(q.body.status)) {
    return s.status(400).json({ error: 'Invalid status' });
  }
  const payStatus = q.body.status === 'DELIVERED' ? 'COLLECTED' : q.body.status === 'CANCELLED' ? 'CANCELLED' : 'PENDING';
  const r = await pool.query(
    'UPDATE orders SET status=$1, payment_status=$2 WHERE id=$3 RETURNING *',
    [q.body.status, payStatus, q.params.id]
  );
  if (!r.rowCount) return s.status(404).json({ error: 'Order not found' });
  s.json(r.rows[0]);
});

app.listen(process.env.PORT || 4000, () => console.log('RP Milk Union API ready'));
