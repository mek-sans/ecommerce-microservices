import { jest } from '@jest/globals';
import request from 'supertest';

const mockQuery = jest.fn();

jest.unstable_mockModule('../src/db.js', () => ({
  pool: { query: mockQuery },
  initDb: jest.fn(),
  checkDb: jest.fn().mockResolvedValue(undefined)
}));

const { createApp } = await import('../src/app.js');
const app = createApp();

describe('product-service API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  test('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'product-service', db: 'connected' });
  });

  test('POST /products creates product and returns 201', async () => {
    const created = { id: 1, name: 'Keyboard', price: '49.99', stock: 10 };
    mockQuery.mockResolvedValueOnce({ rows: [created] });

    const res = await request(app).post('/products').send({ name: 'Keyboard', price: 49.99, stock: 10 });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(created);
  });

  test('POST /products returns 400 on negative price', async () => {
    const res = await request(app).post('/products').send({ name: 'Keyboard', price: -5, stock: 10 });
    expect(res.status).toBe(400);
  });

  test('GET /products returns product list', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1, name: 'Keyboard', price: '49.99', stock: 10 }] });
    const res = await request(app).get('/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('GET /products/:id returns 404 when not found', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/products/999');
    expect(res.status).toBe(404);
  });

  test('PATCH /products/:id/stock decrements stock and returns 200', async () => {
    const updated = { id: 1, name: 'Keyboard', price: '49.99', stock: 8 };
    mockQuery.mockResolvedValueOnce({ rows: [updated] });

    const res = await request(app).patch('/products/1/stock').send({ quantity: 2 });
    expect(res.status).toBe(200);
    expect(res.body.stock).toBe(8);
  });

  test('PATCH /products/:id/stock returns 409 when insufficient stock', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1 }] });

    const res = await request(app).patch('/products/1/stock').send({ quantity: 99 });
    expect(res.status).toBe(409);
  });

  test('PATCH /products/:id/stock returns 404 when product missing', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).patch('/products/999/stock').send({ quantity: 1 });
    expect(res.status).toBe(404);
  });
});
