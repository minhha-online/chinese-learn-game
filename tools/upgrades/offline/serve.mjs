// The demonstration's own origin: 127.0.0.1 on a free port, under /chinese-learn-game/ as on GitHub Pages. The demo's files
// lie over the folder build. node tools/upgrades/offline/serve.mjs [--dist dist] [--demo test-results/offline] [--port 0]
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { TYPES } from './make.mjs';

export const SCOPE = '/chinese-learn-game/';

/** hook(path): return 'fail' to break a file, or a promise to hold it back. */
export function serve({ dist, demo, port = 0, hook = () => undefined }) {
  const roots = [resolve(demo), resolve(dist)], asked = [];
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(SCOPE)) { res.writeHead(404).end(); return; }
    const rest = path.slice(SCOPE.length) || 'index.html';
    asked.push(rest);
    const held = hook(rest);
    if (held === 'fail') { res.writeHead(500).end(); return; }
    if (held) await held;
    const file = roots.map(r => [r, join(r, rest)]).find(([r, f]) => f.startsWith(r + sep) && existsSync(f) && statSync(f).isFile())?.[1];
    if (!file) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok, no) => {
    server.on('error', no);
    server.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}${SCOPE}`, asked, close: () => new Promise(done => { server.closeAllConnections(); server.close(() => done()); }) }));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: o } = parseArgs({ options: { dist: { type: 'string', default: 'dist' }, demo: { type: 'string', default: 'test-results/offline' }, port: { type: 'string', default: '0' } } });
  serve({ dist: o.dist, demo: o.demo, port: Number(o.port) }).then(s => console.log(`${s.url}offline.html`), e => { console.error(e.message); process.exitCode = 1; });
}
