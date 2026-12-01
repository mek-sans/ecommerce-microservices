import crypto from 'node:crypto';
import express from 'express';
import { createPayment, decrementStock, getProduct, getUser } from '../clients.js';
import { pool } from '../db.js';
import { logger } from '../logger.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  const log = req.log || logger;
  const requestId = req.id;

  try {
    const { user_id, product_id, quantity, payment_method = 'card' } = req.body ?? {};
    if (
      !Number.isInteger(user_id) ||
      user_id <= 0 ||
      !Number.isInteger(product_id) ||
      product_id <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      typeof payment_method !== 'string' ||
      !payment_method.trim()
    ) {
      return res
        .status(400)
        .json({ error: 'Positive integer user_id, product_id, quantity and valid payment_method are required' });
    }

    const userRes = await getUser(user_id, requestId);
    if (userRes.status === 404) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (!userRes.ok) {
      log.error({ request_id: requestId, status: userRes.status }, 'user-service error');
      return res.status(502).json({ error: 'Failed to validate user' });
    }

    const productRes = await getProduct(product_id, requestId);
    if (productRes.status === 404) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (!productRes.ok) {
      log.error({ request_id: requestId, status: productRes.status }, 'product-service error');
      return res.status(502).json({ error: 'Failed to fetch product' });
    }

    const stockRes = await decrementStock(product_id, quantity, requestId);
    if (stockRes.status === 409) {
      return res.status(409).json({ error: 'Insufficient product stock' });
    }
    if (!stockRes.ok) {
      log.error({ request_id: requestId, status: stockRes.status }, 'Failed to decrement stock');
      return res.status(502).json({ error: 'Failed to reserve stock' });
    }

    const orderRef = `ord-${crypto.randomUUID().slice(0, 8)}`;
    const totalAmount = Number((Number(productRes.data.price) * quantity).toFixed(2));

    const paymentRes = await createPayment(
      { order_ref: orderRef, user_id, amount: totalAmount, method: payment_method.trim() },
      requestId
    );
    if (!paymentRes.ok) {
      log.error(
        { request_id: requestId, order_ref: orderRef, status: paymentRes.status, detail: paymentRes.data },
        'Payment failed during order checkout'
      );
      return res.status(502).json({ error: paymentRes.data?.error || 'Payment processing failed' });
    }

    const { rows } = await pool.query(
      `INSERT INTO orders (order_ref, user_id, product_id, quantity, total_amount, payment_id, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, order_ref, user_id, product_id, quantity, total_amount, payment_id, status, created_at`,
      [orderRef, user_id, product_id, quantity, totalAmount, paymentRes.data.id, 'confirmed']
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, order_ref, user_id, product_id, quantity, total_amount, payment_id, status, created_at FROM orders ORDER BY id ASC'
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
      return res.status(400).json({ error: 'Invalid order id' });
    }
    const { rows } = await pool.query(
      'SELECT id, order_ref, user_id, product_id, quantity, total_amount, payment_id, status, created_at FROM orders WHERE id = $1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

export default router;
