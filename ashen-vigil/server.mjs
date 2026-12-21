// Tiny static server for the game. Listens on this computer only.
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 5178);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

// Stops by itself once the game window has been closed for a while.
let seen = Date.now();
if (process.argv.includes('--auto-stop')) setInterval(() => { if (Date.now() - seen > 150000) process.exit(0); }, 10000);

const server = http.createServer((req, res) => {
  seen = Date.now();
  let path;
  try { path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { res.writeHead(400).end(); return; }
  if (path !== root && !path.startsWith(root.endsWith(sep) ? root : root + sep)) { res.writeHead(403).end(); return; }
  if (path.endsWith(sep)) path = join(path, 'index.html');
  let info;
  try { info = statSync(path); } catch { res.writeHead(404).end(); return; }
  if (!info.isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream', 'Content-Length': info.size, 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') res.end(); else createReadStream(path).pipe(res);
});
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.log('Already running.'); process.exit(0); }
  throw e;
});
server.listen(port, '127.0.0.1', () => console.log(`Game running at http://localhost:${port}`));
