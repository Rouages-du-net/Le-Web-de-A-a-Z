import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dist = process.argv[2];
const srv = http.createServer((q, r) => { let p = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } const t = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}[path.extname(p)] ?? 'application/octet-stream'; r.writeHead(200, {'Content-Type': t}); fs.createReadStream(p).pipe(r); }).listen(4600);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const w of [1600, 800, 390]) {
const p = await b.newPage({ viewport: { width: w, height: 900 } });
await p.goto('http://localhost:4600/03-front-moderne/02-du-vanilla-aux-frameworks/05-sass-et-frameworks-css/', { waitUntil: 'load' });
await p.waitForSelector('iframe[title^="Aperçu"]');
const el = await p.$('iframe[title^="Aperçu"]'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(2000);
const f = await el.contentFrame();
console.log(w, await f.evaluate(() => [innerWidth, document.querySelector('#choix').textContent]));
}
await b.close(); srv.close();
