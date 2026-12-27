const request = require('supertest');
const app = require('../src/app');

describe('GET /health', () => {
  it('returns 200 when DB is connected', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.message).toBe('API and Database are healthy');
  });
});

describe('GET /', () => {
  it('returns 200 with running message', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Smart URL Shortener API is running');
  });
});
