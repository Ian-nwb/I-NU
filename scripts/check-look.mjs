/**
 * All pages of a subject next to each other, as narrow as on a small phone.
 * Says what sticks out, and puts pictures into the folder look/.
 *   npm install --no-save playwright && npx playwright install chromium
 *   npm run check:look -- hsp [java] [360] [night]
 */
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const [course = 'itc', lang = 'java', width = '360', night = ''] = process.argv.slice(2);
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const { port } = server.httpServer.address();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/scripts/look/index.html?c=${course}&lang=${lang}&w=${width}&quiz=1&h=2300${night ? '&night=1' : ''}`);
await page.waitForSelector('body[data-ready]', { timeout: 60_000 });

const found = await page.evaluate(() => {
  const bad = [];
  const cells = [...document.querySelectorAll('.cell')];
  for (const cell of cells) {
    const name = cell.dataset.name;
    const all = cell.getBoundingClientRect();
    for (const e of cell.querySelectorAll('*')) {
      if (e.closest('svg, .row, .turning') || e.matches('.table, .table *, .result, .result *, textarea, .message pre, iframe')) continue;
      const r = e.getBoundingClientRect();
      if (!r.width || !e.textContent.trim()) continue;
      const text = e.textContent.slice(0, 50);
      if (r.right > all.right - 11 || r.left < all.left + 11) bad.push(`${name}: sticks out by ${Math.round(r.right - all.right + 12)} pixels: ${text}`);
      else if (!e.closest('.flow, .graph') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push(`${name}: ${e.scrollWidth} pixels in a box of ${e.clientWidth}: ${text}`);
    }
    // Text next to an element in a flex or grid box: each piece becomes a column of its own.
    for (const e of cell.querySelectorAll('*')) {
      if (e.closest('svg') || !/flex|grid/.test(getComputedStyle(e).display)) continue;
      if ([...e.children].some((c) => /^(STRONG|CODE|EM|B|A)$/.test(c.tagName)) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) bad.push(`${cell.dataset.name}: text and elements side by side in ${e.tagName}.${e.className}: ${e.textContent.slice(0, 50)}`);
    }
    for (const t of cell.querySelectorAll('.table, .result')) if (t.scrollWidth > t.clientWidth + 1) bad.push(`${name}: a table is ${t.scrollWidth - t.clientWidth} pixels too wide`);
    for (const g of cell.querySelectorAll('.graph')) {
      const boxes = [...g.querySelectorAll('[data-id]')].map((x) => [x.dataset.id, x.getBoundingClientRect()]);
      for (const l of g.querySelectorAll('em')) {
        const r = l.getBoundingClientRect();
        for (const [id, q] of boxes) if (r.left < q.right - 3 && r.right > q.left + 3 && r.top < q.bottom - 3 && r.bottom > q.top + 3) bad.push(`${name}: the label "${l.textContent}" lies on the box ${id}`);
      }
    }
  }
  return { bad: [...new Set(bad)], n: cells.length, width: document.getElementById('root').scrollWidth };
});
mkdirSync('look', { recursive: true });
for (let x = 0, i = 0; x < found.width; x += 2232, i++) {
  await page.setViewportSize({ width: Math.min(2232, Math.max(400, found.width - x)), height: 2320 });
  await page.evaluate((to) => window.scrollTo(to, 0), x);
  await page.screenshot({ path: `look/${course}-${i}.jpg`, type: 'jpeg', quality: 78 });
}
await browser.close();
await server.close();
const problems = [...errors, ...found.bad];
console.log(`${course}, ${lang}, ${width} pixels: ${found.n} pages, ${problems.length ? `${problems.length} problems\n${problems.join('\n')}` : 'nothing sticks out'}`);
process.exit(problems.length ? 1 : 0);
