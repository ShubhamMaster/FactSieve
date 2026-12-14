/* FactSieve service worker: talks to the FactSieve API (content scripts cannot, because of page CORS),
 * keeps a small result cache, sets the toolbar badge and offers a right-click "check selection" entry. */
"use strict";

const DEFAULTS = { enabled: true, auto: true, apiUrl: "http://localhost:8000", threshold: 0.8, hiddenHosts: [] };
const cache = new Map();          // key -> result (lives while the worker lives)
const MAX_CACHE = 200;

function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
function getSettings() { return new Promise((r) => chrome.storage.sync.get(DEFAULTS, r)); }
function base(url) { return String(url || DEFAULTS.apiUrl).replace(/\/+$/, ""); }

async function callApi(path, init, apiUrl) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(base(apiUrl) + path, Object.assign({ signal: ctl.signal }, init));
    if (!r.ok) {
      let detail = "";
      try { detail = JSON.stringify((await r.json()).detail || ""); } catch (e) { /* ignore */ }
      return { ok: false, error: "http_" + r.status, detail };
    }
    return { ok: true, data: await r.json() };
  } catch (e) {
    return { ok: false, error: e.name === "AbortError" ? "timeout" : "offline" };
  } finally { clearTimeout(timer); }
}

async function analyze(text, threshold) {
  const s = await getSettings();
  const thr = typeof threshold === "number" ? threshold : s.threshold;
  const key = hash(s.apiUrl + "|" + thr + "|" + text);
  if (cache.has(key)) return { ok: true, data: cache.get(key), cached: true };
  const out = await callApi("/api/analyze", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, threshold: thr, model: "lr" })
  }, s.apiUrl);
  if (out.ok) {
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(key, out.data);
  }
  return out;
}

function setBadge(tabId, verdict) {
  if (tabId == null) return;
  const map = { fake: ["FAKE", "#c62828"], real: ["REAL", "#2e7d32"], not_sure: ["?", "#8d6e00"] };
  const m = map[verdict];
  if (!m) { chrome.action.setBadgeText({ tabId, text: "" }); return; }
  chrome.action.setBadgeText({ tabId, text: m[0] });
  chrome.action.setBadgeBackgroundColor({ tabId, color: m[1] });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return false;
  if (msg.type === "analyze") {
    analyze(String(msg.text || "").slice(0, 20000), msg.threshold).then(sendResponse);
    return true;
  }
  if (msg.type === "health") {
    getSettings().then((s) => callApi("/api/health", { method: "GET" }, msg.apiUrl || s.apiUrl)).then(sendResponse);
    return true;
  }
  if (msg.type === "verdict") { setBadge(sender.tab && sender.tab.id, msg.verdict); sendResponse({ ok: true }); return false; }
  return false;
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: "fs-check-selection", title: "Check selection with FactSieve", contexts: ["selection"] });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "fs-check-selection" || !tab || tab.id == null) return;
  const out = await analyze(String(info.selectionText || "").slice(0, 20000));
  chrome.tabs.sendMessage(tab.id, { type: "show-result", result: out, source: "selection" }, () => void chrome.runtime.lastError);
});
