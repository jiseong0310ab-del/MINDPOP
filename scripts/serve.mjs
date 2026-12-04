// Tiny static server for dist/ that mimics Cloudflare Pages (_redirects 200 rewrites,
// trailing-slash directories, 404.html). Usage: node scripts/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// DIST_DIR serves another build output (the e2e analytics check builds one with an endpoint).
const ROOT = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 8000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const rules = fs.existsSync(path.join(ROOT, '_redirects')) ? fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8').split('\n').filter(Boolean).map(l => l.split(/\s+/)) : [];
function rewrite(p) {
  for (const [from, to, code] of rules) {
    const re = new RegExp('^' + from.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$');
    const m = p.match(re); if (!m) continue;
    const target = to.replace(/:(\w+)/g, (_, k) => m.groups[k]);
    return { target, code: Number(code) };
  }
  return null;
}
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  const rw = rewrite(p);
  if (rw && rw.code === 301) { res.writeHead(301, { Location: rw.target + u.search }); return res.end(); }
  if (rw) p = rw.target;
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(400); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + u.search }); return res.end(); }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(path.join(ROOT, '404.html'))); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`MindPop preview → http://localhost:${PORT}/`));
