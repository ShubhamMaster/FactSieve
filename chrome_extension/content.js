/* FactSieve content script: on a page that looks like a news article, send the article text to the FactSieve API
 * (through the service worker) and show the verdict as a small badge in the corner of the page.
 * Pages that are not news articles are never read, never sent anywhere and get no badge. */
(function () {
  "use strict";
  if (window.top !== window || !window.FSNews || typeof chrome === "undefined" || !chrome.runtime || !chrome.storage) return;

  const DEFAULTS = { enabled: true, auto: true, apiUrl: "http://localhost:8000", threshold: 0.8, hiddenHosts: [] };
  const LABEL = { fake: "Likely fake", real: "Likely real", not_sure: "Not sure" };
  const COLOR = { fake: ["#c62828", "#fff"], real: ["#2e7d32", "#fff"], not_sure: ["#f9a825", "#241a00"] };
  const REASON = {
    low_confidence: "The model's confidence is below your threshold, so it does not give a verdict. Check a fact-checking site.",
    too_short: "Not enough text on the page to judge."
  };
  const ERR = {
    offline: "FactSieve server not reachable. Start it (run.bat) or set the server address in the extension options.",
    timeout: "The FactSieve server did not answer in time.",
    http_400: "The server refused the request.", http_422: "The server could not read the text."
  };

  let settings = Object.assign({}, DEFAULTS);
  let state = { status: "idle" };
  let lastHref = "", host = null, shadow = null, runId = 0, timer = null;

  const dismissKey = () => "fs_dismissed:" + location.href;
  const isDismissed = () => { try { return sessionStorage.getItem(dismissKey()) === "1"; } catch (e) { return false; } };
  const send = (msg) => new Promise((res) => {
    try { chrome.runtime.sendMessage(msg, (r) => { void chrome.runtime.lastError; res(r || { ok: false, error: "offline" }); }); }
    catch (e) { res({ ok: false, error: "offline" }); }
  });

  /* ---------- badge UI (Shadow DOM so page CSS cannot touch it) ---------- */
  function ensureHost() {
    if (host && document.documentElement.contains(host)) return;
    host = document.createElement("div");
    host.id = "factsieve-host";
    host.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647;";
    shadow = host.attachShadow({ mode: "open" });
    document.documentElement.appendChild(host);
  }
  function removeUI() { if (host) { host.remove(); host = null; shadow = null; } }

  const CSS = `
   :host{all:initial}
   .w{font:13px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b1b1b;max-width:340px}
   .pill{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:8px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.3)}
   .pill small{font-weight:500;opacity:.9}
   .card{background:#fff;border:1px solid #d9d9d9;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.3);padding:12px 14px;margin-bottom:8px;width:320px}
   .h{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px}
   .x{background:none;border:0;font-size:18px;line-height:1;cursor:pointer;color:#666}
   .row{margin:6px 0;color:#444}.chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
   .chip{border-radius:10px;padding:1px 8px;font-size:12px}.f{background:#fde7e7;color:#8e1b1b}.r{background:#e3f4e4;color:#1e5a22}
   .note{font-size:11.5px;color:#666;border-top:1px solid #eee;margin-top:8px;padding-top:6px}
   .btns{display:flex;gap:6px;margin-top:8px}.btns button{flex:1;font:12px system-ui;border:1px solid #bbb;background:#f6f6f6;border-radius:6px;padding:5px;cursor:pointer}
   .bar{height:6px;border-radius:3px;background:#eee;overflow:hidden;margin:6px 0}.bar i{display:block;height:100%}`;

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    if (isDismissed() && state.status !== "loading" && !state.force) return;
    ensureHost();
    shadow.textContent = "";
    const style = document.createElement("style"); style.textContent = CSS; shadow.appendChild(style);
    const w = el("div", "w"); shadow.appendChild(w);
    const open = state.open !== false && state.status !== "pill";
    const v = state.result && state.result.verdict;

    if (state.status === "pill") {
      const b = el("button", "pill", "FactSieve: check this article");
      b.style.cssText = "background:#0b5cad;color:#fff"; b.onclick = () => run(true); w.appendChild(b); return;
    }
    if (open && state.status !== "loading") {
      const c = el("div", "card"); w.appendChild(c);
      const h = el("div", "h"); c.appendChild(h);
      h.appendChild(el("span", null, state.status === "error" ? "FactSieve" : (LABEL[v] || "FactSieve")));
      const x = el("button", "x", "×"); x.title = "Close"; x.onclick = () => { try { sessionStorage.setItem(dismissKey(), "1"); } catch (e) {} removeUI(); };
      h.appendChild(x);
      if (state.status === "error") {
        c.appendChild(el("div", "row", ERR[state.error] || "Could not check this page (" + state.error + ")."));
      } else {
        const r = state.result;
        if (r.p_fake != null) {
          c.appendChild(el("div", "row", "Fake probability " + Math.round(r.p_fake * 100) + " %  ·  confidence " + Math.round(r.confidence * 100) + " %"));
          const bar = el("div", "bar"), i = document.createElement("i");
          i.style.width = Math.round(r.p_fake * 100) + "%"; i.style.background = r.p_fake >= 0.5 ? "#c62828" : "#2e7d32";
          bar.appendChild(i); c.appendChild(bar);
        }
        if (r.reason && REASON[r.reason]) c.appendChild(el("div", "row", REASON[r.reason]));
        if (r.evidence && r.evidence.length) {
          c.appendChild(el("div", "row", "Words that moved the score:"));
          const chips = el("div", "chips");
          r.evidence.slice(0, 6).forEach((e) => chips.appendChild(el("span", "chip " + (e.toward === "fake" ? "f" : "r"), e.term)));
          c.appendChild(chips);
        }
        if (r.removed && r.removed.length) c.appendChild(el("div", "row", "Source marks removed first: " + r.removed.map((q) => q.label).join(", ")));
        if (state.source === "selection") c.appendChild(el("div", "row", "(checked: your selected text)"));
      }
      c.appendChild(el("div", "note",
        "Screening aid, not a fact-checker: it judges writing style only and never looks anything up. " +
        "On news from other sources it is much less accurate than on its training data (paper: AUROC 90.1 % → 57.9 %)."));
      const btns = el("div", "btns"); c.appendChild(btns);
      const b1 = el("button", null, "Re-check"); b1.onclick = () => run(true);
      const b2 = el("button", null, "Hide on this site");
      b2.onclick = () => { settings.hiddenHosts = Array.from(new Set(settings.hiddenHosts.concat(location.hostname))); chrome.storage.sync.set({ hiddenHosts: settings.hiddenHosts }); removeUI(); };
      btns.appendChild(b1); btns.appendChild(b2);
    }
    const pill = el("button", "pill");
    if (state.status === "loading") { pill.textContent = "FactSieve: checking…"; pill.style.cssText = "background:#37474f;color:#fff"; }
    else if (state.status === "error") { pill.textContent = "FactSieve: offline"; pill.style.cssText = "background:#616161;color:#fff"; }
    else {
      pill.textContent = LABEL[v] || "FactSieve";
      if (v !== "not_sure" && state.result && state.result.confidence != null) { const s = el("small", null, " " + Math.round(state.result.confidence * 100) + " %"); pill.appendChild(s); }
      const [bg, fg] = COLOR[v] || COLOR.not_sure; pill.style.cssText = "background:" + bg + ";color:" + fg;
    }
    pill.title = "FactSieve - click to show or hide details";
    pill.onclick = () => { state.open = !(state.open !== false); render(); };
    w.appendChild(pill);
  }

  /* ---------- logic ---------- */
  async function analyzeText(text, source, force) {
    const my = ++runId;
    state = { status: "loading", force: !!force, source };
    render();
    const resp = await send({ type: "analyze", text, threshold: settings.threshold });
    if (my !== runId) return;                       // a newer check started
    if (resp.ok) {
      state = { status: "done", result: resp.data, source, force: !!force, open: false };
      send({ type: "verdict", verdict: resp.data.verdict });
    } else {
      state = { status: "error", error: resp.error, force: !!force, open: true };
      send({ type: "verdict", verdict: null });
    }
    render();
  }

  async function run(force, attempt) {
    attempt = attempt || 0;
    clearTimeout(timer);
    if (!force && (!settings.enabled || settings.hiddenHosts.includes(location.hostname))) { removeUI(); state = { status: "idle" }; return; }
    if (force) { try { sessionStorage.removeItem(dismissKey()); } catch (e) {} }
    const det = FSNews.detect(document, location);
    if (!force && !det.isNews) {
      state = { status: "not_news", detect: det }; removeUI();
      if (det.maybeLater && attempt < 3) timer = setTimeout(() => run(false, attempt + 1), 1500);   // late-rendering article
      return;
    }
    const ex = FSNews.extract(document);
    state = { status: "ready", detect: det };
    if (!force && !settings.auto) { if (!isDismissed()) { state = { status: "pill" }; render(); } return; }
    if (!force && isDismissed()) return;
    await analyzeText(ex.text, "page", force);
  }

  function watchUrl() {
    setInterval(() => {
      if (location.href !== lastHref) { lastHref = location.href; removeUI(); schedule(); }
    }, 1500);
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(() => run(false), 900); }

  chrome.runtime.onMessage.addListener((msg, _s, reply) => {
    if (!msg) return false;
    if (msg.type === "get-state") {
      reply({ status: state.status, verdict: state.result && state.result.verdict, p_fake: state.result && state.result.p_fake,
        confidence: state.result && state.result.confidence, error: state.error, detect: state.detect && { isNews: state.detect.isNews, reason: state.detect.reason, signals: state.detect.signals, words: state.detect.words }, host: location.hostname });
      return false;
    }
    if (msg.type === "check-now") { run(true).then(() => reply({ ok: true })); return true; }
    if (msg.type === "show-result") {
      const r = msg.result;
      state = r.ok ? { status: "done", result: r.data, source: msg.source, force: true, open: true } : { status: "error", error: r.error, force: true, open: true };
      render(); reply({ ok: true }); return false;
    }
    return false;
  });
  chrome.storage.onChanged.addListener((ch) => {
    let touched = false;
    for (const k of Object.keys(ch)) if (k in DEFAULTS) { settings[k] = ch[k].newValue; touched = true; }
    if (touched) { runId++; removeUI(); schedule(); }
  });

  chrome.storage.sync.get(DEFAULTS, (s) => { settings = Object.assign({}, DEFAULTS, s); lastHref = location.href; schedule(); watchUrl(); });
})();
