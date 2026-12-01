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

describe('user-service API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  test('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'user-service', db: 'connected' });
    expect(res.headers['x-request-id']).toBeDefined();
  });

  test('GET /metrics returns Prometheus metrics', async () => {
    const res = await request(app).get('/metrics');
    expect(res.status).toBe(200);
    expect(res.text).toContain('http_requests_total');
  });

  test('POST /users creates user and returns 201', async () => {
    const created = { id: 1, name: 'Alice', email: 'alice@example.com', created_at: '2026-12-01T00:00:00Z' };
    mockQuery.mockResolvedValueOnce({ rows: [created] });

    const res = await request(app).post('/users').send({ name: 'Alice', email: 'alice@example.com' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(created);
  });

  test('POST /users returns 400 on missing fields', async () => {
    const res = await request(app).post('/users').send({ name: 'Alice' });
    expect(res.status).toBe(400);
  });

  test('POST /users returns 409 on duplicate email', async () => {
    const dupErr = new Error('duplicate');
    dupErr.code = '23505';
    mockQuery.mockRejectedValueOnce(dupErr);

    const res = await request(app).post('/users').send({ name: 'Alice', email: 'alice@example.com' });
    expect(res.status).toBe(409);
  });

  test('GET /users returns list of users', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1, name: 'Alice', email: 'alice@example.com' }] });
    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('GET /users/:id returns 404 when not found', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/users/999');
    expect(res.status).toBe(404);
  });

  test('GET /users/:id returns 400 on invalid id', async () => {
    const res = await request(app).get('/users/abc');
    expect(res.status).toBe(400);
  });
});
