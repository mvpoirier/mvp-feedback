"use strict";
/* MVP Feedback's full-page Rubric Editor: classes, task rubrics and general rubrics, one cell per comment.
 * It edits the same bank as the side panel (chrome.storage.local "bank"), so changes show there straight away.
 * Nothing leaves this computer. */

const h = RT.h;
const $ = s => document.querySelector(s);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const opt = (value, label, sel) => h("option", {value, selected: sel}, label);
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

let bank = null;
let sel = null;        // the rubric on show (its name)
let crit = null;       // the criterion on show
let viewYear = {};     // general rubrics with years (MYP 3 / MYP 5): the year whose comments show
let pendingReload = false;
const undo = [];

/* ---------- saving and undo ---------- */
function keep(copy){ undo.push(copy); if (undo.length > 60) undo.shift(); }
function snap(){ keep(JSON.stringify(bank)); }
// For the dialogs in rubric-tools.js: hold a copy just before the change; it becomes an Undo step only if the change is made.
let held = null;
const hold = () => { held = JSON.stringify(bank); };
let saveTimer = null;
let base = null;       // the bank as last loaded or saved here (see RT.merge3)
let dirty = false;     // typed but not stored yet
// Bring in what the side panel stored since then. Undo steps get it too, so undoing here never undoes the side panel.
function absorb(stored){
  if (!stored || !bank || !base || stored.updatedAt <= base.updatedAt) return false;
  for (let i = 0; i < undo.length; i++) undo[i] = JSON.stringify(RT.merge3(base, JSON.parse(undo[i]), stored));
  RT.absorb(bank, base, stored);
  base = JSON.parse(JSON.stringify(stored));
  return true;
}
function store(){
  bank.updatedAt = Math.max(Date.now(), ((base && base.updatedAt) || 0) + 1);
  base = JSON.parse(JSON.stringify(bank)); dirty = false;
  return chrome.storage.local.set({bank});
}
function save(now){
  clearTimeout(saveTimer); dirty = true;
  const go = () => RT.locked(async () => {
    const {bank: stored} = await chrome.storage.local.get("bank");
    await RT.dailyCopy(stored);
    const more = absorb(stored);
    try { await store(); }
    catch (e){ dirty = true; toast("Chrome could not save that change. Export a backup under Setup in the side panel now, so nothing is lost.", null, true); }
    if (more) refresh();
  });
  if (now) go(); else saveTimer = setTimeout(go, 350);
}
// Closing the tab straight after typing: store it now, there is no time to wait.
function flush(){ if (dirty && bank){ clearTimeout(saveTimer); store(); } }
window.addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
function undoLast(){
  if (!undo.length){ toast("Nothing to undo."); return; }
  bank = JSON.parse(undo.pop()); save(true); render(); toast("Undone.");
}
function change(fn){ snap(); fn(); save(true); render(); }

let toastTimer;
function toast(msg, action, warn){
  const t = $("#toast"); t.replaceChildren(h("span", null, msg));
  RT.onTop(t);
  if (action) t.append(h("button", {onclick: () => { t.classList.remove("show"); action.run(); }}, action.label));
  t.classList.toggle("warn", !!warn); t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), action ? 8000 : warn ? 6000 : 2200);
}
const undoAction = {label: "Undo", run: undoLast};

const prog = () => bank.programmes.find(p => p.name === sel);
const yearOf = p => p.task ? (p.task.year || "") : FB.pickYear(p, viewYear[p.name]);

/* ---------- sidebar ---------- */
function renderSide(){
  const side = $("#side");
  const item = (p, lib) => h("button", {class: "it" + (lib ? " lib" : "") + (p.name === sel ? " on" : ""), title: p.name,
    onclick: () => { sel = p.name; crit = null; location.hash = encodeURIComponent(p.name); render(); }},
    (lib ? "" : "📋 ") + p.name);
  const tasks = cls => bank.programmes.filter(p => p.task && RT.classOf(p) === cls);
  // in a class with built-in rubrics: Mike Poirier's first, then the teacher's own
  const sorted = list => {
    const mvp = list.filter(RT.isMVPTask), own = list.filter(p => !RT.isMVPTask(p)), part = (label, ps) => ps.length ? [h("div", {class: "kind"}, label), ...ps.map(p => item(p))] : [];
    return mvp.length ? [...part("MVP Rubrics", mvp), ...part("My Rubrics", own)] : own.map(p => item(p));
  };
  const out = [h("div", {class: "title"}, h("img", {src: "icons/icon-32.png", alt: "", width: 22, height: 22}), "Rubric Editor"),
    h("h5", null, "IB Rubric Library")];
  for (const p of RT.library(bank)) out.push(item(p, true));
  out.push(h("h5", null, "My Classes"));
  for (const c of RT.classes(bank)){
    out.push(h("div", {class: "cls"}, h("span", null, "🏫 " + c),
      h("button", {class: "icon", title: "Rename this class", "aria-label": "Rename " + c, onclick: () => renameClass(c)}, "✎"),
      h("button", {class: "icon", title: "Delete this class", "aria-label": "Delete " + c, onclick: () => deleteClass(c)}, "✕")));
    out.push(...sorted(tasks(c)));
    out.push(h("button", {class: "add", onclick: () => newTask({cls: c})}, "New Task Rubric"));
  }
  const loose = tasks("");
  if (loose.length){ out.push(h("div", {class: "cls"}, h("span", {class: "muted"}, "(No Class)"))); out.push(...sorted(loose)); }
  out.push(h("button", {class: "add top", onclick: newClass}, "+ New Class"));
  out.push(h("button", {class: "add top", onclick: () => pasteTable(null)}, "+ Paste a Table…"));
  out.push(h("button", {class: "add top", onclick: () => $("#file").click()}, "Import a Shared Rubric…"));
  out.push(h("div", {class: "foot muted"}, RT.keys("Changes save as you type and show straight away in the side panel. ⌘Z undoes. Your rubrics stay in Chrome on this computer.")));
  side.replaceChildren(...out);
}

/* ---------- the rubric ---------- */
function render(){
  renderSide();
  const main = $("#main");
  const p = prog();
  if (!p){
    main.replaceChildren(h("div", {class: "empty-main"}, h("h2", null, "Rubric Editor"),
      h("p", {class: "muted"}, "Pick a task or rubric on the left, or make a new one."),
      h("p", null, h("button", {class: "btn primary", onclick: () => newTask({})}, "New Task Rubric"), " ",
        h("button", {class: "btn", onclick: () => pasteTable(null)}, "Paste a Table"))));
    return;
  }
  const crits = p.criteria.filter(cr => FB.strands(p, cr).length || FB.levels(p, cr).length);
  if (!crits.includes(crit)) crit = crits[0] || null;
  const yr = yearOf(p);

  const name = h("input", {class: "name", value: p.name, "aria-label": "Rubric name", spellcheck: "false",
    onchange: e => renameRubric(p, e.target.value.trim(), e.target)});
  const top = h("div", {class: "top"}, name);
  if (p.task){
    const list = RT.classes(bank);
    top.append(h("select", {"aria-label": "Class", title: "Class", onchange: e => {
      if (e.target.value === "\u0001new"){ newClass(c => change(() => { p.task.class = RT.addClass(bank, c); })); e.target.value = RT.classOf(p); return; }
      change(() => { p.task.class = e.target.value; });
    }}, list.map(c => opt(c, "🏫 " + c, c === RT.classOf(p))), opt("", "(No Class)", !RT.classOf(p)), opt("\u0001new", "New Class…")));
    const base = RT.base(bank, p), ys = base ? FB.years(base) : [];
    if (ys.length || p.task.year) top.append(h("select", {"aria-label": "Year", title: "Year", onchange: e => change(() => { p.task.year = e.target.value; })},
      opt("", "(no year)", !p.task.year), [...new Set([...ys, p.task.year].filter(Boolean))].map(y => opt(y, y, y === p.task.year))));
  } else if (FB.years(p).length){
    top.append(h("span", {class: "muted note"}, "Showing"), h("div", {class: "yr", role: "group", "aria-label": "Year"},
      FB.years(p).map(y => h("button", {class: y === yr ? "on" : "", onclick: () => { viewYear[p.name] = y; render(); }}, y))));
  }
  top.append(...[h("span", {class: "sp"}),
    h("button", {class: "btn", title: RT.keys("Undo the last change (⌘Z)"), onclick: undoLast}, "↶ Undo"),
    p.task ? h("button", {class: "btn", onclick: () => duplicate(p)}, "Duplicate") : h("button", {class: "btn", onclick: () => newTask({base: p.name, year: yr})}, "New Task Rubric From This"),
    p.task ? h("button", {class: "btn", onclick: () => { RT.shareFile(bank, p); toast("Saved to your Downloads folder. A colleague adds it under Setup → Import File in MVP Feedback."); }}, "Share File") : null,
    p.task ? h("button", {class: "btn danger", onclick: () => deleteTask(p)}, "Delete") : null].filter(Boolean));

  const parts = [top, critTabs(p, crits, yr)];
  if (p.task && p.task.base) parts.push(h("div", {class: "muted note"}, `Based on ${p.task.base}${p.task.year ? " · " + p.task.year : ""}. Changes here only change this task.`));
  else if (!p.task) parts.push(h("div", {class: "muted note"}, `A general rubric${FB.years(p).length ? ", showing the " + yr + " comments (a comment for both years shows in each)" : ""}. Tasks copy their comments from here.`));
  if (crit){
    const cname = h("input", {class: "cname", value: crit, "aria-label": "Criterion name", onchange: e => renameCriterion(p, crit, e.target.value.trim(), e.target)});
    parts.push(h("div", {class: "ctools"}, cname,
      h("button", {class: "btn small", onclick: () => editMarks(p, crit)}, "Marks: " + FB.levels(p, crit).join(", ")),
      h("button", {class: "btn small", onclick: () => addStrand(p, crit)}, "+ Add Strand"),
      h("button", {class: "btn small gap-btn", hidden: !emptyCells(p, crit, yr), onclick: firstEmpty}, "Go to First Empty Cell"),
      p.task && p.criteria.length > 1 ? h("button", {class: "btn small danger", onclick: () => removeCriterion(p, crit)}, "Remove " + FB.critShort(crit)) : null));
    parts.push(grid(p, crit, yr));
    parts.push(h("div", {class: "muted note"}, "Click any cell to write or change its comment. Empty a cell to remove its comment."));
  } else {
    parts.push(h("p", {class: "muted"}, "No criteria yet. Use + Add Criterion or Paste a Table."));
  }
  main.replaceChildren(...parts);
  growAll();
}

/* ---------- empty cells ---------- */
function emptyCells(p, cr, yr){
  const full = new Set(bank.comments.filter(c => c.programme === p.name && c.criterion === cr && c.replace.trim() && FB.yearOK(c, yr)).map(c => c.strand + "\u0000" + c.level));
  return FB.strands(p, cr).reduce((n, s) => n + FB.levels(p, cr).filter(l => !full.has(s + "\u0000" + l)).length, 0);
}
function critTabs(p, crits, yr){
  return h("div", {class: "ctabs"}, crits.map(cr => {
    const lv = FB.levels(p, cr), n = emptyCells(p, cr, yr);
    return h("button", {class: "ctab" + (cr === crit ? " on" : ""), title: cr, onclick: e => { const jump = !!e.target.closest(".gaps"); crit = cr; render(); if (jump) firstEmpty(); }},
      FB.critShort(cr), h("small", null, " · " + (lv.length ? lv[0] + " to " + lv[lv.length - 1] : "no marks")),
      n ? h("small", {class: "gaps", title: "Go to the first empty cell"}, ` · ${n} empty`) : null);
  }),
    p.task ? h("button", {class: "btn small dash", onclick: () => addCriterion(p)}, "+ Add Criterion") : null,
    p.task ? h("button", {class: "btn small", onclick: () => pasteTable(p)}, "Paste a Table…") : null);
}
function firstEmpty(){ const t = $(".grid textarea.empty"); if (t){ t.scrollIntoView({block: "center", inline: "center"}); t.focus({preventScroll: true}); } }
// A cell was filled or emptied: only the counts change, so the cell being typed in keeps the cursor.
function countCells(){
  const p = prog(), tabs = $(".ctabs"); if (!p || !tabs) return;
  const at = [...tabs.children].indexOf(document.activeElement), fresh = critTabs(p, p.criteria.filter(cr => FB.strands(p, cr).length || FB.levels(p, cr).length), yearOf(p));
  tabs.replaceWith(fresh); if (at >= 0) fresh.children[at].focus();
  const b = $(".gap-btn"); if (b) b.hidden = !emptyCells(p, crit, yearOf(p));
}

function grid(p, cr, yr){
  const levels = FB.levels(p, cr), strands = FB.strands(p, cr);
  const t = h("table", {class: "grid"},
    h("thead", null, h("tr", null, h("th", {class: "sh"}, "Strand"), levels.map(l => h("th", null, l)))));
  const body = h("tbody");
  strands.forEach((s, i) => {
    const row = h("tr", null, h("td", {class: "sh"}, FB.rowLabel(cr, s),
      h("div", {class: "acts"},
        h("button", {class: "icon", title: "Rename this strand", "aria-label": "Rename strand " + s, onclick: () => renameStrand(p, cr, s)}, "✎"),
        i ? h("button", {class: "icon", title: "Move up", "aria-label": "Move strand up", onclick: () => moveStrand(p, cr, i, -1)}, "↑") : null,
        h("button", {class: "icon", title: "Remove this strand", "aria-label": "Remove strand " + s, onclick: () => removeStrand(p, cr, s)}, "✕"))));
    for (const l of levels){
      const cell = bank.comments.filter(c => c.programme === p.name && c.criterion === cr && c.strand === s && c.level === l && FB.yearOK(c, yr));
      const td = h("td");
      for (const c of cell) td.append(commentBox(p, c));
      if (!cell.length) td.append(newBox(p, cr, s, l, yr));
      row.append(td);
    }
    body.append(row);
  });
  t.append(body);
  return t;
}
function grow(t){ t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }
function growAll(){ for (const t of document.querySelectorAll(".grid textarea")) grow(t); }
// Run fn once a click that is under way has landed: changing the page between press and release would lose the click.
let pressed = false;
for (const [type, on] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["dragend", false]]) window.addEventListener(type, () => { pressed = on; }, true);
function afterClick(fn){
  if (!pressed) return void setTimeout(fn);
  const go = () => { for (const type of ["pointerup", "pointercancel", "dragend"]) window.removeEventListener(type, go, true); setTimeout(fn); };
  for (const type of ["pointerup", "pointercancel", "dragend"]) window.addEventListener(type, go, true);
}
let growing = 0;   // a new window width wraps the comments differently, so every cell is measured again
window.addEventListener("resize", () => { cancelAnimationFrame(growing); growing = requestAnimationFrame(growAll); });
// Setup → Text Size applies here too
function applyTextSize(prefs){
  const z = {m: 1.12, l: 1.25}[prefs && prefs.textSize] || 1;
  document.documentElement.style.setProperty("--z", z);
  document.body.style.zoom = z === 1 ? "" : z;
  growAll();
}
function commentBox(p, c){
  let first = true;
  const t = h("textarea", {"aria-label": `${FB.rowLabel(c.criterion, c.strand)} ${c.level}`, title: c.year ? "For " + c.year + " only" : null});
  t.value = c.replace;
  t.addEventListener("focus", () => { if (t.value !== c.replace){ t.value = c.replace; grow(t); } });   // changed in the side panel meanwhile
  t.addEventListener("input", () => { if (first){ snap(); first = false; } if (!bank.comments.includes(c)) bank.comments.push(c); c.replace = t.value; grow(t); save(); });
  t.addEventListener("blur", () => {
    if (!t.value.trim()){
      bank.comments = bank.comments.filter(x => x !== c); save(true); toast("Comment removed.", undoAction);
      // only this box changes, once the click has landed, so the next cell keeps the cursor
      afterClick(() => { if (t.isConnected) t.parentNode.children.length > 1 ? t.remove() : t.replaceWith(newBox(p, c.criterion, c.strand, c.level, yearOf(p))); countCells(); });
    }
    if (pendingReload) afterClick(refresh);   // once the click has landed: going straight to another cell keeps it
  });
  return t;
}
function newBox(p, cr, s, l, yr){
  let c = null, isNew = false;
  const t = h("textarea", {class: "empty", placeholder: "Empty: click to write", "aria-label": `${FB.rowLabel(cr, s)} ${l}`});
  t.addEventListener("input", () => {
    if (!c){
      snap();
      c = {id: RT.uid(), triggers: [], replace: "", label: "", programme: p.name, criterion: cr, heading: "", tags: [], strand: s, level: l};
      if (!p.task && FB.years(p).length && yr) c.year = yr;
      bank.comments.push(c); t.classList.remove("empty"); isNew = true;
    }
    if (!bank.comments.includes(c)) bank.comments.push(c);
    c.replace = t.value; grow(t); save();
    if (isNew){ isNew = false; countCells(); }
  });
  t.addEventListener("blur", () => {
    if (c && !t.value.trim()){ bank.comments = bank.comments.filter(x => x !== c); c = null; t.classList.add("empty"); save(true); afterClick(countCells); }
    if (pendingReload) afterClick(refresh);   // once the click has landed: going straight to another cell keeps it
  });
  return t;
}

/* ---------- changes ---------- */
function renameRubric(p, n, input){
  if (n === p.name) return;
  if (!n || bank.programmes.some(x => x.name === n)){ input.value = p.name; toast(n ? "There's already a rubric or group with that name." : "Give it a name.", null, true); return; }
  change(() => {
    for (const c of bank.comments) if (c.programme === p.name) c.programme = n;
    for (const x of bank.programmes) if (x.task && x.task.base === p.name) x.task.base = n;
    p.name = n; sel = n; location.hash = encodeURIComponent(n);
  });
}
function renameCriterion(p, old, n, input){
  if (n === old) return;
  if (!n || p.criteria.includes(n)){ input.value = old; toast(n ? "That criterion is already here." : "Give the criterion a name.", null, true); return; }
  change(() => {
    p.criteria = p.criteria.map(x => x === old ? n : x);
    for (const key of ["strands", "critLevels"]) if (p[key] && p[key][old]){ p[key][n] = p[key][old]; delete p[key][old]; }
    for (const c of bank.comments) if (c.programme === p.name && c.criterion === old) c.criterion = n;
    crit = n;
  });
}
function editMarks(p, cr){
  const cur = FB.levels(p, cr);
  const box = h("input", {type: "text", value: cur.join(", ")});
  const preset = (label, list) => h("button", {type: "button", class: "btn small", onclick: () => { box.value = list.join(", "); }}, label);
  RT.dialog(`Marks for ${FB.critShort(cr)}`, [
    RT.field("Columns, lowest first", box, "Separate with commas. With the same number of columns, each comment moves to its new column name."),
    h("p", null, preset("Marks 1 to 8", RT.MARKS), " ", preset("Bands 1–2 to 7–8", FB.MYP_LEVELS), " ", preset("DP: D, R, M", ["D", "R", "M"]))], "Save Marks", () => {
    const next = [...new Set(box.value.split(",").map(x => x.trim()).filter(Boolean))];
    if (!next.length){ toast("Give at least one column.", null, true); return true; }
    let lost = 0;
    change(() => {
      const mine = bank.comments.filter(c => c.programme === p.name && c.criterion === cr && c.level);
      if (next.length === cur.length){ for (const c of mine){ const i = cur.indexOf(c.level); if (i >= 0) c.level = next[i]; } }
      else {
        const gone = new Set(mine.filter(c => !next.includes(c.level)));
        lost = gone.size;
        bank.comments = bank.comments.filter(c => !gone.has(c));
      }
      RT.setGrid(p, cr, FB.strands(p, cr), next);
    });
    toast(lost ? `Marks saved. ${plural(lost, "comment")} in removed columns went too.` : "Marks saved.", lost ? undoAction : null);
  });
}
function addStrand(p, cr){
  const have = FB.strands(p, cr);
  const box = h("input", {type: "text", value: ROMAN.find(x => !have.includes(x)) || ""});
  RT.dialog(`Add a Strand to ${FB.critShort(cr)}`, [RT.field("Strand", box, "For example: v, or a short name such as Safety.")], "Add Strand", () => {
    const n = box.value.trim();
    if (!n || have.includes(n)){ toast(n ? "That strand is already here." : "Give the strand a name.", null, true); return true; }
    change(() => RT.setGrid(p, cr, [...have, n], FB.levels(p, cr)));
  });
}
function renameStrand(p, cr, s){
  const box = h("input", {type: "text", value: s});
  RT.dialog("Rename Strand", [RT.field("Strand", box)], "Rename", () => {
    const n = box.value.trim(), have = FB.strands(p, cr);
    if (n === s) return;
    if (!n || have.includes(n)){ toast(n ? "That strand is already here." : "Give the strand a name.", null, true); return true; }
    change(() => {
      RT.setGrid(p, cr, have.map(x => x === s ? n : x), FB.levels(p, cr));
      for (const c of bank.comments) if (c.programme === p.name && c.criterion === cr && c.strand === s) c.strand = n;
    });
  });
}
function moveStrand(p, cr, i, d){
  const list = [...FB.strands(p, cr)];
  [list[i], list[i + d]] = [list[i + d], list[i]];
  change(() => RT.setGrid(p, cr, list, FB.levels(p, cr)));
}
function removeStrand(p, cr, s){
  const n = bank.comments.filter(c => c.programme === p.name && c.criterion === cr && c.strand === s).length;
  change(() => {
    RT.setGrid(p, cr, FB.strands(p, cr).filter(x => x !== s), FB.levels(p, cr));
    bank.comments = bank.comments.filter(c => !(c.programme === p.name && c.criterion === cr && c.strand === s));
  });
  toast(`Removed strand ${s}${n ? " and its " + plural(n, "comment") : ""}.`, undoAction);
}
function removeCriterion(p, cr){
  const n = bank.comments.filter(c => c.programme === p.name && c.criterion === cr).length;
  change(() => { RT.removeCriterion(bank, p, cr); crit = null; });
  toast(`Removed ${FB.critShort(cr)}${n ? " and its " + plural(n, "comment") : ""}.`, undoAction);
}
async function deleteTask(p){
  await RT.keepCopy(bank, "delete");   // for Setup → Earlier Copies
  const n = bank.comments.filter(c => c.programme === p.name).length;
  change(() => {
    const gone = new Set(bank.comments.filter(c => c.programme === p.name).map(c => c.id));
    bank.comments = bank.comments.filter(c => !gone.has(c.id));
    bank.favOrder = (bank.favOrder || []).filter(id => !gone.has(id));
    bank.programmes = bank.programmes.filter(x => x !== p);
    sel = null;
  });
  toast(`Deleted “${p.name}”${n ? " and its " + plural(n, "comment") : ""}.`, undoAction);
}
function duplicate(p){
  const name = h("input", {type: "text", placeholder: "For example: Y9 U4 Lab Design"});
  const cls = RT.classPicker(bank, RT.classOf(p));
  RT.dialog("Duplicate for a New Task", [h("p", {class: "hint"}, `Copies “${p.name}” with all its criteria and comments.`), RT.field("Task name", name), RT.field("Class", cls)], "Duplicate", () => {
    const n = name.value.trim();
    if (!n){ toast("Give the task a name.", null, true); return true; }
    if (bank.programmes.some(x => x.name === n)){ toast("There's already a rubric or group with that name.", null, true); return true; }
    change(() => {
      const copy = JSON.parse(JSON.stringify(p));
      copy.name = n;
      copy.task = {base: p.task.base, year: p.task.year, class: RT.addClass(bank, cls.value())};
      bank.programmes.splice(bank.programmes.indexOf(p) + 1, 0, copy);
      for (const c of bank.comments.filter(c => c.programme === p.name && FB.isGridComment(c, p))){
        const d = JSON.parse(JSON.stringify(c)); d.id = RT.uid(); d.programme = n; d.triggers = []; delete d.fav; delete d.year; bank.comments.push(d);
      }
      sel = n; location.hash = encodeURIComponent(n);
    });
    toast(`Made “${n}”.`, undoAction);
  });
}
function newClass(then){
  const box = h("input", {type: "text", placeholder: "For example: Y10 Science, DP Physics HL"});
  RT.dialog("New Class", [RT.field("Class name", box, "A course and year. Each task rubric sits in one class.")], "Add Class", () => {
    const n = box.value.trim();
    if (!n){ toast("Give the class a name.", null, true); return true; }
    if (RT.classes(bank).includes(n)){ toast("That class is already here.", null, true); return true; }
    if (typeof then === "function") then(n);
    else change(() => RT.addClass(bank, n));
  });
}
function renameClass(old){
  const box = h("input", {type: "text", value: old});
  RT.dialog("Rename Class", [RT.field("Class name", box)], "Rename", () => {
    const n = box.value.trim();
    if (n === old) return;
    if (!n || RT.classes(bank).includes(n)){ toast(n ? "That class is already here." : "Give the class a name.", null, true); return true; }
    change(() => {
      bank.classes = RT.classes(bank).map(c => c === old ? n : c);
      for (const p of bank.programmes) if (p.task && p.task.class === old) p.task.class = n;
    });
  });
}
function deleteClass(c){
  const n = bank.programmes.filter(p => p.task && p.task.class === c).length;
  change(() => {
    bank.classes = RT.classes(bank).filter(x => x !== c);
    for (const p of bank.programmes) if (p.task && p.task.class === c) p.task.class = "";
  });
  toast(n ? `Removed the class. Its ${plural(n, "task")} moved to (No Class).` : "Removed the class.", undoAction);
}
// The dialogs come from rubric-tools.js (shared with the side panel).
function addCriterion(p){
  RT.addCriterionDialog(bank, p, (cr, n) => { keep(held); crit = cr; save(true); render(); toast(n ? `Added ${FB.critShort(cr)} with ${plural(n, "comment")}.` : `Added ${FB.critShort(cr)}. Click a cell to write its comments.`, undoAction); }, toast, hold);
}
function newTask(preset){
  RT.newTaskDialog(bank, preset, (p2, n) => { keep(held); sel = p2.name; crit = null; location.hash = encodeURIComponent(p2.name); save(true); render(); toast(`Made “${p2.name}”${n ? " with " + plural(n, "comment") : ""}.`, undoAction); }, toast, hold);
}
function pasteTable(p){
  RT.pasteDialog(bank, p, (p2, cr, n) => { keep(held); sel = p2.name; crit = cr; location.hash = encodeURIComponent(p2.name); save(true); render(); toast(`Added ${plural(n, "comment")} from the table.`, undoAction); }, toast, hold);
}
async function importShared(file){
  let d;
  try { d = JSON.parse(await file.text()); } catch(e){ d = null; }
  if (!RT.isShared(d)){ toast("This isn't a shared MVP Feedback rubric. Import backups and Espanso files under Setup in the side panel.", null, true); return; }
  if (!RT.sharedOK(d)){ toast("This rubric file can't be read, so nothing was added.", null, true); return; }
  const copy = JSON.parse(JSON.stringify(bank));
  let p;
  try { p = RT.addShared(copy, d); } catch(e){ toast("This rubric file can't be read, so nothing was added.", null, true); return; }
  snap(); bank = copy;
  sel = p.name; crit = null; location.hash = encodeURIComponent(p.name);
  save(true); render();
  toast(`Added “${p.name}”.`, undoAction);
}

/* ---------- start ---------- */
async function reload(){
  pendingReload = false;
  const {bank: b} = await chrome.storage.local.get("bank");
  if (bank && b) absorb(b);
  else {
    bank = b || null;
    if (bank){ bank.programmes = bank.programmes || []; bank.comments = bank.comments || []; }
    base = bank && JSON.parse(JSON.stringify(bank));
  }
  if (bank) render(); else noBank();
}
function noBank(){
  $("#side").replaceChildren();
  $("#main").replaceChildren(h("div", {class: "empty-main"}, h("h2", null, "Rubric Editor"),
    h("p", {class: "muted"}, RT.keys("Open MVP Feedback in the side panel once first (⌘⇧E), so your comment bank is set up. Then come back here."))));
}
chrome.storage.onChanged.addListener((ch, area) => {
  if (area === "local" && ch.prefs) applyTextSize(ch.prefs.newValue);
  if (area !== "local" || !ch.bank) return;
  const nv = ch.bank.newValue;
  if (nv && bank && base && !absorb(nv)) return;   // our own save, or one already brought in
  refresh();
});
// Show changes from the side panel, but never under someone typing: then it waits until they leave the box.
function refresh(){
  const a = document.activeElement;
  if (document.querySelector("dialog[open]") || (a && a.tagName === "TEXTAREA") || (a && a.tagName === "INPUT")){ pendingReload = true; return; }
  reload();
}
document.addEventListener("keydown", e => {
  const a = document.activeElement;
  if (RT.cmd(e) && !e.shiftKey && e.key.toLowerCase() === "z" && !(a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT")) && !document.querySelector("dialog[open]")){
    e.preventDefault(); undoLast();
  }
});
$("#file").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; if (f) importShared(f); });
window.addEventListener("hashchange", () => { const n = decodeURIComponent(location.hash.slice(1)); if (bank && n && n !== sel){ sel = n; crit = null; render(); } });

(async () => {
  sel = decodeURIComponent(location.hash.slice(1)) || null;
  applyTextSize((await chrome.storage.local.get("prefs")).prefs);
  await reload();
})();
