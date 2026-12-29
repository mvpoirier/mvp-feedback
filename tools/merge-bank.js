#!/usr/bin/env node
// Merges a newer comment bank from Mike into the built-in one, extension/mvp_espanso.yaml.
//   node tools/merge-bank.js path/to/new.yaml
// Mike's rule: always MERGE, never replace, so task rubrics and comments already shipped are never lost.
// - Every comment already in the built-in bank is kept.
// - Comments from the new file are added unless the same shortcut and wording are already there.
// - Programmes (groups) are combined: new criteria, strands, levels and years are added; none are removed.
// - Where both files have the same comment, the new file's group, criterion, tags and stars win.
// It prints what it added, and lists shortcuts whose wording changed (both versions are kept: tidy up in the app).
"use strict";
const fs = require("fs");
const path = require("path");
const jsyaml = require(path.join(__dirname, "../extension/vendor/js-yaml.min.js"));

const META_PREFIX = "# comment-bank-meta: ";
const BANK = process.env.BANK || path.join(__dirname, "../extension/mvp_espanso.yaml");   // BANK=path is for the checks

function metaKey(trigger, text){
  let h1 = 5381; for (let i = 0; i < text.length; i++) h1 = ((h1 * 33) ^ text.charCodeAt(i)) >>> 0;
  return trigger + "#" + h1.toString(36);
}
// Some invisible characters (from pasted text) end a line in YAML and would cut a # line short (the same as in the side panel's export).
const LINE_BREAKERS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\ufeff\ufffe\uffff]/g;
const noteText = t => t.replace(LINE_BREAKERS, " ");
const oneLine = json => json.replace(LINE_BREAKERS, ch => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
// The same shortcut and wording can sit in two groups: the second gets "~2" on its key, in file order.
function keyCounter(){ const n = new Map(); return k => { const i = (n.get(k) || 0) + 1; n.set(k, i); return i === 1 ? k : k + "~" + i; }; }
const indent = (s, pad) => s.replace(/\n$/, "").split("\n").map(l => l ? pad + l : l).join("\n") + "\n";

function read(file){
  const text = fs.readFileSync(file, "utf8");
  const doc = jsyaml.load(text) || {};
  if (!Array.isArray(doc.matches)) throw new Error(`${file} has no 'matches:' list.`);
  let meta = {programmes: [], items: {}};
  for (const line of text.split(/\r?\n/)) if (line.startsWith(META_PREFIX)){ meta = JSON.parse(line.slice(META_PREFIX.length)); break; }
  const others = Object.keys(doc).filter(k => k !== "matches");
  if (others.length) console.log(`Note: ${path.basename(file)} also has ${others.join(", ")}, which MVP Feedback doesn't use. Left out.`);
  const nthKey = keyCounter(), items = meta.items || {};
  const matches = doc.matches.filter(m => m && typeof m === "object").map(m => {
    const triggers = Array.isArray(m.triggers) ? m.triggers.map(String) : m.trigger != null ? [String(m.trigger)] : [];
    const replace = m.replace != null ? String(m.replace) : "";
    const key = metaKey(triggers[0] || "", replace);
    return {m, key, trigger: triggers[0] || "", replace, place: items[nthKey(key)] || items[key] || items[triggers[0]] || {}};
  });
  return {matches, programmes: meta.programmes || []};
}

const levelsOf = (p, cr) => (p.critLevels && p.critLevels[cr]) || p.levels || [];
// used: the levels the new file's comments use in a criterion
function mergeProgramme(into, p, used){
  for (const cr of p.criteria || []) if (!into.criteria.includes(cr)) into.criteria.push(cr);
  if (p.levels && !into.levels) into.levels = p.levels;
  if (p.strands){
    into.strands = into.strands || {};
    for (const [cr, list] of Object.entries(p.strands)){
      const theirs = levelsOf(p, cr), mine = levelsOf(into, cr);
      const isNew = !(into.strands[cr] || []).length;
      // a new criterion keeps its own marks; one that is already here only gains the marks its new comments need
      const next = isNew ? theirs : into.task ? [...mine, ...theirs.filter(l => !mine.includes(l) && used(cr).has(l))] : mine;
      if (next.length && JSON.stringify(next) !== JSON.stringify(mine)) into.critLevels = Object.assign({}, into.critLevels, {[cr]: [...next]});
      const have = into.strands[cr] || (into.strands[cr] = []);
      for (const s of list) if (!have.includes(s)) have.push(s);
    }
  }
  for (const y of p.years || []){ into.years = into.years || []; if (!into.years.includes(y)) into.years.push(y); }
  if (p.task && !into.task) into.task = p.task;
}

const newFile = process.argv[2];
if (!newFile){ console.error("Usage: node tools/merge-bank.js path/to/new.yaml"); process.exit(1); }
const old = read(BANK), inc = read(newFile);

const programmes = JSON.parse(JSON.stringify(old.programmes));
for (const p of inc.programmes){
  const have = programmes.find(x => x.name === p.name);
  if (have) mergeProgramme(have, p, cr => new Set(inc.matches.filter(x => x.place.p === p.name && x.place.c === cr).map(x => x.place.l))); else programmes.push(JSON.parse(JSON.stringify(p)));
}
// A comment that is in a file more than once is told apart by its place as well.
const count = (list, key) => list.filter(x => x.key === key).length;
const idOf = x => count(old.matches, x.key) > 1 || count(inc.matches, x.key) > 1 ? [x.key, x.place.p, x.place.c, x.place.s, x.place.l].join("\u0000") : x.key;
const all = [...old.matches];
const known = new Map(all.map(x => [idOf(x), x]));
const added = [], reworded = [];
for (const x of inc.matches){
  const id = idOf(x), have = known.get(id);
  if (have){ if (Object.keys(x.place).length) have.place = x.place; continue; }
  known.set(id, x); all.push(x); added.push(x);
  if (x.trigger && old.matches.some(o => o.trigger === x.trigger && o.replace !== x.replace)) reworded.push(x.trigger);
}

// Write it back grouped by programme and criterion, like the apps' own export.
const dumpOpts = {lineWidth: -1, noRefs: true, quotingType: '"'};
const items = {}, nthKey = keyCounter();
let out = "";
const head = "# Espanso comment bank, generated by Espanso Helper (https://mvpoirier.github.io/espanso-helper/).\n";
const place = x => x.place;
const done = new Set();
const section = (title, list) => {
  if (!list.length) return;
  out += `\n  # ==== ${noteText(title)} ====\n`;
  for (const x of list){
    done.add(x);
    items[nthKey(x.key)] = x.place;
    const t = place(x).t;
    if (Array.isArray(t) && t.length) out += `  # tags: ${noteText(t.join(", "))}\n`;
    // text ending in blank lines is written in quotes, or the empty line before the next heading would join it
    const blankEnd = /(\\n\\n|"\\n)"/.test(JSON.stringify(x.m));
    out += indent(jsyaml.dump([x.m], blankEnd ? Object.assign({forceQuotes: true}, dumpOpts) : dumpOpts), "  ");
  }
};
for (const p of programmes) for (const cr of ["", ...(p.criteria || [])])
  section(`${p.name} · ${cr || "(no criterion)"}`, all.filter(x => !done.has(x) && (place(x).p || "") === p.name && (place(x).c || "") === cr));
section("Other", all.filter(x => !done.has(x)));
out = head + "# You can still edit this file by hand. Lines starting with # are notes and are ignored by Espanso.\n" +
  META_PREFIX + oneLine(JSON.stringify({v: 1, programmes, items})) + "\n\nmatches:\n" + out;

// Check it reads back with every comment before saving.
const back = jsyaml.load(out);
if (!Array.isArray(back.matches) || back.matches.length !== all.length) throw new Error("The merged file didn't read back correctly. Nothing was saved.");
fs.writeFileSync(BANK, out);
console.log(`Merged ${path.basename(newFile)} into extension/mvp_espanso.yaml: ${all.length} comments (${added.length} new, ${old.matches.length} kept).`);
if (reworded.length) console.log(`Wording changed for ${reworded.length} shortcut(s), both versions kept: ${[...new Set(reworded)].join(" ")}`);
