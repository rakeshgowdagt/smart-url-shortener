import URLShortener from './components/URLShortener';
import Analytics from './components/Analytics';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0-4 4 0 000 5.656l1.414 1.414a4 4 0 005.656 0l1.414-1.414a4 4 0 000-5.656l-1.414-1.414z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.172 13.828a4 4 0 005.656 0 4 4 0 000-5.656l-1.414-1.414a4 4 0 00-5.656 0l-1.414 1.414a4 4 0 000 5.656z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Smart URL Shortener</h1>
          </div>
          <span className="text-sm text-gray-500 hidden sm:inline">Shorten. Track. Share.</span>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          Shorten URLs instantly.{' '}
          <span className="text-indigo-600">Track clicks.</span>
        </h2>
        <p className="mt-3 text-gray-500 text-sm sm:text-base max-w-xl mx-auto">
          Paste a long URL, get a short link, and view real-time analytics — all in one place.
        </p>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <URLShortener />
          <Analytics />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-gray-400">
          Built with React + Vite + Node.js + Express + PostgreSQL
        </div>
      </footer>
    </div>
  );
}

export default App;