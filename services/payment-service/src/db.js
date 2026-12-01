import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://payment_admin:payment_secret_pass@localhost:5432/payments_db'
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      order_ref VARCHAR(64) NOT NULL,
      user_id INTEGER NOT NULL,
      amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
      method VARCHAR(50) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'completed',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export async function checkDb() {
  await pool.query('SELECT 1');
}
