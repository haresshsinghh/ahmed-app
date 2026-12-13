import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'loyalty.db');
const DB_DIR = path.dirname(DB_PATH);

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const run = (sql: string, params: any[] = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.run(...params);
  } catch (e) {
    console.error(`SQL Error: ${e}\n${sql}`);
    throw e;
  }
};

const exec = (sql: string) => {
  try {
    db.exec(sql);
  } catch (e) {
    console.error(`SQL Error: ${e}`);
    throw e;
  }
};

// Create tables
exec(`
  CREATE TABLE IF NOT EXISTS shops (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    logo_url TEXT DEFAULT '',
    primary_color TEXT DEFAULT '#7c3aed',
    secondary_color TEXT DEFAULT '#3b82f6',
    accent_color TEXT DEFAULT '#a855f7',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    shop_id TEXT,
    mobile TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'shop_admin',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    total_repairs INTEGER DEFAULT 0,
    total_spent REAL DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id),
    UNIQUE(shop_id, mobile)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS repair_transactions (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL,
    mobile_brand TEXT DEFAULT '',
    mobile_model TEXT DEFAULT '',
    repair_description TEXT DEFAULT '',
    repair_charges REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    final_amount REAL DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    payment_mode TEXT DEFAULT 'cash',
    payment_status TEXT DEFAULT 'paid',
    transaction_date TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS loyalty_wallets (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    total_earned_points INTEGER DEFAULT 0,
    scratch_bonus_points INTEGER DEFAULT 0,
    redeemed_points INTEGER DEFAULT 0,
    adjusted_points INTEGER DEFAULT 0,
    available_points INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (shop_id) REFERENCES shops(id),
    UNIQUE(shop_id, customer_id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS loyalty_point_transactions (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    wallet_id TEXT NOT NULL,
    transaction_type TEXT NOT NULL,
    points INTEGER NOT NULL,
    reference_id TEXT DEFAULT '',
    reference_type TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    created_by TEXT DEFAULT '',
    FOREIGN KEY (wallet_id) REFERENCES loyalty_wallets(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS points_configurations (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    points_per_rupee REAL DEFAULT 1,
    min_amount_for_points REAL DEFAULT 0,
    rounding_rule TEXT DEFAULT 'floor',
    is_enabled INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id),
    UNIQUE(shop_id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS scratch_card_rewards (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    reward_type TEXT DEFAULT 'points',
    reward_value TEXT DEFAULT '0',
    probability REAL DEFAULT 50,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS scratch_cards (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    transaction_id TEXT NOT NULL,
    unique_code TEXT UNIQUE NOT NULL,
    reward_type TEXT DEFAULT 'points',
    reward_value TEXT DEFAULT '0',
    is_scratched INTEGER DEFAULT 0,
    scratched_at TEXT,
    is_expired INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT DEFAULT (datetime('now', '+30 days')),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS gifts (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    image_url TEXT DEFAULT '',
    required_points INTEGER DEFAULT 0,
    stock_quantity INTEGER DEFAULT -1,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS gift_redemptions (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    gift_id TEXT NOT NULL,
    points_deducted INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    admin_notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (gift_id) REFERENCES gifts(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS whatsapp_logs (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    transaction_id TEXT,
    customer_id TEXT,
    message_type TEXT DEFAULT '',
    recipient TEXT DEFAULT '',
    message_content TEXT DEFAULT '',
    status TEXT DEFAULT 'pending',
    error_message TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

exec(`
  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL,
    admin_id TEXT,
    action TEXT DEFAULT '',
    entity_type TEXT DEFAULT '',
    entity_id TEXT,
    old_values TEXT,
    new_values TEXT,
    ip_address TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
  )
`);

// Migration: Remove email columns if they exist
const shopColumns = db.prepare("PRAGMA table_info(shops)").all() as any[];
if (shopColumns.some((col: any) => col.name === "email")) {
  console.log("Migrating: Removing email column from shops...");
  db.exec("ALTER TABLE shops DROP COLUMN email");
}

const adminColumns = db.prepare("PRAGMA table_info(admin_users)").all() as any[];
if (adminColumns.some((col: any) => col.name === "email")) {
  console.log("Migrating: Removing email column from admin_users...");
  db.exec("ALTER TABLE admin_users DROP COLUMN email");
}
if (adminColumns.some((col: any) => col.name === "phone")) {
  console.log("Migrating: Removing phone column from admin_users...");
  db.exec("ALTER TABLE admin_users DROP COLUMN phone");
}

const custColumns = db.prepare("PRAGMA table_info(customers)").all() as any[];
if (custColumns.some((col: any) => col.name === "email")) {
  console.log("Migrating: Removing email column from customers...");
  db.exec("ALTER TABLE customers DROP COLUMN email");
}

// Migration: Add mobile column to admin_users if it doesn't exist
if (!adminColumns.some((col: any) => col.name === "mobile")) {
  console.log("Migrating: Adding mobile column to admin_users...");
  db.exec("ALTER TABLE admin_users ADD COLUMN mobile TEXT UNIQUE DEFAULT ''");
}

// Create indexes
exec(`CREATE INDEX IF NOT EXISTS idx_customers_shop_mobile ON customers(shop_id, mobile)`);
exec(`CREATE INDEX IF NOT EXISTS idx_transactions_shop_date ON repair_transactions(shop_id, transaction_date DESC)`);
exec(`CREATE INDEX IF NOT EXISTS idx_wallets_shop_customer ON loyalty_wallets(shop_id, customer_id)`);
exec(`CREATE INDEX IF NOT EXISTS idx_scratch_cards_shop_customer ON scratch_cards(shop_id, customer_id)`);
exec(`CREATE INDEX IF NOT EXISTS idx_scratch_cards_code ON scratch_cards(unique_code)`);
exec(`CREATE INDEX IF NOT EXISTS idx_redemptions_shop_status ON gift_redemptions(shop_id, status)`);

// Seed demo data
const shopCount = (db.prepare("SELECT COUNT(*) as cnt FROM shops").get() as any).cnt;
if (shopCount === 0) {
  console.log("Seeding demo data...");

  const shopId = 'shop_demo_001';
  const passwordHash = bcrypt.hashSync('admin123', 10);
  const passwordHashShop = bcrypt.hashSync('shop123', 10);

  run('INSERT INTO shops (id, name, address, phone) VALUES (?, ?, ?, ?)',
    [shopId, 'AtoZ Demo Shop', '123 Main Street, Mumbai', '+91 9876543210']);

  run('INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role) VALUES (?, ?, ?, ?, ?, ?)',
    ['admin_001', shopId, '+919876543210', passwordHash, 'Super Admin', 'super_admin']);

  run('INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role) VALUES (?, ?, ?, ?, ?, ?)',
    ['admin_002', shopId, '+919876543211', passwordHashShop, 'Shop Admin', 'shop_admin']);

  run('INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled) VALUES (?, ?, 1, 0, ?, 1)',
    ['config_001', shopId, 'floor']);

  // Scratch card rewards
  const rewards = [
    { id: 'reward_001', name: 'Bonus Points', description: 'Get extra bonus points on your next visit', reward_type: 'points', reward_value: '50', probability: 40 },
    { id: 'reward_002', name: 'Lucky 100', description: '100 bonus points added to your wallet', reward_type: 'points', reward_value: '100', probability: 25 },
    { id: 'reward_003', name: 'Free Screen Guard', description: 'Get a free screen guard on your next repair', reward_type: 'gift_coupon', reward_value: 'Free Screen Guard', probability: 15 },
    { id: 'reward_004', name: '10% Discount', description: 'Get 10% discount on your next repair bill', reward_type: 'gift_coupon', reward_value: '10% Off Next Repair', probability: 10 },
    { id: 'reward_005', name: 'Try Again', description: 'Better luck next time! Keep visiting.', reward_type: 'none', reward_value: 'No Reward', probability: 10 },
  ];

  for (const r of rewards) {
    run('INSERT INTO scratch_card_rewards (id, shop_id, name, description, reward_type, reward_value, probability) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [r.id, shopId, r.name, r.description, r.reward_type, r.reward_value, r.probability]);
  }

  // Demo gifts
  const gifts = [
    { id: 'gift_001', name: 'Screen Protector', description: 'Premium tempered glass screen protector', required_points: 100, stock_quantity: 50 },
    { id: 'gift_002', name: 'Phone Case', description: 'High-quality protective phone case', required_points: 200, stock_quantity: 30 },
    { id: 'gift_003', name: 'Free Diagnostics', description: 'Free device diagnostics worth Rs. 199', required_points: 50, stock_quantity: -1 },
    { id: 'gift_004', name: '10% Repair Discount', description: 'Get 10% off on any repair service', required_points: 150, stock_quantity: -1 },
    { id: 'gift_005', name: 'Charging Cable', description: 'Fast charging USB-C cable', required_points: 300, stock_quantity: 20 },
    { id: 'gift_006', name: 'Earbuds Cover', description: 'Protective cover for wireless earbuds', required_points: 80, stock_quantity: 40 },
  ];

  for (const g of gifts) {
    run('INSERT INTO gifts (id, shop_id, name, description, required_points, stock_quantity) VALUES (?, ?, ?, ?, ?, ?)',
      [g.id, shopId, g.name, g.description, g.required_points, g.stock_quantity]);
  }

  // Demo customers
  const customers = [
    { id: 'cust_001', name: 'Rahul Sharma', mobile: '9876543210', repairs: 5, spent: 4500 },
    { id: 'cust_002', name: 'Priya Patel', mobile: '8765432109', repairs: 3, spent: 2800 },
    { id: 'cust_003', name: 'Amit Kumar', mobile: '7654321098', repairs: 8, spent: 7200 },
    { id: 'cust_004', name: 'Sneha Reddy', mobile: '6543210987', repairs: 2, spent: 1500 },
    { id: 'cust_005', name: 'Vikram Singh', mobile: '5432109876', repairs: 6, spent: 5100 },
  ];

  for (const c of customers) {
    run('INSERT INTO customers (id, shop_id, name, mobile, total_repairs, total_spent) VALUES (?, ?, ?, ?, ?, ?)',
      [c.id, shopId, c.name, c.mobile, c.repairs, c.spent]);

    const walletId = `wallet_${c.id}`;
    const pointsEarned = Math.floor(c.spent);
    const scratchBonus = Math.floor(pointsEarned * 0.1);
    run('INSERT INTO loyalty_wallets (id, shop_id, customer_id, total_earned_points, scratch_bonus_points, available_points) VALUES (?, ?, ?, ?, ?, ?)',
      [walletId, shopId, c.id, pointsEarned, scratchBonus, pointsEarned + scratchBonus]);
  }

  // Demo transactions
  const transactions = [
    { id: 'txn_001', customer_id: 'cust_001', invoice: 'QF-2025-000001', brand: 'Samsung', model: 'Galaxy S21', desc: 'Screen replacement', charges: 1200, discount: 0, final: 1200, points: 1200 },
    { id: 'txn_002', customer_id: 'cust_002', invoice: 'QF-2025-000002', brand: 'Apple', model: 'iPhone 13', desc: 'Battery replacement', charges: 800, discount: 100, final: 700, points: 700 },
    { id: 'txn_003', customer_id: 'cust_003', invoice: 'QF-2025-000003', brand: 'Xiaomi', model: 'Redmi Note 12', desc: 'Charging port repair', charges: 500, discount: 0, final: 500, points: 500 },
    { id: 'txn_004', customer_id: 'cust_001', invoice: 'QF-2025-000004', brand: 'Samsung', model: 'Galaxy S21', desc: 'Back cover replacement', charges: 600, discount: 50, final: 550, points: 550 },
    { id: 'txn_005', customer_id: 'cust_004', invoice: 'QF-2025-000005', brand: 'OnePlus', model: 'Nord 3', desc: 'Display replacement', charges: 1500, discount: 0, final: 1500, points: 1500 },
    { id: 'txn_006', customer_id: 'cust_005', invoice: 'QF-2025-000006', brand: 'Apple', model: 'iPhone 12', desc: 'Speaker repair', charges: 400, discount: 0, final: 400, points: 400 },
    { id: 'txn_007', customer_id: 'cust_002', invoice: 'QF-2025-000007', brand: 'Samsung', model: 'Galaxy A54', desc: 'Camera module repair', charges: 900, discount: 0, final: 900, points: 900 },
    { id: 'txn_008', customer_id: 'cust_003', invoice: 'QF-2025-000008', brand: 'Realme', model: 'Realme 11 Pro', desc: 'Software issue fix', charges: 300, discount: 0, final: 300, points: 300 },
  ];

  for (const t of transactions) {
    run(`INSERT INTO repair_transactions (id, shop_id, customer_id, invoice_number, mobile_brand, mobile_model, repair_description, repair_charges, discount, final_amount, points_earned, payment_mode, payment_status, transaction_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'cash', 'paid', datetime('now', '-' || ? || ' days'))`,
      [t.id, shopId, t.customer_id, t.invoice, t.brand, t.model, t.desc, t.charges, t.discount, t.final, t.points, t.id.charCodeAt(7) % 30 + 1]);
  }

  // Demo scratch cards
  for (let i = 0; i < transactions.length; i++) {
    const t = transactions[i];
    const rewardType = i % 5 === 0 ? 'none' : i % 3 === 0 ? 'gift_coupon' : 'points';
    const rewardVal = i % 5 === 0 ? 'No Reward' : i % 3 === 0 ? 'Free Screen Guard' : String((i + 1) * 15);
    run(`INSERT INTO scratch_cards (id, shop_id, customer_id, transaction_id, unique_code, reward_type, reward_value, is_scratched, scratched_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days'))`,
      [`scratch_${t.id}`, shopId, t.customer_id, t.id, `SC-DEMO${String(i + 1).padStart(4, '0')}`, rewardType, rewardVal, 1, i + 1]);
  }

  console.log("Demo data seeded successfully!");
}

console.log("Database initialized at:", DB_PATH);
db.close();
