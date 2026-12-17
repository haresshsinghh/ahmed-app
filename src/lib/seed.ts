import { Pool } from 'pg';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

// Load .env.local / .env manually (tsx doesn't auto-load them like Next.js does)
function loadEnvFiles() {
  for (const file of ['.env.local', '.env']) {
    try {
      const txt = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
      for (const line of txt.split('\n')) {
        const m = line.match(/^\s*([A-Z0-9_]+)=(.*)\s*$/);
        if (m && process.env[m[1]] === undefined) {
          process.env[m[1]] = m[2];
        }
      }
    } catch {
      /* file missing — fine */
    }
  }
}
loadEnvFiles();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env.local (see .env.example).');
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL });

async function main() {
  console.log('Seeding Guppshup Loyalty in Postgres...');

  // ============ Schema (idempotent) ============
  await pool.query(`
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
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      shop_id TEXT,
      mobile TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'shop_admin',
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_users_mobile ON admin_users(mobile);

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      total_repairs INTEGER DEFAULT 0,
      total_spent REAL DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id),
      UNIQUE(shop_id, mobile)
    );
    CREATE INDEX IF NOT EXISTS idx_customers_shop_mobile ON customers(shop_id, mobile);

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
      transaction_date TIMESTAMPTZ DEFAULT now(),
      created_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
    CREATE INDEX IF NOT EXISTS idx_transactions_shop_date ON repair_transactions(shop_id, transaction_date DESC);

    CREATE TABLE IF NOT EXISTS loyalty_wallets (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      total_earned_points INTEGER DEFAULT 0,
      scratch_bonus_points INTEGER DEFAULT 0,
      redeemed_points INTEGER DEFAULT 0,
      adjusted_points INTEGER DEFAULT 0,
      available_points INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id),
      UNIQUE(shop_id, customer_id)
    );
    CREATE INDEX IF NOT EXISTS idx_wallets_shop_customer ON loyalty_wallets(shop_id, customer_id);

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
      created_at TIMESTAMPTZ DEFAULT now(),
      created_by TEXT DEFAULT '',
      FOREIGN KEY (wallet_id) REFERENCES loyalty_wallets(id)
    );

    CREATE TABLE IF NOT EXISTS points_configurations (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL UNIQUE,
      points_per_rupee REAL DEFAULT 1,
      min_amount_for_points REAL DEFAULT 0,
      rounding_rule TEXT DEFAULT 'floor',
      is_enabled INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );

    CREATE TABLE IF NOT EXISTS scratch_card_rewards (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      reward_type TEXT DEFAULT 'points',
      reward_value TEXT DEFAULT '0',
      probability REAL DEFAULT 50,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );

    CREATE TABLE IF NOT EXISTS scratch_cards (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      transaction_id TEXT NOT NULL,
      unique_code TEXT UNIQUE NOT NULL,
      reward_type TEXT DEFAULT 'points',
      reward_value TEXT DEFAULT '0',
      is_scratched INTEGER DEFAULT 0,
      scratched_at TIMESTAMPTZ,
      is_expired INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT now(),
      expires_at TIMESTAMPTZ DEFAULT now() + interval '30 days',
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
    CREATE INDEX IF NOT EXISTS idx_scratch_cards_shop_customer ON scratch_cards(shop_id, customer_id);
    CREATE INDEX IF NOT EXISTS idx_scratch_cards_code ON scratch_cards(unique_code);

    CREATE TABLE IF NOT EXISTS gifts (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      required_points INTEGER DEFAULT 0,
      stock_quantity INTEGER DEFAULT -1,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );

    CREATE TABLE IF NOT EXISTS gift_redemptions (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      gift_id TEXT NOT NULL,
      points_deducted INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      admin_notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (gift_id) REFERENCES gifts(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
    CREATE INDEX IF NOT EXISTS idx_redemptions_shop_status ON gift_redemptions(shop_id, status);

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
      created_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );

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
      created_at TIMESTAMPTZ DEFAULT now(),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
  `);
  console.log('Schema ready.');

  // ============ Schema extensions (idempotent, safe on existing DBs) ============
  // Customer levels + referral + WhatsApp notification settings
  await pool.query(`
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS silver_min_spend REAL DEFAULT 5000;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS gold_min_spend REAL DEFAULT 20000;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS silver_bonus_percent REAL DEFAULT 10;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS gold_bonus_percent REAL DEFAULT 20;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS whatsapp_enabled INTEGER DEFAULT 1;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS low_points_threshold INTEGER DEFAULT 50;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS referral_enabled INTEGER DEFAULT 1;
    ALTER TABLE points_configurations ADD COLUMN IF NOT EXISTS referral_points INTEGER DEFAULT 100;
  `);

  // ChatPilot (WhatsApp Business API) integration — har shop apni apni
  // ChatPilot organization ki API key + WhatsApp number (channel) store kare.
  // Messages is shop ke apne number se bheje jaate hain.
  await pool.query(`
    ALTER TABLE shops ADD COLUMN IF NOT EXISTS chatpilot_api_key TEXT DEFAULT '';
    ALTER TABLE shops ADD COLUMN IF NOT EXISTS chatpilot_channel_id TEXT DEFAULT '';
  `);

  // Referral program: one row per (shop, referrer, referred mobile)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      referrer_customer_id TEXT NOT NULL,
      referred_customer_id TEXT,
      referred_mobile TEXT DEFAULT '',
      status TEXT DEFAULT 'rewarded',
      reward_points INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now(),
      UNIQUE(shop_id, referrer_customer_id, referred_mobile),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    );
    CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(shop_id, referrer_customer_id);
  `);
  console.log('Schema extensions ready.');

  // ============ Seed demo data (only when shops table is empty) ============
  const shopCount = (await pool.query('SELECT COUNT(*)::int AS cnt FROM shops')).rows[0].cnt as number;
  if (shopCount === 0) {
    console.log('Seeding demo data...');

    const shopId = 'shop_demo_001';
    const passwordHash = bcrypt.hashSync('admin123', 10);
    const passwordHashShop = bcrypt.hashSync('shop123', 10);

    await pool.query(
      'INSERT INTO shops (id, name, address, phone) VALUES ($1, $2, $3, $4)',
      [shopId, 'Guppshup Demo Business', '123 Main Street, Mumbai', '+91 9876543210']
    );

    await pool.query(
      'INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role) VALUES ($1, $2, $3, $4, $5, $6)',
      ['admin_001', shopId, '+919876543210', passwordHash, 'Super Admin', 'super_admin']
    );
    await pool.query(
      'INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role) VALUES ($1, $2, $3, $4, $5, $6)',
      ['admin_002', shopId, '+919876543211', passwordHashShop, 'Shop Admin', 'shop_admin']
    );

    await pool.query(
      'INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled) VALUES ($1, $2, 1, 0, $3, 1)',
      ['config_001', shopId, 'floor']
    );

    const rewards = [
      { id: 'reward_001', name: 'Bonus Points', description: 'Get extra bonus points on your next visit', reward_type: 'points', reward_value: '50', probability: 40 },
      { id: 'reward_002', name: 'Lucky 100', description: '100 bonus points added to your wallet', reward_type: 'points', reward_value: '100', probability: 25 },
      { id: 'reward_003', name: 'Free Gift Card', description: 'Get a free gift card on your next visit', reward_type: 'gift_coupon', reward_value: 'Free Gift Card', probability: 15 },
      { id: 'reward_004', name: '10% Discount', description: 'Get 10% discount on your next bill', reward_type: 'gift_coupon', reward_value: '10% Off Next Visit', probability: 10 },
      { id: 'reward_005', name: 'Try Again', description: 'Better luck next time! Keep visiting.', reward_type: 'none', reward_value: 'No Reward', probability: 10 },
    ];

    for (const r of rewards) {
      await pool.query(
        'INSERT INTO scratch_card_rewards (id, shop_id, name, description, reward_type, reward_value, probability) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [r.id, shopId, r.name, r.description, r.reward_type, r.reward_value, r.probability]
      );
    }

    const gifts = [
      { id: 'gift_001', name: 'Screen Protector', description: 'Premium tempered glass screen protector', required_points: 100, stock_quantity: 50 },
      { id: 'gift_002', name: 'Phone Case', description: 'High-quality protective phone case', required_points: 200, stock_quantity: 30 },
      { id: 'gift_003', name: 'Free Diagnostics', description: 'Free device diagnostics worth Rs. 199', required_points: 50, stock_quantity: -1 },
      { id: 'gift_004', name: '10% Repair Discount', description: 'Get 10% off on any repair service', required_points: 150, stock_quantity: -1 },
      { id: 'gift_005', name: 'Charging Cable', description: 'Fast charging USB-C cable', required_points: 300, stock_quantity: 20 },
      { id: 'gift_006', name: 'Earbuds Cover', description: 'Protective cover for wireless earbuds', required_points: 80, stock_quantity: 40 },
    ];

    for (const g of gifts) {
      await pool.query(
        'INSERT INTO gifts (id, shop_id, name, description, required_points, stock_quantity) VALUES ($1, $2, $3, $4, $5, $6)',
        [g.id, shopId, g.name, g.description, g.required_points, g.stock_quantity]
      );
    }

    const customers = [
      { id: 'cust_001', name: 'Rahul Sharma', mobile: '9876543210', repairs: 5, spent: 4500 },
      { id: 'cust_002', name: 'Priya Patel', mobile: '8765432109', repairs: 3, spent: 2800 },
      { id: 'cust_003', name: 'Amit Kumar', mobile: '7654321098', repairs: 8, spent: 7200 },
      { id: 'cust_004', name: 'Sneha Reddy', mobile: '6543210987', repairs: 2, spent: 1500 },
      { id: 'cust_005', name: 'Vikram Singh', mobile: '5432109876', repairs: 6, spent: 5100 },
    ];

    for (const c of customers) {
      await pool.query(
        'INSERT INTO customers (id, shop_id, name, mobile, total_repairs, total_spent) VALUES ($1, $2, $3, $4, $5, $6)',
        [c.id, shopId, c.name, c.mobile, c.repairs, c.spent]
      );

      const walletId = `wallet_${c.id}`;
      const pointsEarned = Math.floor(c.spent);
      const scratchBonus = Math.floor(pointsEarned * 0.1);
      await pool.query(
        'INSERT INTO loyalty_wallets (id, shop_id, customer_id, total_earned_points, scratch_bonus_points, available_points) VALUES ($1, $2, $3, $4, $5, $6)',
        [walletId, shopId, c.id, pointsEarned, scratchBonus, pointsEarned + scratchBonus]
      );
    }

    const transactions = [
      { id: 'txn_001', customer_id: 'cust_001', invoice: 'GX-2025-000001', brand: 'Samsung', model: 'Galaxy S21', desc: 'Screen replacement', charges: 1200, discount: 0, final: 1200, points: 1200 },
      { id: 'txn_002', customer_id: 'cust_002', invoice: 'GX-2025-000002', brand: 'Apple', model: 'iPhone 13', desc: 'Battery replacement', charges: 800, discount: 100, final: 700, points: 700 },
      { id: 'txn_003', customer_id: 'cust_003', invoice: 'GX-2025-000003', brand: 'Xiaomi', model: 'Redmi Note 12', desc: 'Charging port repair', charges: 500, discount: 0, final: 500, points: 500 },
      { id: 'txn_004', customer_id: 'cust_001', invoice: 'GX-2025-000004', brand: 'Samsung', model: 'Galaxy S21', desc: 'Back cover replacement', charges: 600, discount: 50, final: 550, points: 550 },
      { id: 'txn_005', customer_id: 'cust_004', invoice: 'GX-2025-000005', brand: 'OnePlus', model: 'Nord 3', desc: 'Display replacement', charges: 1500, discount: 0, final: 1500, points: 1500 },
      { id: 'txn_006', customer_id: 'cust_005', invoice: 'GX-2025-000006', brand: 'Apple', model: 'iPhone 12', desc: 'Speaker repair', charges: 400, discount: 0, final: 400, points: 400 },
      { id: 'txn_007', customer_id: 'cust_002', invoice: 'GX-2025-000007', brand: 'Samsung', model: 'Galaxy A54', desc: 'Camera module repair', charges: 900, discount: 0, final: 900, points: 900 },
      { id: 'txn_008', customer_id: 'cust_003', invoice: 'GX-2025-000008', brand: 'Realme', model: 'Realme 11 Pro', desc: 'Software issue fix', charges: 300, discount: 0, final: 300, points: 300 },
    ];

    for (const t of transactions) {
      await pool.query(
        `INSERT INTO repair_transactions (id, shop_id, customer_id, invoice_number, mobile_brand, mobile_model, repair_description, repair_charges, discount, final_amount, points_earned, payment_mode, payment_status, transaction_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'cash', 'paid', now() - make_interval(days => $12::int))`,
        [t.id, shopId, t.customer_id, t.invoice, t.brand, t.model, t.desc, t.charges, t.discount, t.final, t.points, t.id.charCodeAt(7) % 30 + 1]
      );
    }

    // Demo scratch cards
    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i];
      const rewardType = i % 5 === 0 ? 'none' : i % 3 === 0 ? 'gift_coupon' : 'points';
      const rewardVal = i % 5 === 0 ? 'No Reward' : i % 3 === 0 ? 'Free Screen Guard' : String((i + 1) * 15);
      await pool.query(
        `INSERT INTO scratch_cards (id, shop_id, customer_id, transaction_id, unique_code, reward_type, reward_value, is_scratched, scratched_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 1, now() - make_interval(days => $8::int))`,
        [`scratch_${t.id}`, shopId, t.customer_id, t.id, `SC-DEMO${String(i + 1).padStart(4, '0')}`, rewardType, rewardVal, i + 1]
      );
    }

    console.log('Demo data seeded successfully!');
  } else {
    console.log('Database already has data — skipping demo seed (schema still ensured).');
  }

  // ============ Always ensure the owner super-admin exists ============
  // +918452084924 / admin123 (super_admin)
  const existingOwner = await pool.query(
    "SELECT id FROM admin_users WHERE mobile = '+918452084924'"
  );
  if (existingOwner.rows.length === 0) {
    // Make sure a shop to attach the owner to exists
    let shopRow = (await pool.query("SELECT id FROM shops LIMIT 1")).rows[0];
    if (!shopRow) {
      await pool.query(
        "INSERT INTO shops (id, name, address, phone) VALUES ('shop_demo_001', 'Guppshup Demo Business', '123 Main Street, Mumbai', '+91 9876543210') ON CONFLICT (id) DO NOTHING"
      );
      shopRow = { id: 'shop_demo_001' };
    }
    await pool.query(
      'INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role, is_active) VALUES ($1, $2, $3, $4, $5, $6, 1) ON CONFLICT (mobile) DO NOTHING',
      ['admin_owner', shopRow.id, '+918452084924', bcrypt.hashSync('admin123', 10), 'Super Admin', 'super_admin']
    );
    console.log('Owner super-admin (+918452084924) ensured.');
  } else {
    console.log('Owner super-admin already exists.');
  }

  const admins = await pool.query('SELECT mobile, role FROM admin_users ORDER BY mobile');
  console.log('\nAdmin users:');
  admins.rows.forEach((r: any) => console.log(`  ${r.mobile}  (${r.role})`));

  await pool.end();
  console.log('\nDone.');
}

main().catch(async (e) => {
  console.error('Seed failed:', e);
  await pool.end();
  process.exit(1);
});
