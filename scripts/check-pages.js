// Screenshot check for the salon site.
// Loads every page at phone and computer size and fails if a page scrolls
// sideways, throws a script error, or shows a broken image.
// Run by hand: node scripts/check-pages.js   (screens land in .screens/)
const path = require('path');
const http = require('http');
const fs = require('fs');

let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('check-pages: Playwright not installed, skipping.'); process.exit(0); }

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, '.screens');
const PAGES = ['index', 'services', 'gallery', 'about', 'visit', 'book'];
const SIZES = [{ name: 'phone', width: 390, height: 844 }, { name: 'computer', width: 1280, height: 800 }];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.xml': 'application/xml' };

// Tiny static server so the check needs nothing but Node.
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height } });
    for (const name of PAGES) {
      const page = await ctx.newPage();
      const tag = `${name}.html @ ${size.name}`;
      page.on('pageerror', e => problems.push(`${tag}: script error: ${e.message.split('\n')[0]}`));
      page.on('response', r => {
        const u = r.url();
        if (r.status() >= 400 && u.startsWith(base)) problems.push(`${tag}: missing file ${u.slice(base.length)} (${r.status()})`);
      });
      await page.goto(base + name + '.html', { waitUntil: 'load' });
      // Show scroll-reveal blocks, then scroll down slowly so lazy images load.
      await page.evaluate(async () => {
        document.querySelectorAll('.rv').forEach(el => el.classList.add('in', 'done'));
        for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
      const r = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.offsetParent !== null && i.getAttribute('src'))
          .map(i => i.getAttribute('src')),
      }));
      if (r.sw > size.width) problems.push(`${tag}: scrolls sideways (${r.sw}px wide, screen is ${size.width}px)`);
      r.broken.forEach(s => problems.push(`${tag}: broken image ${s}`));
      await page.screenshot({ path: path.join(OUT, `${name}-${size.name}.png`), fullPage: true });
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  server.close();
  if (problems.length) {
    console.error('Screenshot check FAILED:\n- ' + [...new Set(problems)].join('\n- ') + `\nScreenshots: ${OUT}`);
    process.exit(2);
  }
  console.error(`Screenshot check passed: ${PAGES.length} pages x ${SIZES.length} sizes. Screenshots: ${OUT}`);
})().catch(e => { console.error('check-pages crashed: ' + e.message); server.close(); process.exit(2); });
