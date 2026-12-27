const request = require('supertest');
const app = require('../src/app');

describe('POST /api/shorten', () => {
  beforeEach(async () => {
    await global.cleanTestDatabase();
  });

  it('returns 201 with originalUrl and shortUrl for valid URL', async () => {
    const response = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://www.example.com' });

    expect(response.status).toBe(201);
    expect(response.body.originalUrl).toBe('https://www.example.com');
    expect(response.body.shortUrl).toMatch(/^http:\/\/localhost:5000\/[A-Za-z0-9]{6}$/);
  });

  it('returns 400 when URL is missing', async () => {
    const response = await request(app)
      .post('/api/shorten')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('URL is required');
  });

  it('returns 400 when URL is invalid (not http/https)', async () => {
    const response = await request(app)
      .post('/api/shorten')
      .send({ url: 'ftp://example.com' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid URL provided');
  });

  it('returns 400 when URL is empty string', async () => {
    const response = await request(app)
      .post('/api/shorten')
      .send({ url: '' });

    expect(response.status).toBe(400);
  });

  it('returns 400 for malformed input (not-a-valid-url)', async () => {
    const response = await request(app)
      .post('/api/shorten')
      .send({ url: 'not-a-valid-url' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid URL provided');
  });
});

describe('GET /api/stats/:shortCode', () => {
  beforeEach(async () => {
    await global.cleanTestDatabase();
  });

  it('returns 200 with correct stats after shortening', async () => {
    // First shorten a URL
    const shortenResponse = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://www.example.com' });

    const shortCode = shortenResponse.body.shortUrl.split('/').pop();

    // Then fetch stats
    const statsResponse = await request(app)
      .get(`/api/stats/${shortCode}`);

    expect(statsResponse.status).toBe(200);
    expect(statsResponse.body.shortCode).toBe(shortCode);
    expect(statsResponse.body.originalUrl).toBe('https://www.example.com');
    expect(statsResponse.body.clickCount).toBe(0);
    expect(typeof statsResponse.body.clickCount).toBe('number');
    expect(statsResponse.body.createdAt).toBeDefined();
  });

  it('returns 404 for non-existent short code', async () => {
    const response = await request(app)
      .get('/api/stats/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Short code not found');
  });
});

describe('GET /:shortCode (redirect)', () => {
  beforeEach(async () => {
    await global.cleanTestDatabase();
  });

  it('returns 302 redirect to original URL', async () => {
    const shortenResponse = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://www.example.com' });

    const shortCode = shortenResponse.body.shortUrl.split('/').pop();

    const redirectResponse = await request(app)
      .get(`/${shortCode}`);

    expect(redirectResponse.status).toBe(302);
    expect(redirectResponse.headers.location).toBe('https://www.example.com');
  });

  it('returns 404 for non-existent short code', async () => {
    const response = await request(app)
      .get('/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Short code not found');
  });

  it('increments click_count by 1 on each visit', async () => {
    const shortenResponse = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://www.example.com' });

    const shortCode = shortenResponse.body.shortUrl.split('/').pop();

    // First visit
    await request(app).get(`/${shortCode}`);
    // Second visit
    await request(app).get(`/${shortCode}`);

    const statsResponse = await request(app)
      .get(`/api/stats/${shortCode}`);

    expect(statsResponse.body.clickCount).toBe(2);
  });
});
