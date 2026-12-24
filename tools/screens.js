// Remakes the side panel screenshots on the website (site/screens/*.jpg) from the real extension/ folder.
// Run from the repo root after a change people can see: node tools/screens.js
// Needs Node and Playwright with Chromium (npm i playwright, then npx playwright install chromium).
// It opens extension/sidepanel.html in a plain browser tab with a stand-in for Chrome's extension
// APIs, so the panel starts fresh with the built-in bank (extension/mvp_espanso.yaml). Nothing is saved.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const ext = path.join(root, 'extension');
const out = path.join(root, 'site', 'screens');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.md': 'text/plain', '.yaml': 'text/plain', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const name = decodeURIComponent(req.url.split('?')[0]);
  const file = name === '/CHANGELOG.md' ? path.join(root, 'CHANGELOG.md') : path.join(ext, path.normalize(name));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'text/plain' });
  fs.createReadStream(file).pipe(res);
});

const version = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8')).version;
const stub = `(() => {
  Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });   // show ⌘, not Ctrl
  const store = {};
  window.chrome = {
    runtime: { getManifest: () => ({ version: ${JSON.stringify(version)} }), getURL: p => '/' + p },
    storage: { local: {
      get: async k => { const o = {}; [].concat(k).forEach(x => { if (x in store) o[x] = store[x]; }); return o; },
      set: async o => { Object.assign(store, o); },
      remove: async k => { [].concat(k).forEach(x => delete store[x]); } },
      onChanged: { addListener: () => {} } },
    permissions: { contains: async () => true, request: async () => true, remove: async () => true },
    tabs: { query: async () => [], get: async () => ({}) },
    scripting: { executeScript: async () => [] }
  };
})();`;

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 760 }, deviceScaleFactor: 2, colorScheme: scheme });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('Page error:', e.message));
    await page.addInitScript(stub);
    await page.goto(base + '/sidepanel.html');
    await page.waitForTimeout(1200);
    const shot = name => page.screenshot({ path: path.join(out, `${name}-${scheme}.jpg`), type: 'jpeg', quality: 82 });

    // Comments: open the first group and star two comments so Favourites shows
    await page.click('#tabComments');
    await page.waitForTimeout(300);
    await page.locator('.gh').first().click();
    await page.waitForTimeout(300);
    const stars = page.locator('.star');
    for (const i of [0, 2]) if (i < await stars.count()) { await stars.nth(i).click(); await page.waitForTimeout(200); }
    await shot('comments');

    // Rubrics: open the built-in task rubric and turn on three strand levels so the Feedback list shows
    await page.click('#tabRubrics');
    await page.waitForTimeout(500);
    // pick the class that holds the built-in task rubric, then the task itself
    const cls = await page.$$eval('#rubrics select[aria-label=Class] option', o => (o.find(x => /Y9/.test(x.value)) || {}).value);
    if (cls) { await page.selectOption('#rubrics select[aria-label=Class]', cls); await page.waitForTimeout(300); }
    const task = await page.$$eval('#rubrics select[aria-label=Rubric] option', o => (o.find(x => /Lab Design/.test(x.value)) || {}).value);
    if (task) { await page.selectOption('#rubrics select[aria-label=Rubric]', task); await page.waitForTimeout(300); }
    const levels = page.locator('.r-lv button');
    for (const i of task ? [4, 11, 21] : [1, 6]) if (i < await levels.count()) { await levels.nth(i).click(); await page.waitForTimeout(200); }
    await shot('rubrics');

    await page.click('#tabSetup');
    await page.waitForTimeout(500);
    await shot('setup');

    // Rubric Editor: the same bank in the full-page editor, on the built-in task rubric
    const bank = await page.evaluate(() => JSON.stringify(bank));
    const ed = await ctx.newPage();
    await ed.setViewportSize({ width: 1280, height: 800 });
    ed.on('pageerror', e => console.log('Editor page error:', e.message));
    await ed.addInitScript(stub.replace('const store = {};', 'const store = {bank: ' + bank + '};'));
    await ed.goto(base + '/editor.html#' + encodeURIComponent(task || ''));
    await ed.waitForTimeout(800);
    await ed.screenshot({ path: path.join(out, `editor-${scheme}.jpg`), type: 'jpeg', quality: 82 });
    await ctx.close();
  }
  await browser.close();
  server.close();
  console.log('Saved 8 screenshots to site/screens/ (version ' + version + ')');
})();
