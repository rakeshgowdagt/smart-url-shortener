const path = require('path');

// 1. Load root .env FIRST
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// 2. Override environment variables for test database
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.POSTGRES_DB = 'url_shortener_test';
process.env.BASE_URL = 'http://localhost:5000';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.PORT = '5000';

// 3. Safety guard: validate before importing db module
const SAFE_TEST_DB = 'url_shortener_test';
if (process.env.POSTGRES_DB !== SAFE_TEST_DB) {
  throw new Error(
    `FATAL SAFETY GUARD: Test setup is only allowed on "${SAFE_TEST_DB}". ` +
    `Current database is "${process.env.POSTGRES_DB}". Aborting.`
  );
}

// 4. NOW import the db module (pool initializes with test DB only)
const db = require('../src/config/db');

// 5. Global cleanup function with dual-layer safety guard
global.cleanTestDatabase = async () => {
  // Layer 1: Check environment variable
  if (process.env.POSTGRES_DB !== SAFE_TEST_DB) {
    throw new Error('Safety guard: Cannot clean non-test database (env check failed)!');
  }

  // Layer 2: Verify actual connected database
  const result = await db.query('SELECT current_database()');
  const actualDb = result.rows[0].current_database;
  if (actualDb !== SAFE_TEST_DB) {
    throw new Error(
      `Safety guard: Cannot clean non-test database! ` +
      `Connected to "${actualDb}", expected "${SAFE_TEST_DB}".`
    );
  }

  await db.query('DELETE FROM urls');
};

// 6. Automatically initialize test table before all tests run
beforeAll(async () => {
  // Dual-layer safety check before executing DDL
  if (process.env.POSTGRES_DB !== SAFE_TEST_DB) {
    throw new Error('Safety guard: Cannot initialize schema on non-test database (env check failed)!');
  }

  const result = await db.query('SELECT current_database()');
  const actualDb = result.rows[0].current_database;
  if (actualDb !== SAFE_TEST_DB) {
    throw new Error(
      `Safety guard: Cannot initialize schema on non-test database! ` +
      `Connected to "${actualDb}", expected "${SAFE_TEST_DB}".`
    );
  }

  // Create table using exact project schema
  await db.query(`
    CREATE TABLE IF NOT EXISTS urls (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      original_url text NOT NULL,
      short_code varchar(10) NOT NULL UNIQUE,
      click_count bigint NOT NULL DEFAULT 0 CHECK (click_count >= 0),
      created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// 7. Close pool after all tests
afterAll(async () => {
  await db.pool.end();
});
