import { Pool, type PoolClient } from 'pg';

// PostgreSQL connection.
// Prefer DATABASE_URL from the environment (see .env.example / .env.local);
// fall back to the local production server on this host.
//
// The pool is cached on globalThis in development so Turbopack HMR re-evaluations
// of this module don't leak connection pools.
const globalForPg = globalThis as unknown as { pgPool?: Pool };
const pool: Pool = (() => {
  if (process.env.NODE_ENV === 'development' && globalForPg.pgPool) {
    return globalForPg.pgPool;
  }
  const p = new Pool({
    connectionString:
      process.env.DATABASE_URL ||
      `postgres://atolz:${process.env.PG_PASSWORD || 'atolz_pw_change_me'}@127.0.0.1:5432/atolz_loyalty`,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
  p.on('error', (err) => {
    console.error('Unexpected error on idle Postgres client:', err.message);
  });
  globalForPg.pgPool = p;
  return p;
})();

/**
 * Thin compatibility layer over pg so existing call sites keep working:
 *
 *   const row = await db.prepare("SELECT ... WHERE id = ?").get(id)
 *   const rows = await db.prepare("SELECT ...").all(shopId)
 *   const res = await db.prepare("UPDATE ...").run(a, b)  // res.changes === rows affected
 *   await db.exec("BEGIN") / "COMMIT" / "ROLLBACK"
 *
 * - `?` placeholders are converted to Postgres `$1, $2, ...` automatically.
 * - SQLite's `datetime('now')` is translated to `now()`.
 * - BEGIN/COMMIT/ROLLBACK via db.exec() run on a dedicated transaction
 *   client; while a transaction is open, all prepare() calls share it.
 */
export interface RunResult {
  changes: number;
  rows: any[];
}

function convertSql(sql: string): string {
  let i = 0;
  return sql
    .replace(/\?/g, () => {
      i += 1;
      return `$${i}`;
    })
    .replace(/datetime\(\s*'now'\s*\)/gi, 'now()');
}

let txClient: PoolClient | null = null;

async function withClient<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  if (txClient) {
    return fn(txClient);
  }
  const client = await pool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

export const db = {
  prepare(sql: string) {
    const pgSql = convertSql(sql);
    return {
      async run(...params: any[]): Promise<RunResult> {
        return withClient(async (client) => {
          const res = await client.query(pgSql, params);
          return { changes: res.rowCount ?? 0, rows: res.rows };
        });
      },
      async get(...params: any[]): Promise<any> {
        return withClient(async (client) => {
          const res = await client.query(pgSql, params);
          return res.rows[0];
        });
      },
      async all(...params: any[]): Promise<any[]> {
        return withClient(async (client) => {
          const res = await client.query(pgSql, params);
          return res.rows;
        });
      },
    };
  },

  async exec(sql: string): Promise<void> {
    const s = sql.trim().toUpperCase();
    if (s === 'BEGIN' || s === 'BEGIN TRANSACTION' || s === 'START TRANSACTION') {
      if (txClient) throw new Error('Nested transactions are not supported');
      txClient = await pool.connect();
      await txClient.query('BEGIN');
      return;
    }
    if (s === 'COMMIT') {
      if (txClient) {
        await txClient.query('COMMIT');
        txClient.release();
        txClient = null;
      }
      return;
    }
    if (s === 'ROLLBACK') {
      if (txClient) {
        await txClient.query('ROLLBACK');
        txClient.release();
        txClient = null;
      }
      return;
    }
    // Plain DDL / other statements
    await pool.query(sql);
  },

  async query(sql: string, params?: any[]): Promise<any> {
    return pool.query(sql, params);
  },
};

export async function closeDb(): Promise<void> {
  await pool.end();
}
