import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const p = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const sampleProducts = [
  [
    'Full Cream Farm Milk',
    'full-cream-milk',
    'Milk',
    '1 Litre',
    68,
    72,
    'Bestseller',
    'Farm-collected each dawn from union member farms, pasteurized and chilled within 2 hours to lock in natural creaminess and nutrition.',
    '6.0% Min Fat | 9.0% SNF | Homogenized & Pasteurized',
    'Refrigerate below 4°C immediately upon delivery',
    '48 Hours from packing',
    120
  ],
  [
    'Standardized Daily Milk',
    'standardized-milk',
    'Milk',
    '500 ml',
    32,
    34,
    'Fresh Today',
    'Balanced daily milk ideal for tea, coffee, breakfast cereals, and everyday family cooking.',
    '4.5% Min Fat | 8.5% SNF | Zero Preservatives',
    'Refrigerate below 4°C immediately upon delivery',
    '48 Hours from packing',
    150
  ],
  [
    'Probiotic Set Curd (Dahi)',
    'probiotic-curd',
    'Curd & Buttermilk',
    '500 g',
    45,
    50,
    'Thick & Creamy',
    'Cultured from pure union milk with active probiotic strains for a naturally thick, smooth texture and mild tang.',
    'Live Active Cultures | Rich in Calcium & Protein',
    'Keep refrigerated at 2°C - 4°C',
    '5 Days from packing',
    85
  ],
  [
    'Spiced Chaas (Buttermilk)',
    'spiced-buttermilk',
    'Curd & Buttermilk',
    '500 ml',
    25,
    28,
    'Summer Pick',
    'Refreshing churned buttermilk seasoned with roasted cumin, rock salt, ginger, and fresh curry leaves.',
    'Low Calorie | Digestive Aid | Chilled Pouch',
    'Serve chilled; keep refrigerated below 4°C',
    '4 Days from packing',
    90
  ],
  [
    'Fresh Malai Paneer',
    'fresh-malai-paneer',
    'Paneer & Cheese',
    '200 g',
    98,
    110,
    'Soft & Fresh',
    'Handcrafted cottage cheese pressed gently for melt-in-the-mouth softness in curries, tikkas, and parathas.',
    'High Protein (18g/100g) | No Citric Acid Harshness',
    'Keep refrigerated; soak in warm water 10 mins before cooking',
    '6 Days from packing',
    50
  ],
  [
    'Artisan Cheddar Block',
    'artisan-cheddar-cheese',
    'Paneer & Cheese',
    '200 g',
    195,
    220,
    '',
    'Naturally aged dairy cheddar with a rich, savory finish that melts evenly over sandwiches, pastas, and bakes.',
    '100% Real Milk Cheese | Vegetarian Rennet',
    'Keep refrigerated below 4°C; wrap tightly after opening',
    '30 Days from packing',
    35
  ],
  [
    'Table White Unsalted Butter',
    'white-unsalted-butter',
    'Butter & Ghee',
    '200 g',
    118,
    130,
    'Pure Cream',
    'Churned from fresh sweet pasteurized cream with zero added salt or artificial coloring.',
    '82% Milk Fat | Ideal for Toast, Baking & Tadka',
    'Refrigerate below 4°C',
    '21 Days from packing',
    45
  ],
  [
    'Traditional Danedar Pure Ghee',
    'danedar-pure-ghee',
    'Butter & Ghee',
    '500 ml',
    445,
    490,
    'Union Gold',
    'Slow-simmered cultured butterfat with a rich golden aroma and classic granular (danedar) texture.',
    '99.7% Pure Milk Fat | Vitamin A, D, E & K Rich',
    'Store in a cool, dry place away from direct sunlight',
    '6 Months from packing',
    40
  ]
];

try {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 14) {
    throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (14+ chars)');
  }

  const h = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  await p.query(
    'INSERT INTO admins(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash',
    [process.env.ADMIN_EMAIL.toLowerCase(), h]
  );

  for (const x of sampleProducts) {
    await p.query(
      `INSERT INTO products(name,slug,category,pack_size,price,mrp,badge,description,highlights,storage_info,shelf_life,stock)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT(slug) DO NOTHING`,
      x
    );
  }
  console.log('Admin and sample products seeded');
} finally {
  await p.end();
}
