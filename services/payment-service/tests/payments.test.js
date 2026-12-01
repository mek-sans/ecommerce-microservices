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

describe('payment-service API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  test('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'payment-service', db: 'connected' });
  });

  test('POST /payments creates payment and returns 201', async () => {
    const created = {
      id: 1,
      order_ref: 'ord-123',
      user_id: 1,
      amount: '99.98',
      method: 'card',
      status: 'completed'
    };
    mockQuery.mockResolvedValueOnce({ rows: [created] });

    const res = await request(app)
      .post('/payments')
      .send({ order_ref: 'ord-123', user_id: 1, amount: 99.98, method: 'card' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(created);
  });

  test('POST /payments returns 400 on invalid amount', async () => {
    const res = await request(app)
      .post('/payments')
      .send({ order_ref: 'ord-123', user_id: 1, amount: 0, method: 'card' });
    expect(res.status).toBe(400);
  });

  test('POST /payments returns 402 on fail_test method', async () => {
    const res = await request(app)
      .post('/payments')
      .send({ order_ref: 'ord-123', user_id: 1, amount: 50, method: 'fail_test' });
    expect(res.status).toBe(402);
  });

  test('GET /payments returns payment list', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1, order_ref: 'ord-123', status: 'completed' }] });
    const res = await request(app).get('/payments');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('GET /payments/:id returns 404 when not found', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/payments/999');
    expect(res.status).toBe(404);
  });
});
