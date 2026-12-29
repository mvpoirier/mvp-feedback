// Browser checks for MVP Feedback: loads the real extension/ folder in Chromium and uses it like a teacher would.
// Run from the repo root before a release: node tools/test.js            (all groups, about 20 seconds)
//                                          node tools/test.js merge keys  (only these groups)
// Needs Node and Playwright with Chromium (npm i playwright, then npx playwright install chromium).
// Each group gets its own throwaway Chrome profile, so nothing of yours is touched. EXT=path tests another copy.
// Not covered: Insert in real Google Docs, ManageBac and Toddle, which need an account.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const EXT = path.resolve(process.env.EXT || path.join(__dirname, '..', 'extension'));

const groups = {
  // The side panel and the Rubric Editor open together: neither may overwrite the other
  async windows({ panel, editor, ok }) {
    const p = await panel(), e = await editor('Y9 U2 Lab Design');
    const stored = () => p.evaluate(async () => (await chrome.storage.local.get('bank')).bank);
    const has = (b, text) => b.comments.some(c => c.replace.includes(text));
    await e.locator('.grid textarea').first().click(); await e.keyboard.type('EDITOR1'); await e.waitForTimeout(500);
    await p.evaluate(async () => { bank.comments.push(cleanComment({ replace: 'PANEL1', programme: 'General' })); await save(); });
    await e.keyboard.type('EDITOR2'); await e.waitForTimeout(600);
    let b = await stored();
    ok('typing in the editor keeps a comment added in the panel', has(b, 'PANEL1') && has(b, 'EDITOR1EDITOR2'));
    await e.evaluate(() => document.activeElement.blur()); await e.waitForTimeout(200);
    await e.evaluate(() => undoLast()); await e.waitForTimeout(400); b = await stored();
    ok('undo in the editor leaves the panel\'s change', has(b, 'PANEL1') && !has(b, 'EDITOR1'));
    await Promise.all([
      p.evaluate(async () => { for (let i = 0; i < 8; i++) { bank.comments.push(cleanComment({ replace: 'P' + i + '#', programme: 'General' })); await save(); } }),
      e.evaluate(async () => { for (let i = 0; i < 8; i++) { bank.comments.push({ id: RT.uid(), triggers: [], replace: 'E' + i + '#', label: '', programme: 'General', criterion: '', heading: '', tags: [] }); save(true); await new Promise(r => setTimeout(r, 7)); } })]);
    await p.waitForTimeout(600); b = await stored();
    ok('16 saves at the same time are all kept', [0, 1, 2, 3, 4, 5, 6, 7].every(i => has(b, 'P' + i + '#') && has(b, 'E' + i + '#')));
    await p.evaluate(() => { showTab('rubrics'); rub.prog = 'Y9 U2 Lab Design'; rub.crit = null; render(); });
    await p.locator('.r-l').nth(3).click();
    await e.locator('input.name').fill('Y9 New Name'); await e.keyboard.press('Tab'); await p.waitForTimeout(500);
    ok('a picked level follows a rename in the editor', await p.evaluate(() => rub.prog === 'Y9 New Name' && picks.size === 1 && [...picks.keys()][0].startsWith('Y9 New Name')));
    await e.locator('.grid textarea').nth(3).click(); await e.keyboard.type('LASTWORDS'); await e.close({ runBeforeUnload: true }); await p.waitForTimeout(400);
    ok('closing the editor straight after typing keeps the words', has(await stored(), 'LASTWORDS'));
  },

  // Merging and replacing
  async merge({ panel, ok }) {
    const p = await panel();
    const cells = name => p.evaluate(n => bank.comments.filter(c => c.programme === n && FB.isGridComment(c, progByName(n))).length, name);
    ok('a new install fills every built-in rubric', await cells('Y11 U2 Physics Criteria D Research Project') === 32 && !await p.evaluate(() => progByName('Other')));
    const full = await cells('Y9 U2 Lab Design');
    // a backup with a duplicated task (same wording as the original) merged into a bank that hasn't got it
    const backup = await p.evaluate(() => {
      const b = JSON.parse(JSON.stringify(bank)), t = b.programmes.find(x => x.name === 'Y9 U2 Lab Design');
      b.programmes.push(Object.assign(JSON.parse(JSON.stringify(t)), { name: 'Y9 Copy', task: Object.assign({}, t.task, { id: '' }) }));
      for (const c of [...b.comments]) if (c.programme === t.name) b.comments.push(Object.assign({}, c, { id: uid(), programme: 'Y9 Copy' }));
      return b;
    });
    const n = await p.evaluate(() => bank.comments.length);
    await p.evaluate(b => mergeIn(b), backup);
    ok('merging a backup fills a duplicated task', await cells('Y9 Copy') === full, [await cells('Y9 Copy'), full]);
    ok('and adds nothing twice', await p.evaluate(() => bank.comments.length) === n + full);
    await p.evaluate(b => mergeIn(b), backup);
    ok('merging it again adds nothing', await p.evaluate(() => bank.comments.length) === n + full);
    await p.evaluate(async () => { for (const [a, b] of [['General', 'My General'], ['Y9 U2 Lab Design', 'My Lab Design']]) { for (const c of bank.comments) if (c.programme === a) c.programme = b; progByName(a).name = b; } await save(); });
    const groupsBefore = await p.evaluate(() => bank.programmes.length);
    await p.evaluate(b => mergeIn(b), backup);
    ok('groups you renamed don\'t come back', await p.evaluate(() => [bank.programmes.length, bank.comments.length]).then(x => x[0] === groupsBefore && x[1] === n + full));
    await p.evaluate(() => useSeed('replace')); await p.waitForTimeout(300);
    ok('Replace All loads the built-in bank in full', await cells('Y11 U2 Physics Criteria D Research Project') === 32);
    ok('the Espanso export reads back with every group', await p.evaluate(() => normalise(parseEspanso(toEspansoYaml().out, 'x')).comments.every(c => c.programme !== 'Other')));
    await p.evaluate(() => importFile(new File(['{"bank":{"programmes":[null],"comments":[null,{"replace":"FROM FILE","programme":"General"}]}}'], 'x.json')));
    await p.click('#dlgForm button[value=merge]'); await p.waitForTimeout(300);
    ok('a file with damaged entries still imports the good ones', await p.evaluate(() => bank.comments.some(c => c.replace === 'FROM FILE')));
  },

  // A backup put back on a new computer, or an old one put back here
  async restore({ panel, ok }) {
    const p = await panel();
    const r = await p.evaluate(async () => {
      const out = {}, wait = () => new Promise(r => setTimeout(r, 300));
      const ids = bank.comments.slice(0, 40).filter((c, i) => i % 7 === 0).map(c => c.id).reverse();
      for (const id of ids) byId(id).fav = true; bank.favOrder = [...ids]; await save();
      const file = b => JSON.stringify({ app: 'MVP Feedback', v: 1, bank: { programmes: b.programmes, comments: b.comments, favOrder: b.favOrder, classes: b.classes } });
      const mine = file(bank), order = () => bank.favOrder.map(id => byId(id).replace).join('|'), was = order();
      bank = normalise({}); await importFile(new File([mine], 'b.json')); await wait();
      out.stars = order() === was;
      // the same wording in two cells of a rubric of your own, and in two groups
      const b = JSON.parse(JSON.stringify(bank)), n = bank.comments.length;
      b.programmes.push({ name: 'My Rubric', criteria: ['Crit'], levels: ['1', '2'], strands: { Crit: ['i', 'ii'] } }, { name: 'Year 9', criteria: [] }, { name: 'Year 10', criteria: [] });
      for (const s of ['i', 'ii']) for (const l of ['1', '2']) b.comments.push({ id: uid(), replace: l === '1' ? 'Not yet shown.' : 'Shown ' + s, programme: 'My Rubric', criterion: 'Crit', strand: s, level: l });
      for (const g of ['Year 9', 'Year 10', 'Year 10']) b.comments.push({ id: uid(), replace: 'Please see me.', programme: g });
      await mergeIn(parseFile(file(b), 'b.json'));
      out.cells = bank.comments.filter(c => FB.isGridComment(c, progByName('My Rubric'))).length;
      out.groups = bank.comments.filter(c => c.replace === 'Please see me.').map(c => c.programme).join();
      await mergeIn(parseFile(file(b), 'b.json')); out.twice = bank.comments.length - n;
      // a backup from 1.2.3 to 1.2.6: the Y11 U2 comments sat under "Other" and their rubric was empty
      const old = JSON.parse(JSON.stringify(bank)), y = old.programmes.find(x => x.task && x.task.id === 'y11u2-physics-research');
      old.programmes.push({ name: 'Other', criteria: [] });
      for (const c of old.comments) if (c.programme === y.name){ c.programme = 'Other'; c.criterion = ''; delete c.strand; delete c.level; }
      const filled = () => bank.comments.filter(c => FB.isGridComment(c, progByName(y.name))).length;
      await replaceWith(parseFile(file(old), 'old.json'), 'old.json'); out.filed = filled(); out.other = !!progByName('Other');
      await chrome.storage.local.set({ copies: [{ at: Date.now(), why: 'day', bank: JSON.parse(file(old)).bank }] });
      bank.comments = bank.comments.filter(c => c.programme !== y.name); await save(); out.emptied = filled();
      return out;
    });
    ok('a backup on a new computer keeps the order of your favourites', r.stars);
    ok('merging a backup keeps the same wording in two cells of a rubric', r.cells === 4, r.cells);
    ok('and in two groups, once each', r.groups === 'Year 9,Year 10', r.groups);
    ok('merging it again adds nothing', r.twice === 6, r.twice);
    ok('an old backup\'s Y11 U2 comments go into their rubric', r.filed === 32 && !r.other, r);
    await p.click('#tabSetup'); await p.click('text=Earlier Copies…'); await p.waitForSelector('#dlg[open]'); await p.click('#dlgForm .primary'); await p.waitForTimeout(400);
    ok('and so do an earlier copy\'s', r.emptied === 0 && await p.evaluate(() => bank.comments.filter(c => FB.isGridComment(c, bank.programmes.find(x => x.task && x.task.id === 'y11u2-physics-research'))).length) === 32);
  },

  // What goes into a file and comes back
  async files({ panel, ok }) {
    const p = await panel();
    const back = await p.evaluate(() => {
      const mine = bank;
      bank = normalise({ programmes: [{ name: 'A\u2028B', criteria: ['x\u0085y'] }, { name: 'C', criteria: [] }], comments: [
        { replace: 'same', triggers: ['\\a'], programme: 'A\u2028B', criterion: 'x\u0085y', tags: ['t\u2029u'] }, { replace: 'same', triggers: ['\\a'], programme: 'C' },
        { replace: 'ends\n\n', triggers: ['\\b'], programme: 'C' }, { replace: 'next', triggers: ['\\c'], programme: 'C', tags: ['q'] }] });
      const { out } = toEspansoYaml(), b = normalise(parseEspanso(out, 'x')); bank = mine;
      return { cut: /^\s*#.*[\u0085\u2028\u2029]/m.test(out), where: b.comments.map(c => c.programme + '|' + c.criterion + '|' + c.replace) };
    });
    ok('invisible line breaks never cut a # line short', !back.cut);
    ok('the same shortcut and wording in two groups both keep their place', back.where[0] === 'A\u2028B|x\u0085y|same' && back.where[1] === 'C||same', back.where);
    ok('blank lines at the end of a comment come back', back.where[2] === 'C||ends\n\n', back.where);
    // a task in both banks, with different columns
    const task = (crits, levels, critLevels) => ({ name: 'T', criteria: crits, levels, critLevels, strands: Object.fromEntries(crits.map(c => [c, ['i']])), task: { base: '', year: '', class: 'Z' } });
    const merged = (mine, theirs) => p.evaluate(async ([m, t]) => {
      const cells = (who, prog) => prog.criteria.flatMap(cr => FB.levels(prog, cr).map(l => ({ programme: 'T', criterion: cr, strand: 'i', level: l, replace: who + cr + l })));
      bank = normalise({ programmes: [m], comments: cells('mine ', m) }); await save();
      const inc = () => ({ programmes: [t], comments: cells('theirs ', t) });
      await mergeIn(inc()); const n = bank.comments.length; await mergeIn(inc());
      return { hidden: bank.comments.filter(c => !FB.isGridComment(c, progByName('T'))).map(c => c.replace), again: bank.comments.length - n, first: FB.levels(progByName('T'), m.criteria[0]) };
    }, [mine, theirs]);
    let m = await merged(task(['B: x', 'C: y'], ['1', '2']), task(['B: x', 'C: y'], ['1', '2'], { 'C: y': ['1–2', '3–4'] }));
    ok('merging a task with other columns hides no comments', !m.hidden.length && !m.again && m.first.join() === '1,2', m);
    m = await merged(task(['B: x'], ['1', '2']), task(['C: y'], ['1–2', '3–4']));
    ok('a merged criterion brings its own columns', !m.hidden.length && m.first.join() === '1,2', m);
  },

  // Insert, on a stand-in page at a Google address (the real sites need an account)
  async insert({ ctx, panel, ok }) {
    await ctx.route('https://docs.google.com/**', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><textarea id=box></textarea><input id=line><div id=rich contenteditable>Hi </div>
      <div id=late contenteditable></div><div id=host></div><iframe srcdoc="<div id=framed contenteditable></div>"></iframe><script>
      late.addEventListener('beforeinput', e => { e.preventDefault(); const d = e.data; setTimeout(() => { late.textContent += d; }, 5); });
      host.attachShadow({ mode: 'open' }).innerHTML = '<textarea id=shady></textarea>';</script>` }));
    const doc = await ctx.newPage(); await doc.goto('https://docs.google.com/stand-in');
    const p = await panel();
    await p.evaluate(async () => { const [t] = await chrome.tabs.query({ url: 'https://docs.google.com/*' }); history.replaceState(null, '', '?tab=' + t.id); });
    const put = async (box, text) => { await box.click(); await doc.waitForTimeout(60); const r = await p.evaluate(t => insert(t), text); await doc.waitForTimeout(40); return [r, await box.evaluate(e => e.value ?? e.innerText)]; };
    const good = (x, want) => x[0] === true && x[1].replace(/\n+/g, '|') === want;
    let r = await put(doc.locator('#box'), 'One.\n\nTwo.'); ok('Insert fills a text box and keeps the blank line', r[0] === true && r[1] === 'One.\n\nTwo.', r);
    await doc.locator('#box').evaluate(e => e.setSelectionRange(4, 4)); await doc.waitForTimeout(60); await p.evaluate(() => insert('X'));
    ok('it goes in at the cursor', (await doc.locator('#box').inputValue()).startsWith('One.X'));
    r = await put(doc.locator('#line'), 'One.'); ok('a one-line box', good(r, 'One.'), r);
    r = await put(doc.locator('#rich'), 'One.\n\nTwo.'); ok('a rich text box', r[0] === true && /One\.\s+Two\./.test(r[1]), r);
    r = await put(doc.locator('#shady'), 'One.'); ok('a box inside a web component', good(r, 'One.'), r);
    r = await put(doc.frameLocator('iframe').locator('#framed'), 'One.'); ok('a box inside a frame', good(r, 'One.'), r);
    await doc.reload(); await doc.waitForTimeout(100);
    ok('with no box clicked it copies instead', await p.evaluate(() => insert('One.')) === 'copied');
  },

  // tools/merge-bank.js, on a copy of the built-in bank
  async bankfile({ panel, ok }) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvpf-bank-')), bankFile = path.join(dir, 'bank.yaml'), file = path.join(dir, 'new.yaml');
    fs.copyFileSync(path.join(EXT, 'mvp_espanso.yaml'), bankFile);
    const p = await panel(), read = () => p.evaluate(t => normalise(parseEspanso(t, 'x')), fs.readFileSync(bankFile, 'utf8'));
    const before = await read();
    fs.writeFileSync(file, await p.evaluate(() => {
      const mine = bank, cell = (g, cr, l, t) => ({ replace: t || 'new ' + cr + l, triggers: ['\\new'], programme: g, criterion: cr, strand: 'i', level: l });
      bank = normalise({ programmes: [{ name: 'MYP Sciences', criteria: ['E: New\u2028'], levels: ['1', '2'], strands: { 'E: New\u2028': ['i'] } }, { name: 'Second', criteria: [] }],
        comments: [cell('MYP Sciences', 'E: New\u2028', '1'), cell('MYP Sciences', 'E: New\u2028', '2'), { replace: 'twice', triggers: ['\\tw'], programme: 'MYP Sciences' }, { replace: 'twice', triggers: ['\\tw'], programme: 'Second' }] });
      const { out } = toEspansoYaml(); bank = mine; return out;
    }));
    const merge = () => require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'merge-bank.js'), file], { env: Object.assign({}, process.env, { BANK: bankFile }) });
    merge(); const b = await read(), once = fs.readFileSync(bankFile, 'utf8');
    ok('merging a new bank file keeps every comment and place', before.comments.every(c => b.comments.some(d => ['replace', 'programme', 'criterion', 'strand', 'level', 'year'].every(k => c[k] === d[k]))));
    ok('a new criterion keeps its own marks', await p.evaluate(b => { const g = b.programmes.find(x => x.name === 'MYP Sciences'); return b.comments.filter(c => c.criterion.startsWith('E: New') && FB.isGridComment(c, g)).length === 2 && FB.levels(g, 'A: Knowing and understanding')[0] === '1–2'; }, b));
    ok('one comment in two groups stays in both', b.comments.filter(c => c.replace === 'twice').map(c => c.programme).join() === 'MYP Sciences,Second');
    merge(); ok('merging the same file again changes nothing', fs.readFileSync(bankFile, 'utf8') === once);
    fs.rmSync(dir, { recursive: true, force: true });
  },

  // 1.6.0: criterion headings, wider search, the MVP Rubrics group and empty cells
  async features({ panel, editor, ok }) {
    const p = await panel(), L = 'Y9 U2 Lab Design';
    await p.evaluate(n => { showTab('rubrics'); const g = progByName(n); rub.prog = n; for (const [i, s] of [[0, 'i'], [0, 'ii'], [1, 'i']]) picks.set(pickKey(n, g.criteria[i], s), bank.comments.find(c => FB.inCell(c, g, g.criteria[i], s, '5')).id); render(); }, L);
    const text = () => p.evaluate(() => rubricText()), plain = await text();
    ok('the feedback text has no headings to start with', !/Criterion/.test(plain) && plain.split('\n\n').length === 3);
    await p.click('.fb-bar'); await p.click('.crit-lines'); const t = await text();
    ok('the switch adds a heading above each criterion', /^Criterion B \(Inquiring and designing\)\n\S/.test(t) && /\n\nCriterion C \(Processing and evaluating\)\n\S/.test(t) && t.match(/Criterion /g).length === 2, t.slice(0, 80));
    await p.reload(); await p.waitForTimeout(500);
    ok('and stays on', await p.evaluate(() => prefs.critLines) && await text() === t);
    ok('with two rubrics the heading names the rubric', await p.evaluate(() => { const g = progByName('DP Internal Assessment'), c = bank.comments.find(c => FB.isGridComment(c, g)); picks.set(pickKey(g.name, c.criterion, c.strand), c.id); return rubricText().includes('DP Internal Assessment · ' + c.criterion + '\n'); }));

    await p.click('#tabComments');
    const find = async word => { await p.fill('#q', word); return p.evaluate(() => [...document.querySelectorAll('#list .card')].map(x => (x.querySelector('.chip') || {}).textContent)); };
    ok('search finds a shortcut', (await find('\\m5aiii12')).join() === 'Aiii · 1–2 · MYP 5');
    ok('without its backslash too', (await find('m5aiii')).length === 4);
    ok('and one from the other year, with its label', (await find('\\m3aiii12')).join() === 'Aiii · 1–2 · MYP 3');
    const both = await find('aiii 1–2');
    ok('the year that is switched on comes first', both[0].endsWith('MYP 5') && both.some(x => x.endsWith('MYP 3')), both);
    const first = await p.evaluate(() => { prefs.gridInComments = true; renderList(); const r = document.querySelector('#list .chip').textContent; prefs.gridInComments = false; renderList(); return r; });
    ok('also when rubric comments show in Comments', first.endsWith('MYP 5'), first);
    const heads = await p.evaluate(() => ['B', 'B: Inquiring', 'Criterion B – Inquiring', 'X-ray skills', 'Research design'].map(crit => groupTitle({ prog: 'a', crit }, [{ prog: 'a' }])).join('|'));
    ok('headings suit every way to name a criterion', heads === 'Criterion B|Criterion B (Inquiring)|Criterion B (Inquiring)|X-ray skills|Research design', heads);
    await p.setViewportSize({ width: 320, height: 420 }); await p.click('#tabRubrics'); await p.evaluate(() => { prefs.textSize = 'l'; applyTextSize(); fbOpen = true; render(); });
    const fit = await p.evaluate(() => { const l = document.querySelector('.fb-list'), s = l.querySelector('.crit-lines'); return [l.clientHeight, l.scrollWidth - l.clientWidth, s.getBoundingClientRect().right <= innerWidth]; });
    ok('the Feedback list keeps its room on a small panel with Large text', fit[0] > 60 && fit[1] <= 0 && fit[2], fit);
    ok('ordinary words don\'t match shortcuts', await p.evaluate(() => { q = 'cite'; const c = bank.comments.find(c => c.triggers.includes('\\apa')); const hit = isShortcut(c, 'ap'); q = ''; return !hit; }));

    const e = await editor(L), kinds = () => e.evaluate(() => [...document.querySelectorAll('.side .kind')].map(x => x.textContent).join());
    ok('the editor heads built-in rubrics', await kinds() === 'MVP Rubrics,MVP Rubrics');
    await e.evaluate(n => { duplicate(bank.programmes.find(x => x.name === n)); }, L); await e.fill('.rt-dlg input[type=text]', 'My Copy'); await e.click('.rt-dlg button[type=submit]'); await e.waitForTimeout(200);
    ok('and your own copy goes under My Rubrics', (await kinds()).startsWith('MVP Rubrics,My Rubrics'));
    const gaps = () => e.evaluate(() => (document.querySelector('.ctab.on .gaps') || {}).textContent || '');
    ok('a full rubric shows no empty cells', await gaps() === '' && !await e.locator('.gap-btn').isVisible());
    const cell = e.locator('.grid textarea');
    await cell.nth(9).click(); await e.keyboard.press('Control+a'); await e.keyboard.press('Delete'); await cell.nth(0).click(); await e.waitForTimeout(150);
    ok('emptying a cell counts it', await gaps() === ' · 1 empty');
    await e.click('.ctab.on .gaps'); ok('clicking the count goes to it', await e.evaluate(() => [...document.querySelectorAll('.grid textarea')].indexOf(document.activeElement)) === 9);
    await e.keyboard.type('Back'); await e.waitForTimeout(100);
    ok('writing in it clears the count and keeps the cursor', await gaps() === '' && await e.evaluate(() => document.activeElement.value) === 'Back');
    await e.keyboard.press('Control+a'); await e.keyboard.press('Delete');
    await e.locator('.ctab').nth(1).scrollIntoViewIfNeeded(); const c = await e.locator('.ctab').nth(1).boundingBox(); await e.mouse.move(c.x + c.width - 6, c.y + 8); await e.mouse.down(); await e.waitForTimeout(80); await e.mouse.up(); await e.waitForTimeout(100);
    ok('a click on another criterion straight after emptying a cell still lands', await e.evaluate(() => crit.startsWith('C') && /1 empty/.test(document.querySelector('.ctab').textContent)));
  },

  // The edit boxes
  async dialogs({ panel, editor, ok }) {
    const p = await panel(), menu = i => p.locator('#dlgForm select').nth(i);
    await p.locator('.r-l').nth(1).click();
    ok('Undo after deleting a picked comment picks it again', await p.evaluate(async () => { await deleteComment([...picks.values()][0]); const none = picks.size; await undoLast(); return none === 0 && rubricPicks().length === 1; }));
    ok('and so does Undo after Replace All', await p.evaluate(async () => { await useSeed('replace'); const none = picks.size; await undoLast(); return none === 0 && rubricPicks().length === 1; }));
    await p.evaluate(() => { showTab('comments'); openEdit(bank.comments.find(c => c.criterion && !c.year)); });
    await menu(1).selectOption('');
    ok('a comment\'s criterion can be set to none', await menu(1).inputValue() === '');
    await p.evaluate(() => { $('#dlg').close(); openEdit(bank.comments.find(c => c.programme === 'MYP Sciences' && c.year === 'MYP 5')); });
    await menu(4).selectOption('MYP 3'); await menu(1).selectOption({ index: 3 });
    ok('changing the criterion keeps the year you chose', await menu(4).inputValue() === 'MYP 3');
    await p.evaluate(() => { $('#dlg').close(); newTask({}); toast('Give the task a name.', null, true); }); await p.waitForTimeout(250);
    ok('messages show above an open dialog', await p.evaluate(() => $('#toast').matches(':popover-open') && getComputedStyle($('#toast')).opacity === '1' && $('#toast').getBoundingClientRect().bottom < document.querySelector('.rt-dlg [type=submit]').getBoundingClientRect().top));
    await p.evaluate(() => { document.querySelector('.rt-dlg').close(); showTab('setup'); });
    await p.fill('#setup input.field', 'school.exa'); await p.evaluate(() => chrome.storage.local.set({ years: { x: 'y' } })); await p.waitForTimeout(250);
    ok('a half-typed web address in Setup stays', await p.inputValue('#setup input.field') === 'school.exa' && await p.evaluate(() => document.activeElement.matches('#setup input.field')));
    const n = await p.evaluate(async () => (await chrome.storage.local.get('copies')).copies?.length || 0);
    const e = await editor('Y9 U2 Lab Design'), t = e.locator('.grid textarea');
    await t.first().click(); await e.keyboard.press('Control+a'); await e.keyboard.press('Delete'); await t.nth(1).click(); await e.waitForTimeout(150);
    ok('emptying a cell and clicking the next one keeps the cursor there', await e.evaluate(() => [...document.querySelectorAll('.grid textarea')].indexOf(document.activeElement)) === 1);
    ok('and the emptied cell can be written in again', await t.first().getAttribute('placeholder') === 'Empty: click to write');
    await e.click('.top .btn.danger'); await e.waitForTimeout(400);
    ok('deleting a task in the editor keeps an earlier copy', await p.evaluate(async () => (await chrome.storage.local.get('copies')).copies.some(c => c.why === 'delete')), n);
  },

  // The backup reminder in Setup
  async reminder({ panel, ok }) {
    let p = await panel();
    const day = 86400000, card = () => p.locator('#setup .scard.due'), dot = () => p.evaluate(() => !document.querySelector('#setupDot').hidden);
    await p.click('#tabSetup');
    ok('a new install is not asked for a backup', await card().count() === 0 && !await dot());
    // three weeks on, with changes and no backup yet
    await p.evaluate(async d => { const { bank: b } = await chrome.storage.local.get('bank'); b.updatedAt = Date.now() - 22 * d; await chrome.storage.local.set({ bank: b, backupSince: Date.now() - 21 * d }); }, day);
    await p.close(); p = await panel();
    ok('still quiet while nothing has changed', !await dot());
    await p.evaluate(async () => { bank.comments.push(cleanComment({ replace: 'NEW ONE', programme: 'General' })); await save(); render(); });
    ok('a dot shows on Setup when a backup is due', await dot());
    await p.click('#tabSetup');
    ok('the card says there is no backup yet', /not exported a backup yet/.test(await card().innerText()));
    await p.click('text=Remind Me in a Week');
    ok('Remind Me in a Week hides it', await card().count() === 0 && !await dot());
    await p.evaluate(async () => { await chrome.storage.local.set({ backupSnooze: Date.now() - 1 }); }); await p.close(); p = await panel(); await p.click('#tabSetup');
    ok('and it comes back after the week', await card().count() === 1);
    await Promise.all([p.waitForEvent('download'), card().locator('text=Export Backup Now').click()]); await p.waitForTimeout(200);
    ok('Export Backup Now clears it', await card().count() === 0 && !await dot());
    // sixteen days after that backup: one comment added, two reworded
    await p.evaluate(async d => { await chrome.storage.local.set({ exportedAt: Date.now() - 16 * d });
      bank.comments.push(cleanComment({ replace: 'ANOTHER', programme: 'General' })); bank.comments[0].replace += ' x'; bank.comments[1].replace += ' y'; await save(); }, day);
    await p.close(); p = await panel(); await p.click('#tabSetup');
    const text = await card().innerText();
    ok('the card counts what changed since the backup', /16 days ago/.test(text) && /added 1 comment and changed 2\./.test(text), text);
    await p.evaluate(async () => { bank.comments = bank.comments.filter(c => c.replace !== 'ANOTHER').slice(0, -1); await save(); render(); });
    ok('and what was removed', /changed 2 comments and removed 1\./.test(await card().innerText()), await card().innerText());
    // a backup exported in a second window clears the card in this one; then it is due again for the checks below
    const q = await panel(); await q.evaluate(() => exportBackup()); await p.waitForTimeout(300);
    ok('a backup made in another window clears the card here', await card().count() === 0 && !await dot());
    await q.evaluate(async d => { await chrome.storage.local.set({ exportedAt: Date.now() - 16 * d }); bank.comments[2].replace += ' z'; await save(); }, day); await q.close(); await p.waitForTimeout(300);
    await p.setViewportSize({ width: 360, height: 800 }); await p.click('#setup [aria-label="Text Size"] >> text=Large'); await p.waitForTimeout(200);
    ok('the Backup Reminder buttons fit a narrow panel at Large', await p.evaluate(() => { const b = document.querySelector('#setup'); return b.scrollWidth <= b.clientWidth; }));
    await p.click('#setup [aria-label="Text Size"] >> text=Small');
    await p.click('#setup [aria-label="Backup Reminder"] >> text=Never');
    ok('Never turns the reminder off', await card().count() === 0 && !await dot());
    await p.click('#setup [aria-label="Backup Reminder"] >> text=Weekly'); await p.close(); p = await panel(); await p.click('#tabSetup');
    ok('the choice is remembered', await card().count() === 1 && await p.locator('#setup [aria-label="Backup Reminder"] .on').innerText() === 'Weekly');
  },

  // Earlier copies and the backup line
  async copies({ panel, editor, ok }) {
    const p = await panel();
    const copies = () => p.evaluate(async () => ((await chrome.storage.local.get('copies')).copies || []).map(c => [c.why, c.bank.comments.length]));
    const n = await p.evaluate(() => bank.comments.length);
    await p.evaluate(() => chrome.storage.local.remove(['copies', 'copyDay'])); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(() => deleteComment(bank.comments[0].id)); await p.waitForTimeout(200);
    await p.evaluate(() => deleteComment(bank.comments[0].id)); await p.waitForTimeout(200);
    ok('one copy a day, from before the first change', JSON.stringify(await copies()) === JSON.stringify([['day', n]]), await copies());
    await p.evaluate(() => useSeed('replace')); await p.waitForTimeout(300);
    ok('a copy is kept before Replace All', (await copies())[0].join() === 'replace,' + (n - 2), await copies());
    await p.click('#tabSetup'); await p.click('text=Earlier Copies…'); await p.waitForSelector('#dlg[open]');
    ok('the copies are listed', await p.locator('#dlgForm .rt-choice').count() === 2);
    await p.locator('#dlgForm .rt-choice').first().click(); await p.click('#dlgForm .primary'); await p.waitForTimeout(300);
    ok('going back restores that bank', await p.evaluate(async () => (await chrome.storage.local.get('bank')).bank.comments.length) === n - 2);
    await p.click('#toast button'); await p.waitForTimeout(300);
    ok('and can be undone', await p.evaluate(() => bank.comments.length) === n);
    for (let i = 0; i < 9; i++) await p.evaluate(async i => { bank.comments[0].replace = 'v' + i; await save(); await RT.keepCopy(bank, 'merge'); }, i);
    ok('old copies make room for new ones', (await copies()).filter(c => c[0] !== 'day').length === 5 && (await copies()).some(c => c[0] === 'day'), await copies());
    ok('the bank shows it was never backed up', /never backed up/.test(await p.innerText('#setup')));
    await Promise.all([p.waitForEvent('download'), p.click('text=Export Backup (.json)')]);
    ok('then when it was', /last backup just now/.test(await p.innerText('#setup')));
    await p.evaluate(() => chrome.storage.local.remove(['copies', 'copyDay']));
    const e = await editor('MYP Sciences'); await e.locator('.grid textarea').first().click(); await e.keyboard.type('X'); await e.waitForTimeout(600);
    ok('changes made in the editor get a daily copy too', (await copies()).join().startsWith('day,'));
    // Chrome refuses to save
    await p.evaluate(async () => { const set = chrome.storage.local.set.bind(chrome.storage.local); chrome.storage.local.set = async o => { if (o.bank) throw new Error('full'); return set(o); }; await toggleFav(bank.comments[0].id); }); await p.waitForTimeout(100);
    ok('a failed save says so', /could not save/.test(await p.innerText('#toast')));
  },

  // Rubrics tab: marking, keys, renames
  async rubrics({ panel, ok }) {
    const p = await panel();
    const show = name => p.evaluate(n => { showTab('rubrics'); picks.clear(); rub.prog = n; rub.crit = null; render(); }, name);
    const lit = () => p.locator('.r-l.on').count();
    await show('Y9 U2 Lab Design');
    await p.click('.autoclear'); await p.keyboard.press('5');
    ok('number keys still work after tapping Auto-Clear', await lit() === 1);
    await p.click('.autoclear'); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(300);
    ok('Insert that had to copy clears the picks, with Undo', await lit() === 0 && /Undo/.test(await p.innerText('#toast')));
    await p.click('#toast button'); ok('Undo brings them back', await lit() === 1);
    await show('DP Internal Assessment'); await p.click('.keys');
    ok('the keys list shows D R M', (await p.innerText('.kpop')).startsWith('D R M'));
    await p.keyboard.press('r'); ok('R picks and the list closes', await lit() === 1 && !await p.$('.kpop'));
    await show('Y11 U2 Physics Criteria D Research Project');
    ok('a long task name shows in full', await p.isVisible('.r-full'));
    const onGrid = () => p.evaluate(() => bank.comments.filter(c => c.programme === 'MYP Sciences' && FB.isGridComment(c, progByName('MYP Sciences'))).length), n = await onGrid();
    await p.evaluate(() => openGrid(progByName('MYP Sciences')));
    await p.locator('#dlgForm input').first().fill('1-2, 3-4, 5-6, 7-8'); await p.click('#dlgForm .primary'); await p.waitForTimeout(200);
    ok('renaming levels keeps every comment on the grid', await onGrid() === n);
    await p.evaluate(() => openGrid(progByName('MYP Sciences')));
    await p.locator('#dlgForm input').first().fill('1-2, 3-4'); await p.click('#dlgForm .primary'); await p.waitForTimeout(150);
    ok('removing levels warns first', await p.isVisible('#dlgForm .hint.warn') && await onGrid() === n);
    await p.click('#dlgForm button[type=button]:has-text("Cancel")');
    await p.evaluate(() => openGroup(progByName('MYP Sciences'))); await p.fill('#dlgForm input', 'MYP S'); await p.click('#dlgForm .primary'); await p.waitForTimeout(200);
    ok('renaming a rubric keeps its tasks linked', await p.evaluate(() => bank.programmes.filter(x => x.task).every(x => x.task.base === 'MYP S')));
  },

  // Rewording a comment for one student: used once, never stored
  async reword({ panel, ok }) {
    const p = await panel(), SECRET = 'Sam did this well';
    const start = () => p.evaluate(() => { showTab('rubrics'); picks.clear(); rub.prog = 'Y9 U2 Lab Design'; rub.crit = null; render(); });
    const reword = async () => { await p.locator('.r-l').nth(3).click(); await p.click('.fb-bar'); await p.click('[aria-label="Reword this comment"]'); await p.fill('#dlgForm textarea', SECRET); await p.click('#dlgForm button[value=ok]'); await p.waitForTimeout(100); };
    const text = () => p.evaluate(() => rubricText()), stored = () => p.evaluate(async () => JSON.stringify(await chrome.storage.local.get(null)));
    await start(); const n = await p.evaluate(() => bank.updatedAt); await reword();
    ok('the Feedback list and text use the rewording', (await p.innerText('.fb-item')).includes(SECRET) && await text() === SECRET);
    ok('the bank is unchanged', await p.evaluate(() => bank.updatedAt) === n);
    await p.click('[aria-label="Back to the wording in your bank"]'); ok('↺ goes back to the bank\'s wording', !(await text()).includes('Sam'));
    await p.click('[aria-label="Reword this comment"]'); await p.fill('#dlgForm textarea', SECRET); await p.click('#dlgForm button[value=ok]'); await p.waitForTimeout(100);
    await p.evaluate(() => { copyText = async t => { window.copied = t; return true; }; });
    await p.click('.t-btns .btn:has-text("Copy")'); await p.waitForTimeout(150);
    ok('Copy uses it, then forgets it', await p.evaluate(() => window.copied) === SECRET && await p.evaluate(() => reworded.size) === 0);
    await p.click('#toast button'); ok('Undo brings it back', await text() === SECRET);
    await p.click('.t-btns .clear'); ok('Clear forgets it', await p.evaluate(() => reworded.size) === 0);
    await p.evaluate(() => { prefs.autoClear = false; }); await start(); await reword(); await p.click('.t-btns .btn:has-text("Copy")'); await p.waitForTimeout(150);
    ok('with Auto-Clear off, Copy keeps the pick but forgets the rewording', await p.evaluate(() => [picks.size, reworded.size].join()) === '1,0' && /forgotten/.test(await p.innerText('#toast')));
    await start(); await reword(); await p.click('.t-btns .primary'); await p.waitForTimeout(250);
    ok('so does Insert', await p.evaluate(() => window.copied) === SECRET && await p.evaluate(() => reworded.size) === 0);
    await start(); await reword(); await p.click('.fb-bar'); await p.locator('.r-l').nth(5).click(); ok('picking another level forgets it', await p.evaluate(() => reworded.size) === 0);
    await start(); await reword(); await p.evaluate(() => toggleFav(bank.comments[0].id)); await p.waitForTimeout(200);
    ok('it is never written to storage', !(await stored()).includes('Sam did'));
    await p.reload(); await p.waitForTimeout(600); ok('reopening the panel keeps the pick, not the rewording', await p.evaluate(() => picks.size) === 1 && !(await text()).includes('Sam'));
    await p.click('.fb-bar'); await p.click('[aria-label="Reword this comment"]'); await p.click('#dlgForm button[value=bank]'); await p.waitForTimeout(150);
    ok('Edit My Bank opens the usual editor', /Edit Comment/.test(await p.innerText('#dlgForm h3')));
    await p.fill('#dlgForm textarea', 'For everyone'); await p.click('#dlgForm button[value=ok]'); await p.waitForTimeout(200); ok('and changes it for good', await text() === 'For everyone');
  },

  // Comments tab: search, moving, shortcuts
  async comments({ panel, ok }) {
    const p = await panel(); await p.click('#tabComments');
    await p.fill('#q', 'scientific reasoning');
    ok('search finds comments that are only in Rubrics', await p.evaluate(() => /^Rubrics [1-9]/.test($('.seg .on').textContent) && !!$('.chip')));
    await p.fill('#q', ''); await p.evaluate(() => { collapsed = { General: false }; renderList(); });
    const order = () => p.evaluate(() => [...document.querySelectorAll('#list .gbox:first-child .card')].map(c => c.dataset.id)), was = await order();
    await p.locator('.card').nth(2).hover(); await p.locator('.card').nth(2).locator('[aria-label="Move Down"]').click(); await p.waitForTimeout(250);
    ok('↓ moves a comment down', (await order())[3] === was[2]);
    await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok('and again from the keyboard', (await order())[4] === was[2]);
    await p.click('#tabRubrics'); await p.keyboard.press('Control+k');
    ok('Ctrl+K searches on Windows and Chromebooks', await p.evaluate(() => tab === 'comments' && document.activeElement.id === 'q') && /Ctrl\+K/.test(await p.getAttribute('#q', 'placeholder')));
    const m = await panel(true);
    ok('a Mac still shows ⌘', /⌘K/.test(await m.getAttribute('#q', 'placeholder'))); await m.click('#tabRubrics'); await m.keyboard.press('Meta+k');
    ok('and ⌘K works', await m.evaluate(() => tab === 'comments'));
  },

  // Rubric Editor
  async editor({ panel, editor, ok }) {
    const p = await panel(), e = await editor('MYP Sciences');
    const cut = () => e.evaluate(() => [...document.querySelectorAll('.grid textarea')].filter(t => t.scrollHeight > t.clientHeight + 1).length);
    await e.setViewportSize({ width: 760, height: 800 }); await e.waitForTimeout(150);
    ok('no text is cut off after a resize', await cut() === 0); await e.setViewportSize({ width: 1280, height: 800 });
    await p.evaluate(() => showTab('setup')); await p.click('text=Large'); await e.waitForTimeout(250);
    ok('Text Size reaches the editor', await e.evaluate(() => document.body.style.zoom) === '1.25' && await cut() === 0);
    const n = await e.evaluate(() => bank.programmes.length);
    await e.evaluate(() => newTask({})); await e.click('.rt-dlg button[type=button]');
    ok('cancelling a dialog adds no Undo step', await e.evaluate(() => undo.length) === 0);
    await e.evaluate(() => newTask({})); await e.fill('.rt-dlg input[type=text]', 'New Task'); await e.click('.rt-chk input'); await e.click('.rt-dlg button[type=submit]'); await e.waitForTimeout(250);
    ok('New Task Rubric makes one', await e.evaluate(() => bank.programmes.length) === n + 1);
    await e.keyboard.press('Control+z'); await e.waitForTimeout(250);
    ok('Ctrl+Z takes it back', await e.evaluate(() => bank.programmes.length) === n);
  }
};

async function run(name) {
  const out = [], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvpf-'));
  const ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 380, height: 800 }, acceptDownloads: true,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT] });
  ctx.setDefaultTimeout(6000);
  try {
    const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 15000 }), id = sw.url().split('/')[2];
    const open = async (url, size, mac) => {
      const page = await ctx.newPage(); if (size) await page.setViewportSize(size);
      page.on('pageerror', x => out.push([false, 'page error: ' + x.message]));
      await page.addInitScript(m => Object.defineProperty(navigator, 'platform', { get: () => m ? 'MacIntel' : 'Win32' }), !!mac);
      await page.goto(`chrome-extension://${id}/${url}`);
      // start-up can be slow on a busy machine: wait until it has finished, then a moment for the first drawing
      await page.waitForFunction(() => typeof ready === 'boolean' ? ready : !!bank && !!document.querySelector('.side'), null, { timeout: 15000 });
      await page.waitForTimeout(300); return page;
    };
    await groups[name]({ ctx, ok: (label, good, info) => out.push([!!good, label, info]), panel: mac => open('sidepanel.html', null, mac),
      editor: rubric => open('editor.html#' + encodeURIComponent(rubric), { width: 1280, height: 800 }) });
  } catch (x) { out.push([false, 'stopped: ' + x.message]); }
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  return [name, out];
}

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(groups);
  const wrong = names.find(n => !groups[n]); if (wrong) { console.log(`No group called ${wrong}. Groups: ${Object.keys(groups).join(', ')}`); process.exit(1); }
  let bad = 0, all = 0;
  for (let i = 0; i < names.length; i += 3) for (const [name, out] of await Promise.all(names.slice(i, i + 3).map(run))) {   // three browsers at a time
    console.log(name);
    for (const [good, label, info] of out) { all++; if (!good) bad++; console.log(`  ${good ? '✓' : '✗ FAILED:'} ${label}${!good && info !== undefined ? ' ' + JSON.stringify(info) : ''}`); }
  }
  console.log(bad ? `${bad} of ${all} checks failed.` : `All ${all} checks passed.`);
  process.exit(bad ? 1 : 0);
})();
