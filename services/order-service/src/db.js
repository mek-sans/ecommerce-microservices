import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://order_admin:order_secret_pass@localhost:5432/orders_db'
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_ref VARCHAR(64) UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
      payment_id INTEGER NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'confirmed',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export async function checkDb() {
  await pool.query('SELECT 1');
}
