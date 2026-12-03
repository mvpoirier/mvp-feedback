"use strict";
// Remembers the last text box the teacher typed in, in this frame, so the side panel
// can put a comment there even after focus has moved to the panel.
(() => {
  if (window.__ehTracker) return;
  const isEditable = el => !!el && (
    (el.tagName === "TEXTAREA" && !el.readOnly && !el.disabled) ||
    (el.tagName === "INPUT" && !el.readOnly && !el.disabled && /^(text|search|email|url|tel|)$/i.test(el.type || "")) ||
    el.isContentEditable);
  const state = window.__ehTracker = {el: null, t: 0, range: null, start: null, end: null};
  const remember = () => {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    if (!isEditable(el)) return;
    state.el = el; state.t = Date.now();
    if (el.isContentEditable){
      const sel = document.getSelection();
      if (sel && sel.rangeCount && el.contains(sel.anchorNode)) state.range = sel.getRangeAt(0).cloneRange();
    } else {
      try { state.start = el.selectionStart; state.end = el.selectionEnd; } catch(e){}
    }
  };
  document.addEventListener("focusin", remember, true);
  document.addEventListener("selectionchange", remember, true);
  document.addEventListener("keyup", remember, true);
  document.addEventListener("mouseup", remember, true);
})();
