/**
 * One-time migration: copy all rows from SQLite (data/loyalty.db) to
 * PostgreSQL (atolz_loyalty). Safe to re-run — upserts by primary key.
 *
 * Run:  npx tsx scripts/migrate-to-postgres.ts
 */
import Database from 'better-sqlite3';
import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

// ---- load DATABASE_URL from .env.local (Next loads it, a plain script won't) ----
function loadDatabaseUrl(): string {
  const candidates = [
    process.env.DATABASE_URL,
    ...('.env.local .env').split(' ').map((f) => {
      try {
        const txt = fs.readFileSync(path.join(process.cwd(), f), 'utf8');
        return txt.split('\n').find((l) => l.startsWith('DATABASE_URL='))?.slice('DATABASE_URL='.length).trim();
      } catch {
        return undefined;
      }
    }),
  ].filter(Boolean) as string[];
  const url = candidates[0];
  if (!url) {
    console.error('No DATABASE_URL found in environment or .env.local');
    process.exit(1);
  }
  return url;
}

const TABLES = [
  'shops',
  'admin_users',
  'customers',
  'loyalty_wallets',
  'repair_transactions',
  'loyalty_point_transactions',
  'points_configurations',
  'scratch_card_rewards',
  'scratch_cards',
  'gifts',
  'gift_redemptions',
  'whatsapp_logs',
  'audit_logs',
];

// Columns that exist in BOTH SQLite (post-migration) and the Postgres schema.
const PG_COLUMNS: Record<string, string[]> = {
  shops: ['id', 'name', 'address', 'phone', 'logo_url', 'primary_color', 'secondary_color', 'accent_color', 'is_active', 'created_at', 'updated_at'],
  admin_users: ['id', 'shop_id', 'mobile', 'password_hash', 'name', 'role', 'is_active', 'created_at', 'updated_at'],
  customers: ['id', 'shop_id', 'name', 'mobile', 'total_repairs', 'total_spent', 'is_active', 'created_at', 'updated_at'],
  loyalty_wallets: ['id', 'shop_id', 'customer_id', 'total_earned_points', 'scratch_bonus_points', 'redeemed_points', 'adjusted_points', 'available_points', 'created_at', 'updated_at'],
  repair_transactions: ['id', 'shop_id', 'customer_id', 'invoice_number', 'mobile_brand', 'mobile_model', 'repair_description', 'repair_charges', 'discount', 'final_amount', 'points_earned', 'payment_mode', 'payment_status', 'transaction_date', 'created_at'],
  loyalty_point_transactions: ['id', 'shop_id', 'customer_id', 'wallet_id', 'transaction_type', 'points', 'reference_id', 'reference_type', 'notes', 'created_at', 'created_by'],
  points_configurations: ['id', 'shop_id', 'points_per_rupee', 'min_amount_for_points', 'rounding_rule', 'is_enabled', 'created_at', 'updated_at'],
  scratch_card_rewards: ['id', 'shop_id', 'name', 'description', 'reward_type', 'reward_value', 'probability', 'is_active', 'created_at'],
  scratch_cards: ['id', 'shop_id', 'customer_id', 'transaction_id', 'unique_code', 'reward_type', 'reward_value', 'is_scratched', 'scratched_at', 'is_expired', 'created_at', 'expires_at'],
  gifts: ['id', 'shop_id', 'name', 'description', 'image_url', 'required_points', 'stock_quantity', 'is_active', 'created_at', 'updated_at'],
  gift_redemptions: ['id', 'shop_id', 'customer_id', 'gift_id', 'points_deducted', 'status', 'admin_notes', 'created_at', 'updated_at'],
  whatsapp_logs: ['id', 'shop_id', 'transaction_id', 'customer_id', 'message_type', 'recipient', 'message_content', 'status', 'error_message', 'created_at'],
  audit_logs: ['id', 'shop_id', 'admin_id', 'action', 'entity_type', 'entity_id', 'old_values', 'new_values', 'ip_address', 'created_at'],
};

async function main() {
  const sqlite = new Database(path.join(process.cwd(), 'data', 'loyalty.db'), { readonly: true });
  const pool = new Pool({ connectionString: loadDatabaseUrl() });

  // Verify Postgres schema exists
  const check = await pool.query("SELECT to_regclass('public.shops') AS r");
  if (!check.rows[0].r) {
    console.error('Postgres schema not found — run schema creation first');
    process.exit(1);
  }

  for (const table of TABLES) {
    // Introspect the actual SQLite schema and intersect with the Postgres columns,
    // so both legacy (email/phone-based admin_users) and current SQLite dumps work.
    const sqliteCols = (sqlite.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
    const cols = PG_COLUMNS[table].filter((c) => sqliteCols.includes(c));

    if (table === 'admin_users' && !sqliteCols.includes('mobile')) {
      console.log('admin_users: legacy schema (no mobile column) — skipping; seed.ts already created the mobile-based admins');
      continue;
    }
    if (cols.length === 0) {
      console.warn(`${table}: no shared columns between SQLite and Postgres — skipped`);
      continue;
    }

    const colList = cols.join(', ');
    const rows = sqlite.prepare(`SELECT ${colList} FROM ${table}`).all() as any[];
    console.log(`${table}: ${rows.length} rows`);

    if (rows.length === 0) continue;

    const placeholders = cols.map((c, i) => `$${i + 1}`).join(', ');
    const updates = cols
      .filter((c) => c !== 'id')
      .map((c) => `"${c}" = EXCLUDED."${c}"`)
      .join(', ');
    const sql = `
      INSERT INTO ${table} (${colList})
      VALUES (${placeholders})
      ON CONFLICT (id) DO UPDATE SET ${updates}
    `;

    for (const row of rows) {
      const params = cols.map((c) => row[c] ?? null);
      await pool.query(sql, params);
    }
  }

  console.log('\nMigration complete.');
  const admin = await pool.query('SELECT mobile, role FROM admin_users ORDER BY mobile');
  console.log('Postgres admin_users:');
  admin.rows.forEach((r: any) => console.log(`  ${r.mobile}  (${r.role})`));

  sqlite.close();
  await pool.end();
}

main().catch((e) => {
  console.error('Migration failed:', e);
  process.exit(1);
});
