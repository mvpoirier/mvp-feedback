"use strict";
/* MVP Feedback: Mike Poirier's IB Comment Bank in Chrome's side panel.
 * Comments, rubric toggles and setup. Everything is kept in chrome.storage.local on this computer. Nothing is uploaded. */

const META_PREFIX = "# comment-bank-meta: ";
const DEFAULT_SITES = [
  {name: "Google Docs", pattern: "https://docs.google.com/*", note: "comments and other boxes; the page itself copies"},
  {name: "ManageBac", pattern: "https://*.managebac.com/*"},
  {name: "ManageBac (China)", pattern: "https://*.managebac.cn/*"},
  {name: "Toddle", pattern: "https://*.toddleapp.com/*"}
];
const FAV = "\u0001fav";
const PREFS0 = {addSpace: false, autoClear: true, critLines: false, critHeadings: true, gridInComments: false, textSize: "s", backupEvery: "2w"};
const TEXT_SIZES = [["s", "Small", 1], ["m", "Medium", 1.12], ["l", "Large", 1.25]];
const EMPTY = "\u0001empty";   // the fold that holds groups with no comments at all
const LEVEL_ICON = {D: "🔴", R: "🟡", M: "🟢"};   // DP IA levels from codes such as D1M

let bank = null;          // {programmes, comments, favOrder, updatedAt, source, name}
let prefs = Object.assign({}, PREFS0);
let collapsed = {};       // group name -> true/false (missing = folded, except Favourites)
let extraSites = [];
let years = {};           // group name -> chosen year
let seed = null;          // the bank that came inside this download, if any
let seedId = null;        // the download bank already used or dismissed
let exportedAt = 0;       // when the last backup was exported
// The backup reminder: what the bank held at the last backup (comment id → a hash of its wording), when this bank was first seen
// without a backup, and until when "Remind Me in a Week" keeps the reminder away. Kept in chrome.storage.local like everything else.
let backupMark = null, backupSince = 0, backupSnooze = 0;
const DAY = 86400000, BACKUP_EVERY = [["1w", "Weekly", 7], ["2w", "Every 2 Weeks", 14], ["never", "Never", 0]];
let seenVersion = null;   // the version whose What's New was last opened
let changes = [];         // CHANGELOG.md entries: {version, date, notes}
const VERSION = chrome.runtime.getManifest().version;
const RELEASES = "https://github.com/mvpoirier/mvp-feedback/releases";
const BUILT_IN = "mvp_espanso.yaml";
let tab = "rubrics";      // first open starts on Rubrics; after that the last tab used wins
let q = "";
let hitTab = null;        // while searching: "comments" or "rubrics", once one of the two has been picked
const picks = new Map();  // rubric toggles: "group\0criterion\0strand" -> comment id
const rub = {prog: null, crit: null};   // the rubric and criterion on show (remembered)
let savedRubric = "";
let ready = false;      // false until start-up has finished; storage changes and rubric saves wait for it (1.2.2)
let kb = 0;               // the strand the keyboard is on (Rubrics tab)
let kbFor = "";           // the rubric and criterion that strand belongs to
let kbShown = false;      // its highlight shows once the keyboard has been used
let fbOpen = false;       // the Feedback list is folded into a bar until tapped     // what was last stored, so unchanged picks are not written again

const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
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

/* ---------- text helpers ---------- */
const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const textKey = s => norm(s).replace(/\s+/g, " ").trim();
const words = () => norm(q).split(/\s+/).filter(Boolean);
function favKey(c){   // the 0.x panel's favourite key, used once to carry old stars over
  let h1 = 5381; for (let i = 0; i < c.replace.length; i++) h1 = ((h1 * 33) ^ c.replace.charCodeAt(i)) >>> 0;
  return ((c.triggers || [])[0] || "") + "#" + h1.toString(36);
}
function matchesSearch(c){
  const w = words(); if (!w.length) return true;
  const hay = norm([c.replace, c.label, c.tags.join(" "), c.programme, c.criterion].join(" \u0001 "));
  return w.every(x => hay.includes(x) || isShortcut(c, x));
}
// A shortcut typed from its start: \m5aiii, or m5aiii without the backslash. Without it, only a whole shortcut or one with a number counts, so ordinary words don't match.
function isShortcut(c, word){
  return c.triggers.some(t => { const s = norm(t), bare = s.replace(/^[^a-z0-9]+/, "");
    return /^[^a-z0-9]/.test(word) ? word.length > 1 && s.startsWith(word) : word === bare || (word.length > 2 && /\d/.test(word) && bare.startsWith(word)); });
}
function highlighted(text){
  const w = words().filter(x => x.length > 1);
  if (!w.length) return [text];
  const n = norm(text), marks = new Array(text.length).fill(false);
  if (n.length !== text.length) return [text];
  for (const x of w){ let i = n.indexOf(x); while (i >= 0){ for (let j = i; j < i + x.length; j++) marks[j] = true; i = n.indexOf(x, i + x.length); } }
  const out = []; let i = 0;
  while (i < text.length){
    let j = i; while (j < text.length && marks[j] === marks[i]) j++;
    out.push(marks[i] ? h("mark", null, text.slice(i, j)) : text.slice(i, j)); i = j;
  }
  return out;
}
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function ago(t){
  if (!t) return "";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const hr = Math.round(m / 60); if (hr < 24) return `${hr} h ago`;
  return new Date(t).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"});
}
const today = () => { const d = new Date(), two = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };   // the teacher's own date, not UTC

/* ---------- the bank ---------- */
function cleanProgramme(p){
  const out = {name: String(p.name || "").trim(), criteria: (p.criteria || []).map(String).filter(Boolean)};
  if (Array.isArray(p.levels) && p.levels.length) out.levels = p.levels.map(String);
  if (Array.isArray(p.years) && p.years.length) out.years = p.years.map(String);
  if (p.task && typeof p.task === "object"){
    out.task = {base: String(p.task.base || ""), year: String(p.task.year || "")};
    if (p.task.class) out.task.class = String(p.task.class);
    if (p.task.id) out.task.id = String(p.task.id);
  }
  if (p.critLevels && typeof p.critLevels === "object"){   // a criterion's own columns (see feedback-core.js)
    const cl = {};
    for (const [k, v] of Object.entries(p.critLevels)) if (Array.isArray(v) && v.length) cl[k] = v.map(String);
    if (Object.keys(cl).length) out.critLevels = cl;
  }
  if (p.strands && typeof p.strands === "object"){
    out.strands = {};
    for (const [k, v] of Object.entries(p.strands)) if (Array.isArray(v)) out.strands[k] = v.map(String);
  }
  return out;
}
function cleanComment(c){
  const o = {
    id: c.id ? String(c.id) : uid(),
    triggers: Array.isArray(c.triggers) ? c.triggers.map(String).filter(Boolean) : [],
    replace: String(c.replace || ""), label: String(c.label || ""),
    programme: String(c.programme || ""), criterion: String(c.criterion || ""), heading: String(c.heading || ""),
    tags: Array.isArray(c.tags) ? c.tags.map(String) : []
  };
  if (c.strand) o.strand = String(c.strand);
  if (c.level) o.level = String(c.level);
  if (c.year) o.year = String(c.year);
  if (c.fav) o.fav = true;
  if (c.extra && typeof c.extra === "object" && Object.keys(c.extra).length) o.extra = JSON.parse(JSON.stringify(c.extra));
  return o;
}
// Every comment belongs to a real group, so it can be dragged, folded and exported.
function normalise(b){
  const out = {
    programmes: (b.programmes || []).map(cleanProgramme).filter(p => p.name),
    comments: (b.comments || []).map(cleanComment).filter(c => c.replace.trim()),
    favOrder: Array.isArray(b.favOrder) ? b.favOrder.map(String) : [],
    classes: Array.isArray(b.classes) ? [...new Set(b.classes.map(String).filter(Boolean))] : [],
    updatedAt: b.updatedAt || Date.now(), source: b.source || "", name: b.name || ""
  };
  const seen = new Set();
  out.programmes = out.programmes.filter(p => !seen.has(p.name) && seen.add(p.name));
  for (const p of out.programmes) if (p.task && p.task.class && !out.classes.includes(p.task.class)) out.classes.push(p.task.class);
  const ids = new Set();
  for (const c of out.comments){
    if (ids.has(c.id)) c.id = uid();
    ids.add(c.id);
    if (!out.programmes.some(p => p.name === c.programme)){
      const name = c.programme || c.heading || "Other";
      if (!out.programmes.some(p => p.name === name)) out.programmes.push({name, criteria: []});
      c.programme = name;
    }
    const p = out.programmes.find(x => x.name === c.programme);
    if (c.criterion && !p.criteria.includes(c.criterion)) p.criteria.push(c.criterion);
  }
  const favIds = out.comments.filter(c => c.fav).map(c => c.id);
  out.favOrder = out.favOrder.filter(id => favIds.includes(id));
  for (const id of favIds) if (!out.favOrder.includes(id)) out.favOrder.push(id);
  return out;
}
let base = null;          // the bank as last loaded or saved here (see RT.merge3)
// Bring in what the Rubric Editor or another window stored since then. The Undo step gets it too.
function absorb(stored){
  if (!stored || !bank || !base || stored.updatedAt <= base.updatedAt) return false;
  const theirs = normalise(stored);
  if (undoSnap) undoSnap = JSON.stringify(RT.merge3(base, JSON.parse(undoSnap), theirs));
  rub.prog = RT.renames(base, theirs).get(rub.prog) || rub.prog;   // the rubric on show was renamed there
  RT.absorb(bank, base, theirs);
  base = JSON.parse(JSON.stringify(theirs));
  return true;
}
async function save(){
  let saveFailed = false;
  await RT.locked(async () => {
    const {bank: stored} = await chrome.storage.local.get("bank");
    await RT.dailyCopy(stored);
    absorb(stored);
    bank.updatedAt = Math.max(Date.now(), ((base && base.updatedAt) || 0) + 1);
    const was = base;
    base = JSON.parse(JSON.stringify(bank));
    try { await chrome.storage.local.set({bank}); }
    catch (e){ base = was; saveFailed = true; }
  });
  // after the "Saved" message the caller shows
  if (saveFailed) setTimeout(() => toast("Chrome could not save that change. Use Setup → Export Backup now, so nothing is lost.", null, true));
}
const progByName = name => bank && bank.programmes.find(p => p.name === name);
const byId = id => bank && bank.comments.find(c => c.id === id);
const yearFor = p => FB.pickYear(p, p && years[p.name]);
function favList(){ return bank.favOrder.map(byId).filter(Boolean); }

/* ---------- undo for deletes and big changes ---------- */
let undoSnap = null, heldSnap = null;
let undoMarks = null, heldMarks = null;   // the rubric on show and its picks at that moment, so Undo brings those back too
const marks = () => ({picks: [...picks], prog: rub.prog, crit: rub.crit});
function remember(){ undoSnap = JSON.stringify(bank); undoMarks = marks(); }
// For the dialogs in rubric-tools.js: hold a copy just before the change, and keep it as the Undo step only if the change is made.
const hold = () => { heldSnap = JSON.stringify(bank); heldMarks = marks(); };
const keepHeld = () => { undoSnap = heldSnap; undoMarks = heldMarks; };
async function undoLast(){
  if (!undoSnap) return;
  const m = undoMarks, gone = m && !progByName(m.prog);   // the change took away the rubric that was on show
  bank = JSON.parse(undoSnap); undoSnap = undoMarks = null;
  if (m){
    for (const [k, id] of m.picks) if (byId(id) && !picks.has(k)) picks.set(k, id);
    if (gone && progByName(m.prog)){ rub.prog = m.prog; rub.crit = m.crit; }
  }
  await save(); render(); toast("Undone.");
}

/* ---------- tabs ---------- */
function showTab(t){
  if (t !== tab) chrome.storage.local.set({lastTab: t});   // reopening the panel comes back to this tab
  tab = t;
  for (const [id, name] of [["#tabComments", "comments"], ["#tabRubrics", "rubrics"], ["#tabSetup", "setup"]]){
    $(id).classList.toggle("on", t === name); $(id).setAttribute("aria-selected", String(t === name));
  }
  $("#pComments").hidden = t !== "comments"; $("#pRubrics").hidden = t !== "rubrics"; $("#pSetup").hidden = t !== "setup";
  render();
  if (t === "comments") $("#q").focus();
}
function applyTextSize(){
  const z = (TEXT_SIZES.find(t => t[0] === prefs.textSize) || TEXT_SIZES[0])[2];
  document.documentElement.style.setProperty("--z", z);
  document.body.style.zoom = z === 1 ? "" : z;
}
const showDot = () => { $("#setupDot").hidden = !newSeed() && seenVersion === VERSION && !backupDue(); };
// A backup is due when the last one (or, with none yet, the day this bank was first seen) is older than the time chosen in Settings
// and the bank has changed since. Never on a new install, and never while "Remind Me in a Week" holds.
function backupDue(){
  const days = (BACKUP_EVERY.find(x => x[0] === prefs.backupEvery) || [])[2];
  if (!days || !bank || !bank.comments.length) return null;
  const now = Date.now(), from = exportedAt || backupSince;
  if (!from || now < backupSnooze || now - from < days * DAY || bank.updatedAt <= from) return null;
  let added = 0, changed = 0, removed = 0;
  if (exportedAt && backupMark){
    for (const c of bank.comments){
      const was = backupMark[c.id];
      if (was === undefined) added++; else if (was !== hashText(c.replace)) changed++;
    }
    removed = Object.keys(backupMark).length - (bank.comments.length - added);
  }
  return {days: Math.floor((now - from) / DAY), never: !exportedAt, added, changed, removed};
}
function render(){
  const n = rubricPicks().length;
  saveRubric();
  $("#rubricCount").hidden = !n; $("#rubricCount").textContent = n;
  if (tab === "setup" && seenVersion !== VERSION){ seenVersion = VERSION; chrome.storage.local.set({seenVersion}); }
  showDot();
  if (tab === "comments") renderList();
  else if (tab === "rubrics") renderRubrics();
  else renderSetup();
}

/* ================================================================== *
 *  COMMENTS
 * ================================================================== */
function isOpen(key){ return key === FAV ? !collapsed[FAV] : collapsed[key] === false; }
async function toggleGroup(key){
  collapsed = Object.assign({}, collapsed, {[key]: isOpen(key)});
  await chrome.storage.local.set({collapsed}); renderList();
}

function renderList(){
  const list = $("#list"); list.replaceChildren();
  if (!bank || !bank.comments.length && !bank.programmes.length){
    list.append(h("div", {class: "empty"},
      h("p", null, "No comments yet."),
      h("p", null, "Click ", h("b", null, "+ Add"), " to write one, or bring in your bank under ", h("b", null, "Setup → Import"), "."),
      seed ? h("p", null, h("button", {class: "btn primary", onclick: () => useSeed("replace")}, "Load the Bank From This Download")) : null));
    return;
  }
  const searching = words().length > 0;
  if (!searching) hitTab = null;
  const hits = searching ? rubricHits() : [];
  const favs = favList().filter(matchesSearch);
  if (searching && !prefs.gridInComments){   // the matches in Comments and in Rubrics, one tab each
    const n = commentHits(favs);
    const on = n && hits.length ? hitTab || "comments" : hits.length ? "rubrics" : "comments";
    const seg = (key, label, count) => h("button", {class: on === key ? "on" : "", "aria-pressed": String(on === key), disabled: !count,
      onclick: () => { hitTab = key; renderList(); list.scrollTop = 0; }}, `${label} ${count}`);
    list.append(h("div", {class: "seg", role: "group", "aria-label": "Search results"}, seg("comments", "Comments", n), seg("rubrics", "Rubrics", hits.length)));
    if (on === "rubrics"){ for (const c of hits) list.append(card(c, false)); return; }
  }
  if (bank.favOrder.length && (!searching || favs.length)) list.append(groupBox({key: FAV, title: "★ Favourites", items: favs, searching}));
  let any = favs.length > 0;
  const empties = [];   // groups with no comments at all fold away under one line
  for (const p of bank.programmes){
    if (p.task && !prefs.gridInComments) continue;   // task rubrics live in the Rubrics tab
    const yr = yearFor(p);
    const found = bank.comments.filter(c => c.programme === p.name && (searching || FB.yearOK(c, yr)) && shownInComments(c, p) && matchesSearch(c));   // a search covers every year
    const items = searching ? thisYearFirst(p, found) : found;
    if (searching && !items.length) continue;
    any = any || items.length > 0;
    if (!searching && !bank.comments.some(c => c.programme === p.name)){ empties.push(p); continue; }
    list.append(groupBox({key: p.name, title: p.name, p, items, searching}));
  }
  if (empties.length){
    const open = collapsed[EMPTY] === false;
    list.append(h("button", {class: "sub empties", "aria-expanded": String(open), title: open ? "Fold the empty groups away" : "Show the groups with no comments yet",
      onclick: async () => { collapsed = Object.assign({}, collapsed, {[EMPTY]: open}); await chrome.storage.local.set({collapsed}); renderList(); }},
      h("span", {class: "sc"}, open ? "▾" : "▸"), plural(empties.length, "Empty Group")));
    if (open) for (const p of empties) list.append(groupBox({key: p.name, title: p.name, p, items: [], searching}));
  }
  if (searching && !any) list.append(h("div", {class: "empty"}, h("p", null, "No comments match your search.")));
}

// Rubric grid comments (a strand and a level) live in the Rubrics tab, unless Setup says to show them here too.
const thisYearFirst = (p, list) => { const yr = yearFor(p); return [...list.filter(c => FB.yearOK(c, yr)), ...list.filter(c => !FB.yearOK(c, yr))]; };
// Comments that match the search but only show in the Rubrics tab, in group order. Every year is searched; the year that is switched on comes first.
function rubricHits(){
  return bank.programmes.flatMap(p => thisYearFirst(p, bank.comments.filter(c => c.programme === p.name && (p.task ? !prefs.gridInComments : !shownInComments(c, p)) && matchesSearch(c))));
}
// How many comments match in the Comments tab (a favourite that is also in its group counts once).
function commentHits(favs){
  const ids = new Set(favs.map(c => c.id));
  for (const p of bank.programmes) if (!p.task || prefs.gridInComments) for (const c of bank.comments)
    if (c.programme === p.name && shownInComments(c, p) && matchesSearch(c)) ids.add(c.id);
  return ids.size;
}
function shownInComments(c, p){ return prefs.gridInComments || !FB.isGridComment(c, p); }
function groupBox({key, title, p, items, searching}){
  const fav = key === FAV, open = searching || isOpen(key);
  const total = fav ? bank.favOrder.length : bank.comments.filter(c => c.programme === key && (searching || FB.yearOK(c, yearFor(p))) && shownInComments(c, p)).length;
  const inRubrics = fav || searching ? 0 : bank.comments.filter(c => c.programme === key && FB.yearOK(c, yearFor(p)) && !shownInComments(c, p)).length;
  const head = h("div", {class: "gh" + (fav ? " fav" : ""), "data-group": key},
    fav ? null : h("span", {class: "grip", title: "Drag to move this group", "aria-hidden": "true"}, "⋮⋮"),
    h("button", {class: "caret", "aria-expanded": String(open), onclick: () => toggleGroup(key)}, h("span", null, open ? "▾" : "▸"),
      h("span", {class: "gt"}, title), h("span", {class: "n", title: inRubrics ? `${plural(inRubrics, "rubric comment")} in this group ${inRubrics === 1 ? "is" : "are"} picked from the Rubrics tab. Setup can show them here too.` : null},
        (searching ? `${items.length} of ${plural(total, "comment")}` : plural(total, "comment")) + (inRubrics ? ` · ${inRubrics} in Rubrics` : ""))),
    p && FB.years(p).length && open && !searching ? yearSwitch(p) : null,
    fav ? h("span", {class: "pin muted"}, "pinned") :
      h("button", {class: "icon", title: "Rename, edit or delete this group", "aria-label": "Group options", onclick: e => groupMenu(e, p)}, "⋯"));
  const box = h("div", {class: "gbox"}, head);
  if (!fav) dragGroup(head, key);
  dropOnHeader(head, key, "");
  if (!open) return box;
  if (fav){
    items.forEach((c, i) => box.append(card(c, true, items[i - 1], items[i + 1])));
    return box;
  }
  if (!items.length && !searching){
    const z = h("div", {class: "dropzone muted"}, "Empty. Drag a comment here, or use + Add.");
    dropOnHeader(z, key, ""); box.append(z); return box;
  }
  // criterion sections: no criterion first, then the group's criteria in order
  const crits = ["", ...p.criteria];
  const showHeads = prefs.critHeadings && items.some(c => c.criterion);
  for (const cr of crits){
    const these = items.filter(c => c.criterion === cr);
    if (!these.length) continue;
    const ck = key + "\u0000" + cr, folded = showHeads && cr && !searching && collapsed[ck] === true;
    if (showHeads && cr){
      const sh = h("button", {class: "sub", "aria-expanded": String(!folded), title: folded ? "Show this criterion" : "Fold this criterion away",
        onclick: async () => { collapsed = Object.assign({}, collapsed, {[ck]: !folded}); await chrome.storage.local.set({collapsed}); renderList(); }},
        h("span", {class: "sc"}, folded ? "▸" : "▾"), cr, h("span", {class: "n"}, ` (${these.length})`));
      dropOnHeader(sh, key, cr); box.append(sh);
    }
    if (!folded) these.forEach((c, i) => box.append(card(c, false, these[i - 1], these[i + 1])));
  }
  return box;
}

// above and below: the comments beside it in its section, for ↑ and ↓
function card(c, inFav, above, below){
  const inGrid = searchingNow() && FB.isGridComment(c, progByName(c.programme));
  const mover = (icon, label, target, after) => h("button", {class: "icon", title: label, "aria-label": label, disabled: !target,
    onclick: e => { e.stopPropagation(); moveBy(c, target, after, inFav, label); }}, icon);
  const el = h("div", {class: "card", tabindex: "0", role: "button", title: "Click to insert at your cursor", "data-id": c.id},
    searchingNow() ? null : h("span", {class: "grip", title: "Drag to move", "aria-hidden": "true"}, "⋮⋮"),
    h("button", {class: "star" + (c.fav ? " on" : ""), title: c.fav ? "Remove from favourites" : "Add to favourites",
      "aria-label": c.fav ? "Remove from favourites" : "Add to favourites", "aria-pressed": String(!!c.fav),
      onclick: e => { e.stopPropagation(); toggleFav(c.id); }}, c.fav ? "★" : "☆"),
    h("div", {class: "text"}, inGrid ? h("span", {class: "chip"}, FB.rowLabel(c.criterion, c.strand) + " · " + c.level + (c.year ? " · " + c.year : "")) : null, ...highlighted(c.replace),
      inFav || searchingNow() ? h("span", {class: "from muted"}, c.programme + (c.criterion ? " · " + c.criterion : "") + (c.year && !inGrid ? " · " + c.year : "")) : null),
    above || below ? h("div", {class: "mv"}, mover("↑", "Move Up", above, false), mover("↓", "Move Down", below, true)) : null,
    h("div", {class: "acts"},
      h("button", {class: "icon", title: "Edit", "aria-label": "Edit comment", onclick: e => { e.stopPropagation(); openEdit(c); }}, "✎"),
      h("button", {class: "icon", title: "Copy", "aria-label": "Copy comment", onclick: e => { e.stopPropagation(); copy(c.replace, "Copied."); }}, "⧉")));
  el.addEventListener("click", () => insert(c.replace));
  el.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target === el){ e.preventDefault(); insert(c.replace); } });
  if (!searchingNow()) dragCard(el, c, inFav);
  return el;
}
const searchingNow = () => words().length > 0;
// ↑ and ↓ on a comment: swap it with its neighbour, then keep it under the mouse and in focus so it can be moved again.
async function moveBy(c, target, after, inFav, label){
  if (!target || searchingNow()) return;
  const find = () => [...document.querySelectorAll("#list .card")].find(x => x.dataset.id === c.id && !!x.closest(".gbox").querySelector(".gh.fav") === inFav);
  const was = find(), y = was && was.getBoundingClientRect().top;
  if (inFav) await placeFav(c.id, target.id, after); else await moveComment(c.id, c.programme, c.criterion, target.id, after);
  const el = find(); if (!el) return;
  const z = Number(document.body.style.zoom) || 1;
  if (was) $("#list").scrollTop += (el.getBoundingClientRect().top - y) / z;
  const b = el.querySelector(`.mv [aria-label="${label}"]`);
  (b && !b.disabled ? b : el).focus({preventScroll: true});
}

async function toggleFav(id){
  const c = byId(id); if (!c) return;
  c.fav = !c.fav;
  bank.favOrder = bank.favOrder.filter(x => x !== id);
  if (c.fav) bank.favOrder.push(id);
  await save(); render();
}

/* ---------- drag and drop ---------- */
let drag = null;   // {type: "comment", id, fromFav} or {type: "group", name}
function clearMarks(){ for (const el of document.querySelectorAll(".drop-before,.drop-after,.drop-in")) el.classList.remove("drop-before", "drop-after", "drop-in"); }
function armGrip(el, start){
  const grip = el.querySelector(":scope > .grip");
  if (!grip) return;
  grip.addEventListener("mousedown", () => { el.draggable = true; });
  el.addEventListener("mouseup", () => { el.draggable = false; });
  el.addEventListener("dragstart", e => { if (!el.draggable) return; start(); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "mvp-feedback"); el.classList.add("dragging"); });
  el.addEventListener("dragend", () => { el.draggable = false; drag = null; el.classList.remove("dragging"); clearMarks(); });
}
function dragCard(el, c, inFav){
  armGrip(el, () => { drag = {type: "comment", id: c.id, fromFav: inFav}; });
  el.addEventListener("dragover", e => {
    if (!drag || drag.type !== "comment" || drag.id === c.id) return;
    if (drag.fromFav && !inFav) return;
    e.preventDefault(); clearMarks();
    const r = el.getBoundingClientRect();
    el.classList.add(e.clientY < r.top + r.height / 2 ? "drop-before" : "drop-after");
  });
  el.addEventListener("dragleave", () => el.classList.remove("drop-before", "drop-after"));
  el.addEventListener("drop", async e => {
    if (!drag || drag.type !== "comment") return;
    e.preventDefault();
    const after = el.classList.contains("drop-after"), d = drag; clearMarks();
    if (d.id === c.id) return;
    if (inFav) await placeFav(d.id, c.id, after);
    else await moveComment(d.id, c.programme, c.criterion, c.id, after);
  });
}
function dragGroup(head, name){
  armGrip(head, () => { drag = {type: "group", name}; });
}
function dropOnHeader(el, key, crit){
  el.addEventListener("dragover", e => {
    if (!drag) return;
    if (drag.type === "group"){
      if (key === FAV || drag.name === key || !el.classList.contains("gh")) return;
      e.preventDefault(); clearMarks();
      const r = el.getBoundingClientRect();
      el.classList.add(e.clientY < r.top + r.height / 2 ? "drop-before" : "drop-after");
      return;
    }
    if (drag.fromFav && key !== FAV) return;
    e.preventDefault(); clearMarks(); el.classList.add("drop-in");
  });
  el.addEventListener("dragleave", () => el.classList.remove("drop-before", "drop-after", "drop-in"));
  el.addEventListener("drop", async e => {
    if (!drag) return;
    e.preventDefault();
    const d = drag, after = el.classList.contains("drop-after"); clearMarks();
    if (d.type === "group"){ if (key !== FAV) await moveGroup(d.name, key, after); return; }
    if (key === FAV) await placeFav(d.id, null, true);
    else await moveComment(d.id, key, crit, null, true);
  });
}
// Put a comment before or after another one (or at the end of a group and criterion).
async function moveComment(id, prog, crit, targetId, after){
  const c = byId(id); if (!c) return;
  const p = progByName(prog);
  const keepGrid = c.programme === prog && c.criterion === crit;
  bank.comments.splice(bank.comments.indexOf(c), 1);
  c.programme = prog; c.criterion = crit && p.criteria.includes(crit) ? crit : "";
  if (!keepGrid){ delete c.strand; delete c.level; if (!FB.years(p).length) delete c.year; }
  const at = targetId ? bank.comments.findIndex(x => x.id === targetId) + (after ? 1 : 0) : endOf(prog, c.criterion);
  bank.comments.splice(at, 0, c);
  if (!keepGrid && collapsed[prog] !== false) collapsed = Object.assign({}, collapsed, {[prog]: false});
  await chrome.storage.local.set({collapsed});
  await save(); render();
}
// Where a comment goes when it's added to the end of a group and criterion.
function endOf(prog, crit){
  let last = -1;
  bank.comments.forEach((x, i) => { if (x.programme === prog && x.criterion === crit) last = i; });
  if (last < 0) bank.comments.forEach((x, i) => { if (x.programme === prog) last = i; });
  return last < 0 ? bank.comments.length : last + 1;
}
async function placeFav(id, targetId, after){
  const c = byId(id); if (!c) return;
  c.fav = true;
  const order = bank.favOrder.filter(x => x !== id);
  const at = targetId ? order.indexOf(targetId) + (after ? 1 : 0) : order.length;
  order.splice(at < 0 ? order.length : at, 0, id);
  bank.favOrder = order;
  await save(); render();
}
async function moveGroup(name, targetName, after){
  const ps = bank.programmes, p = progByName(name); if (!p || name === targetName) return;
  ps.splice(ps.indexOf(p), 1);
  const at = ps.findIndex(x => x.name === targetName) + (after ? 1 : 0);
  ps.splice(at, 0, p);
  await save(); render();
}

/* ---------- year switch (for example MYP 3 / MYP 5) ---------- */
async function setYear(p, y){
  years = Object.assign({}, years, {[p.name]: y});
  for (const [k, id] of picks){ const c = byId(id); if (c && c.programme === p.name && !FB.yearOK(c, y)) picks.delete(k); }
  await chrome.storage.local.set({years});
  render();
}
function yearSwitch(p){
  const ys = FB.years(p); if (!ys.length) return null;
  const cur = yearFor(p);
  return h("div", {class: "yr", role: "group", "aria-label": p.name + " year"},
    ys.map(y => h("button", {class: y === cur ? "on" : "", "aria-pressed": String(y === cur), onclick: e => { e.stopPropagation(); setYear(p, y); }}, y)));
}

/* ---------- dialogs ---------- */
function openDialog(title, body, buttons, onSubmit){
  const form = $("#dlgForm");
  form.replaceChildren(h("h3", null, title), ...body.filter(Boolean),
    h("div", {class: "dlg-foot"}, buttons));
  form.onsubmit = async e => {
    e.preventDefault();
    const which = e.submitter ? e.submitter.value : "ok";
    if (which === "cancel"){ $("#dlg").close(); return; }
    const keep = await onSubmit(which);
    if (keep !== true) $("#dlg").close();
  };
  $("#dlg").showModal();
  const first = form.querySelector("textarea, input:not([type=checkbox]), select");
  if (first) first.focus();
}
const btn = (label, value, cls) => h("button", {class: "btn" + (cls ? " " + cls : ""), value, type: value === "cancel" ? "button" : "submit",
  onclick: value === "cancel" ? () => $("#dlg").close() : null}, label);
const field = (label, input, hint) => h("label", {class: "f"}, h("span", null, label), input, hint ? h("span", {class: "hint"}, hint) : null);
const opt = (value, label, sel) => h("option", {value, selected: sel}, label);

function openEdit(c, presetProg, preset){
  const isNew = !c;
  const cur = c || Object.assign({replace: "", programme: presetProg || (bank && bank.programmes[0] ? bank.programmes[0].name : ""), criterion: ""}, preset || {});
  if (!bank || !bank.programmes.length){ toast("Make a group first: + Add → New Group.", null, true); return; }
  const text = h("textarea", {rows: "4", required: true, placeholder: "Type the feedback exactly as you want it to appear"}, cur.replace);
  const prog = h("select", null, bank.programmes.map(p => opt(p.name, p.name, p.name === cur.programme)));
  const crit = h("select"), strand = h("select"), level = h("select"), year = h("select");
  const gridRow = h("div", {class: "two"}, field("Strand (optional)", strand), field("Level (optional)", level));
  const yearRow = field("Year", year, "“Both” shows it in every year.");
  const note = h("p", {class: "hint"}, "With a strand and level it also appears in the Rubrics grid.");
  // what has been chosen so far: changing one menu keeps the others wherever the new group or criterion has them too
  const want = {crit: cur.criterion, strand: cur.strand, level: cur.level, year: isNew ? yearFor(progByName(cur.programme)) : cur.year || ""};
  const fill = () => {
    const p = progByName(prog.value);
    crit.replaceChildren(opt("", "(none)"), ...p.criteria.map(x => opt(x, x, x === want.crit)));
    const ss = FB.strands(p, crit.value), ls = FB.levels(p, crit.value);
    gridRow.hidden = note.hidden = !(ss.length && ls.length);
    strand.replaceChildren(opt("", "(none)"), ...ss.map(s => opt(s, FB.rowLabel(crit.value, s), s === want.strand)));
    level.replaceChildren(opt("", "(none)"), ...ls.map(l => opt(l, l, l === want.level)));
    const ys = FB.years(p);
    yearRow.hidden = !ys.length;
    year.replaceChildren(opt("", "Both"), ...ys.map(y => opt(y, y, y === want.year)));
  };
  fill();
  prog.addEventListener("change", () => { if (isNew) want.year = yearFor(progByName(prog.value)); fill(); });
  crit.addEventListener("change", () => { want.crit = crit.value; fill(); });
  for (const [k, menu] of Object.entries({strand, level, year})) menu.addEventListener("change", () => { want[k] = menu.value; });
  const buttons = [isNew ? null : h("button", {class: "btn danger", type: "submit", value: "delete"}, "Delete"),
    h("span", {class: "grow"}), btn("Cancel", "cancel"), btn(isNew ? "Add Comment" : "Save", "ok", "primary")];
  openDialog(isNew ? "New Comment" : "Edit Comment",
    [field("Comment", text), h("div", {class: "two"}, field("Group", prog), field("Criterion", crit)), gridRow, note, yearRow],
    buttons, async which => {
      if (which === "delete"){ await deleteComment(c.id); return; }
      const t = text.value.replace(/\s+$/, "");
      if (!t.trim()){ toast("Type the comment first.", null, true); return true; }
      const target = c || {id: uid(), triggers: [], label: "", heading: "", tags: []};
      const moved = isNew || target.programme !== prog.value || target.criterion !== crit.value;
      target.replace = t; reworded.delete(target.id);
      if (strand.value && level.value && !gridRow.hidden){ target.strand = strand.value; target.level = level.value; } else { delete target.strand; delete target.level; }
      if (year.value && !yearRow.hidden) target.year = year.value; else delete target.year;
      if (moved){
        if (!isNew) bank.comments.splice(bank.comments.indexOf(target), 1);
        target.programme = prog.value; target.criterion = crit.value;
        bank.comments.splice(endOf(prog.value, crit.value), 0, target);
        if (collapsed[prog.value] !== false){ collapsed = Object.assign({}, collapsed, {[prog.value]: false}); await chrome.storage.local.set({collapsed}); }
      }
      await save(); render();
      const p2 = progByName(target.programme);
      const where = shownInComments(target, p2) ? "" : " It's in the Rubrics tab (rubric grid comments stay out of Comments; see Setup).";
      toast((isNew ? "Comment added." : "Saved.") + where);
    });
}
async function deleteComment(id){
  const c = byId(id); if (!c) return;
  remember();
  bank.comments = bank.comments.filter(x => x.id !== id);
  bank.favOrder = bank.favOrder.filter(x => x !== id);
  for (const [k, v] of picks) if (v === id) picks.delete(k);
  await save(); render();
  toast("Comment deleted.", {label: "Undo", run: undoLast});
}

function openGroup(p){
  const isNew = !p;
  const name = h("input", {type: "text", required: true, value: p ? p.name : "", placeholder: "For example: Year 9 Lab Skills"});
  const crits = h("textarea", {rows: "4", placeholder: "One per line, for example:\nA: Knowing and understanding\nB: Inquiring and designing"}, p ? p.criteria.join("\n") : "");
  openDialog(isNew ? "New Group" : "Edit Group",
    [field("Group name", name), field("Criteria (optional)", crits, "Comments can sit under a criterion inside the group.")],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn(isNew ? "Add Group" : "Save", "ok", "primary")],
    async () => {
      const n = name.value.trim();
      if (!n){ toast("Give the group a name.", null, true); return true; }
      if (bank.programmes.some(x => x.name === n && x !== p)){ toast("There's already a group with that name.", null, true); return true; }
      const list = [...new Set(crits.value.split(/\r?\n/).map(x => x.trim()).filter(Boolean))];
      if (isNew){
        bank.programmes.push({name: n, criteria: list});
        collapsed = Object.assign({}, collapsed, {[n]: false, [EMPTY]: false});   // a new group has no comments yet, so open the Empty Groups fold to show it
        await chrome.storage.local.set({collapsed});
        await save(); render(); toast("Group added."); return;
      }
      remember();
      const old = p.name, oldCrits = p.criteria;
      // a criterion changed in place (same line, same count) is a rename
      const renamed = {};
      if (list.length === oldCrits.length) oldCrits.forEach((x, i) => { if (x !== list[i] && !list.includes(x)) renamed[x] = list[i]; });
      for (const c of bank.comments) if (c.programme === old){
        c.programme = n;
        if (renamed[c.criterion]) c.criterion = renamed[c.criterion];
        else if (c.criterion && !list.includes(c.criterion)){ c.criterion = ""; delete c.strand; delete c.level; }
      }
      for (const key of ["strands", "critLevels"]) if (p[key]){
        const s = {};
        for (const [k, v] of Object.entries(p[key])){ const k2 = renamed[k] || k; if (list.includes(k2)) s[k2] = v; }
        p[key] = s;
      }
      if (p.critLevels && !Object.keys(p.critLevels).length) delete p.critLevels;
      for (const x of bank.programmes) if (x.task && x.task.base === old) x.task.base = n;   // its task rubrics stay linked
      if (rub.prog === old) rub.prog = n;
      if (renamed[rub.crit] && rub.prog === n) rub.crit = renamed[rub.crit];
      p.name = n; p.criteria = list;
      if (old !== n){
        if (old in collapsed){ collapsed = Object.assign({}, collapsed, {[n]: collapsed[old]}); delete collapsed[old]; }
        if (old in years){ years = Object.assign({}, years, {[n]: years[old]}); delete years[old]; }
        await chrome.storage.local.set({collapsed, years});
      }
      await save(); render(); toast("Group saved.", {label: "Undo", run: undoLast});
    });
}
function groupMenu(e, p){
  e.stopPropagation();
  closeMenus();
  const n = bank.comments.filter(c => c.programme === p.name).length;
  const m = h("div", {class: "menu pop"},
    h("button", {onclick: () => { closeMenus(); openEdit(null, p.name); }}, "New Comment Here"),
    h("button", {onclick: () => { closeMenus(); openGroup(p); }}, "Rename or Edit Criteria"),
    h("button", {onclick: () => { closeMenus(); openGrid(p); }}, FB.hasGrid(p) ? "Edit Rubric Grid" : "Add a Rubric Grid"),
    h("button", {class: "danger", onclick: () => { closeMenus(); deleteGroup(p, n); }}, "Delete Group"));
  e.currentTarget.closest(".gh").append(m);
}
function closeMenus(){ for (const m of document.querySelectorAll(".menu.pop, .kpop")) m.remove(); for (const b of document.querySelectorAll(".r-row button[aria-expanded]")) b.setAttribute("aria-expanded", "false"); $("#addMenu").hidden = true; $("#addBtn").setAttribute("aria-expanded", "false"); }
document.addEventListener("click", e => { if (!e.target.closest(".menu, .kpop, #addBtn, .gh .icon")) closeMenus(); });
function deleteGroup(p, n){
  openDialog("Delete Group?", [h("p", null, n ? `This deletes “${p.name}” and its ${plural(n, "comment")}. You can undo straight afterwards.` : `This deletes the empty group “${p.name}”.`)],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn("Delete Group", "ok", "danger")],
    async () => {
      remember();
      if (n) await RT.keepCopy(bank, "delete");
      const gone = new Set(bank.comments.filter(c => c.programme === p.name).map(c => c.id));
      bank.comments = bank.comments.filter(c => !gone.has(c.id));
      bank.favOrder = bank.favOrder.filter(id => !gone.has(id));
      bank.programmes = bank.programmes.filter(x => x !== p);
      for (const [k, v] of picks) if (gone.has(v)) picks.delete(k);
      await save(); render();
      toast("Group deleted.", {label: "Undo", run: undoLast});
    });
}

/* ---------- inserting and copying ---------- */
async function copyText(text){
  try { await navigator.clipboard.writeText(text); return true; } catch(e){
    const ta = h("textarea", null, text); document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch(e2){} ta.remove(); return ok;
  }
}
async function copy(text, msg, warn, action){
  const ok = await copyText(text);
  if (ok) toast(msg, action, warn); else toast(RT.keys("Couldn't copy. Select the text and press ⌘C."), null, true);
  return ok;
}
const FALLBACK = {
  site: "Copied. Press ⌘V to paste. To insert directly on this site, add it under Setup.",
  docs: "Copied. In the body of a Google Doc, press ⌘V to paste it. Insert works in Doc comments.",
  nobox: "Copied. No text box was selected, so click where it should go and press ⌘V.",
  page: "Copied. This page can't take inserts, so click in the box and press ⌘V.",
  refused: "Copied. This box doesn't accept inserts, so click in it and press ⌘V."
};
for (const k in FALLBACK) FALLBACK[k] = RT.keys(FALLBACK[k]);
let busy = false;
async function insert(text, okMsg, undo){   // true: inserted; "copied": could not insert, copied instead; false: neither
  if (busy) return false; busy = true;
  try {
    const t = text + (prefs.addSpace ? " " : "");
    const res = await ehInsertIntoPage(t);
    if (res.ok){ toast(okMsg || "Inserted.", undo); return true; }
    const action = [undo, res.reason === "site" ? {label: "Setup", run: () => showTab("setup")} : null].filter(Boolean);
    const copied = await copy(t, FALLBACK[res.reason] || FALLBACK.refused, true, action);
    return copied ? "copied" : false;
  } finally { busy = false; }
}

let toastTimer;
function toast(msg, action, warn){
  const t = $("#toast"); t.replaceChildren(h("span", null, msg));
  RT.onTop(t);
  const actions = [action || []].flat();   // one button or several
  for (const a of actions) t.append(h("button", {onclick: () => { t.classList.remove("show"); a.run(); }}, a.label));
  t.classList.toggle("warn", !!warn); t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), actions.length ? 8000 : warn ? 6000 : 1800);
}

/* ================================================================== *
 *  RUBRICS: tap a level on each strand to turn its comment on
 * ================================================================== */
const pickKey = (prog, crit, strand) => prog + "\u0000" + crit + "\u0000" + strand;
// A picked comment can be renamed, moved to another strand or taken off the grid (here or in the Rubric Editor): its pick follows it.
function followPicks(){
  const moved = [];
  for (const [k, id] of picks){
    const c = byId(id), p = c && progByName(c.programme);
    if (!c || !FB.isGridComment(c, p)){ picks.delete(k); continue; }
    const now = pickKey(c.programme, c.criterion, c.strand);
    if (now !== k){ picks.delete(k); moved.push([now, id]); }
  }
  for (const [k, id] of moved) if (!picks.has(k)) picks.set(k, id);
}
function rubricPicks(){
  if (!bank) return [];
  followPicks();
  const out = [];
  for (const [k, id] of picks){
    const c = byId(id);
    if (!c){ picks.delete(k); continue; }
    out.push(c);
  }
  for (const id of reworded.keys()) if (!out.some(c => c.id === id)) reworded.delete(id);   // no longer picked
  const order = new Map(bank.comments.map((c, i) => [c, i]));
  return FB.sort(out, bank.programmes, c => order.get(c));
}
function renderRubrics(){
  const box = $("#rubrics"); box.replaceChildren();
  const progs = bank ? bank.programmes.filter(FB.hasGrid) : [];
  if (!progs.length){
    box.append(h("div", {class: "empty"}, h("p", null, "No rubrics yet."),
      h("p", null, h("button", {class: "btn primary", disabled: !bank, onclick: () => newTask()}, "New Task Rubric"), " ",
        h("button", {class: "btn", disabled: !bank, onclick: () => pasteTable(null)}, "Paste a Table")),
      h("p", {class: "hint"}, "Or set up a grid for a group under Setup → Rubric Grids, then give comments a strand and level.")));
    renderTray(); return;
  }
  if (!progs.some(p => p.name === rub.prog)) rub.prog = progs[0].name;
  const p = progByName(rub.prog), year = yearFor(p);
  const crits = FB.gridCriteria(p);
  if (!crits.includes(rub.crit)) rub.crit = crits[0];
  const crit = rub.crit;
  const mine = bank.comments.filter(c => c.programme === p.name && FB.yearOK(c, year));

  // Class, then the task: classes (course and year) hold task rubrics; the IB Rubric Library (always first) holds general rubrics such as MYP Sciences
  const here = p.task ? RT.classOf(p) : RT.LIBRARY;
  const inClass = cls => cls === RT.LIBRARY ? progs.filter(x => !x.task) : progs.filter(x => x.task && RT.classOf(x) === cls);
  const classList = [...(inClass(RT.LIBRARY).length ? [RT.LIBRARY] : []), ...RT.classes(bank).filter(c => inClass(c).length), ...(inClass(RT.NOCLASS).length ? [RT.NOCLASS] : [])];
  const clsLabel = c => c === RT.LIBRARY ? "📚 IB Rubric Library" : c ? "🏫 " + c : "🏫 (No Class)";
  // MVP Rubrics: Mike Poirier's built-in rubrics; My Rubrics: the teacher's own, including copies of built-in ones
  const items = inClass(here);
  const mvp = items.filter(isMVPRubric), own = items.filter(x => !isMVPRubric(x));
  const rubricOpt = x => opt(x.name, (x.task ? "📋 " : "") + x.name, x.name === p.name);   // the year shows beside the class
  const menuBtn = h("button", {class: "icon big", title: "Edit, add, duplicate, share or delete", "aria-label": "Rubric options", "aria-haspopup": "menu", "aria-expanded": "false", onclick: e => rubricMenu(e, p)}, "⋯");
  box.append(h("div", {class: "r-row"}, h("span", {class: "r-lbl"}, "Class"),
    h("select", {class: "field", "aria-label": "Class", onchange: e => { const list = inClass(e.target.value); if (list.length){ rub.prog = list[0].name; rub.crit = null; } render(); }},
      classList.map(c => opt(c, clsLabel(c), c === here))),
    p.task ? (p.task.year ? h("span", {class: "r-year"}, p.task.year) : null) : yearSwitch(p)));
  box.append(h("div", {class: "r-row"}, h("span", {class: "r-lbl"}, here === RT.LIBRARY ? "Rubric" : "Task"),
    h("select", {class: "field", "aria-label": "Rubric", title: p.name, onchange: e => { rub.prog = e.target.value; rub.crit = null; render(); }},
      mvp.length && own.length ? [h("optgroup", {label: "MVP Rubrics"}, mvp.map(rubricOpt)), h("optgroup", {label: "My Rubrics"}, own.map(rubricOpt))] : items.map(rubricOpt)),
    h("button", {class: "btn keys", title: "Keyboard shortcuts for marking", "aria-label": "Keyboard shortcuts", "aria-expanded": "false", onclick: e => keysHelp(e, FB.levels(p, crit))}, "⌨"),
    menuBtn));
  box.append(h("div", {class: "r-full muted", hidden: true}, p.name));
  box.append(h("div", {class: "r-crits"}, crits.map(cr => {
    const n = [...picks.keys()].filter(k => k.startsWith(pickKey(p.name, cr, ""))).length;
    return h("button", {class: "r-crit" + (cr === crit ? " on" : ""), title: cr, onclick: () => { rub.crit = cr; render(); }},
      FB.critShort(cr), n ? h("i", null, n) : null);
  }), p.task ? h("button", {class: "r-addc", title: "Add a criterion to this task", "aria-label": "Add a criterion", onclick: () => addCriterion(p)}, "+") : null));
  box.append(h("div", {class: "r-crit-name muted"}, crit, p.task && p.task.base ? ` · ${p.task.base}` : ""));
  const levels = FB.levels(p, crit), strands = FB.strands(p, crit);
  if (kbFor !== p.name + "\u0000" + crit){ kbFor = p.name + "\u0000" + crit; kb = 0; }   // a new rubric or criterion starts at its first strand
  kb = Math.max(0, Math.min(kb, strands.length - 1));
  for (const [si, s] of strands.entries()){
    const k = pickKey(p.name, crit, s);
    const pickedId = picks.get(k), picked = pickedId && byId(pickedId);
    const row = h("div", {class: "r-strand" + (picked ? " has" : "") + (kbShown && si === kb ? " cur" : ""), onmousedown: () => { kb = si; }},
      h("div", {class: "r-sh", title: crit + " " + s}, h("b", null, FB.rowLabel(crit, s))));
    const lv = h("div", {class: "r-lv", style: `grid-template-columns:repeat(${levels.length}, 1fr)`});
    for (const l of levels){
      const cell = mine.filter(c => c.criterion === crit && c.strand === s && c.level === l);
      const idx = picked ? cell.indexOf(picked) : -1;
      const b = h("button", {class: "r-l" + (idx >= 0 ? " on" : "") + (cell.length ? "" : " none"),
        "aria-pressed": String(idx >= 0), "data-pv": k + "\u0000" + l, "aria-label": FB.rowLabel(crit, s) + " " + l,
        title: cell.length ? null : "No comment for this yet. Click to write one.",
        onclick: () => {
          if (!cell.length){ openEdit(null, p.name, {criterion: crit, strand: s, level: l}); return; }
          // on; tap again for the next comment in this cell (if there are several), then off
          const next = idx + 1 < cell.length ? cell[idx + 1] : null;
          if (next) picks.set(k, next.id); else picks.delete(k);
          render();
        }}, cell.length ? (LEVEL_ICON[l] ? LEVEL_ICON[l] + " " : "") + l + (cell.length > 1 ? ` ·${cell.length}` : "") : "+");
      b._pv = {cell, idx, label: FB.rowLabel(crit, s) + " " + l};   // for the hover preview
      lv.append(b);
    }
    row.append(lv);   // the comment itself shows in the Feedback list below, so these buttons never move
    box.append(row);
  }
  renderTray();
  fitName();
  if (hoverKey) showPreview(box.querySelector(`[data-pv="${CSS.escape(hoverKey)}"]`));   // keep the preview after a click
}
// A task name too long for the menu shows in full under it.
function fitName(){
  const s = $("#rubrics select[aria-label=Rubric]"), full = $("#rubrics .r-full"); if (!s || !full || !s.clientWidth) return;
  const cs = getComputedStyle(s), ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  full.hidden = ctx.measureText(s.selectedOptions[0].textContent).width <= s.offsetWidth - 42;   // 42: its padding and arrow
}
window.addEventListener("resize", fitName);
// Just This Time: a picked comment reworded for one student. It is kept in memory only and never stored, because it could name a student.
const reworded = new Map();   // comment id -> the wording for this student
const textOf = c => (reworded.has(c.id) ? reworded.get(c.id) : c.replace).trim();
function openReword(c){
  const text = h("textarea", {rows: "6", required: true, "aria-label": "Wording for this student"}, textOf(c));
  openDialog("Reword Comment", [field("Wording for this student", text, "Just This Time is never saved. It is forgotten when you Clear, Copy, Insert or close the panel, and your bank stays the same."),
    h("p", {class: "hint"}, "To change it for every student: ", h("button", {class: "link", type: "submit", value: "bank"}, "Edit My Bank…"))],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn("Just This Time", "ok", "primary")],
    async which => {
      if (which === "bank"){ setTimeout(() => openEdit(c)); return; }
      const t = text.value.trim();
      if (!t){ toast("Type the wording first, or use ✕ to take the comment out.", null, true); return true; }
      if (t === c.replace.trim()) reworded.delete(c.id); else reworded.set(c.id, t);
      renderTray();
    });
}
// The picked comments, one group for each criterion of each rubric.
function pickGroups(){
  const groups = [];
  for (const c of rubricPicks()){
    const last = groups[groups.length - 1];
    if (last && last.prog === c.programme && last.crit === c.criterion) last.items.push(c);
    else groups.push({prog: c.programme, crit: c.criterion, items: [c]});
  }
  return groups;
}
// "Criterion B (Inquiring and designing)"; the rubric's name comes first when comments from several rubrics are picked
function groupTitle(g, groups){
  // a letter on its own, or a letter, a mark and a name; not a word such as "X-ray skills"
  const m = /^\s*(?:criterion\s+)?([A-Z])(?:\s*(?:[:)]|\.(?=\s)|[-–](?=\s))\s*(.*))?$/i.exec(g.crit);
  return (groups.some(x => x.prog !== g.prog) ? g.prog + " · " : "") + (m ? `Criterion ${m[1].toUpperCase()}` + (m[2] && m[2].trim() ? ` (${m[2].trim()})` : "") : g.crit);
}
// a blank line between strand comments, and each criterion's heading right above its first one if that switch is on
function rubricText(){
  return pickGroups().map((g, i, all) => (prefs.critLines && g.crit ? groupTitle(g, all) + "\n" : "") + g.items.map(textOf).join("\n\n")).join("\n\n");
}
const setPref = async (key, value) => { prefs = Object.assign({}, prefs, {[key]: value}); await chrome.storage.local.set({prefs}); };
// A best-fit hint: the average position of the chosen strand levels in this rubric's level list. The teacher decides the mark.
function suggestedLevel(p, chosen){
  const levels = FB.levels(p, chosen.length ? chosen[0].criterion : "");
  const at = chosen.map(c => levels.indexOf(c.level)).filter(i => i >= 0);
  if (at.length < 2) return "";
  return levels[Math.round(at.reduce((x, y) => x + y, 0) / at.length)];
}
function renderTray(){
  const tray = $("#tray"), chosen = rubricPicks(), n = chosen.length;
  const list = h("div", {class: "fb-list"});
  if (!n) list.append(h("div", {class: "fb-empty muted"}, "Tap a level on a strand and its comment appears here."));
  const groups = pickGroups();
  for (const g of groups){
    const p = progByName(g.prog), hint = p ? suggestedLevel(p, g.items) : "";
    list.append(h("div", {class: "fb-head"},
      h("b", null, groupTitle(g, groups)),
      h("span", {class: "muted"}, g.items.map(c => c.level).join(", ")),
      hint ? h("span", {class: "fb-mark", title: "A best-fit hint from the average of the strand levels you picked. You decide the mark."}, "about " + hint) : null));
    for (const c of g.items){
      list.append(h("div", {class: "fb-item"},
        h("span", null, reworded.has(c.id) ? h("b", {class: "chip"}, "Just This Time") : null, textOf(c)),
        reworded.has(c.id) ? h("button", {class: "icon", title: "Back to the wording in your bank", "aria-label": "Back to the wording in your bank", onclick: () => { reworded.delete(c.id); renderTray(); }}, "↺") : null,
        h("button", {class: "icon", title: "Reword this comment", "aria-label": "Reword this comment", onclick: () => openReword(c)}, "✎"),
        h("button", {class: "icon", title: "Remove this comment", "aria-label": "Remove this comment", onclick: () => {
          for (const [k, id] of picks) if (id === c.id) picks.delete(k);
          render();
        }}, "✕")));
    }
  }
  // at the end of the list, so a short panel keeps its room for the comments
  if (n) list.append(h("label", {class: "autoclear crit-lines", title: "Copy and Insert put the criterion's name above its comments"},
    h("input", {type: "checkbox", role: "switch", checked: !!prefs.critLines, onchange: e => setPref("critLines", e.target.checked)}),
    h("span", null, "Start Each Criterion With a Heading")));
  const hints = groups.map(g => { const p = progByName(g.prog), x = p ? suggestedLevel(p, g.items) : ""; return x ? (groups.length > 1 ? FB.critShort(g.crit) + " about " : "about ") + x : ""; }).filter(Boolean);
  if (!n) fbOpen = false;
  tray.classList.toggle("open", fbOpen);
  tray.replaceChildren(...[
    h("button", {class: "fb-bar", "aria-expanded": String(fbOpen), disabled: !n, title: fbOpen ? "Fold the Feedback list" : "Open the Feedback list",
      onclick: () => { fbOpen = !fbOpen; hidePreview(); renderTray(); }},
      h("b", null, "Feedback " + (fbOpen ? "▾" : "▸")),
      h("span", {class: "c"}, n ? plural(n, "comment") + (fbOpen ? " · tap to fold" : " · " + chosen.map(c => FB.rowLabel(c.criterion, c.strand)).join(" ")) : "Tap a level to add its comment"),
      hints.length ? h("span", {class: "fb-mark", title: "A best-fit hint from the average of the strand levels you picked. You decide the mark."}, hints.join(" · ")) : null),
    fbOpen ? list : null,
    h("div", {class: "t-btns"},
      h("button", {class: "btn clear", disabled: !n, title: "Turn off every selected comment", onclick: clearRubric}, "✕ Clear"),
      h("label", {class: "autoclear", title: "After Copy or Insert, turn off every selected comment so the next student starts fresh"},
        h("input", {type: "checkbox", role: "switch", checked: !!prefs.autoClear, onchange: async e => { prefs = Object.assign({}, prefs, {autoClear: e.target.checked}); await chrome.storage.local.set({prefs}); }}),
        h("span", null, "Auto-Clear")),
      h("button", {class: "btn", disabled: !n, onclick: copyRubric}, "Copy"),
      h("button", {class: "btn primary", disabled: !n, onclick: insertRubric}, "Insert"))].filter(Boolean));
  // messages sit just above the Feedback bar, so it can still be tapped
  document.body.style.setProperty("--toast-up", (fbOpen ? 58 : tray.offsetHeight + 6) + "px");
}
/* ---------- hover preview: the comment under the mouse, in a strip that never covers it ---------- */
let hoverKey = null;
function showPreview(b, avoid){
  const pv = $("#preview");
  if (!b || !b._pv || !b._pv.cell.length || fbOpen){ hidePreview(); return; }
  hoverKey = b.dataset.pv;
  const {cell, idx, label} = b._pv, c = idx >= 0 ? cell[idx] : cell[0];
  const what = idx < 0 ? "tap to pick" : idx + 1 < cell.length ? "on · tap for the next one" : "on · tap to turn off";
  pv.replaceChildren(h("span", {class: "k"}, `Preview · ${label}` + (cell.length > 1 ? ` (${(idx >= 0 ? idx : 0) + 1} of ${cell.length})` : "") + ` · ${what}`), idx >= 0 ? textOf(c) : c.replace.trim());
  pv.hidden = false;
  // sit just above the Feedback bar, unless that would cover the button under the mouse
  pv.style.top = ""; pv.style.bottom = ($("#tray").offsetHeight + 6) + "px";
  const pr = pv.getBoundingClientRect(), br = b.getBoundingClientRect();
  const ar = avoid ? avoid.getBoundingClientRect() : br;   // keyboard marking: keep the next strand in view as well
  if (br.bottom > pr.top - 4 || ar.bottom > pr.top - 4){ pv.style.bottom = ""; pv.style.top = "6px"; }
}
function hidePreview(){ hoverKey = null; $("#preview").hidden = true; }

function clearRubric(){
  if (!picks.size) return;
  const undo = undoClear();
  picks.clear(); render();
  toast("Cleared.", undo);
}
// The open rubric and its picks survive closing the panel, until Clear, Copy or Insert.
function saveRubric(){
  if (!ready) return;
  const json = JSON.stringify({picks: [...picks], prog: rub.prog, crit: rub.crit});
  if (json === savedRubric) return;
  savedRubric = json;
  chrome.storage.local.set({rubricState: JSON.parse(json)});
}
async function loadRubric(){
  const {rubricState: r} = await chrome.storage.local.get("rubricState");
  if (!r) return;
  rub.prog = r.prog || null; rub.crit = r.crit || null;
  picks.clear(); for (const [k, id] of r.picks || []) if (byId(id)) picks.set(k, id);
  savedRubric = JSON.stringify(r);
}
// Copy and Insert both honour Auto-Clear: once the text is on the clipboard or in the page, the picks are turned off (Undo brings them back).
function undoClear(){
  const before = [...picks], words = [...reworded];
  return {label: "Undo", run: () => { picks.clear(); for (const [k, id] of before) picks.set(k, id); for (const [id, t] of words) reworded.set(id, t); render(); }};
}
const forgetNote = () => reworded.size ? " Your rewording is now forgotten." : "";   // the picks stay on when Auto-Clear is off, so say it
async function copyRubric(){
  if (!rubricPicks().length) return false;
  if (!prefs.autoClear){
    const done = await copy(rubricText(), RT.keys("Copied. Press ⌘V to paste.") + forgetNote());
    if (done){ reworded.clear(); render(); }
    return done;
  }
  const ok = await copy(rubricText(), RT.keys("Copied and cleared. Press ⌘V to paste."), false, undoClear());
  if (ok){ picks.clear(); render(); }
  return ok;
}
async function insertRubric(){
  const n = rubricPicks().length; if (!n) return false;
  const undo = prefs.autoClear ? undoClear() : null;
  const r = await insert(rubricText(), `Inserted ${plural(n, "comment")}${prefs.autoClear ? " and cleared." : "." + forgetNote()}`, undo);
  if (r){ reworded.clear(); if (prefs.autoClear) picks.clear(); render(); }
  return r;
}

/* ================================================================== *
 *  SETUP
 * ================================================================== */
const newSeed = () => !!(seed && bank && seed.id !== seedId);
function renderSetup(){
  const box = $("#setup"), typed = $("#setup input.field"), typing = !!typed && typed === document.activeElement;   // a half-typed web address stays
  box.replaceChildren();
  const card2 = (title, ...kids) => h("div", {class: "scard"}, h("h4", null, title), ...kids);
  if (newSeed()){
    box.append(h("div", {class: "scard notice"}, h("h4", null, seed.builtIn ? "📬 A Newer Comment Bank Came With This Version" : "📬 A Bank Came With This Download"),
      h("p", null, `${plural(seed.comments.length, "comment")} from ${seed.from}${seed.createdAt ? ", " + new Date(seed.createdAt).toLocaleString() : ""}. Your own comments in MVP Feedback are untouched until you choose.`),
      h("p", null, h("button", {class: "btn primary", onclick: () => useSeed("merge")}, "Merge (Keep Mine)"), " ",
        h("button", {class: "btn", onclick: () => confirmReplace(seed, "this download", () => useSeed("replace"))}, "Replace All"), " ",
        h("button", {class: "btn ghost", onclick: dismissSeed}, "Ignore"))));
  }
  const due = backupDue();
  if (due){
    const parts = [[due.added, "added"], [due.changed, "changed"], [due.removed, "removed"]].filter(x => x[0] > 0).map((x, i) => x[1] + " " + (i ? x[0] : plural(x[0], "comment")));
    const since = parts.length > 2 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts.join(" and ");
    box.append(h("div", {class: "scard due"}, h("h4", null, "⏰ Time for a Backup"),
      h("p", null, ...(due.never ? ["You have not exported a backup yet."] : ["Your last backup was ", h("b", null, plural(due.days, "day") + " ago"), "." + (since ? ` Since then you ${since}.` : "")])),
      h("p", {class: "hint"}, "A backup is the only copy outside Chrome. It takes one click and saves to your Downloads folder."),
      h("p", null, h("button", {class: "btn primary", onclick: exportBackup}, "Export Backup Now"), " ",
        h("button", {class: "btn ghost", onclick: async () => { backupSnooze = Date.now() + 7 * DAY; await chrome.storage.local.set({backupSnooze}); render(); }}, "Remind Me in a Week"))));
  }
  const nC = bank ? bank.comments.length : 0, nG = bank ? bank.programmes.length : 0;
  box.append(card2("📦 Your Bank",
    h("p", {class: "muted"}, bank ? `${plural(nC, "comment")} in ${plural(nG, "group")} · last changed ${ago(bank.updatedAt)} · ${exportedAt ? "last backup " + ago(exportedAt) : "never backed up"}` : "No comments yet."),
    h("p", {class: "btns"}, h("button", {class: "btn primary", disabled: !nC, onclick: exportBackup}, "Export Backup (.json)"),
      h("button", {class: "btn", disabled: !nC, onclick: exportYaml}, "Export for Espanso (.yml)"),
      h("button", {class: "btn", disabled: !bank, onclick: openCopies}, "Earlier Copies…")),
    h("p", {class: "hint"}, "Export a backup now and then: removing MVP Feedback from Chrome deletes your bank and its earlier copies."),
    h("p", {class: "hint"}, "The backup keeps groups, order, stars, grids, classes and tasks. The .yml opens in Espanso and in the Espanso Helper web app. Comments without a shortcut get one like \\mvp1 so Espanso can load them.")));
  box.append(card2("📥 Import",
    h("p", {class: "muted"}, "From an MVP Feedback backup, an Espanso .yml, or a file exported by the Espanso Helper web app (you choose Merge or Replace next). A task rubric a colleague shared is added as a new task."),
    h("p", null, h("button", {class: "btn", onclick: () => $("#file").click()}, "Import File…"))));
  const grids = bank ? bank.programmes.filter(p => !p.task) : [];   // task rubrics are edited in the Rubric Editor
  box.append(card2("📝 Rubric Grids",
    h("p", {class: "muted"}, "A grid gives a group strands (rows) and levels (columns) for the Rubrics tab. To build or change task rubrics and classes, use the Rubric Editor."),
    h("p", null, h("button", {class: "btn primary", disabled: !bank, onclick: () => openEditor(null)}, "Open the Rubric Editor")),
    grids.length ? h("ul", {class: "glist"}, grids.map(p => h("li", null,
      h("span", null, p.name, h("span", {class: "muted"}, FB.hasGrid(p) ? ` · ${FB.gridCriteria(p).length} criteria, levels ${FB.levels(p).join(" ")}` : " · no grid")),
      h("button", {class: "btn small", onclick: () => openGrid(p)}, FB.hasGrid(p) ? "Edit" : "Add")))) : h("p", {class: "hint"}, "Add a group first.")));
  const tg = (key, label) => h("label", {class: "tg"}, h("span", null, label),
    h("input", {type: "checkbox", role: "switch", checked: !!prefs[key], onchange: async e => { prefs = Object.assign({}, prefs, {[key]: e.target.checked}); await chrome.storage.local.set({prefs}); }}));
  const siteInput = h("input", {class: "field", type: "text", placeholder: "school.example.com", "aria-label": "Web address of a site to allow", spellcheck: "false",
    onkeydown: e => { if (e.key === "Enter"){ e.preventDefault(); allowSite(siteInput.value); } }});
  if (typed) siteInput.value = typed.value;
  box.append(card2("⚙︎ Settings",
    h("div", {class: "tg"}, h("span", null, "Text Size"),
      h("div", {class: "yr", role: "group", "aria-label": "Text Size"}, TEXT_SIZES.map(([k, label]) =>
        h("button", {class: prefs.textSize === k ? "on" : "", "aria-pressed": String(prefs.textSize === k),
          onclick: async () => { prefs = Object.assign({}, prefs, {textSize: k}); applyTextSize(); await chrome.storage.local.set({prefs}); renderSetup(); }}, label)))),
    tg("critLines", "Start each criterion with a heading when you Copy or Insert a rubric"),
    h("div", {class: "tg wrap"}, h("span", null, "Backup Reminder"),
      h("div", {class: "yr", role: "group", "aria-label": "Backup Reminder"}, BACKUP_EVERY.map(([k, label]) =>
        h("button", {class: prefs.backupEvery === k ? "on" : "", "aria-pressed": String(prefs.backupEvery === k),
          onclick: async () => { await setPref("backupEvery", k); render(); }}, label)))),
    tg("addSpace", "Add a space after each inserted comment"),
    tg("critHeadings", "Show criterion headings in Comments"),
    tg("gridInComments", "Also show rubric grid comments in Comments"),
    h("div", {class: "slabel"}, "Sites Allowed to Insert"),
    h("ul", {class: "sites"},
      DEFAULT_SITES.map(s => h("li", null, h("span", null, s.name, s.note ? h("span", {class: "muted"}, ` (${s.note})`) : null), h("span", {class: "muted"}, "Built in"))),
      extraSites.map(p => h("li", null, h("span", null, p.replace(/^https?:\/\//, "").replace(/\/\*$/, "")),
        h("button", {class: "btn ghost small", onclick: () => removeSite(p)}, "Remove")))),
    h("div", {class: "row"}, siteInput, h("button", {class: "btn small", onclick: () => allowSite(siteInput.value)}, "Allow Site")),
    h("p", {class: "hint"}, RT.keys("On other sites, Insert copies the comment instead, so you can paste it with ⌘V. Press ⌘⇧E to open or close MVP Feedback, and ⌘K to search. On the Rubrics tab, number keys (or D, R and M) pick a level, the arrow keys move between strands and criteria, and ⌘Return inserts."))));
  const now = changes.find(c => c.version === VERSION);
  box.append(card2(`✨ What's New in ${VERSION}`,
    now ? h("ul", {class: "news"}, now.notes.map(n => h("li", null, n))) : h("p", {class: "muted"}, "Notes for this version are on GitHub."),
    h("p", null, h("a", {href: RELEASES, target: "_blank", rel: "noopener"}, "See All Versions"),
      now && now.date ? h("span", {class: "muted"}, ` · released ${now.date}`) : null)));
  box.append(h("p", {class: "credit"}, `MVP Feedback ${VERSION} · Made by `,
    h("a", {href: "https://mvpoirier.github.io/", target: "_blank", rel: "noopener"}, "Mike Poirier"), h("br"),
    h("span", {class: "muted"}, "Your comments stay in Chrome on this computer. Nothing is uploaded.")));
  if (typing) siteInput.focus({preventScroll: true});
}

/* ---------- what's new ---------- */
// CHANGELOG.md is copied into the download by tools/zip-extension.sh. Entries look like
// "## 1.0.3 (2026-12-03)" followed by "- note" lines. Loading extension/ straight from the repo has no copy: then only the link shows.
async function loadChanges(){
  try {
    const r = await fetch(chrome.runtime.getURL("CHANGELOG.md"));
    if (!r.ok) return [];
    return parseChanges(await r.text());
  } catch (e){ return []; }
}
function parseChanges(md){
  const out = [];
  for (const line of md.split(/\r?\n/)){
    const head = line.match(/^##\s+(\d+(?:\.\d+)+)\s*(?:\((\d{4}-\d{2}-\d{2})\))?/);
    if (head){ out.push({version: head[1], date: head[2] || "", notes: []}); continue; }
    const item = line.match(/^[-*]\s+(.*)/);
    if (item && out.length) out[out.length - 1].notes.push(item[1].replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
  }
  return out;
}

/* ---------- export ---------- */
function download(name, text, type){
  const url = URL.createObjectURL(new Blob([text], {type}));
  const a = h("a", {href: url, download: name}); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function exportBackup(){
  const data = {app: "MVP Feedback", v: 1, exportedAt: new Date().toISOString(),
    bank: {programmes: bank.programmes, comments: bank.comments, favOrder: bank.favOrder, classes: bank.classes || []}};
  download(`MVP Feedback Backup ${today()}.json`, JSON.stringify(data, null, 1), "application/json");
  exportedAt = Date.now(); backupSnooze = 0;
  backupMark = Object.fromEntries(bank.comments.map(c => [c.id, hashText(c.replace)]));
  chrome.storage.local.set({exportedAt, backupMark, backupSnooze}); showDot(); if (tab === "setup") renderSetup();
  toast("Backup saved to your Downloads folder.");
}
function metaKey(trigger, text){
  let h1 = 5381; for (let i = 0; i < text.length; i++) h1 = ((h1 * 33) ^ text.charCodeAt(i)) >>> 0;
  return trigger + "#" + h1.toString(36);
}
const indent = (s, pad) => s.replace(/\n$/, "").split("\n").map(l => l ? pad + l : l).join("\n") + "\n";
// Some invisible characters (from pasted text) end a line in YAML and would cut a # line short, so Espanso couldn't read the file.
const LINE_BREAKERS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\ufeff\ufffe\uffff]/g;
const noteText = t => t.replace(LINE_BREAKERS, " ");   // for headings and tags, which only people read
const oneLine = json => json.replace(LINE_BREAKERS, ch => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
// The same shortcut and wording can sit in two groups: the second gets "~2" on its key, in file order, so each keeps its own place.
function keyCounter(){ const n = new Map(); return k => { const i = (n.get(k) || 0) + 1; n.set(k, i); return i === 1 ? k : k + "~" + i; }; }
// Same layout as the web app's Export for Espanso, so either one can read the other's file.
function toEspansoYaml(){
  const used = new Set(bank.comments.flatMap(c => c.triggers));
  let n = 1, changed = false;
  for (const c of bank.comments) if (!c.triggers.length){
    while (used.has("\\mvp" + n)) n++;
    c.triggers = ["\\mvp" + n]; used.add("\\mvp" + n); changed = true;
  }
  const dumpOpts = {lineWidth: -1, noRefs: true, quotingType: '"'};
  const items = {}, nthKey = keyCounter();
  let out = "";
  for (const p of bank.programmes) for (const cr of ["", ...p.criteria]){
    const these = bank.comments.filter(c => c.programme === p.name && c.criterion === cr);
    if (!these.length) continue;
    out += `\n  # ==== ${noteText(p.name + " · " + (cr || "(no criterion)"))} ====\n`;
    for (const c of these){
      items[nthKey(metaKey(c.triggers[0], c.replace))] = {p: c.programme || undefined, c: c.criterion || undefined,
        t: c.tags.length ? c.tags : undefined, s: c.strand || undefined, l: c.level || undefined, y: c.year || undefined, f: c.fav ? 1 : undefined};
      const m = {};
      if (c.triggers.length === 1) m.trigger = c.triggers[0]; else m.triggers = c.triggers;
      m.replace = c.replace;
      if (c.label) m.label = c.label;
      Object.assign(m, c.extra || {});
      if (c.tags.length) out += `  # tags: ${noteText(c.tags.join(", "))}\n`;
      // text ending in blank lines is written in quotes: as a block, the empty line before the next heading would join it
      const blankEnd = /(\\n\\n|"\\n)"/.test(JSON.stringify(m));
      out += indent(jsyaml.dump([m], blankEnd ? Object.assign({forceQuotes: true}, dumpOpts) : dumpOpts), "  ");
    }
  }
  const head = "# Espanso comment bank, exported from MVP Feedback (https://mvpoirier.github.io/).\n" +
    "# Lines starting with # are notes and are ignored by Espanso.\n" +
    META_PREFIX + oneLine(JSON.stringify({v: 1, programmes: bank.programmes, items})) + "\n\nmatches:\n";
  return {out: head + out, changed};
}
async function exportYaml(){
  const {out, changed} = toEspansoYaml();
  if (changed) await save();
  download(`MVP Feedback Comment Bank ${today()}.yml`, out, "text/yaml");
  toast("Saved to your Downloads folder.");
}

/* ---------- import ---------- */
function parseEspanso(text, fileName){
  const doc = jsyaml.load(text) || {};
  if (typeof doc !== "object" || Array.isArray(doc) || !Array.isArray(doc.matches) || !doc.matches.length)
    throw new Error("This doesn't look like an Espanso comment file (no comments under 'matches:').");
  let meta = null;
  for (const line of text.split(/\r?\n/)){
    if (line.startsWith(META_PREFIX)){ try { meta = JSON.parse(line.slice(META_PREFIX.length)); } catch(e){} break; }
  }
  const headings = findHeadings(text), nthKey = keyCounter();
  const comments = doc.matches.filter(m => m && typeof m === "object").map((m, i) => {
    const triggers = Array.isArray(m.triggers) ? m.triggers.map(String) : (m.trigger != null ? [String(m.trigger)] : []);
    const extra = {};
    for (const [k, v] of Object.entries(m)) if (!["trigger", "triggers", "replace", "label"].includes(k)) extra[k] = v;
    const c = {triggers, replace: m.replace != null ? String(m.replace) : "", label: m.label != null ? String(m.label) : "",
      programme: "", criterion: "", heading: headings[i] || "", tags: [], extra};
    const key = metaKey(triggers[0] || "", c.replace), nth = nthKey(key);
    const mm = meta && meta.items && (meta.items[nth] || meta.items[key] || meta.items[triggers[0] || ""]);
    if (mm){ c.programme = mm.p || ""; c.criterion = mm.c || ""; c.tags = Array.isArray(mm.t) ? mm.t : [];
      if (mm.s) c.strand = String(mm.s); if (mm.l) c.level = String(mm.l); if (mm.y) c.year = String(mm.y); if (mm.f) c.fav = true; }
    return c;
  });
  const programmes = meta && Array.isArray(meta.programmes) ? meta.programmes : [];
  return {programmes, comments, name: fileName};
}
// The nearest "# heading" line above each comment, so unsorted files still group nicely.
function findHeadings(text){
  const out = []; let last = "", depth = null, inMatches = false;
  for (const line of text.split(/\r?\n/)){
    if (line.startsWith(META_PREFIX)) continue;
    if (/^matches\s*:/.test(line)){ inMatches = true; continue; }
    if (/^[^\s#-]/.test(line)){ inMatches = false; continue; }
    if (!inMatches) continue;
    const cm = line.match(/^\s*#+\s*(.*?)\s*[-=#*]*\s*$/);
    if (cm){ const t = cm[1].replace(/^[-=*#\s]+|[-=*#\s]+$/g, ""); if (t && !/^tags:/i.test(t)) last = t; continue; }
    const item = line.match(/^(\s*)-\s+\S/);
    if (item){ if (depth === null) depth = item[1].length; if (item[1].length === depth) out.push(last); }
  }
  return out;
}
const isObj = x => !!x && typeof x === "object";
function parseFile(text, name){
  if (/\.json$/i.test(name) || /^\s*\{/.test(text)){
    let d; try { d = JSON.parse(text); } catch(e){ throw new Error("This .json file couldn't be read."); }
    const b = d && d.bank && Array.isArray(d.bank.comments) ? d.bank : d;
    if (!b || !Array.isArray(b.comments)) throw new Error("This .json file isn't an MVP Feedback backup.");
    return {programmes: (b.programmes || []).filter(isObj), comments: b.comments.filter(isObj), favOrder: b.favOrder || [], classes: b.classes || [], name};
  }
  return parseEspanso(text, name);
}
async function importFile(file){
  let incoming;
  const text = await file.text();
  // a task rubric shared by a colleague (Share File): always added as a new task, nothing of yours changes
  let shared = null;
  try { const d = JSON.parse(text); if (RT.isShared(d)) shared = d; } catch(e){}
  if (shared){
    try { await importShared(shared); } catch(e){ toast("This rubric file can't be read, so nothing was added.", null, true); }
    return;
  }
  try { incoming = parseFile(text, file.name); }
  catch(e){ toast("Couldn't import: " + e.message, null, true); return; }
  const n = incoming.comments.filter(c => String(c.replace || "").trim()).length;
  if (!bank || !bank.comments.length){ await replaceWith(incoming, file.name); return; }
  openDialog("Import " + file.name, [
    h("p", null, `This file has ${plural(n, "comment")}. You have ${plural(bank.comments.length, "comment")} in MVP Feedback.`),
    h("p", null, h("b", null, "Merge"), " adds the comments you don't have yet and keeps all of yours, with your edits, order and stars."),
    h("p", null, h("b", null, "Replace All"), " swaps your bank for this file. Stars stay on comments with the same wording. You can undo straight afterwards.")],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn("Replace All", "replace"), btn("Merge (Keep Mine)", "merge", "primary")],
    async which => { if (which === "merge") await mergeIn(incoming); else await replaceWith(incoming, file.name); });
}
async function importShared(d){
  if (!RT.sharedOK(d)) throw new Error("bad shape");
  if (!bank) bank = normalise({});
  remember();
  // build on a copy: a file that fails half-way must not leave a half-made task behind
  const copy = JSON.parse(JSON.stringify(bank));
  const p = RT.addShared(copy, d);
  bank = normalise(copy);
  rub.prog = p.name; rub.crit = null;
  await save(); showTab("rubrics");
  toast(`Added the task rubric “${p.name}”${RT.classOf(p) ? " to " + RT.classOf(p) : ""}.`, {label: "Undo", run: undoLast});
}
// One criterion of a rubric that is in both banks. Your own rows and columns stay as they are; a criterion you don't have brings its own.
// In a task rubric, a row or column you don't have is added if a new comment needs it, so nothing is merged where it can't be seen.
function mergeGrid(lp, ip, cr, wanted){
  const rows = FB.strands(ip, cr), cols = FB.levels(ip, cr);
  if (!rows.length || !cols.length) return;
  const setCols = list => { lp.critLevels = Object.assign({}, lp.critLevels || {}, {[cr]: list}); };
  if (!FB.strands(lp, cr).length){ lp.strands[cr] = [...rows]; setCols([...cols]); return; }
  if (!lp.task) return;
  const mine = wanted.filter(c => c.programme === ip.name && c.criterion === cr && FB.isGridComment(c, ip));
  const fit = (have, order, used) => {   // each missing name goes in after its old neighbour
    const out = [...have];
    order.forEach((x, i) => {
      if (out.includes(x) || !used.has(x)) return;
      let at = 0;
      for (let j = i - 1; j >= 0 && !at; j--) at = out.indexOf(order[j]) + 1;
      out.splice(at, 0, x);
    });
    return out;
  };
  lp.strands[cr] = fit(FB.strands(lp, cr), rows, new Set(mine.map(c => c.strand)));
  const had = FB.levels(lp, cr), now = fit(had, cols, new Set(mine.map(c => c.level)));
  if (now.length !== had.length) setCols(now);
}
async function mergeIn(incoming){
  remember();
  const inc = normalise(incoming);
  await RT.keepCopy(bank, "merge");
  // a built-in task renamed here is still the same task
  for (const ip of inc.programmes){
    const same = ip.task && ip.task.id && !progByName(ip.name) && bank.programmes.find(p => p.task && p.task.id === ip.task.id);
    if (same && !inc.programmes.some(p => p !== ip && p.name === same.name)){
      for (const c of inc.comments) if (c.programme === ip.name) c.programme = same.name;
      for (const p of inc.programmes) if (p.task && p.task.base === ip.name) p.task.base = same.name;
      ip.name = same.name;
    }
  }
  const have = new Set(bank.comments.map(c => textKey(c.replace)));
  // The file can hold the same wording in two places (two cells of a rubric, or two groups): each place comes across, once.
  const placeKey = c => [c.programme, c.criterion, c.strand || "", c.level || "", c.year || "", textKey(c.replace)].join("\u0000");
  const places = new Set();
  // Task rubrics often share wording (a duplicated task has the same text), so their comments are compared cell by cell, not across the whole bank.
  const inTask = c => { const p = inc.programmes.find(x => x.name === c.programme); return !!(p && p.task && FB.isGridComment(c, p)); };
  const cellKey = c => [c.programme, c.criterion, c.strand, c.level, textKey(c.replace)].join("\u0000");
  const cells = new Set(bank.comments.map(cellKey));
  const wanted = inc.comments.filter(c => {
    if (inTask(c)) return !cells.has(cellKey(c)) && cells.add(cellKey(c));
    if (have.has(textKey(c.replace))) return false;
    const k = placeKey(c); return !places.has(k) && places.add(k);
  });
  for (const c of inc.classes) if (!bank.classes.includes(c)) bank.classes.push(c);
  for (const ip of inc.programmes){
    const lp = progByName(ip.name);
    // a group you renamed or emptied: all its comments are already here, so an empty copy of it isn't added
    if (!lp && !ip.task && inc.comments.some(c => c.programme === ip.name) && !wanted.some(c => c.programme === ip.name)) continue;
    if (!lp){ bank.programmes.push(ip); continue; }
    for (const cr of ip.criteria) if (!lp.criteria.includes(cr)) lp.criteria.push(cr);
    if (!FB.hasGrid(lp) && FB.hasGrid(ip)){
      lp.levels = ip.levels; lp.strands = ip.strands;
      if (ip.critLevels) lp.critLevels = Object.assign({}, ip.critLevels, lp.critLevels || {});
    } else if (FB.hasGrid(lp)) for (const cr of ip.criteria) mergeGrid(lp, ip, cr, wanted);
    if (!FB.years(lp).length && FB.years(ip).length) lp.years = ip.years;
    if (lp.task && ip.task && !lp.task.class && ip.task.class) lp.task.class = ip.task.class;
  }
  for (const c of wanted){ c.id = uid(); bank.comments.push(c); }
  const added = wanted.length;
  bank = normalise(bank);
  await save(); await autoGrids(); render();
  toast(added ? `Added ${plural(added, "new comment")}. All of yours are kept.` : "Nothing new: you already have every comment in it.", added ? {label: "Undo", run: undoLast} : null);
}
async function replaceWith(incoming, name){
  if (bank){ remember(); await RT.keepCopy(bank, "replace"); }
  const starred = bank ? favList().map(c => textKey(c.replace)) : [];
  const next = normalise(Object.assign({}, incoming, {favOrder: incoming.favOrder || []}));
  for (const c of next.comments) if (starred.includes(textKey(c.replace))) c.fav = true;
  // your stars first, in your order; then the file's own favourites in the order its backup kept them
  const inFile = new Map(next.favOrder.map((id, i) => [id, i]));
  const rank = c => { const i = starred.indexOf(textKey(c.replace)); return i >= 0 ? i : 1e6 + (inFile.has(c.id) ? inFile.get(c.id) : 1e6); };
  next.favOrder = [...next.comments.filter(c => c.fav)].sort((a, b) => rank(a) - rank(b)).map(c => c.id);
  next.source = "file"; next.name = name;
  bank = next; picks.clear();
  await save(); await autoGrids(); await fileY11Comments(true); render();
  toast(`Loaded ${plural(bank.comments.length, "comment")} from ${name}.`, undoSnap ? {label: "Undo", run: undoLast} : null);
}
function confirmReplace(incoming, what, go){
  openDialog("Replace All?", [h("p", null, `This swaps your ${plural(bank.comments.length, "comment")} for the ${plural(incoming.comments.length, "comment")} in ${what}. Stars stay on comments with the same wording, and you can undo straight afterwards.`)],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn("Replace All", "ok", "danger")], go);
}

/* ---------- earlier copies (kept by RT.keepCopy) ---------- */
const COPY_WHY = {day: "before that day's first change", merge: "before a merge", replace: "before Replace All", delete: "before deleting a group", restore: "before going back to a copy"};
async function openCopies(){
  const {copies = []} = await chrome.storage.local.get("copies");
  const when = t => new Date(t).toLocaleString(undefined, {weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit"});
  const list = copies.map((c, i) => h("label", {class: "rt-choice"}, h("input", {type: "radio", name: "copy", value: String(i), checked: i === 0}),
    h("span", null, h("b", null, when(c.at)), h("small", null, `${plural(c.bank.comments.length, "comment")} · ${COPY_WHY[c.why] || ""}`))));
  openDialog("Earlier Copies", [
    h("p", {class: "hint"}, copies.length ? "MVP Feedback keeps these by itself. Going back swaps your whole bank for the copy. Your bank as it is now is kept as a copy too." :
      "None yet. MVP Feedback keeps a copy before the first change of each day, and before a merge, a Replace All or deleting a group."),
    list.length ? h("div", {class: "rt-choices"}, list) : null],
    [h("span", {class: "grow"}), btn(copies.length ? "Cancel" : "Close", "cancel"), copies.length ? btn("Go Back to This Copy", "ok", "primary") : null].filter(Boolean),
    async () => {
      const c = copies[Number($("#dlgForm input[name=copy]:checked").value)];
      remember(); await RT.keepCopy(bank, "restore");
      bank = normalise(Object.assign({}, c.bank, {updatedAt: bank.updatedAt}));
      await save(); await fileY11Comments(true); render();
      toast(`Your bank is back to ${when(c.at)}.`, {label: "Undo", run: undoLast});
    });
}

/* ---------- the bank inside the download ---------- */
// seed-bank.json: the bank the Espanso Helper web app adds to the zip in the browser (comes first).
// mvp_espanso.yaml: Mike Poirier's comment bank, built in. Swap that one file to ship a newer bank.
async function loadSeed(){
  try {
    const r = await fetch(chrome.runtime.getURL("seed-bank.json"));
    if (r.ok){
      const d = await r.json();
      if (d && Array.isArray(d.comments) && d.comments.length)
        return Object.assign({}, d, {id: String(d.id || d.createdAt || "seed"), from: "the Espanso Helper web app"});
    }
  } catch(e){}
  return loadBuiltIn();
}
async function loadBuiltIn(){
  try {
    const r = await fetch(chrome.runtime.getURL(BUILT_IN));
    if (!r.ok) return null;
    const text = await r.text();
    const b = parseEspanso(text, BUILT_IN);
    return Object.assign(b, {id: "built-in-" + hashText(text), from: "the built-in comment bank", builtIn: true});
  } catch(e){ return null; }
}
function hashText(t){ let x = 0x811c9dc5; for (let i = 0; i < t.length; i++){ x ^= t.charCodeAt(i); x = Math.imul(x, 0x01000193); } return (x >>> 0).toString(36); }
async function useSeed(how){
  if (!seed) return;
  seedId = seed.id;
  await chrome.storage.local.set({seedId});
  if (how === "merge" && bank && bank.comments.length) await mergeIn(seed);
  else await replaceWith(seed, seed.from);
}
async function dismissSeed(){ seedId = seed.id; await chrome.storage.local.set({seedId}); render(); }

/* ---------- sites ---------- */
function sitePattern(input){
  let t = (input || "").trim();
  if (!t) return null;
  if (!/^https?:\/\//i.test(t)) t = "https://" + t;
  try { const u = new URL(t); return u.hostname.includes(".") ? `https://${u.hostname.toLowerCase()}/*` : null; } catch(e){ return null; }
}
async function allowSite(value){
  const pattern = sitePattern(value);
  if (!pattern){ toast("Type a web address, such as school.example.com.", null, true); return; }
  const host = new URL(pattern.slice(0, -1)).hostname;
  const builtIn = DEFAULT_SITES.some(s => { const d = s.pattern.slice(8, -2); return d.startsWith("*.") ? host === d.slice(2) || host.endsWith(d.slice(1)) : host === d; });
  if (builtIn || extraSites.includes(pattern)){ toast("That site is already allowed."); return; }
  const ok = await chrome.permissions.request({origins: [pattern]}).catch(() => false);
  if (!ok){ toast("Not allowed. Insert will copy instead on that site.", null, true); return; }
  extraSites = [...extraSites, pattern];
  await chrome.storage.local.set({extraSites});
  const typed = $("#setup input.field"); if (typed) typed.value = "";
  toast("Allowed. Reload that page once, then Insert works there.");
  render();
}
async function removeSite(p){
  extraSites = extraSites.filter(x => x !== p);
  await chrome.storage.local.set({extraSites});
  await chrome.permissions.remove({origins: [p]}).catch(() => {});
  render();
}

/* ---------- rubric grid editor ---------- */
function openGrid(p){
  const L = h("input", {type: "text", value: FB.levels(p).join(", "), placeholder: "1–2, 3–4, 5–6, 7–8"});
  const Y = h("input", {type: "text", value: FB.years(p).join(", "), placeholder: "Optional, for example: MYP 3, MYP 5"});
  const rows = p.criteria.map(cr => [cr, h("input", {type: "text", value: FB.strands(p, cr).join(", "), placeholder: "Strands, for example: i, ii, iii"})]);
  const warn = h("p", {class: "hint warn", role: "alert", hidden: true});
  let warned = "";
  const myp = FB.gridMYP(p), coded = FB.gridFromCodes(p, bank.comments);
  openDialog(`Rubric Grid: ${p.name}`, [
    field("Levels (columns)", L, "Separate with commas, lowest first."),
    rows.length ? h("div", {class: "slabel"}, "Strands (rows) for each criterion") : h("p", {class: "hint"}, "This group has no criteria yet. Add them with Rename or Edit Criteria first."),
    ...rows.map(([cr, inp]) => field(cr, inp)),
    field("Years (optional)", Y, "Adds a switch, like MYP 3 / MYP 5."),
    myp && !FB.hasGrid(p) ? h("p", null, h("button", {type: "button", class: "btn small", onclick: () => {
      L.value = myp.levels.join(", "); Y.value = myp.years.join(", ");
      for (const [cr, inp] of rows) inp.value = (myp.strands[cr] || []).join(", ");
    }}, "Fill In the MYP Sciences Grid")) : null,
    coded ? h("p", null, h("button", {type: "button", class: "btn small", onclick: async () => {
      $("#dlg").close(); applyCodes(p, coded); await save(); render();
      toast(`Grid filled from your codes: ${plural(coded.assign.length, "comment")} placed in their cells.`);
    }}, "Fill In From Codes (like D1M)"), h("span", {class: "hint"}, "Reads codes such as D1M at the start of a comment: strand D1, level M.")) : null, warn],
    [h("span", {class: "grow"}), btn("Cancel", "cancel"), btn("Save Grid", "ok", "primary")],
    async () => {
      const split = s => [...new Set(s.split(",").map(x => x.trim()).filter(Boolean))];
      const levels = split(L.value), ys = split(Y.value), strands = {};
      for (const [cr, inp] of rows){ const v = split(inp.value); if (v.length) strands[cr] = v; }
      // a name typed differently in the same place is a rename, so its comments move with it
      const moves = (was, now) => { const m = {}; if (was.length === now.length) was.forEach((x, i) => { if (!now.includes(x) && !was.includes(now[i])) m[x] = now[i]; }); return m; };
      const mine = bank.comments.filter(c => c.programme === p.name), onGrid = mine.filter(c => FB.isGridComment(c, p));
      const lv = moves(p.levels || [], levels), ym = moves(FB.years(p), ys), sm = {};
      for (const cr of p.criteria) sm[cr] = moves(FB.strands(p, cr), strands[cr] || []);
      const own = cr => !!(p.critLevels && p.critLevels[cr]);   // a criterion with its own columns keeps them
      const next = c => ({strand: (sm[c.criterion] || {})[c.strand] || c.strand, level: own(c.criterion) ? c.level : lv[c.level] || c.level, year: c.year && (ym[c.year] || c.year)});
      const lost = onGrid.filter(c => { const x = next(c);
        return !(strands[c.criterion] || []).includes(x.strand) || !(own(c.criterion) ? FB.levels(p, c.criterion) : levels).includes(x.level) || (x.year && ys.length && !ys.includes(x.year)); }).length;
      const key = JSON.stringify([levels, ys, strands]);
      if (lost && warned !== key){   // say so first; pressing Save Grid again goes ahead
        warned = key; warn.hidden = false;
        warn.textContent = `${plural(lost, "comment")} would no longer fit the grid. Press Save Grid again to go ahead, or change the names back.`;
        return true;
      }
      remember();
      for (const c of mine){
        const x = next(c);
        if (c.strand) c.strand = x.strand;
        if (c.level) c.level = x.level;
        if (c.year) c.year = x.year;
      }
      if (levels.length) p.levels = levels; else delete p.levels;
      if (Object.keys(strands).length) p.strands = strands; else delete p.strands;
      if (ys.length) p.years = ys; else delete p.years;
      await save(); render(); toast(FB.hasGrid(p) ? "Grid saved. It shows in the Rubrics tab." : "Saved. A grid needs levels and at least one criterion's strands.", {label: "Undo", run: undoLast});
    });
}

/* ---------- task rubrics and classes ---------- */
function openEditor(p){
  chrome.tabs.create({url: chrome.runtime.getURL("editor.html") + (p ? "#" + encodeURIComponent(p.name) : "")});
}
function rubricMenu(e, p){
  e.stopPropagation();
  const btn = e.currentTarget, wasOpen = !!btn.closest(".r-row").querySelector(".menu.pop");
  closeMenus();
  if (wasOpen) return;   // a second click on ⋯ closes the menu
  const item = (label, run, cls) => h("button", {class: cls || null, onclick: () => { closeMenus(); run(); }}, label);
  const m = h("div", {class: "menu pop"},
    item("Open the Rubric Editor", () => openEditor(p)),
    p.task ? item("Add a Criterion…", () => addCriterion(p)) : null,
    item(p.task ? "New Task Rubric…" : "New Task Rubric From This…", () => newTask(p.task ? {cls: RT.classOf(p), base: p.task.base, year: p.task.year} : {base: p.name, year: yearFor(p)})),
    p.task ? item("Duplicate…", () => duplicateRubric(p)) : null,
    item("Paste a Table…", () => pasteTable(p.task ? p : null)),
    p.task ? item("Share File", () => { RT.shareFile(bank, p); toast("Saved to your Downloads folder. A colleague adds it under Setup → Import File."); }) : null,
    p.task ? null : item("Edit Rows and Columns", () => openGrid(p)),
    p.task ? item("Delete Task Rubric", () => deleteGroup(p, bank.comments.filter(c => c.programme === p.name).length), "danger") : null);
  btn.closest(".r-row").append(m); btn.setAttribute("aria-expanded", "true");
}
// The dialogs come from rubric-tools.js (shared with the Rubric Editor). Undo works once the change is made; Cancel leaves the last Undo step alone.
function addCriterion(p){
  RT.addCriterionDialog(bank, p, async (cr, n) => {
    keepHeld();
    rub.prog = p.name; rub.crit = cr;
    await save(); render();
    toast(n ? `Added ${FB.critShort(cr)} with ${plural(n, "comment")}.` : `Added ${FB.critShort(cr)}. Tap a + to write its comments, or use the Rubric Editor.`, {label: "Undo", run: undoLast});
  }, toast, hold);
}
function newTask(preset){
  if (!bank) return;
  RT.newTaskDialog(bank, preset || {}, async (p2, n) => {
    keepHeld();
    rub.prog = p2.name; rub.crit = null;
    await save(); render();
    toast(`Made “${p2.name}”${n ? " with " + plural(n, "comment") : ""}.`, {label: "Undo", run: undoLast});
  }, toast, hold);
}
function pasteTable(p){
  if (!bank) return;
  RT.pasteDialog(bank, p, async (p2, cr, n) => {
    keepHeld();
    rub.prog = p2.name; rub.crit = cr;
    await save(); render();
    toast(`Added ${plural(n, "comment")} from the table.`, {label: "Undo", run: undoLast});
  }, toast, hold);
}
function duplicateRubric(p){
  const name = h("input", {type: "text", required: true, value: "", placeholder: "For example: Y9 U4 Lab Design"});
  const cls = RT.classPicker(bank, RT.classOf(p));
  RT.dialog("Duplicate for a New Task", [
    h("p", {class: "hint"}, `Copies “${p.name}” with all its criteria and comments, ready to change for another task or class.`),
    RT.field("Task name", name), RT.field("Class", cls)], "Duplicate", async () => {
      const n = name.value.trim();
      if (!n){ toast("Give the task a name.", null, true); return true; }
      if (bank.programmes.some(x => x.name === n)){ toast("There's already a rubric or group with that name.", null, true); return true; }
      remember();
      const copy = JSON.parse(JSON.stringify(p));
      copy.name = n; delete copy.years;
      copy.task = {base: p.task.base, year: p.task.year, class: RT.addClass(bank, cls.value())};   // no id: a copy is the teacher's own
      const src = bank.comments.filter(c => c.programme === p.name && FB.isGridComment(c, p));
      bank.programmes.splice(bank.programmes.indexOf(p) + 1, 0, copy);
      for (const c of src){ const d = JSON.parse(JSON.stringify(c)); d.id = uid(); d.programme = n; d.triggers = []; delete d.fav; delete d.year; bank.comments.push(d); }
      rub.prog = n; rub.crit = null;
      await save(); render(); toast(`Made “${n}” with ${plural(src.length, "comment")}.`, {label: "Undo", run: undoLast});
    });
}
// Built-in rubrics (Mike Poirier's): the grids in mvp_espanso.yaml and the task rubrics in task-rubrics.js.
// A copy made with Duplicate has no task id, so it counts as the teacher's own.
let builtInNames = new Set();
async function loadBuiltInNames(){
  const b = await loadBuiltIn();
  builtInNames = new Set(b && Array.isArray(b.programmes) ? b.programmes.map(x => x.name) : []);
}
function isMVPRubric(p){
  if (p.task) return RT.isMVPTask(p);
  return builtInNames.has(p.name);
}
// Built-in task rubrics (task-rubrics.js) are added once to a bank; after that they're the teacher's to change.
async function addBuiltInTasks(){
  if (!bank || !bank.comments.length || !Array.isArray(window.TASK_RUBRICS)) return;
  const {tasksAdded = []} = await chrome.storage.local.get("tasksAdded");
  const done = new Set(tasksAdded); let changed = false;
  // 1.2.2 repair: in 1.2.1 a start-up race could mark a task or criterion as added when it was not (Crit C of Y9 U2, or Y9 U2 on a first install from a download). Once, forget those marks so they are added now.
  const {tasksRepaired} = await chrome.storage.local.get("tasksRepaired");
  if (!tasksRepaired){
    for (const t of window.TASK_RUBRICS){
      const p = bank.programmes.find(x => x.task && x.task.id === t.id);
      if (!p){
        if (bank.source === "download" && !bank.programmes.some(x => x.name === t.name)){ done.delete(t.id); for (const k of t.moreCriteria || []) done.delete(t.id + "/" + k.criterion); }
        continue;
      }
      for (const k of t.moreCriteria || []) if (!p.criteria.includes(k.criterion)) done.delete(t.id + "/" + k.criterion);
    }
    await chrome.storage.local.set({tasksRepaired: true});
  }
  const sameList = (a, b) => a.length === b.length && a.every((x, i) => String(x) === String(b[i]));
  const addComments = (p, k) => { for (const c of k.comments) bank.comments.push(cleanComment({triggers: [c.trigger], replace: c.text, programme: p.name, criterion: k.criterion, strand: c.strand, level: c.level})); };
  for (const t of window.TASK_RUBRICS){
    const more = Array.isArray(t.moreCriteria) ? t.moreCriteria : [];
    if (!done.has(t.id)){
      done.add(t.id);
      for (const k of more) done.add(t.id + "/" + k.criterion);
      for (const L of t.laterStrands || []) done.add(t.id + "/" + L.criterion + "#" + L.strand);
      if (bank.programmes.some(p => p.name === t.name || (p.task && p.task.id === t.id))) continue;
      const p = {name: t.name, criteria: [t.criterion], levels: [...t.levels], strands: {[t.criterion]: [...t.strands]}, task: {base: t.base, year: t.year, class: t.class || "", id: t.id}};
      for (const k of more){
        p.criteria.push(k.criterion); p.strands[k.criterion] = [...k.strands];
        if (!sameList(k.levels, t.levels)) (p.critLevels = p.critLevels || {})[k.criterion] = [...k.levels];
      }
      bank.programmes.push(p);
      if (t.class && !bank.classes.includes(t.class)) bank.classes.push(t.class);
      addComments(p, t); for (const k of more) addComments(p, k);
      changed = true;
      continue;
    }
    // A criterion added to a built-in task later (such as Y9 U2 Criterion C in 1.2.1) goes once into the bank's copy of that task.
    // If the teacher already made that criterion, only its empty cells are filled, so their own wording stays.
    for (const k of more){
      const key = t.id + "/" + k.criterion;
      if (done.has(key)) continue;
      done.add(key);
      const p = bank.programmes.find(x => x.task && x.task.id === t.id);
      if (!p) continue;   // the teacher deleted the task: leave it deleted
      if (!p.criteria.includes(k.criterion)){
        p.criteria.push(k.criterion);
        p.strands = Object.assign({}, p.strands || {}, {[k.criterion]: [...k.strands]});
        if (!sameList(k.levels, FB.levels(p))) p.critLevels = Object.assign({}, p.critLevels || {}, {[k.criterion]: [...k.levels]});
        addComments(p, k);
      } else {
        const ss = (p.strands && p.strands[k.criterion]) || [];
        const filled = new Set(bank.comments.filter(c => c.programme === p.name && c.criterion === k.criterion && c.strand && c.level).map(c => c.strand + "|" + c.level));
        const ls = FB.levels(p, k.criterion);
        addComments(p, {criterion: k.criterion, comments: k.comments.filter(c => ss.includes(c.strand) && ls.includes(c.level) && !filled.has(c.strand + "|" + c.level))});
      }
      changed = true;
    }
    // A strand added to a built-in criterion later (such as Dii of Y11 U2, 1.2.4) goes once into the bank's copy, in its place among the strands.
    // Cells the teacher already filled keep their own wording.
    for (const L of t.laterStrands || []){
      const key = t.id + "/" + L.criterion + "#" + L.strand;
      if (done.has(key)) continue;
      done.add(key);
      const p = bank.programmes.find(x => x.task && x.task.id === t.id);
      if (!p || !p.criteria.includes(L.criterion)) continue;   // task or criterion deleted: leave it so
      const k = L.criterion === t.criterion ? t : more.find(x => x.criterion === L.criterion);
      if (!k) continue;
      const ss = (p.strands && p.strands[L.criterion]) || [];
      if (!ss.includes(L.strand)){
        const order = k.strands, at = ss.findIndex(x => order.indexOf(x) > order.indexOf(L.strand));
        const next = [...ss]; next.splice(at < 0 ? next.length : at, 0, L.strand);
        p.strands = Object.assign({}, p.strands || {}, {[L.criterion]: next});
      }
      const filled = new Set(bank.comments.filter(c => c.programme === p.name && c.criterion === L.criterion && c.strand === L.strand && c.level).map(c => c.level));
      const ls = FB.levels(p, L.criterion);
      addComments(p, {criterion: L.criterion, comments: k.comments.filter(c => c.strand === L.strand && ls.includes(c.level) && !filled.has(c.level))});
      changed = true;
    }
    // A strand whose wording was changed later (such as Y11 U2 Div in 1.2.5): once, a comment that still has the old shipped text gets the new text.
    // A comment the teacher edited, or one they deleted, is left alone.
    for (const R of t.rewrittenStrands || []){
      const key = t.id + "/" + R.criterion + "#" + R.strand + "@" + R.key;
      if (done.has(key)) continue;
      done.add(key);
      const p = bank.programmes.find(x => x.task && x.task.id === t.id);
      if (!p) continue;
      const k = R.criterion === t.criterion ? t : more.find(x => x.criterion === R.criterion);
      if (!k) continue;
      for (const c of bank.comments){
        if (c.programme !== p.name || c.criterion !== R.criterion || c.strand !== R.strand || !R.was[c.level]) continue;
        const nw = k.comments.find(x => x.strand === R.strand && x.level === c.level);
        if (nw && String(c.replace || "").trim() === R.was[c.level]){ c.replace = nw.text; changed = true; }
      }
    }
  }
  await chrome.storage.local.set({tasksAdded: [...done]});
  // 1.1.0: built-in task rubrics added before classes existed go into their class once
  const {classesFiled} = await chrome.storage.local.get("classesFiled");
  if (!classesFiled){
    for (const p of bank.programmes){
      const t = p.task && p.task.id && window.TASK_RUBRICS.find(x => x.id === p.task.id);
      if (t && t.class && !p.task.class){ p.task.class = t.class; if (!bank.classes.includes(t.class)) bank.classes.push(t.class); changed = true; }
    }
    await chrome.storage.local.set({classesFiled: true});
  }
  if (changed) await save();
}

// 1.2.7, once: versions 1.2.3 to 1.2.6 filed the built-in Y11 U2 comments under "Other" on a new install, leaving that rubric empty.
// They move into their cells with any edits kept. A cell that already has a comment is left alone.
// again: a backup or earlier copy from those versions was just loaded, so its comments are filed too (an emptied rubric is left empty).
async function fileY11Comments(again){
  if (!bank || !Array.isArray(window.TASK_RUBRICS)) return;
  const {y11Filed} = await chrome.storage.local.get("y11Filed");
  if (y11Filed && !again) return;
  const t = window.TASK_RUBRICS.find(x => x.id === "y11u2-physics-research");
  const p = t && bank.programmes.find(x => x.task && x.task.id === t.id);
  let changed = false;
  if (p && p.criteria.includes(t.criterion)){
    const at = new Map(t.comments.map(c => [c.trigger, c])), ss = FB.strands(p, t.criterion), ls = FB.levels(p, t.criterion);
    const free = k => ss.includes(k.strand) && ls.includes(k.level) && !bank.comments.some(c => FB.inCell(c, p, t.criterion, k.strand, k.level));
    for (const c of bank.comments){
      const k = c.programme === "Other" && !c.strand && c.triggers.map(x => at.get(x)).find(Boolean);
      if (k && free(k)){ c.programme = p.name; c.criterion = t.criterion; c.strand = k.strand; c.level = k.level; changed = true; }
    }
    // the whole rubric is empty (Other was deleted): put the built-in comments back
    if (!again && !bank.comments.some(c => c.programme === p.name)){
      for (const k of t.comments) if (free(k)){ bank.comments.push(cleanComment({triggers: [k.trigger], replace: k.text, programme: p.name, criterion: t.criterion, strand: k.strand, level: k.level})); changed = true; }
    }
    if (changed && !bank.comments.some(c => c.programme === "Other")) bank.programmes = bank.programmes.filter(x => x.name !== "Other" || x.criteria.length);
  }
  if (changed) await save();
  await chrome.storage.local.set({y11Filed: true});
}

/* ---------- DP IA style grids from codes such as "🔴 D1D🎨 - …" ---------- */
function applyCodes(p, g){
  p.levels = g.levels;
  p.strands = Object.assign({}, p.strands || {}, g.strands);
  for (const a of g.assign) if (!a.c.strand && !a.c.level){ a.c.strand = a.strand; a.c.level = a.level; }
}
// Once per group: a group whose comments carry codes gets its grid set up by itself.
// Groups already checked are remembered, so a grid you later remove stays removed.
async function autoGrids(){
  if (!bank) return;
  const {codeGridsDone = []} = await chrome.storage.local.get("codeGridsDone");
  let changed = false; const done = new Set(codeGridsDone);
  for (const p of bank.programmes){
    if (done.has(p.name)) continue;
    done.add(p.name);
    if (FB.hasGrid(p)) continue;
    const g = FB.gridFromCodes(p, bank.comments);
    if (g){ applyCodes(p, g); changed = true; }
  }
  await chrome.storage.local.set({codeGridsDone: [...done]});
  if (changed) await save();
}

// 1.2.1, once: a built-in rubric group (such as DP Internal Assessment or MYP Sciences) that lost its grid gets it back,
// from its codes (D1D…) where it has them, otherwise copied from the built-in bank. Comments are not changed.
async function repairBuiltInGrids(){
  if (!bank) return;
  const {builtInGridsRepaired} = await chrome.storage.local.get("builtInGridsRepaired");
  if (builtInGridsRepaired) return;
  const b = await loadBuiltIn();
  if (!b) return;
  let changed = false;
  for (const bp of b.programmes || []){
    if (bp.task || !(FB.hasGrid(bp) || FB.gridFromCodes(bp, b.comments))) continue;
    const p = progByName(bp.name);
    if (!p || p.task || FB.hasGrid(p)) continue;
    const g = FB.gridFromCodes(p, bank.comments);
    if (g) applyCodes(p, g);
    else if (!FB.hasGrid(bp)) continue;
    else {
      for (const cr of bp.criteria) if (!p.criteria.includes(cr)) p.criteria.push(cr);
      p.levels = [...bp.levels]; p.strands = JSON.parse(JSON.stringify(bp.strands));
      if (bp.critLevels) p.critLevels = JSON.parse(JSON.stringify(bp.critLevels));
      if (!FB.years(p).length && FB.years(bp).length) p.years = [...bp.years];
    }
    changed = true;
  }
  await chrome.storage.local.set({builtInGridsRepaired: true});
  if (changed){ bank = normalise(bank); await save(); }
}

/* ---------- start ---------- */
async function loadState(keepBank){
  const s = await chrome.storage.local.get(["bank", "favs", "prefs", "collapsed", "extraSites", "years", "seedId", "seenVersion", "exportedAt", "backupMark", "backupSince", "backupSnooze"]);
  if (!keepBank || !bank){ bank = s.bank ? normalise(s.bank) : null; base = bank && JSON.parse(JSON.stringify(bank)); }
  prefs = Object.assign({}, PREFS0, s.prefs || {});
  if (s.prefs && s.prefs.autoClear === undefined && s.prefs.clearAfterInsert === false) prefs.autoClear = false;   // 1.2.5: the old "clear after Insert" choice carries over
  applyTextSize();
  collapsed = s.collapsed || {}; extraSites = s.extraSites || []; years = s.years || {}; seedId = s.seedId || null; exportedAt = s.exportedAt || 0;
  seenVersion = s.seenVersion || null;
  backupMark = s.backupMark || null; backupSnooze = s.backupSnooze || 0; backupSince = s.backupSince || 0;
  // a bank with no backup yet: the reminder counts from the first time it is seen here, so a new install is left in peace
  if (s.bank && !exportedAt && !backupSince){ backupSince = Date.now(); await chrome.storage.local.set({backupSince}); }
  // a fresh install has nothing new to point at; an update from an older version shows the Setup dot
  if (!seenVersion && !s.bank){ seenVersion = VERSION; await chrome.storage.local.set({seenVersion}); }
  // stars from the old Espanso Helper panel (0.x) move onto the comments once
  if (bank && Array.isArray(s.favs) && s.favs.length){
    const old = new Set(s.favs);
    for (const c of bank.comments) if (old.has(favKey(c)) && !c.fav){ c.fav = true; bank.favOrder.push(c.id); }
    await chrome.storage.local.set({bank}); await chrome.storage.local.remove("favs");
  }
}
chrome.storage.onChanged.addListener(async (ch, area) => {
  if (area !== "local" || !ready) return;   // start-up writes its own keys; reloading then would drop what it just added
  // a backup exported, or the reminder put off, in another window
  if (ch.exportedAt) exportedAt = ch.exportedAt.newValue || 0;
  if (ch.backupMark) backupMark = ch.backupMark.newValue || null;
  if (ch.backupSnooze) backupSnooze = ch.backupSnooze.newValue || 0;
  if (ch.backupSince) backupSince = ch.backupSince.newValue || 0;
  if (Object.keys(ch).every(k => ["lastTab", "rubricState", "copies", "copyDay", "exportedAt", "backupMark", "backupSince", "backupSnooze"].includes(k))){
    if (ch.exportedAt || ch.backupSnooze){ showDot(); if (tab === "setup" && !document.querySelector("dialog[open]") && !$("#setup").contains(document.activeElement)) renderSetup(); }
    return;   // nothing else on show changed
  }
  // another MVP Feedback window changed something
  if (ch.bank && bank && base && !absorb(ch.bank.newValue) && Object.keys(ch).length === 1) return;   // our own save, or one already brought in
  if (document.querySelector("dialog[open]") || drag){ stale = true; return; }
  await loadState(true); render();
});
// a change that arrived while a dialog was open or something was being dragged shows once that ends
let stale = false;
const catchUp = async () => { if (stale && !document.querySelector("dialog[open]")){ stale = false; await loadState(true); render(); } };
document.addEventListener("close", catchUp, true);
document.addEventListener("dragend", () => setTimeout(catchUp));

$("#q").placeholder = RT.keys("Search…  ⌘K");
$("#q").addEventListener("input", e => { q = e.target.value; renderList(); });
$("#q").addEventListener("keydown", e => {
  if (e.key === "Enter"){ const first = $("#list .card"); if (first){ e.preventDefault(); first.click(); } }
  if (e.key === "Escape" && q){ e.preventDefault(); q = ""; e.target.value = ""; renderList(); }
});
document.addEventListener("keydown", e => {
  if (RT.cmd(e) && e.key.toLowerCase() === "k"){ e.preventDefault(); if (tab !== "comments") showTab("comments"); $("#q").select(); }
});
/* ---------- keyboard marking on the Rubrics tab ---------- */
// Which level a key means: "5" is mark 5, or the band 5–6; with no numbers in the levels (D R M), the key is the column or the letter.
function levelForKey(levels, key){
  const n = Number(key);
  if (Number.isInteger(n) && n > 0){
    const exact = levels.find(l => l.trim() === key); if (exact) return exact;
    const nums = l => (l.match(/\d+/g) || []).map(Number);
    if (levels.some(l => nums(l).length)){
      return levels.find(l => { const x = nums(l); return x.length === 1 ? x[0] === n : x.length > 1 && n >= Math.min(...x) && n <= Math.max(...x); }) || null;
    }
    return levels[n - 1] || null;
  }
  const hits = levels.filter(l => l.trim().toLowerCase().startsWith(key.toLowerCase()));
  return hits.length === 1 ? hits[0] : null;
}
// The keys that pick a level, for the ⌨ list: "1–8", or the letters when the levels have no numbers (D R M).
function levelKeys(levels){
  const letters = levels.map(l => l.trim()[0]);
  if (!levels.some(l => /\d/.test(l)) && letters.every(x => levelForKey(levels, x))) return letters.map(x => x.toUpperCase()).join(" ");
  const max = Math.min(9, keyMax(levels)); return max > 1 ? "1–" + max : "1";
}
function keysHelp(e, levels){
  e.stopPropagation();
  const b = e.currentTarget, row = b.closest(".r-row"), wasOpen = !!row.querySelector(".kpop");
  closeMenus(); hidePreview();
  if (wasOpen) return;
  const rows = [[levelKeys(levels), "Pick a level"], ["↑ ↓", "Change strand"], ["← →", "Change criterion"], ["0", "Clear a strand"], [RT.keys("⌘↩"), "Insert"]];
  row.append(h("div", {class: "kpop", role: "note"}, rows.flatMap(([k, t]) => [h("kbd", null, k), h("span", null, t)]),
    h("p", {class: "hint"}, "Click the panel once first so it hears the keys.")));
  b.setAttribute("aria-expanded", "true");
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".kpop")){ closeMenus(); const b = $(".r-row .keys"); if (b) b.focus(); } });
const keyMax = levels => { const all = levels.flatMap(l => (l.match(/\d+/g) || []).map(Number)); return all.length ? Math.max(...all) : levels.length; };
function kbPreview(){
  const row = document.querySelectorAll("#rubrics .r-strand")[kb];
  const b = row && (row.querySelector(".r-l.on") || null);
  if (b) showPreview(b); else hidePreview();
  if (row) row.scrollIntoView({block: "nearest"});
}
function rubricKey(e){
  if (tab !== "rubrics" || !bank || document.querySelector("dialog[open]") || document.querySelector(".menu.pop")) return;
  const a = document.activeElement;
  if (a && (a.tagName === "INPUT" && a.type !== "checkbox" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable)) return;
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter"){
    e.preventDefault();
    insertRubric().then(() => { if (!picks.size){ kb = 0; hidePreview(); render(); } });   // ready for the next student
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || fbOpen) return;
  const p = progByName(rub.prog); if (!p) return;
  const crits = FB.gridCriteria(p), strands = FB.strands(p, rub.crit), levels = FB.levels(p, rub.crit);
  const show = () => { kbShown = true; render(); kbPreview(); };
  if (e.key === "ArrowDown" || e.key === "ArrowUp"){
    e.preventDefault(); if (a && a.blur) a.blur();
    kb = kbShown ? Math.max(0, Math.min(strands.length - 1, kb + (e.key === "ArrowDown" ? 1 : -1))) : kb;
    return show();
  }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft"){
    const i = crits.indexOf(rub.crit) + (e.key === "ArrowRight" ? 1 : -1);
    if (i < 0 || i >= crits.length) return;
    e.preventDefault(); if (a && a.blur) a.blur();
    rub.crit = crits[i]; kb = 0; return show();
  }
  const k = pickKey(p.name, rub.crit, strands[kb]);
  if (e.key === "0" || e.key === "Backspace" || e.key === "Delete"){
    e.preventDefault(); picks.delete(k); return show();
  }
  if (e.key.length !== 1 || e.key === " ") return;
  const l = levelForKey(levels, e.key); if (!l) return;
  e.preventDefault(); if (a && a.blur) a.blur();
  const year = yearFor(p);
  const cell = bank.comments.filter(c => c.programme === p.name && FB.yearOK(c, year) && c.criterion === rub.crit && c.strand === strands[kb] && c.level === l);
  if (!cell.length){ kbShown = true; render(); toast(`No comment yet for ${FB.rowLabel(rub.crit, strands[kb])} ${l}.`, null, true); return; }
  const at = cell.findIndex(c => c.id === picks.get(k));
  // the same key again steps through the comments in that cell, then turns it off; a new level moves on to the next strand
  if (at < 0){
    picks.set(k, cell[0].id); kbShown = true;
    if (kb < strands.length - 1) kb++;
    render();
    const b = [...document.querySelectorAll("#rubrics .r-l")].find(x => x.dataset.pv === k + "\u0000" + l), row = document.querySelectorAll("#rubrics .r-strand")[kb];
    if (row) row.scrollIntoView({block: "nearest"});
    if (b) showPreview(b, row);
    return;
  }
  if (at + 1 < cell.length) picks.set(k, cell[at + 1].id); else picks.delete(k);
  show();
}
document.addEventListener("keydown", rubricKey);
$("#tabComments").addEventListener("click", () => showTab("comments"));
$("#tabRubrics").addEventListener("click", () => showTab("rubrics"));
$("#rubrics").addEventListener("mouseover", e => { const b = e.target.closest(".r-l"); if (b) showPreview(b); else if (hoverKey) hidePreview(); });
$("#rubrics").addEventListener("mouseleave", hidePreview);
$("#rubrics").addEventListener("focusin", e => { const b = e.target.closest(".r-l"); if (b) showPreview(b); });
$("#rubrics").addEventListener("focusout", hidePreview);
$("#tabSetup").addEventListener("click", () => showTab("setup"));
$("#addBtn").addEventListener("click", e => { e.stopPropagation(); const m = $("#addMenu"); const open = m.hidden; closeMenus(); m.hidden = !open; $("#addBtn").setAttribute("aria-expanded", String(open)); });
$("#addComment").addEventListener("click", () => { closeMenus(); openEdit(null); });
$("#addGroup").addEventListener("click", () => { closeMenus(); if (!bank) bank = normalise({}); openGroup(null); });
$("#file").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; if (f) importFile(f); });
setInterval(() => { if (tab === "setup" && !document.querySelector("dialog[open]") && !$("#setup").contains(document.activeElement)) renderSetup(); }, 60000);

(async () => {
  await loadState();
  seed = await loadSeed();
  await loadBuiltInNames();
  changes = await loadChanges();
  // first run: start with the bank that came inside the download
  if ((!bank || !bank.comments.length && !bank.programmes.length) && seed){
    seedId = seed.id;
    bank = normalise(Object.assign({}, seed, {source: "download", name: seed.from}));
    await chrome.storage.local.set({seedId}); await save();
  }
  await autoGrids();
  await repairBuiltInGrids();
  await addBuiltInTasks();
  await fileY11Comments();
  // a built-in bank with nothing you don't already have needs no "newer bank" notice
  if (bank && seed && seed.builtIn && newSeed()){
    const have = new Set(bank.comments.map(c => textKey(c.replace)));
    if (seed.comments.every(c => have.has(textKey(c.replace)))){ seedId = seed.id; await chrome.storage.local.set({seedId}); }
  }
  await loadRubric();
  ready = true;
  const {lastTab} = await chrome.storage.local.get("lastTab");
  if (lastTab === "comments" || lastTab === "setup") showTab(lastTab);
  else render();   // Rubrics, the first tab
})();
