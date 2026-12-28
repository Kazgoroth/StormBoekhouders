// Lokale server met dezelfde beveiligingsheaders als productie. Alleen bereikbaar op deze computer.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP } from './build.mjs';

const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

export function serveer(map, poort = 0) {
  const server = createServer(async (req, res) => {
    let pad = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (pad.endsWith('/')) pad += 'index.html';
    const kop = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };
    try {
      const inhoud = await readFile(join(map, pad));
      res.writeHead(200, { ...kop, 'Content-Type': TYPE[extname(pad)] ?? 'application/octet-stream' }).end(inhoud);
    } catch {
      res.writeHead(404, { ...kop, 'Content-Type': TYPE['.html'] }).end(await readFile(join(map, '404.html')).catch(() => 'Niet gevonden'));
    }
  });
  return new Promise((ok, nee) => { server.once('error', nee); server.listen(poort, '127.0.0.1', () => ok({ poort: server.address().port, stop: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) })); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = join(dirname(fileURLToPath(import.meta.url)), '..', process.argv[2] ?? '.proef');
  const { poort } = await serveer(map, Number(process.argv[3] ?? 4173));
  console.log(`Preview: http://localhost:${poort}/   (stoppen met Ctrl+C)`);
}
