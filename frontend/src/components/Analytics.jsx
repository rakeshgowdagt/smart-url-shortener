import { useState } from 'react';
import { getStats } from '../services/api';

export default function Analytics() {
  const [shortCodeInput, setShortCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (event) => {
    event.preventDefault();

    const trimmedCode = shortCodeInput.trim();
    if (!trimmedCode) return;

    setLoading(true);
    setError(null);
    setStats(null);

    try {
      const data = await getStats(trimmedCode);
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100">
      {/* Section Title */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">URL Analytics</h2>
        <p className="mt-1 text-sm text-gray-500">
          Track clicks and view statistics for any short link.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <label
            htmlFor="stats-input"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Enter short code or shortened URL
          </label>
          <div className="relative">
            <input
              id="stats-input"
              type="text"
              placeholder="e.g. PTU03v or http://localhost:5000/PTU03v"
              value={shortCodeInput}
              onChange={(e) => setShortCodeInput(e.target.value)}
              disabled={loading}
              className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
              required
            />
            {loading && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                <svg className="animate-spin h-5 w-5 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !shortCodeInput.trim()}
          className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Fetching...
            </>
          ) : (
            'Get Analytics'
          )}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2">
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Stats Display */}
      {stats && (
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl transition-all duration-300">
          <h3 className="text-sm font-semibold text-emerald-900 mb-4">Statistics</h3>
          <div className="grid grid-cols-2 gap-3">
            {/* Short Code */}
            <div className="bg-white rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-gray-500 font-medium">Short Code</p>
              <p className="text-sm font-mono font-bold text-gray-900 mt-0.5">{stats.shortCode}</p>
            </div>

            {/* Total Clicks */}
            <div className="bg-white rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-gray-500 font-medium">Total Clicks</p>
              <p className="text-2xl font-bold text-emerald-600 mt-0.5">{stats.clickCount}</p>
            </div>

            {/* Original URL */}
            <div className="col-span-2 bg-white rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-gray-500 font-medium mb-1">Original URL</p>
              <a
                href={stats.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline break-all"
              >
                {stats.originalUrl}
              </a>
            </div>

            {/* Created At */}
            <div className="col-span-2 bg-white rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-gray-500 font-medium mb-1">Created At</p>
              <p className="text-sm text-gray-900">{formatDate(stats.createdAt)}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}