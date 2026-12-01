import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, price, stock } = req.body ?? {};
    if (!name || typeof name !== 'string' || typeof price !== 'number' || price < 0) {
      return res.status(400).json({ error: 'Valid name and non-negative price are required' });
    }
    const parsedStock = stock ?? 0;
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ error: 'stock must be a non-negative integer' });
    }
    const { rows } = await pool.query(
      'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING id, name, price, stock, created_at',
      [name.trim(), price, parsedStock]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, price, stock, created_at FROM products ORDER BY id ASC'
    );
    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product id' });
    }
    const { rows } = await pool.query(
      'SELECT id, name, price, stock, created_at FROM products WHERE id = $1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/stock', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { quantity } = req.body ?? {};
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Valid product id and positive integer quantity are required' });
    }

    const { rows } = await pool.query(
      'UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING id, name, price, stock, created_at',
      [quantity, id]
    );
    if (rows.length > 0) {
      return res.status(200).json(rows[0]);
    }

    const existing = await pool.query('SELECT id FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.status(409).json({ error: 'Insufficient stock' });
  } catch (err) {
    return next(err);
  }
});

export default router;
