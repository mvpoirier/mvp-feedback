"use strict";
/* Puts a comment into the text box the teacher was last typing in, in the active tab.
 * Returns {ok:true} or {ok:false, reason} where reason is one of:
 *   "page"  – a Chrome page or other page extensions can't touch
 *   "site"  – this site isn't allowed yet (the panel points to Setup, where the site is allowed)
 *   "nobox" – no text box has been clicked on this page
 *   "docs"  – the Google Docs page itself (coming in step 2)
 *   "refused" – the box ignored the insert
 */

// Runs inside every frame of the page. Finds this frame's text box, if any.
function ehProbe(){
  const isEditable = el => !!el && (
    (el.tagName === "TEXTAREA" && !el.readOnly && !el.disabled) ||
    (el.tagName === "INPUT" && !el.readOnly && !el.disabled && /^(text|search|email|url|tel|)$/i.test(el.type || "")) ||
    el.isContentEditable);
  let a = document.activeElement;
  while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
  const tr = window.__ehTracker;
  let el = null, t = 0;
  if (tr){
    // The tracker saw what the teacher actually clicked or typed in; trust only that.
    if (tr.el && tr.el.isConnected && isEditable(tr.el)){ el = tr.el; t = tr.t; }
  } else if (isEditable(a) && a !== document.body){
    // Page opened before the extension was installed: fall back to the focused box.
    el = a; t = 1;
  }
  window.__ehTarget = el;
  let docsBody = false;
  try { docsBody = !!(el && location.hostname === "docs.google.com" && window.frameElement && window.frameElement.classList.contains("docs-texteventtarget-iframe")); } catch(e){}
  return {editable: !!el, t, docsBody};
}

// Runs inside the chosen frame. Inserts the text the way a paste would, so ⌘Z undoes it.
function ehInsert(text){
  const el = window.__ehTarget, tr = window.__ehTracker || {};
  if (!el || !el.isConnected) return {ok: false, reason: "nobox"};
  const doc = el.ownerDocument;
  if (el.isContentEditable){
    const before = el.textContent;
    const sel = doc.getSelection();
    const inside = sel && sel.rangeCount && el.contains(sel.anchorNode);
    if (doc.activeElement !== el && !el.contains(doc.activeElement)) el.focus({preventScroll: true});
    if (!inside && tr.range && el.contains(tr.range.startContainer)){ sel.removeAllRanges(); sel.addRange(tr.range); }
    else if (!(sel && sel.rangeCount && el.contains(sel.anchorNode))){
      const r = doc.createRange(); r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r);
    }
    doc.execCommand("insertText", false, text);
    return el.textContent !== before ? {ok: true} : {ok: false, reason: "refused"};
  }
  const before = el.value;
  if (doc.activeElement !== el){
    el.focus({preventScroll: true});
    if (tr.el === el && tr.start != null){ try { el.setSelectionRange(tr.start, tr.end); } catch(e){} }
  }
  doc.execCommand("insertText", false, text);
  if (el.value === before){
    // Some boxes ignore insertText; fall back to editing the value directly.
    const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s;
    el.setRangeText(text, s, e, "end");
    el.dispatchEvent(new InputEvent("input", {bubbles: true, inputType: "insertText", data: text}));
  }
  return el.value !== before ? {ok: true} : {ok: false, reason: "refused"};
}

async function ehActiveTab(){
  const forced = new URLSearchParams(location.search).get("tab");   // used by the automated checks only
  if (forced) return chrome.tabs.get(Number(forced));
  const [tab] = await chrome.tabs.query({active: true, lastFocusedWindow: true});
  return tab;
}

function ehOriginPattern(url){
  try { const u = new URL(url); return /^https?:$/.test(u.protocol) ? `${u.protocol}//${u.hostname}/*` : null; } catch(e){ return null; }
}

async function ehInsertIntoPage(text){
  const tab = await ehActiveTab();
  if (!tab) return {ok: false, reason: "page"};
  // Chrome only tells the extension a tab's address on sites it's allowed on.
  if (!tab.url) return {ok: false, reason: "site"};
  const pattern = ehOriginPattern(tab.url);
  if (!pattern) return {ok: false, reason: "page"};
  if (!(await chrome.permissions.contains({origins: [pattern]}))) return {ok: false, reason: "site"};
  let probes;
  try {
    probes = await chrome.scripting.executeScript({target: {tabId: tab.id, allFrames: true}, func: ehProbe});
  } catch(e){ return {ok: false, reason: "page"}; }
  const found = probes.filter(p => p.result && p.result.editable).sort((a, b) => b.result.t - a.result.t);
  if (!found.length) return {ok: false, reason: "nobox"};
  if (found[0].result.docsBody) return {ok: false, reason: "docs"};
  try {
    const [res] = await chrome.scripting.executeScript({target: {tabId: tab.id, frameIds: [found[0].frameId]}, func: ehInsert, args: [text]});
    return res.result || {ok: false, reason: "refused"};
  } catch(e){ return {ok: false, reason: "refused"}; }
}
