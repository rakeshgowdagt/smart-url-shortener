const { nanoid, customAlphabet } = require('nanoid');
const db = require('../config/db');
const { urlRedirectsTotal } = require('../metrics');

// Generate 6-char alphanumeric code
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const generateShortCode = customAlphabet(alphabet, 6);

const shortenUrl = async (req, res) => {
  const { url } = req.body;

  // 1. Validation
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw new Error('Invalid protocol');
    }
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL provided' });
  }

  // 2. Generation & Collision Handling
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    const shortCode = generateShortCode();

    try {
      await db.query('INSERT INTO urls (original_url, short_code) VALUES ($1, $2)', [url, shortCode]);

      const shortUrl = `${process.env.BASE_URL}/${shortCode}`;
      return res.status(201).json({ originalUrl: url, shortUrl });

    } catch (err) {
      // Check for unique constraint violation (Postgres error code 23505)
      if (err.code === '23505' && err.constraint === 'urls_short_code_key') {
        attempts++;
        continue;
      }
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to save URL' });
    }
  }

  return res.status(500).json({ error: 'Failed to generate unique short code after retries' });
};

const redirectUrl = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const result = await db.query(
      'UPDATE urls SET click_count = click_count + 1 WHERE short_code = $1 RETURNING original_url',
      [shortCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short code not found' });
    }

    urlRedirectsTotal.inc();
    res.redirect(302, result.rows[0].original_url);
  } catch (err) {
    console.error('Database error during redirect:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUrlStats = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const result = await db.query(
      'SELECT short_code, original_url, click_count, created_at FROM urls WHERE short_code = $1',
      [shortCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short code not found' });
    }

    const row = result.rows[0];
    res.status(200).json({
      shortCode: row.short_code,
      originalUrl: row.original_url,
      clickCount: parseInt(row.click_count, 10),
      createdAt: row.created_at,
    });
  } catch (err) {
    console.error('Database error during stats retrieval:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { shortenUrl, redirectUrl, getUrlStats };
