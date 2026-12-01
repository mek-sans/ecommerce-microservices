import express from 'express';
import { pool } from '../db.js';
import { logger } from '../logger.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { order_ref, user_id, amount, method } = req.body ?? {};
    if (
      !order_ref ||
      typeof order_ref !== 'string' ||
      !Number.isInteger(user_id) ||
      user_id <= 0 ||
      typeof amount !== 'number' ||
      amount <= 0 ||
      !method ||
      typeof method !== 'string'
    ) {
      return res
        .status(400)
        .json({ error: 'order_ref, positive user_id, positive amount, and method are required' });
    }

    if (method === 'fail_test') {
      const log = req.log || logger;
      log.error(
        { request_id: req.id, order_ref, user_id, amount, method },
        'Payment declined during simulated fail_test'
      );
      return res.status(402).json({ error: 'Payment declined' });
    }

    const { rows } = await pool.query(
      'INSERT INTO payments (order_ref, user_id, amount, method, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, order_ref, user_id, amount, method, status, created_at',
      [order_ref.trim(), user_id, amount, method.trim(), 'completed']
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, order_ref, user_id, amount, method, status, created_at FROM payments ORDER BY id ASC'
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
      return res.status(400).json({ error: 'Invalid payment id' });
    }
    const { rows } = await pool.query(
      'SELECT id, order_ref, user_id, amount, method, status, created_at FROM payments WHERE id = $1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

export default router;
