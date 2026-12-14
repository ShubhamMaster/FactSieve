/* FactSieve news-page detection and article-text extraction.
 * Pure DOM logic (no chrome.* calls) so it can be unit-tested with jsdom.
 * detect(doc, loc)  -> { isNews, score, signals[], words, maybeLater, reason }
 * extract(doc)      -> { title, text, words }
 * The extension only reads a page that detect() accepts as a news article; everything else is left alone.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FSNews = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Sites that are never news articles (search, mail, social feeds, video, code, docs, shopping, banking).
  const BLOCKED_HOSTS = [
    "google.com", "bing.com", "duckduckgo.com", "yahoo.com", "baidu.com", "mail.google.com", "outlook.live.com", "outlook.office.com",
    "facebook.com", "instagram.com", "twitter.com", "x.com", "linkedin.com", "reddit.com", "whatsapp.com", "web.whatsapp.com",
    "youtube.com", "netflix.com", "twitch.tv", "github.com", "gitlab.com", "stackoverflow.com", "docs.google.com", "drive.google.com",
    "notion.so", "chatgpt.com", "claude.ai", "amazon.com", "amazon.in", "flipkart.com", "paypal.com", "wikipedia.org", "localhost"
  ];
  const NEWS_TYPES = /^(NewsArticle|ReportageNewsArticle|AnalysisNewsArticle|OpinionNewsArticle|BackgroundNewsArticle|LiveBlogPosting|ReviewNewsArticle)$/i;
  const WEAK_TYPES = /^(Article|BlogPosting|TechArticle)$/i;
  const NOISE = /(comment|related|share|social|promo|newsletter|subscribe|footer|sidebar|advert|\bad\b|banner|recommend|trending|more-stories|breadcrumb|cookie|modal|popup|signup|author-bio|read-next|taboola|outbrain)/i;
  const MIN_WORDS = 150;
  const MAX_CHARS = 15000;           // the FactSieve API accepts up to 20 000

  function hostBlocked(hostname, extra) {
    const h = String(hostname || "").toLowerCase().replace(/^www\./, "");
    const list = BLOCKED_HOSTS.concat(extra || []);
    return list.some((b) => h === b || h.endsWith("." + b));
  }

  function words(s) { const m = String(s || "").trim().match(/\S+/g); return m ? m.length : 0; }

  function meta(doc, key) {
    const sel = 'meta[property="' + key + '"],meta[name="' + key + '"],meta[itemprop="' + key + '"]';
    const el = doc.querySelector(sel);
    return el ? (el.getAttribute("content") || "").trim() : "";
  }

  function jsonLdTypes(doc) {
    const out = [];
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      const t = node["@type"];
      if (t) (Array.isArray(t) ? t : [t]).forEach((x) => out.push(String(x)));
      if (node["@graph"]) walk(node["@graph"]);
      if (node.mainEntity) walk(node.mainEntity);
    };
    doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      try { walk(JSON.parse(s.textContent)); } catch (e) { /* ignore malformed JSON-LD */ }
    });
    return out;
  }

  function isNoisy(el, container) {
    for (let n = el; n && n !== container && n.nodeType === 1; n = n.parentElement) {
      const tag = n.tagName;
      if (/^(NAV|FOOTER|ASIDE|HEADER|FORM|FIGURE|FIGCAPTION|BUTTON|SCRIPT|STYLE|NOSCRIPT|TEXTAREA|SELECT)$/.test(tag)) return true;
      const cls = (n.getAttribute("class") || "") + " " + (n.getAttribute("id") || "") + " " + (n.getAttribute("role") || "");
      if (NOISE.test(cls)) return true;
    }
    return false;
  }

  function pickContainer(doc) {
    const sels = ['[itemprop="articleBody"]', "article", '[role="article"]', ".article-body", ".story-body", ".post-content", ".entry-content",
      ".article-content", '[role="main"]', "main"];
    let best = null, bestWords = 0;
    for (const s of sels) {
      doc.querySelectorAll(s).forEach((el) => {
        const w = words(el.textContent);
        if (w > bestWords) { best = el; bestWords = w; }
      });
      if (best && bestWords >= MIN_WORDS && s !== "main" && s !== '[role="main"]') break;
    }
    return best || doc.body;
  }

  function paragraphsOf(container) {
    const seen = new Set(), out = [];
    container.querySelectorAll("p").forEach((p) => {
      if (isNoisy(p, container)) return;
      const t = (p.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length < 40 || seen.has(t)) return;
      seen.add(t); out.push(t);
    });
    return out;
  }

  function linkDensity(container) {
    const total = (container.textContent || "").length || 1;
    let linked = 0;
    container.querySelectorAll("a").forEach((a) => { linked += (a.textContent || "").length; });
    return linked / total;
  }

  function titleOf(doc) {
    return meta(doc, "og:title") || meta(doc, "twitter:title") ||
      ((doc.querySelector("h1") || {}).textContent || "").trim() || (doc.title || "").trim();
  }

  function extract(doc) {
    const container = pickContainer(doc);
    const paras = paragraphsOf(container);
    const title = titleOf(doc).replace(/\s+/g, " ");
    let text = (title ? title + ".\n" : "") + paras.join("\n");
    if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);
    return { title, text, words: words(paras.join(" ")), paragraphs: paras.length };
  }

  function detect(doc, loc, opts) {
    opts = opts || {};
    const signals = [];
    const res = (isNews, score, reason, extra) => Object.assign({ isNews, score, signals, reason, words: 0, maybeLater: false }, extra || {});
    if (hostBlocked(loc.hostname, opts.blockedHosts)) return res(false, 0, "blocked_host");
    const path = (loc.pathname || "/").replace(/\/+$/, "");
    if (path === "" ) return res(false, 0, "home_page");

    let score = 0;
    const types = jsonLdTypes(doc);
    if (types.some((t) => NEWS_TYPES.test(t))) { score += 3; signals.push("json-ld NewsArticle"); }
    else if (types.some((t) => WEAK_TYPES.test(t))) { score += 1; signals.push("json-ld Article"); }
    if (meta(doc, "og:type").toLowerCase() === "article") { score += 2; signals.push("og:type=article"); }
    if (meta(doc, "article:published_time") || meta(doc, "datePublished") || doc.querySelector('time[datetime][itemprop="datePublished"],[itemprop="datePublished"]')) {
      score += 1; signals.push("publish date");
    }
    if (meta(doc, "article:section") || meta(doc, "news_keywords") || meta(doc, "article:author")) { score += 1; signals.push("article section/author"); }
    if (/\/(news|article|articles|story|stories|world|politics|india|business|nation|opinion|\d{4}\/\d{1,2}\/\d{1,2}|\d{6,})(\/|$)/i.test(loc.pathname || "")) {
      score += 1; signals.push("news-like URL");
    }

    const ex = extract(doc);
    const container = pickContainer(doc);
    const density = linkDensity(container);
    if (ex.words >= 300) { score += 1; signals.push("long text"); }
    if (density > 0.4) { score -= 2; signals.push("link-heavy (index page)"); }
    if (meta(doc, "og:type").toLowerCase() === "website" && !signals.some((s) => /json-ld NewsArticle|publish date/.test(s))) score -= 1;

    const enoughText = ex.words >= MIN_WORDS && ex.paragraphs >= 3;
    const isNews = enoughText && score >= 3;
    return res(isNews, score, isNews ? "news_article" : (enoughText ? "weak_signals" : "too_little_text"),
      { words: ex.words, maybeLater: !enoughText && score >= 2 });
  }

  return { detect, extract, hostBlocked, MIN_WORDS, MAX_CHARS };
});
