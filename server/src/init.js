import 'dotenv/config';
import pg from 'pg';

const p = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  await p.query(`
    CREATE TABLE IF NOT EXISTS admins(
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products(
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'Dairy',
      pack_size TEXT DEFAULT '',
      price NUMERIC(10,2) NOT NULL CHECK(price >= 0),
      mrp NUMERIC(10,2) DEFAULT NULL,
      badge TEXT DEFAULT '',
      highlights TEXT DEFAULT '',
      storage_info TEXT DEFAULT 'Keep refrigerated at 4°C or below',
      shelf_life TEXT DEFAULT '',
      stock INT NOT NULL DEFAULT 0 CHECK(stock >= 0),
      image_url TEXT DEFAULT '',
      active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    ALTER TABLE products ADD COLUMN IF NOT EXISTS mrp NUMERIC(10,2) DEFAULT NULL;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS badge TEXT DEFAULT '';
    ALTER TABLE products ADD COLUMN IF NOT EXISTS highlights TEXT DEFAULT '';
    ALTER TABLE products ADD COLUMN IF NOT EXISTS storage_info TEXT DEFAULT 'Keep refrigerated at 4°C or below';
    ALTER TABLE products ADD COLUMN IF NOT EXISTS shelf_life TEXT DEFAULT '';

    CREATE TABLE IF NOT EXISTS orders(
      id BIGSERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      landmark TEXT DEFAULT '',
      city TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      delivery_slot TEXT DEFAULT 'Morning (6:00 AM - 8:30 AM)',
      notes TEXT DEFAULT '',
      subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
      delivery_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
      total NUMERIC(10,2) NOT NULL,
      payment_method TEXT DEFAULT 'COD' CHECK(payment_method = 'COD'),
      payment_status TEXT DEFAULT 'PENDING',
      status TEXT DEFAULT 'PLACED',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS landmark TEXT DEFAULT '';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_slot TEXT DEFAULT 'Morning (6:00 AM - 8:30 AM)';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal NUMERIC(10,2) NOT NULL DEFAULT 0;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(10,2) NOT NULL DEFAULT 0;

    CREATE TABLE IF NOT EXISTS order_items(
      id BIGSERIAL PRIMARY KEY,
      order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
      product_id INT REFERENCES products(id),
      product_name TEXT NOT NULL,
      pack_size TEXT DEFAULT '',
      qty INT NOT NULL,
      unit_price NUMERIC(10,2) NOT NULL
    );

    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS pack_size TEXT DEFAULT '';
  `);
  console.log('Schema ready');
} finally {
  await p.end();
}
