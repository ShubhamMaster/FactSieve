"use strict";
const DEFAULTS = { enabled: true, auto: true, apiUrl: "http://localhost:8000", threshold: 0.8, hiddenHosts: [] };
const $ = (id) => document.getElementById(id);
const say = (t, ok) => { $("msg").textContent = t; $("msg").style.color = ok === false ? "#c62828" : "#2e7d32"; };
const clean = (u) => String(u || "").trim().replace(/\/+$/, "");

chrome.storage.sync.get(DEFAULTS, (s) => {
  $("apiUrl").value = s.apiUrl; $("threshold").value = s.threshold; $("tv").textContent = Number(s.threshold).toFixed(2);
  $("hidden").value = (s.hiddenHosts || []).join("\n");
});
$("threshold").oninput = (e) => { $("tv").textContent = Number(e.target.value).toFixed(2); };

function ensurePermission(url) {
  return new Promise((resolve) => {
    let origin;
    try { origin = new URL(url).origin + "/*"; } catch (e) { return resolve(false); }
    if (/^https?:\/\/(localhost|127\.0\.0\.1):8000\/\*$/.test(origin)) return resolve(true);   // already in the manifest
    chrome.permissions.contains({ origins: [origin] }, (has) => {
      if (has) return resolve(true);
      chrome.permissions.request({ origins: [origin] }, (granted) => resolve(!!granted));
    });
  });
}
$("save").onclick = async () => {
  const apiUrl = clean($("apiUrl").value) || DEFAULTS.apiUrl;
  if (!/^https?:\/\//i.test(apiUrl)) return say("The address must start with http:// or https://", false);
  if (!(await ensurePermission(apiUrl))) return say("Permission for that server was not granted.", false);
  const hiddenHosts = $("hidden").value.split(/\s+/).map((h) => h.trim().toLowerCase()).filter(Boolean);
  chrome.storage.sync.set({ apiUrl, threshold: Number($("threshold").value), hiddenHosts }, () => say("Saved."));
};
$("test").onclick = async () => {
  const apiUrl = clean($("apiUrl").value) || DEFAULTS.apiUrl;
  if (!(await ensurePermission(apiUrl))) return say("Permission for that server was not granted.", false);
  chrome.runtime.sendMessage({ type: "health", apiUrl }, (r) => {
    void chrome.runtime.lastError;
    if (r && r.ok) say("Connected. Models: " + (r.data.models || []).join(", "));
    else say("Could not reach the server (" + ((r && r.error) || "no answer") + ").", false);
  });
};
