/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Link, Copy, Check, ExternalLink, Scissors, AlertCircle } from 'lucide-react';

interface UrlEntry {
  shortCode: string;
  originalUrl: string;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentUrls, setRecentUrls] = useState<UrlEntry[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Fetch recent URLs on load
  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      const res = await fetch('/api/urls');
      if (res.ok) {
        const data = await res.json();
        // Show newest first
        setRecentUrls(data.reverse());
      }
    } catch (err) {
      console.error('Failed to fetch URLs', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!url.trim()) {
      setError('Vui lòng nhập một đường link (URL).');
      return;
    }

    // Basic client-side validation
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
    if (!urlPattern.test(url.trim())) {
      setError('Đường link không hợp lệ. Vui lòng kiểm tra lại (VD: https://example.com).');
      return;
    }

    setLoading(true);
    try {
      const formattedUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: formattedUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Không thể rút gọn link. Vui lòng thử lại sau.');
      }

      setUrl('');
      fetchUrls(); // Refresh the list
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi kết nối. Vui lòng kiểm tra mạng của bạn.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (code: string) => {
    const shortUrl = `${window.location.origin}/${code}`;
    navigator.clipboard.writeText(shortUrl);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-200">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-200">
            <Scissors className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl mb-4">
            URL Shortener
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            A fast, concurrent URL shortener powered by an in-memory hash table.
            Paste your long link below to get a compact, shareable URL.
          </p>
        </div>

        {/* Main Form Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-6 sm:p-10 mb-12 border border-gray-100">
          
          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-red-800">Lỗi rút gọn link</h3>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Shorten a long link
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Link className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="url"
                  className={`block w-full pl-11 pr-4 py-4 text-lg rounded-2xl focus:ring-blue-500 focus:border-blue-500 bg-gray-50 border transition-colors placeholder:text-gray-400 ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-200'}`}
                  placeholder="https://super-long-url.com/article/12345"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                >
                  {loading ? 'Shortening...' : 'Shorten'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Recent URLs List */}
        {recentUrls.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 px-2">Recent Links</h2>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <ul className="divide-y divide-gray-50">
                {recentUrls.map((entry) => (
                  <li key={entry.shortCode} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      {/* Original URL */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-500 truncate mb-1" title={entry.originalUrl}>
                          {entry.originalUrl}
                        </p>
                        <a 
                          href={`/${entry.shortCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-2 w-fit"
                        >
                          {window.location.host}/{entry.shortCode}
                          <ExternalLink className="w-4 h-4 opacity-50" />
                        </a>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => copyToClipboard(entry.shortCode)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                            copiedCode === entry.shortCode
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {copiedCode === entry.shortCode ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
