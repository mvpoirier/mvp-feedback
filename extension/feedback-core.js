"use strict";
/* Feedback Builder: the shared rules, used by MVP Feedback and by the Espanso Helper web app (github.com/mvpoirier/espanso-helper, which has its own copy; keep the two the same).
 *
 * A programme can have a grid ("rubric"):
 *   programme.levels  = ["1–2", "3–4", "5–6", "7–8"]          the columns
 *   programme.strands = {"B: Inquiring and designing": ["i", "ii", "iii", "iv"], ...}   the rows, per criterion
 *   programme.critLevels = {"C: Processing and evaluating": ["1–2", ...]}   optional: a criterion's own columns
 *                         (a task rubric can mix marks 1–8 for one criterion with bands for another)
 * A comment fills one cell of the grid with comment.strand and comment.level.
 * Comments without a strand or level are still usable: they show as a tick list.
 * A programme can also have years, such as programme.years = ["MYP 3", "MYP 5"], with a switch between them.
 * comment.year says which year a comment is for; a comment with no year shows in every year.
 */
(function(root){
  const FB = {};

  // the columns of a criterion: its own levels if it has some, otherwise the programme's
  FB.levels = (p, crit) => {
    if (!p) return [];
    const own = crit && p.critLevels && Array.isArray(p.critLevels[crit]) && p.critLevels[crit].length ? p.critLevels[crit] : null;
    const l = own || p.levels;
    return Array.isArray(l) ? l.filter(Boolean) : [];
  };
  FB.strands = (p, crit) => (p && p.strands && Array.isArray(p.strands[crit])) ? p.strands[crit].filter(Boolean) : [];
  FB.years = p => (p && Array.isArray(p.years)) ? p.years.filter(Boolean) : [];
  // the year switch's setting for a programme, or "" when it has no years
  FB.pickYear = (p, saved) => { const ys = FB.years(p); return ys.length ? (ys.includes(saved) ? saved : ys[ys.length - 1]) : ""; };
  FB.yearOK = (c, year) => !year || !c.year || c.year === year;
  FB.hasGrid = p => !!p && (p.criteria || []).some(cr => FB.strands(p, cr).length > 0 && FB.levels(p, cr).length > 0);
  FB.gridCriteria = p => (p.criteria || []).filter(cr => FB.strands(p, cr).length > 0 && FB.levels(p, cr).length > 0);
  FB.inCell = (c, p, crit, strand, level) => c.programme === p.name && c.criterion === crit && c.strand === strand && c.level === level;
  FB.isGridComment = (c, p) => !!(p && c.programme === p.name && c.strand && c.level &&
    FB.strands(p, c.criterion).includes(c.strand) && FB.levels(p, c.criterion).includes(c.level));

  /* ---------- codes such as "🔴 D1D🎨 - ..." (strand D1, level D) ---------- */
  const CODE = /^[^A-Za-z0-9]*([A-Z]\d{1,2})([A-Z])(?![a-z])/;
  FB.code = text => { const m = CODE.exec(text || ""); return m ? {strand: m[1], level: m[2]} : null; };

  // A grid worked out from the codes at the start of a programme's comments, or null if there are too few.
  FB.gridFromCodes = (p, comments) => {
    const mine = comments.filter(c => c.programme === p.name);
    const coded = mine.map(c => ({c, k: FB.code(c.replace)})).filter(x => x.k);
    if (coded.length < 3) return null;
    const levels = [], strands = {};
    for (const {c, k} of coded){
      if (!levels.includes(k.level)) levels.push(k.level);
      const crit = c.criterion || "";
      if (!crit) continue;
      (strands[crit] = strands[crit] || []);
      if (!strands[crit].includes(k.strand)) strands[crit].push(k.strand);
    }
    if (!Object.keys(strands).length) return null;
    return {levels, strands, assign: coded.filter(x => x.c.criterion).map(x => ({c: x.c, strand: x.k.strand, level: x.k.level}))};
  };

  // The MYP Sciences rubric shape: criteria A to D, strands i to v, levels 1–2 to 7–8.
  FB.MYP_LEVELS = ["1–2", "3–4", "5–6", "7–8"];
  FB.MYP_STRANDS = {A: ["i", "ii", "iii"], B: ["i", "ii", "iii", "iv"], C: ["i", "ii", "iii", "iv", "v"], D: ["i", "ii", "iii", "iv"]};
  FB.letter = crit => { const m = /^\s*(?:criterion\s+)?([A-Z])\s*[:.)\-–]/i.exec(crit || ""); return m ? m[1].toUpperCase() : ""; };
  FB.gridMYP = p => {
    const strands = {};
    for (const cr of p.criteria || []){ const L = FB.letter(cr); if (FB.MYP_STRANDS[L]) strands[cr] = [...FB.MYP_STRANDS[L]]; }
    return Object.keys(strands).length ? {levels: [...FB.MYP_LEVELS], strands, years: ["MYP 3", "MYP 5"]} : null;
  };

  // Short row and tab labels: "Bii" for MYP strands, "D1" for codes that already name the criterion.
  FB.rowLabel = (crit, strand) => {
    const L = FB.letter(crit);
    return L && /^[ivx]+$/i.test(strand) ? L + strand : strand;
  };
  FB.critShort = crit => FB.letter(crit) || (crit || "").split(/\s+/).slice(0, 2).join(" ");

  // "Criterion B (Inquiring and designing): 5–6" or "Research design: M"
  FB.levelLine = (crit, level, year) => {
    const m = /^\s*([A-Z])\s*[:.)\-–]\s*(.+)$/.exec(crit || "");
    return (year ? year + " · " : "") + (m ? `Criterion ${m[1]} (${m[2].trim()}): ${level}` : `${crit}: ${level}`);
  };

  // The level most of the chosen strands in one criterion sit at (a hint only; the teacher decides).
  FB.commonLevel = (p, crit, chosen) => {
    const n = {};
    for (const c of chosen) if (c.criterion === crit && c.level) n[c.level] = (n[c.level] || 0) + 1;
    const top = Object.entries(n).sort((a, b) => b[1] - a[1]);
    // only a clear majority counts as a hint
    return top.length && top[0][1] > 1 && (top.length === 1 || top[0][1] > top[1][1]) ? top[0][0] : "";
  };

  // Put the chosen comments in programme, criterion and strand order, then bank order.
  FB.sort = (chosen, programmes, bankOrder) => {
    const pi = c => { const i = programmes.findIndex(p => p.name === c.programme); return i < 0 ? 999 : i; };
    const prog = c => programmes.find(p => p.name === c.programme);
    const ci = c => { const p = prog(c); const i = p ? p.criteria.indexOf(c.criterion) : -1; return c.criterion ? (i < 0 ? 998 : i + 1) : 0; };
    const si = c => { const s = FB.strands(prog(c), c.criterion).indexOf(c.strand); return s < 0 ? 999 : s; };
    return [...chosen].sort((a, b) => pi(a) - pi(b) || ci(a) - ci(b) || si(a) - si(b) || bankOrder(a) - bankOrder(b));
  };

  /* Builds the final text.
   *   opening: a line typed by the teacher
   *   chosen: comments, already sorted
   *   levelLines: {criterion: level} to start that criterion with a level line
   *   years: {programme name: year} to name the year in level lines
   *   extras: lines typed or added at the end (www, ebi, ...)
   *   join: "lines" (one per line) or "paragraph" (all on one line) */
  FB.assemble = ({opening = "", chosen = [], levelLines = {}, years = {}, extras = [], join = "lines"}) => {
    const body = [];
    let lastCrit = null;
    for (const c of chosen){
      if (c.criterion !== lastCrit){
        lastCrit = c.criterion;
        if (levelLines[c.criterion]) body.push(FB.levelLine(c.criterion, levelLines[c.criterion], years[c.programme]));
      }
      body.push(c.replace.trim());
    }
    const ex = extras.map(x => (x || "").trim()).filter(Boolean);
    const open = opening.trim();
    if (join === "paragraph") return [open, ...body, ...ex].filter(Boolean).join(" ");
    return [open, body.join("\n"), ex.join("\n")].filter(Boolean).join("\n\n");
  };

  root.FB = FB;
})(typeof window !== "undefined" ? window : globalThis);
