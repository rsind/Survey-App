import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/netlify.toml',
]);

app.use((req, res, next) => {
  if (BLOCKED_FILES.has(req.path) || req.path.endsWith('.zip')) {
    return res.status(404).end();
  }
  if (
    req.path === '/sw.js' ||
    req.path === '/manifest.webmanifest' ||
    req.path === '/favicon.ico' ||
    req.path.startsWith('/icons/') ||
    req.path.startsWith('/logo/')
  ) {
    res.setHeader('Cache-Control', 'no-cache');
  }
  next();
});

app.use(express.static(__dirname, { index: 'index.html' }));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (path.extname(req.path)) return res.status(404).end();
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Survey app server running at http://${HOST}:${PORT}`);
});
