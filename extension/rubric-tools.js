"use strict";
/* Rubric tools for MVP Feedback: classes, task rubrics built from several criteria, pasting a rubric table and
 * sharing a task rubric as a file. Used by the side panel (sidepanel.js) and the full-page Rubric Editor (editor.js).
 *
 * A task rubric is a group with programme.task = {base, year, class, id?}:
 *   base   the general rubric it came from, such as "MYP Sciences"
 *   year   such as "MYP 3"
 *   class  a course and year, such as "Y9 Science" (each task is in one class)
 *   id     only on Mike Poirier's built-in task rubrics (task-rubrics.js)
 * bank.classes keeps the order of the classes, including ones with no tasks yet. */
(function(root){
  const RT = {};
  const uid = () => Math.random().toString(36).slice(2, 10);
  RT.uid = uid;
  RT.MARKS = ["1", "2", "3", "4", "5", "6", "7", "8"];
  RT.LIBRARY = "\u0001library";   // the Class menu's "IB Rubric Library", always listed first (general rubrics such as MYP Sciences)
  RT.NOCLASS = "";                // tasks not in a class yet

  function h(tag, attrs, ...kids){
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)){
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) el.append(k);
    return el;
  }
  RT.h = h;
  const opt = (value, label, sel) => h("option", {value, selected: sel}, label);
  const clone = x => JSON.parse(JSON.stringify(x));
  const same = (a, b) => JSON.stringify(a || []) === JSON.stringify(b || []);

  /* ---------- classes and tasks ---------- */
  RT.classOf = p => (p && p.task && p.task.class) || "";
  RT.classes = bank => {
    const out = [...(bank.classes || [])];
    for (const p of bank.programmes) if (p.task && p.task.class && !out.includes(p.task.class)) out.push(p.task.class);
    return out;
  };
  RT.tasksIn = (bank, cls) => bank.programmes.filter(p => p.task && RT.classOf(p) === cls && FB.hasGrid(p));
  RT.library = bank => bank.programmes.filter(p => !p.task && FB.hasGrid(p));
  // Mike Poirier's built-in task rubrics (task-rubrics.js). A copy made with Duplicate has no task id, so it counts as the teacher's own.
  RT.isMVPTask = p => !!(p && p.task && p.task.id && Array.isArray(root.TASK_RUBRICS) && root.TASK_RUBRICS.some(t => t.id === p.task.id));
  RT.addClass = (bank, name) => {
    name = (name || "").trim(); if (!name) return "";
    bank.classes = RT.classes(bank);
    if (!bank.classes.includes(name)) bank.classes.push(name);
    return name;
  };
  RT.base = (bank, p) => p && p.task ? bank.programmes.find(x => x.name === p.task.base && !x.task) : null;
  RT.freeName = (bank, name) => {
    let n = name, i = 2;
    while (bank.programmes.some(p => p.name === n)) n = `${name} (${i++})`;
    return n;
  };
  // Keep a task's criteria in the order of its general rubric (A, B, C, D).
  RT.sortCriteria = (bank, p) => {
    const b = RT.base(bank, p), order = b ? b.criteria : [];
    const at = cr => { const i = order.indexOf(cr); return i < 0 ? 900 + p.criteria.indexOf(cr) : i; };
    p.criteria.sort((x, y) => at(x) - at(y));
  };
  // Set one criterion's strands and columns. The first criterion sets the task's own columns; others keep theirs.
  RT.setGrid = (p, crit, strands, levels) => {
    p.strands = Object.assign({}, p.strands || {}, {[crit]: [...strands]});
    if (!p.levels || !p.levels.length || (p.criteria.length === 1 && p.criteria[0] === crit)) p.levels = [...levels];
    p.critLevels = Object.assign({}, p.critLevels || {});
    if (same(levels, p.levels)) delete p.critLevels[crit]; else p.critLevels[crit] = [...levels];
    if (!Object.keys(p.critLevels).length) delete p.critLevels;
  };
  const copyComment = (c, prog, crit) => {
    const d = clone(c);
    d.id = uid(); d.programme = prog; d.criterion = crit; d.triggers = [];
    delete d.fav; delete d.year;
    return d;
  };

  /* ---------- add a criterion to a task ---------- */
  // from: "general" (copy the general rubric's comments for the task's year), "blank" (marks 1 to 8), or "task" (copy from another task)
  RT.addCriterion = (bank, p, crit, from, srcName) => {
    const base = RT.base(bank, p);
    let strands, levels, src = [];
    if (from === "task"){
      const s = bank.programmes.find(x => x.name === srcName);
      if (!s || !FB.strands(s, crit).length) throw new Error("That task has no " + crit + ".");
      strands = FB.strands(s, crit); levels = FB.levels(s, crit);
      src = bank.comments.filter(c => c.programme === s.name && c.criterion === crit && FB.isGridComment(c, s));
    } else if (from === "general"){
      if (!base || !FB.strands(base, crit).length) throw new Error("The general rubric has no grid for " + crit + ".");
      strands = FB.strands(base, crit); levels = FB.levels(base, crit);
      const yr = p.task.year;
      src = bank.comments.filter(c => c.programme === base.name && c.criterion === crit && FB.isGridComment(c, base) && FB.yearOK(c, yr));
    } else {
      strands = base && FB.strands(base, crit).length ? FB.strands(base, crit) : ["i", "ii", "iii"];
      levels = [...RT.MARKS];
    }
    if (!p.criteria.includes(crit)) p.criteria.push(crit);
    RT.setGrid(p, crit, strands, levels);
    RT.sortCriteria(bank, p);
    for (const c of src) bank.comments.push(copyComment(c, p.name, crit));
    return src.length;
  };

  RT.newTask = (bank, {name, cls, base, year, crits, from}) => {
    const p = {name, criteria: [], task: {base: base || "", year: year || "", class: RT.addClass(bank, cls)}};
    bank.programmes.push(p);
    let n = 0;
    for (const cr of crits) n += RT.addCriterion(bank, p, cr, from);
    if (!crits.length){ p.criteria.push("Criterion"); RT.setGrid(p, "Criterion", ["i", "ii", "iii"], RT.MARKS); }
    return {p, n};
  };

  RT.removeCriterion = (bank, p, crit) => {
    p.criteria = p.criteria.filter(x => x !== crit);
    if (p.strands) delete p.strands[crit];
    if (p.critLevels){ delete p.critLevels[crit]; if (!Object.keys(p.critLevels).length) delete p.critLevels; }
    bank.comments = bank.comments.filter(c => !(c.programme === p.name && c.criterion === crit));
    // the first criterion left decides the task's own columns
    if (p.criteria.length && p.critLevels && p.critLevels[p.criteria[0]]){
      const first = p.criteria[0], lv = p.critLevels[first], old = p.levels;
      for (const cr of p.criteria.slice(1)) if (!(p.critLevels && p.critLevels[cr])) { p.critLevels[cr] = [...old]; }
      p.levels = [...lv]; delete p.critLevels[first];
      if (!Object.keys(p.critLevels).length) delete p.critLevels;
    }
  };

  /* ---------- paste a rubric table (from Google Docs, Sheets, Word or a web page) ---------- */
  // Rows are strands and columns are levels. The first row holds the level names, the first column the strand names.
  RT.parseTable = (html, text) => {
    let rows = [];
    if (html && /<table/i.test(html)){
      const doc = new DOMParser().parseFromString(html, "text/html");
      const t = doc.querySelector("table");
      rows = [...t.querySelectorAll("tr")].map(tr => [...tr.querySelectorAll("th,td")].map(td => cellText(td)));
    } else if (text){
      rows = splitTSV(text);
    }
    rows = rows.filter(r => r.some(x => x.trim()));
    if (rows.length < 2 || Math.max(...rows.map(r => r.length)) < 2) return null;
    const head = rows[0].slice(1).map(x => x.trim());
    const levels = head.map((x, i) => x || String(i + 1));
    const out = {levels, rows: []};
    for (const r of rows.slice(1)){
      const strand = (r[0] || "").trim();
      if (!strand) continue;
      out.rows.push({strand, cells: levels.map((_, i) => (r[i + 1] || "").trim())});
    }
    return out.rows.length ? out : null;
  };
  function cellText(td){
    // keep line breaks between paragraphs and list items
    for (const br of td.querySelectorAll("br")) br.replaceWith("\n");
    for (const b of td.querySelectorAll("p,li,div")) b.append("\n");
    return td.textContent.replace(/ /g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
  }
  // tab-separated text, with Sheets' "quoted cells" that hold line breaks
  function splitTSV(text){
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++){
      const ch = text[i];
      if (q){
        if (ch === '"' && text[i + 1] === '"'){ cell += '"'; i++; }
        else if (ch === '"') q = false;
        else cell += ch;
      } else if (ch === '"' && !cell) q = true;
      else if (ch === "\t"){ row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r"){ if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += ch;
    }
    if (cell || row.length){ row.push(cell); rows.push(row); }
    return rows;
  }
  // Put a pasted table into a task as one criterion (replacing that criterion's comments if it's already there).
  RT.applyTable = (bank, p, crit, table) => {
    if (p.criteria.includes(crit)) RT.removeCriterion(bank, p, crit);
    p.criteria.push(crit);
    RT.setGrid(p, crit, table.rows.map(r => r.strand), table.levels);
    RT.sortCriteria(bank, p);
    let n = 0;
    for (const r of table.rows) table.levels.forEach((l, i) => {
      const t = r.cells[i]; if (!t) return;
      bank.comments.push({id: uid(), triggers: [], replace: t, label: "", programme: p.name, criterion: crit, heading: "", tags: [], strand: r.strand, level: l});
      n++;
    });
    return n;
  };

  /* ---------- two windows open at once (1.2.7) ---------- */
  // The side panel and the Rubric Editor each keep a copy of the bank. Before a save, and whenever the other one saves,
  // the two copies are combined: base is the bank both started from, mine is this window's copy, theirs is what is stored.
  // A change made on one side is kept; where both changed the same thing, this window's change wins.
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const byKey = (list, key) => new Map((list || []).map(x => [x[key], x]));
  // Lists of names (criteria, strands, classes, favourites): additions and removals from both sides.
  // The order is this window's if it changed the list, otherwise the other's; anything else goes in after its old neighbour.
  function mergeList(base, mine, theirs){
    base = base || []; mine = mine || []; theirs = theirs || [];
    if (eq(mine, base)) return [...theirs];
    if (eq(theirs, base)) return [...mine];
    const b = new Set(base), m = new Set(mine), t = new Set(theirs);
    const keep = x => (m.has(x) && t.has(x)) || !b.has(x);
    const common = list => list.filter(x => b.has(x) && m.has(x) && t.has(x));
    const mineFirst = !eq(common(mine), common(base));
    const lead = mineFirst ? mine : theirs, other = mineFirst ? theirs : mine;
    const out = lead.filter(keep);
    other.forEach((x, i) => {
      if (out.includes(x) || !keep(x)) return;
      let at = 0;
      for (let j = i - 1; j >= 0; j--){ const k = out.indexOf(other[j]); if (k >= 0){ at = k + 1; break; } }
      out.splice(at, 0, x);
    });
    return out;
  }
  // One value at a time, for objects such as a comment or a criterion's strands.
  function mergeFields(base, mine, theirs, special = {}){
    base = base || {}; mine = mine || {}; theirs = theirs || {};
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])){
      const v = eq(mine[k], base[k]) ? theirs[k] : eq(theirs[k], base[k]) || !special[k] ? mine[k] : special[k](base[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  const PROG = {criteria: mergeList, levels: mergeList, years: mergeList, critLevels: (b, m, t) => mergeFields(b, m, t),
    strands: (b, m, t) => mergeFields(b, m, t, Object.fromEntries([...Object.keys(m || {}), ...Object.keys(t || {})].map(k => [k, mergeList]))),
    task: (b, m, t) => mergeFields(b, m, t)};
  // Groups are known by name, so work out which ones a side renamed from where its comments went.
  function renames(base, side){
    const out = new Map(), old = new Set(base.programmes.map(p => p.name)), now = new Set(side.programmes.map(p => p.name));
    const at = byKey(side.comments, "id");
    base.programmes.forEach((p, i) => {
      if (now.has(p.name)) return;
      const mine = base.comments.filter(c => c.programme === p.name), n = {};
      for (const c of mine){ const s = at.get(c.id); if (s && now.has(s.programme) && !old.has(s.programme)) n[s.programme] = (n[s.programme] || 0) + 1; }
      const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0], here = side.programmes[i];
      if (top) out.set(p.name, top[0]);
      else if (!mine.length && here && !old.has(here.name) && same(here.criteria, p.criteria)) out.set(p.name, here.name);
    });
    return out;
  }
  function renamed(bank, map){
    const b = clone(bank), to = n => map.has(n) ? map.get(n) : n;
    if (!map.size) return b;
    for (const p of b.programmes){ p.name = to(p.name); if (p.task && p.task.base) p.task.base = to(p.task.base); }
    for (const c of b.comments) c.programme = to(c.programme);
    return b;
  }
  RT.renames = renames;
  RT.merge3 = (base0, mine0, theirs0) => {
    const full = b => Object.assign({}, b, {programmes: b.programmes || [], comments: b.comments || []});
    base0 = full(base0); mine0 = full(mine0); theirs0 = full(theirs0);
    const rm = renames(base0, mine0), rt = renames(base0, theirs0);
    const forBase = new Map([...rt, ...rm]), forMine = new Map([...rt].filter(([k]) => !rm.has(k)));
    const forTheirs = new Map(rm); for (const [k, v] of rt) if (rm.has(k)) forTheirs.set(v, rm.get(k));
    const base = renamed(base0, forBase), mine = renamed(mine0, forMine), theirs = renamed(theirs0, forTheirs);
    const out = Object.assign({}, theirs, mergeFields(
      Object.assign({}, base, {programmes: 0, comments: 0}), Object.assign({}, mine, {programmes: 0, comments: 0}), Object.assign({}, theirs, {programmes: 0, comments: 0}),
      {classes: mergeList, favOrder: mergeList}));
    const join = (key, special, changed) => {   // changed: an edit that saves an item the other side deleted
      const f = key === "comments" ? "id" : "name";
      const b = byKey(base[key], f), m = byKey(mine[key], f), t = byKey(theirs[key], f), ids = x => x[key].map(y => y[f]);
      let order = mergeList(ids(base), ids(mine), ids(theirs));
      const rescued = [...b.keys()].filter(id => !order.includes(id) && ((m.has(id) && changed(b.get(id), m.get(id))) || (t.has(id) && changed(b.get(id), t.get(id)))));
      order = order.concat(rescued);
      return order.map(id => m.has(id) && t.has(id) ? mergeFields(b.get(id), m.get(id), t.get(id), special) : clone(m.get(id) || t.get(id)));
    };
    out.comments = join("comments", {}, (x, y) => x.replace !== y.replace);
    out.programmes = join("programmes", PROG, () => false);
    // a kept comment always has its group and criterion
    for (const c of out.comments){
      let p = out.programmes.find(x => x.name === c.programme);
      if (!p){ p = clone([...mine.programmes, ...theirs.programmes].find(x => x.name === c.programme) || {name: c.programme, criteria: []}); out.programmes.push(p); }
      if (c.criterion && !(p.criteria || (p.criteria = [])).includes(c.criterion)) p.criteria.push(c.criterion);
    }
    const fav = new Set(out.comments.filter(c => c.fav).map(c => c.id));
    out.favOrder = (out.favOrder || []).filter(id => fav.has(id));
    for (const id of fav) if (!out.favOrder.includes(id)) out.favOrder.push(id);
    return out;
  };
  // Combine into this window's bank without replacing its objects, so a cell being typed in stays connected.
  RT.absorb = (bank, base, theirs) => {
    const merged = RT.merge3(base, bank, theirs);
    const into = (list, next, key) => { const have = byKey(list, key); return next.map(x => {
      const o = have.get(x[key]); if (!o) return x;
      for (const k of Object.keys(o)) if (!(k in x)) delete o[k];
      return Object.assign(o, x);
    }); };
    const comments = into(bank.comments, merged.comments, "id"), programmes = into(bank.programmes, merged.programmes, "name");
    Object.assign(bank, merged, {comments, programmes});
  };
  // Only one window writes the bank at a time.
  RT.locked = fn => navigator.locks ? navigator.locks.request("mvp-feedback-bank", fn) : fn();

  /* ---------- share a task rubric as a file ---------- */
  RT.shareData = (bank, p) => {
    const prog = clone(p);
    if (prog.task) delete prog.task.id;   // a shared copy is the colleague's own
    const comments = bank.comments.filter(c => c.programme === p.name).map(c => {
      const d = {replace: c.replace, criterion: c.criterion};
      if (c.strand) d.strand = c.strand; if (c.level) d.level = c.level; if (c.year) d.year = c.year;
      return d;
    });
    return {app: "MVP Feedback", kind: "rubric", v: 1, exportedAt: new Date().toISOString(), programme: prog, comments};
  };
  RT.isShared = d => !!(d && d.kind === "rubric" && d.programme && Array.isArray(d.comments));
  // Always added as a new task: nothing already in the bank is changed.
  RT.sharedOK = d => RT.isShared(d) && d.programme && typeof d.programme === "object" && Array.isArray(d.programme.criteria) && d.comments.every(c => c && typeof c === "object" && !Array.isArray(c));
  RT.addShared = (bank, d) => {
    const p = clone(d.programme);
    p.name = RT.freeName(bank, String(p.name || "Shared Rubric"));
    p.criteria = (p.criteria || []).map(String);
    if (p.task){ delete p.task.id; if (p.task.class) RT.addClass(bank, p.task.class); }
    else p.task = {base: "", year: "", class: ""};
    bank.programmes.push(p);
    for (const c of d.comments) if (String(c.replace || "").trim())
      bank.comments.push({id: uid(), triggers: [], replace: String(c.replace), label: "", programme: p.name, criterion: String(c.criterion || ""), heading: "", tags: [],
        ...(c.strand ? {strand: String(c.strand)} : {}), ...(c.level ? {level: String(c.level)} : {}), ...(c.year ? {year: String(c.year)} : {})});
    return p;
  };
  RT.download = (name, text, type) => {
    const url = URL.createObjectURL(new Blob([text], {type}));
    const a = h("a", {href: url, download: name}); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  RT.shareFile = (bank, p) => RT.download(`${p.name.replace(/[\\/:*?"<>|]/g, "-")} (MVP Feedback rubric).json`, JSON.stringify(RT.shareData(bank, p), null, 1), "application/json");

  /* ---------- dialogs shared by the panel and the editor ---------- */
  // onSubmit returns true to keep the dialog open (for example when something is missing).
  RT.dialog = (title, body, okLabel, onSubmit, opts = {}) => {
    const dlg = h("dialog", {class: "rt-dlg" + (opts.wide ? " wide" : "")});
    const form = h("form", {method: "dialog"}, h("h3", null, title), ...body,
      h("div", {class: "dlg-foot"}, h("span", {class: "grow"}),
        h("button", {class: "btn", type: "button", onclick: () => dlg.close()}, "Cancel"),
        h("button", {class: "btn " + (opts.danger ? "danger" : "primary"), type: "submit"}, okLabel)));
    form.onsubmit = async e => { e.preventDefault(); if (await onSubmit() !== true) dlg.close(); };
    dlg.append(form); document.body.append(dlg);
    dlg.addEventListener("close", () => dlg.remove());
    dlg.showModal();
    const first = form.querySelector("input[type=text], textarea");
    if (first) first.focus();
    return dlg;
  };
  RT.field = (label, input, hint) => h("label", {class: "f"}, h("span", null, label), input, hint ? h("span", {class: "hint"}, hint) : null);
  // A class picker with a "New Class…" choice that shows a box to type it.
  RT.classPicker = (bank, current) => {
    const list = RT.classes(bank);
    const sel = h("select", null, list.map(c => opt(c, c, c === current)), opt("", "(No Class)", !current && list.length > 0), opt("\u0001new", "New Class…", !list.length));
    const box = h("input", {type: "text", placeholder: "For example: Y9 Science, DP Physics HL", hidden: list.length > 0});
    sel.addEventListener("change", () => { box.hidden = sel.value !== "\u0001new"; if (!box.hidden) box.focus(); });
    const wrap = h("div", {class: "rt-cls"}, sel, box);
    wrap.value = () => sel.value === "\u0001new" ? box.value.trim() : sel.value;
    return wrap;
  };
  const choice = (name, value, title, hint, on, extra) => h("label", {class: "rt-choice"},
    h("input", {type: "radio", name, value, checked: on}), h("span", null, h("b", null, title), hint ? h("small", null, hint) : null, extra || null));

  // before: called just before a dialog changes the bank, so the caller can keep an Undo step
  // + Add Criterion
  RT.addCriterionDialog = (bank, p, done, toast, before) => {
    const base = RT.base(bank, p);
    const all = base ? FB.gridCriteria(base) : [];
    const free = all.filter(cr => !p.criteria.includes(cr));
    const pick = h("select", null, free.map(cr => opt(cr, cr)), opt("\u0001new", "Another criterion (type its name)…", !free.length));
    const other = h("input", {type: "text", placeholder: "For example: E: Communication", hidden: free.length > 0});
    pick.addEventListener("change", () => { other.hidden = pick.value !== "\u0001new"; sync(); });
    const others = () => { const cr = crit(); return bank.programmes.filter(x => x !== p && x.task && FB.strands(x, cr).length); };
    const srcSel = h("select", {class: "rt-src"});
    const yr = p.task && p.task.year ? p.task.year + " " : "";
    const radios = h("div", {class: "rt-choices"},
      choice("from", "general", `The general ${yr}comments`, `Copies ${base ? base.name : "the general rubric"}'s comments for this criterion. Change any of them later.`, true),
      choice("from", "blank", "Blank, marks 1 to 8", "Empty cells for task-specific comments. Tap a cell to write one.", false),
      choice("from", "task", "Another task's comments", null, false, srcSel));
    const crit = () => pick.value === "\u0001new" ? other.value.trim() : pick.value;
    function sync(){
      const cr = crit(), gen = radios.querySelector("[value=general]"), tsk = radios.querySelector("[value=task]");
      const genOK = !!(base && cr && FB.strands(base, cr).length), list = others();
      gen.disabled = !genOK; gen.closest("label").classList.toggle("off", !genOK);
      tsk.disabled = !list.length; tsk.closest("label").classList.toggle("off", !list.length);
      srcSel.replaceChildren(...list.map(x => opt(x.name, x.name + (RT.classOf(x) ? " · " + RT.classOf(x) : ""))));
      if (radios.querySelector("input:checked").disabled) (genOK ? gen : radios.querySelector("[value=blank]")).checked = true;
    }
    other.addEventListener("input", sync);
    RT.dialog(`Add a Criterion to ${p.name}`, [
      RT.field("Criterion", h("div", null, pick, other), p.criteria.length ? "Already in this task: " + p.criteria.map(cr => FB.critShort(cr)).join(", ") + "." : null),
      h("div", {class: "slabel"}, "Start From"), radios], "Add Criterion", () => {
      const cr = crit();
      if (!cr){ toast && toast("Type the criterion's name.", null, true); return true; }
      if (p.criteria.includes(cr)){ toast && toast("That criterion is already in this task.", null, true); return true; }
      const from = radios.querySelector("input:checked").value;
      if (before) before();
      try {
        const n = RT.addCriterion(bank, p, cr, from, srcSel.value);
        done(cr, n);
      } catch (e){ toast && toast(e.message, null, true); return true; }
    });
    sync();
  };

  // New Task Rubric
  RT.newTaskDialog = (bank, preset, done, toast, before) => {
    preset = preset || {};
    const lib = RT.library(bank);
    const name = h("input", {type: "text", required: true, placeholder: "For example: Y9 U4 Investigation"});
    const cls = RT.classPicker(bank, preset.cls || "");
    const baseSel = h("select", null, lib.map(p => opt(p.name, p.name, p.name === preset.base)), opt("", "Nothing (build it from scratch)", !lib.length));
    const yearSel = h("select");
    const crits = h("div", {class: "rt-chk"});
    const radios = h("div", {class: "rt-choices"},
      choice("tfrom", "general", "Copy the general comments", "Start with the general comments for the year, then edit them for this task.", true),
      choice("tfrom", "blank", "Blank, marks 1 to 8", "Write task-specific comments from scratch.", false));
    const yearRow = RT.field("Year", yearSel);
    function sync(){
      const b = lib.find(p => p.name === baseSel.value);
      const ys = b ? FB.years(b) : [];
      yearRow.hidden = !ys.length;
      yearSel.replaceChildren(...ys.map(y => opt(y, y, y === (preset.year || ys[0]))));
      const list = b ? FB.gridCriteria(b) : [];
      crits.replaceChildren(...list.map(cr => h("label", null, h("input", {type: "checkbox", value: cr}), FB.critShort(cr))));
      if (!list.length) crits.append(h("span", {class: "hint"}, "You'll add criteria in the Rubric Editor or by pasting a table."));
      radios.hidden = !b;
    }
    baseSel.addEventListener("change", sync);
    sync();
    RT.dialog("New Task Rubric", [RT.field("Task name", name), RT.field("Class", cls), RT.field("Based on", baseSel), yearRow,
      RT.field("Criteria", crits), radios], "Create", () => {
      const n = name.value.trim();
      if (!n){ toast && toast("Give the task a name.", null, true); return true; }
      if (bank.programmes.some(x => x.name === n)){ toast && toast("There's already a rubric or group with that name.", null, true); return true; }
      const chosen = [...crits.querySelectorAll("input:checked")].map(x => x.value);
      const b = lib.find(p => p.name === baseSel.value);
      if (b && !chosen.length){ toast && toast("Tick at least one criterion.", null, true); return true; }
      const from = b ? radios.querySelector("input:checked").value : "blank";
      if (before) before();
      const r = RT.newTask(bank, {name: n, cls: cls.value(), base: b ? b.name : "", year: yearRow.hidden ? "" : yearSel.value, crits: chosen, from});
      done(r.p, r.n);
    });
  };

  // Paste a Table: into a new task, or into the current task as a criterion
  RT.pasteDialog = (bank, target, done, toast, before) => {
    let table = null;
    const area = h("div", {class: "rt-paste", contenteditable: "true", "data-ph": RT.keys("Click here and press ⌘V to paste a rubric table from Google Docs, Sheets or Word.")});
    const preview = h("p", {class: "hint"}, "The first row is the levels (1, 2, 3… or 1–2, 3–4…). The first column is the strands (i, ii, iii…).");
    area.addEventListener("paste", e => {
      e.preventDefault();
      const html = e.clipboardData.getData("text/html"), text = e.clipboardData.getData("text/plain");
      table = RT.parseTable(html, text);
      if (!table){ area.textContent = ""; preview.textContent = "That didn't look like a table. Copy the whole table, including its top row and first column, and paste again."; preview.classList.add("warn"); return; }
      preview.classList.remove("warn");
      area.replaceChildren(h("table", null,
        h("tr", null, h("th", null, ""), table.levels.map(l => h("th", null, l))),
        table.rows.map(r => h("tr", null, h("th", null, r.strand), r.cells.map(c => h("td", null, c.length > 60 ? c.slice(0, 60) + "…" : c))))));
      preview.textContent = `${table.rows.length} strands × ${table.levels.length} levels, ${table.rows.reduce((n, r) => n + r.cells.filter(Boolean).length, 0)} comments.`;
    });
    const intoNew = !target;
    const name = h("input", {type: "text", placeholder: "For example: Y9 U4 Investigation"});
    const cls = RT.classPicker(bank, target ? RT.classOf(target) : "");
    const crit = h("input", {type: "text", placeholder: "For example: B: Inquiring and designing"});
    RT.dialog(intoNew ? "Paste a Rubric Table" : `Paste a Table Into ${target.name}`, [area, preview,
      intoNew ? RT.field("Task name", name) : null, intoNew ? RT.field("Class", cls) : null,
      RT.field("Criterion", crit, intoNew ? null : "A criterion with the same name is replaced by the table.")], intoNew ? "Create Task" : "Add Criterion", () => {
      if (!table){ toast && toast("Paste a table first.", null, true); return true; }
      const cr = crit.value.trim();
      if (!cr){ toast && toast("Type the criterion's name.", null, true); return true; }
      let p = target;
      if (intoNew){
        const n = name.value.trim();
        if (!n){ toast && toast("Give the task a name.", null, true); return true; }
        if (bank.programmes.some(x => x.name === n)){ toast && toast("There's already a rubric or group with that name.", null, true); return true; }
        if (before) before();
        p = {name: n, criteria: [], task: {base: "", year: "", class: RT.addClass(bank, cls.value())}};
        bank.programmes.push(p);
      } else if (before) before();
      const k = RT.applyTable(bank, p, cr, table);
      done(p, cr, k);
    }, {wide: true});
  };

  // Messages show above an open dialog, not dimmed behind it.
  RT.onTop = el => { if (!el.showPopover) return; if (el.matches(":popover-open")) el.hidePopover(); el.showPopover(); };

  /* ---------- shortcuts: ⌘ on a Mac, Ctrl everywhere else ---------- */
  RT.MAC = typeof navigator === "undefined" || /Mac/i.test(navigator.platform || "");
  RT.keys = text => RT.MAC ? text : text.replace(/⌘⇧/g, "Ctrl+Shift+").replace(/⌘(Return|↩)/g, "Ctrl+Enter").replace(/⌘/g, "Ctrl+");
  RT.cmd = e => RT.MAC ? e.metaKey : e.ctrlKey;

  /* ---------- earlier copies of the bank, kept in Chrome next to it ---------- */
  // One from before the first change of each day, and one from before each big change (a merge, a replace, a deleted group).
  const DAYS = 6, BIG = 5, COPY_SIZE = 4e6;   // Chrome allows about 10 MB in all
  const dayOf = t => new Date(t).toDateString();
  RT.keepCopy = async (bank, why) => {
    if (!bank || !(bank.comments || []).length) return;
    try {
      const {copies = []} = await chrome.storage.local.get("copies");
      if (copies.length && copies[0].bank.updatedAt === bank.updatedAt) return;   // the newest copy is this very bank
      const list = [{at: Date.now(), why, bank: JSON.parse(JSON.stringify(bank))}, ...copies];
      const daily = list.filter(c => c.why === "day").slice(0, DAYS), big = list.filter(c => c.why !== "day").slice(0, BIG);
      const keep = list.filter(c => daily.includes(c) || big.includes(c));
      while (keep.length > 1 && JSON.stringify(keep).length > COPY_SIZE) keep.pop();
      await chrome.storage.local.set({copies: keep});
    } catch (e){ console.warn("MVP Feedback: could not keep a copy", e); }   // the change itself still goes ahead
  };
  let copyDay = "";
  RT.dailyCopy = async stored => {
    const today = dayOf(Date.now());
    if (copyDay === today) return;
    const {copyDay: last} = await chrome.storage.local.get("copyDay");
    copyDay = today;
    if (last === today) return;
    await RT.keepCopy(stored, "day");
    await chrome.storage.local.set({copyDay: today}).catch(() => {});
  };

  root.RT = RT;
})(typeof window !== "undefined" ? window : globalThis);
