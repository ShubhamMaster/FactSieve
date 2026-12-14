"use strict";
const DEFAULTS = { enabled: true, auto: true, apiUrl: "http://localhost:8000", threshold: 0.8, hiddenHosts: [] };
const $ = (id) => document.getElementById(id);
const LABEL = { fake: "Likely fake", real: "Likely real", not_sure: "Not sure" };

chrome.storage.sync.get(DEFAULTS, (s) => {
  $("enabled").checked = s.enabled; $("auto").checked = s.auto;
  $("enabled").onchange = (e) => chrome.storage.sync.set({ enabled: e.target.checked });
  $("auto").onchange = (e) => chrome.storage.sync.set({ auto: e.target.checked });
});
chrome.runtime.sendMessage({ type: "health" }, (r) => {
  void chrome.runtime.lastError;
  const ok = r && r.ok;
  $("dot").className = "dot " + (ok ? "ok" : "bad");
  $("server").textContent = ok ? "Server connected (" + (r.data.models || []).join(", ") + ")" : "Server not reachable — start run.bat or set the address in Options";
});
function showTab(tab) {
  if (!tab || tab.id == null) { $("page").textContent = "No page."; return; }
  chrome.tabs.sendMessage(tab.id, { type: "get-state" }, (st) => {
    if (chrome.runtime.lastError || !st) { $("page").textContent = "This page cannot be checked (browser page, or reload it once)."; return; }
    const box = $("page"); box.className = "st";
    if (st.verdict) {
      box.classList.add("v-" + st.verdict);
      box.textContent = LABEL[st.verdict] + (st.confidence != null ? " — confidence " + Math.round(st.confidence * 100) + " %" : "") + "  (" + st.host + ")";
    } else if (st.status === "error") box.textContent = "Could not reach the server.";
    else if (st.status === "loading") box.textContent = "Checking…";
    else if (st.detect && !st.detect.isNews) box.textContent = "Not detected as a news article (" + st.detect.reason + "). Use “Check this page now” to force it.";
    else box.textContent = "Ready.";
  });
}
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0]; showTab(tab);
  $("now").onclick = () => chrome.tabs.sendMessage(tab.id, { type: "check-now" }, () => { void chrome.runtime.lastError; setTimeout(() => showTab(tab), 600); });
});
$("opts").onclick = () => chrome.runtime.openOptionsPage();
