import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const blockedPaths = new Set(['/package.json', '/package-lock.json', '/server.js']);
app.use((req, res, next) => {
  const reqPath = req.path;
  if (
    blockedPaths.has(reqPath) ||
    reqPath.startsWith('/node_modules') ||
    reqPath.startsWith('/.')
  ) {
    return res.status(404).send('Not Found');
  }
  next();
});

app.use(express.static(__dirname, { index: 'index.html' }));

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
