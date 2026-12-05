const request = require('supertest');
const app = require('../app');
const { pool, initDb } = require('../db');

const TEST_EMAIL = 'test_user@example.com';

beforeAll(async () => {
  await initDb();
});

afterEach(async () => {
  // Clean up test data
  await pool.query('DELETE FROM users WHERE email = $1', [TEST_EMAIL]);
});

afterAll(async () => {
  await pool.end();
});

describe('POST /users', () => {
  test('creates a user and stores it in the database', async () => {
    const res = await request(app)
      .post('/users')
      .send({ name: 'Test User', email: TEST_EMAIL, password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe(TEST_EMAIL);

    // Verify directly in the real database (no mocking)
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [TEST_EMAIL]);
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('Test User');
    expect(rows[0].password_hash).not.toBe('secret123');
  });
});