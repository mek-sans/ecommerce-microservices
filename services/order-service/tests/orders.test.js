import { jest } from '@jest/globals';
import request from 'supertest';

const mockQuery = jest.fn();
const mockGetUser = jest.fn();
const mockGetProduct = jest.fn();
const mockDecrementStock = jest.fn();
const mockCreatePayment = jest.fn();

jest.unstable_mockModule('../src/db.js', () => ({
  pool: { query: mockQuery },
  initDb: jest.fn(),
  checkDb: jest.fn().mockResolvedValue(undefined)
}));

jest.unstable_mockModule('../src/clients.js', () => ({
  getUser: mockGetUser,
  getProduct: mockGetProduct,
  decrementStock: mockDecrementStock,
  createPayment: mockCreatePayment
}));

const { createApp } = await import('../src/app.js');
const app = createApp();

describe('order-service API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockGetUser.mockReset();
    mockGetProduct.mockReset();
    mockDecrementStock.mockReset();
    mockCreatePayment.mockReset();
  });

  test('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'order-service', db: 'connected' });
  });

  test('POST /orders orchestrates user, product, stock, payment and returns 201', async () => {
    mockGetUser.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1, name: 'Alice' } });
    mockGetProduct.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1, price: '25.00', stock: 5 } });
    mockDecrementStock.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1, stock: 3 } });
    mockCreatePayment.mockResolvedValueOnce({ ok: true, status: 201, data: { id: 10, status: 'completed' } });
    const createdOrder = {
      id: 1,
      order_ref: 'ord-abc12345',
      user_id: 1,
      product_id: 1,
      quantity: 2,
      total_amount: '50.00',
      payment_id: 10,
      status: 'confirmed'
    };
    mockQuery.mockResolvedValueOnce({ rows: [createdOrder] });

    const res = await request(app)
      .post('/orders')
      .send({ user_id: 1, product_id: 1, quantity: 2, payment_method: 'card' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(createdOrder);
    expect(mockCreatePayment).toHaveBeenCalledTimes(1);
  });

  test('POST /orders returns 404 when user does not exist', async () => {
    mockGetUser.mockResolvedValueOnce({ ok: false, status: 404, data: {} });
    const res = await request(app).post('/orders').send({ user_id: 99, product_id: 1, quantity: 1 });
    expect(res.status).toBe(404);
  });

  test('POST /orders returns 409 when stock is insufficient', async () => {
    mockGetUser.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1 } });
    mockGetProduct.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1, price: '10.00' } });
    mockDecrementStock.mockResolvedValueOnce({ ok: false, status: 409, data: { error: 'Insufficient stock' } });

    const res = await request(app).post('/orders').send({ user_id: 1, product_id: 1, quantity: 99 });
    expect(res.status).toBe(409);
  });

  test('POST /orders returns 502 when payment fails', async () => {
    mockGetUser.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1 } });
    mockGetProduct.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1, price: '10.00' } });
    mockDecrementStock.mockResolvedValueOnce({ ok: true, status: 200, data: { id: 1 } });
    mockCreatePayment.mockResolvedValueOnce({ ok: false, status: 402, data: { error: 'Payment declined' } });

    const res = await request(app)
      .post('/orders')
      .send({ user_id: 1, product_id: 1, quantity: 1, payment_method: 'fail_test' });
    expect(res.status).toBe(502);
  });

  test('POST /orders returns 400 on invalid input', async () => {
    const res = await request(app).post('/orders').send({ user_id: 1, product_id: 1, quantity: 0 });
    expect(res.status).toBe(400);
  });

  test('GET /orders returns list of orders', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1, status: 'confirmed' }] });
    const res = await request(app).get('/orders');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('GET /orders/:id returns 404 when not found', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/orders/999');
    expect(res.status).toBe(404);
  });
});
