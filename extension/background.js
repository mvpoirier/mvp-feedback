"use strict";
// Clicking the toolbar icon (or pressing ⌘⇧E) opens the side panel.
chrome.sidePanel.setPanelBehavior({openPanelOnActionClick: true}).catch(() => {});

// Re-register the focus tracker for any extra sites the teacher allowed in Settings
// (Chrome keeps dynamic content scripts across restarts, but not across reinstalls).
async function syncExtraSites(){
  const {extraSites = []} = await chrome.storage.local.get("extraSites");
  const existing = await chrome.scripting.getRegisteredContentScripts({ids: ["extra-sites"]}).catch(() => []);
  if (existing.length) await chrome.scripting.unregisterContentScripts({ids: ["extra-sites"]}).catch(() => {});
  if (!extraSites.length) return;
  const granted = [];
  for (const s of extraSites) if (await chrome.permissions.contains({origins: [s]})) granted.push(s);
  if (!granted.length) return;
  await chrome.scripting.registerContentScripts([{
    id: "extra-sites", matches: granted, js: ["content/focus-tracker.js"],
    allFrames: true, matchOriginAsFallback: true, runAt: "document_start", persistAcrossSessions: true
  }]).catch(e => console.warn("Espanso Helper: could not register extra sites", e));
}
chrome.runtime.onInstalled.addListener(syncExtraSites);
chrome.runtime.onStartup.addListener(syncExtraSites);
chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.extraSites) syncExtraSites(); });
