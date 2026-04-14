import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';

// In-memory hash table to store URL mappings
// Key: short code, Value: long URL
const urlHashTable = new Map<string, string>();

// Helper function to generate a random short code
function generateShortCode(length = 6): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Shorten a URL
  app.post('/api/shorten', (req, res) => {
    try {
      const { url } = req.body;

      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'Đường link không hợp lệ hoặc bị trống.' });
      }

      try {
        // Basic URL validation
        new URL(url);
      } catch (err) {
        return res.status(400).json({ error: 'Định dạng đường link không hợp lệ.' });
      }

      // Generate a unique short code
      let shortCode = generateShortCode();
      // Ensure uniqueness in the hash table
      let attempts = 0;
      while (urlHashTable.has(shortCode)) {
        shortCode = generateShortCode();
        attempts++;
        if (attempts > 10) {
          throw new Error('Không thể tạo mã rút gọn duy nhất.');
        }
      }

      // Store in hash table
      urlHashTable.set(shortCode, url);

      // Return the short code
      res.json({ shortCode, originalUrl: url });
    } catch (error) {
      console.error('Error shortening URL:', error);
      res.status(500).json({ error: 'Lỗi máy chủ nội bộ. Không thể rút gọn link lúc này.' });
    }
  });

  // API Route: Get all shortened URLs (for demo purposes)
  app.get('/api/urls', (req, res) => {
    const urls = Array.from(urlHashTable.entries()).map(([code, url]) => ({
      shortCode: code,
      originalUrl: url,
    }));
    res.json(urls);
  });

  // Redirect Route: Handle short codes
  // We place this before Vite middleware so it catches the short codes
  app.get('/:code', (req, res, next) => {
    const { code } = req.params;
    
    // Skip if it looks like a static asset request or api request
    if (code.includes('.') || code === 'api') {
      return next();
    }

    // Lookup in hash table
    const longUrl = urlHashTable.get(code);

    if (longUrl) {
      // Redirect to the original URL
      res.redirect(301, longUrl);
    } else {
      // If not found, continue to let Vite/Frontend handle it (e.g., show 404 page)
      next();
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
