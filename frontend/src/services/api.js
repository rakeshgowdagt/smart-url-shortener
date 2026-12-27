const API_BASE = import.meta.env.DEV
  ? 'http://localhost:5000/api'
  : '/api';

/**
 * Safely parses a JSON response, returning null if parsing fails.
 * @param {Response} response - The fetch Response object
 * @returns {Promise<any|null>} Parsed JSON data or null
 */
const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

/**
 * Extracts the last path segment from a URL or raw short code.
 * Uses the JavaScript URL constructor for accurate parsing.
 * Handles trailing slashes, query parameters, and fragments.
 * @param {string} input - A short code (e.g., PTU03v) or full URL (e.g., http://localhost:5000/PTU03v)
 * @returns {string} The extracted short code, or empty string if not found
 */
const extractShortCode = (input) => {
  // If input looks like a full URL, use URL constructor
  if (input.startsWith('http://') || input.startsWith('https://')) {
    try {
      const url = new URL(input);
      // Remove leading and trailing slashes from pathname
      const path = url.pathname.replace(/^\/|\/$/g, '');
      if (!path) return '';
      // Return the last path segment
      return path.split('/').pop();
    } catch {
      return '';
    }
  }
  // Not a URL, treat as raw short code; remove any stray slashes/query/fragments
  return input.replace(/^[/\\?#]+|[/\\?#]+$/g, '').trim();
};

export const shortenUrl = async (url) => {
  const response = await fetch(`${API_BASE}/shorten`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const data = await parseJsonSafely(response);
    const errorMessage =
      (data && typeof data === 'object' && (data.error || data.message)) ||
      response.statusText ||
      'Failed to shorten URL';
    throw new Error(errorMessage);
  }

  const data = await parseJsonSafely(response);
  if (!data) {
    throw new Error('Server responded unexpectedly (non-JSON body)');
  }
  return data;
};

export const getStats = async (shortCode) => {
  const code = extractShortCode(shortCode);

  // Validation: if extraction resulted in empty string, show clear error
  if (!code) {
    throw new Error(
      'Invalid URL or short code provided. Please enter a valid short code (e.g., PTU03v) or a full shortened URL (e.g., http://localhost:5000/PTU03v).'
    );
  }

  const response = await fetch(`${API_BASE}/stats/${encodeURIComponent(code)}`);

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const errorMessage =
      (data && typeof data === 'object' && (data.error || data.message)) ||
      response.statusText ||
      'Server error';
    throw new Error(errorMessage);
  }

  if (!data) {
    throw new Error('Server responded unexpectedly (non-JSON body)');
  }

  return data;
};