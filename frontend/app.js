"use strict";
const $ = (id) => document.getElementById(id);
const LABEL = { fake: "Likely fake", real: "Likely real", not_sure: "Not sure" };
const SAMPLES = [
  "WASHINGTON (Reuters) - The Senate voted on Tuesday to extend funding for federal agencies through the end of the month, averting a partial shutdown, according to a spokesman for the majority leader.",
  "SHOCKING: You won't believe what they are hiding from you!!! Share this before it gets deleted — the media will never tell you the truth about this secret, pic.twitter.com/abc123 via @patriot_news",
  "Hi",
];
const HKEY = "factsieve.history.v1";

/* ---------- theme, menu, tabs ---------- */
const root = document.documentElement;
const savedTheme = localStorage.getItem("factsieve.theme");
if (savedTheme) root.dataset.theme = savedTheme;
else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
$("themeBtn").onclick = () => {
  const t = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = t; localStorage.setItem("factsieve.theme", t);
};
let toastT;
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 1800);
}
function showTab() {
  const id = (location.hash || "#analyze").slice(1);
  const tab = document.getElementById(id) && document.getElementById(id).classList.contains("tab") ? id : "analyze";
  document.querySelectorAll(".tab").forEach((s) => (s.hidden = s.id !== tab));
  document.querySelectorAll("nav [data-tab]").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  if (tab === "evidence") loadStats();
  window.scrollTo({ top: 0 });
}
addEventListener("hashchange", showTab); showTab();

/* ---------- api ---------- */
async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined);
  if (!res.ok) {
    let msg = "Request failed (" + res.status + ")";
    try { const j = await res.json(); if (j.detail) msg = typeof j.detail === "string" ? j.detail : "Please check your input."; } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}
const pct = (x) => (x == null ? "–" : (x * 100).toFixed(1) + " %");
function chips(el, items, cls) {
  el.replaceChildren();
  if (!items.length) { const s = document.createElement("span"); s.className = "hint"; s.textContent = "none"; el.append(s); return; }
  items.forEach(([text, c]) => { const s = document.createElement("span"); s.className = "cue " + (c || cls); s.textContent = text; el.append(s); });
}

/* ---------- analyze ---------- */
const text = $("text"), thr = $("thr");
text.addEventListener("input", () => ($("count").textContent = text.value.length.toLocaleString() + " characters"));
thr.addEventListener("input", () => ($("thrOut").textContent = thr.value + " %"));
$("clearBtn").onclick = () => { text.value = ""; text.dispatchEvent(new Event("input")); text.focus(); };
document.querySelectorAll("[data-sample]").forEach((b) => (b.onclick = () => { text.value = SAMPLES[b.dataset.sample]; text.dispatchEvent(new Event("input")); $("form").requestSubmit(); }));
let last = null;

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const v = text.value.trim(), err = $("err");
  err.hidden = true;
  if (!v) { err.textContent = "Paste some text first."; err.hidden = false; return; }
  $("goBtn").disabled = true; $("goBtn").textContent = "Analyzing…";
  $("empty").hidden = true; $("out").hidden = true; $("skeleton").hidden = false;
  try {
    const r = await api("/api/analyze", { text: v, threshold: thr.value / 100, model: "lr" });
    render(r); addHistory(v, r);
  } catch (ex) {
    err.textContent = ex.message + ". Is the server running?"; err.hidden = false;
    $("skeleton").hidden = true; $("empty").hidden = false;
  }
  finally { $("goBtn").disabled = false; $("goBtn").textContent = "Analyze text"; }
});

function render(r) {
  last = r;
  $("empty").hidden = true; $("skeleton").hidden = true; $("out").hidden = false;
  const v = $("verdict"); v.className = "verdict " + r.verdict; v.textContent = LABEL[r.verdict];
  const ring = $("ring"); ring.className = "ring " + r.verdict;
  ring.style.setProperty("--p", r.confidence == null ? 0 : r.confidence * 100);
  $("ringVal").textContent = r.confidence == null ? "–" : Math.round(r.confidence * 100) + "%";
  ring.setAttribute("aria-label", "Confidence " + $("ringVal").textContent);
  $("pfake").textContent = pct(r.p_fake); $("conf").textContent = pct(r.confidence);
  $("words").textContent = r.words; $("ms").textContent = r.ms != null ? r.ms + " ms" : "–";
  $("mark").style.left = (r.p_fake == null ? 50 : r.p_fake * 100) + "%";
  let msg;
  if (r.reason === "too_short") msg = "Too little text remains after cleaning to judge. Paste a full headline or article.";
  else if (r.reason === "low_confidence") msg = "The model’s calibrated confidence (" + pct(r.confidence) + ") is below your threshold (" + Math.round(r.threshold * 100) + " %), so FactSieve declines to decide. Check the claim against a trusted source.";
  else msg = "The writing style resembles " + (r.verdict === "fake" ? "fake" : "real") + " news in the training data with " + pct(r.confidence) + " calibrated confidence. This is about style, not truth — verify the claim.";
  $("explain").textContent = msg;
  chips($("cues"), r.evidence.map((c) => [c.term + " (" + (c.weight > 0 ? "+" : "") + c.weight + ")", c.toward]), "rm");
  chips($("removed"), r.removed.map((x) => [x.label, "rm"]), "rm");
  if (window.innerWidth < 820) $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

$("copyBtn").onclick = async () => {
  if (!last) return;
  const s = "FactSieve: " + LABEL[last.verdict] + (last.p_fake != null ? " | P(fake) " + pct(last.p_fake) + " | confidence " + pct(last.confidence) : "") + " (style-based screening aid, not a fact-check)";
  try { await navigator.clipboard.writeText(s); toast("Result copied"); } catch (_) { toast("Copy not allowed in this browser"); }
};

/* ---------- history (browser only) ---------- */
const readH = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch (_) { return []; } };
function addHistory(t, r) {
  const h = [{ t: t.slice(0, 4000), verdict: r.verdict, at: Date.now() }, ...readH().filter((x) => x.t !== t)].slice(0, 8);
  localStorage.setItem(HKEY, JSON.stringify(h)); drawHistory();
}
function drawHistory() {
  const h = readH(), ul = $("history"); ul.replaceChildren();
  $("historyCard").hidden = !h.length;
  h.forEach((x) => {
    const li = document.createElement("li"); li.tabIndex = 0;
    const t = document.createElement("span"); t.className = "t"; t.textContent = x.t;
    const g = document.createElement("span"); g.className = "tag " + x.verdict; g.textContent = LABEL[x.verdict];
    const open = () => { text.value = x.t; text.dispatchEvent(new Event("input")); $("form").requestSubmit(); };
    li.onclick = open; li.onkeydown = (e) => { if (e.key === "Enter") open(); };
    li.append(t, g); ul.append(li);
  });
}
$("clearHist").onclick = () => { localStorage.removeItem(HKEY); drawHistory(); };
drawHistory();

/* ---------- batch ---------- */
let rows = [];
$("batchBtn").onclick = async () => {
  const lines = $("batchText").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean), err = $("batchErr");
  err.hidden = true;
  if (!lines.length) { err.textContent = "Enter at least one line."; err.hidden = false; return; }
  if (lines.length > 50) { err.textContent = "At most 50 lines at a time."; err.hidden = false; return; }
  $("batchBtn").disabled = true;
  try {
    const r = await api("/api/batch", { texts: lines, threshold: thr.value / 100 });
    rows = r.results.map((x, i) => ({ ...x, full: lines[i] }));
    const tb = $("batchBody"); tb.replaceChildren();
    rows.forEach((x, i) => {
      const tr = document.createElement("tr");
      [String(i + 1), x.preview].forEach((s) => { const td = document.createElement("td"); td.textContent = s; tr.append(td); });
      const tv = document.createElement("td"), g = document.createElement("span"); g.className = "tag " + x.verdict; g.textContent = LABEL[x.verdict]; tv.append(g); tr.append(tv);
      [pct(x.p_fake), pct(x.confidence)].forEach((s) => { const td = document.createElement("td"); td.textContent = s; tr.append(td); });
      tb.append(tr);
    });
    $("batchOut").hidden = false; $("csvBtn").hidden = false;
  } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  finally { $("batchBtn").disabled = false; }
};
$("csvBtn").onclick = () => {
  const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const csv = "text,verdict,p_fake,confidence\n" + rows.map((x) => [q(x.full), x.verdict, x.p_fake ?? "", x.confidence ?? ""].join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "factsieve_results.csv"; a.click(); URL.revokeObjectURL(a.href);
};

/* ---------- evidence ---------- */
var loaded = false; // var: showTab() runs earlier and may call loadStats on a direct #evidence link
async function loadStats() {
  if (loaded) return;
  try {
    const s = await api("/api/stats"); loaded = true; const m = s.lr;
    const grid = $("statGrid"); grid.replaceChildren();
    [[m.auc_in_corpus + " %", "AUROC on the corpus it was trained on"], [m.auc_cross_corpus + " %", "AUROC on other corpora"], [m.latency_ms + " ms", "per document on one CPU thread"], [s.corpora.length + "", "public corpora tested"]].forEach(([b, l]) => {
      const d = document.createElement("div"); d.className = "stat"; const bb = document.createElement("b"); bb.textContent = b; const sp = document.createElement("span"); sp.textContent = l; d.append(bb, sp); grid.append(d);
    });
    bars($("bars"), [["Same corpus", m.auc_in_corpus], ["Held-out corpus", m.auc_held_out_corpus], ["Other corpora", m.auc_cross_corpus]]);
    bars($("abst"), [["In-corpus, answer all", m.acc_in_corpus], ["In-corpus, best 80 %", m.acc_in_corpus_cov80], ["Held-out, answer all", m.acc_held_out], ["Held-out, best 80 %", m.acc_held_out_cov80]]);
    $("models").replaceChildren(...(s.models || []).map((x) => { const tr = document.createElement("tr"); [x.name, x.auc_in_corpus + " %", x.auc_cross_corpus + " %", x.auc_held_out_corpus + " %", x.ece_cross_corpus_pct + " %", x.size_mb + " MB", x.latency_ms + " ms"].forEach((v, i) => { const td = document.createElement("td"); td.textContent = v; if (i) td.className = "num"; tr.append(td); }); return tr; }));
    $("findings").replaceChildren(...s.findings.map((f) => { const li = document.createElement("li"); li.textContent = f; return li; }));
    $("corpora").replaceChildren(...s.corpora.map((c) => { const tr = document.createElement("tr"); [c.name, c.unit, c.docs.toLocaleString()].forEach((v, i) => { const td = document.createElement("td"); td.textContent = v; if (i === 2) td.className = "num"; tr.append(td); }); return tr; }));
  } catch (ex) { $("statGrid").textContent = "Could not load results: " + ex.message; }
}
function bars(el, data) {
  el.replaceChildren();
  data.forEach(([name, v]) => {
    const row = document.createElement("div"); row.className = "b";
    const n = document.createElement("span"); n.textContent = name;
    const tr = document.createElement("div"); tr.className = "track"; const f = document.createElement("div"); f.className = "fill" + (v < 65 ? " warn" : ""); f.style.width = "0%"; requestAnimationFrame(() => requestAnimationFrame(() => (f.style.width = v + "%"))); tr.append(f);
    const val = document.createElement("span"); val.className = "v"; val.textContent = v + " %";
    row.append(n, tr, val); el.append(row);
  });
}
