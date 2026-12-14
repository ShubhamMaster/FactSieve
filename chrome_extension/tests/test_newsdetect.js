// Run:  node --test tests/        (needs jsdom: npm i jsdom, or set NODE_PATH to a folder that has it)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const FS = require("../lib/newsdetect.js");

const PAGES = path.join(__dirname, "..", "test", "pages");
function load(name, url) {
  const html = fs.readFileSync(path.join(PAGES, name), "utf8");
  const dom = new JSDOM(html, { url });
  return { doc: dom.window.document, loc: dom.window.location };
}
const det = (name, url) => { const { doc, loc } = load(name, url); return FS.detect(doc, loc); };

test("JSON-LD NewsArticle page is news", () => {
  const r = det("news_article.html", "https://example-times.com/world/2026/12/12/bus-corridor");
  assert.strictEqual(r.isNews, true, JSON.stringify(r));
  assert.ok(r.signals.includes("json-ld NewsArticle"));
});
test("og:type=article with date and section is news", () => {
  assert.strictEqual(det("news_og_only.html", "https://example-times.com/news/city-budget").isNews, true);
});
test("sensational article is still news (the model decides the verdict, not the detector)", () => {
  assert.strictEqual(det("news_sensational.html", "https://example-times.com/story/12345678").isNews, true);
});
test("home page is not news", () => {
  assert.strictEqual(det("home_page.html", "https://example-times.com/").isNews, false);
  assert.strictEqual(det("home_page.html", "https://example-times.com/").reason, "home_page");
});
test("link-heavy archive/index page is not news", () => {
  assert.strictEqual(det("blog_index.html", "https://example-times.com/archive").isNews, false);
});
test("forum thread without news signals is not news", () => {
  assert.strictEqual(det("forum_thread.html", "https://forum.example.org/t/1234").isNews, false);
});
test("search results page is not news", () => {
  assert.strictEqual(det("search_results.html", "https://www.google.com/search?q=bus").isNews, false);
  assert.strictEqual(det("search_results.html", "https://example.org/results").isNews, false);
});
test("blocked hosts are never news even with a news page body", () => {
  const r = det("news_article.html", "https://www.facebook.com/some/post/2026/12/12/x");
  assert.strictEqual(r.isNews, false); assert.strictEqual(r.reason, "blocked_host");
  assert.strictEqual(FS.hostBlocked("m.youtube.com"), true);
  assert.strictEqual(FS.hostBlocked("notgoogle.com"), false);
});
test("too-short article is not sent", () => {
  const r = det("short_article.html", "https://example-times.com/news/short");
  assert.strictEqual(r.isNews, false); assert.strictEqual(r.reason, "too_little_text");
  assert.strictEqual(r.maybeLater, true);               // structured signals present: worth a retry for late-rendering pages
});
test("extract drops related stories, comments and footer, keeps the headline and body", () => {
  const { doc } = load("news_article.html", "https://example-times.com/world/x");
  const ex = FS.extract(doc);
  assert.ok(ex.text.startsWith("New bus corridor to open next month"));
  assert.ok(ex.text.includes("fare structure will be announced"));
  assert.ok(!ex.text.includes("Another related headline"));
  assert.ok(!ex.text.includes("Great article"));
  assert.ok(!ex.text.includes("Copyright 2026"));
  assert.ok(ex.text.length <= FS.MAX_CHARS);
});
test("extract caps very long text below the API limit", () => {
  const big = "<article><h1>T</h1>" + "<p>" + "word ".repeat(200) + "</p>".repeat(1) + "</article>";
  const html = "<!doctype html><html><head></head><body>" + big.repeat(1).replace("</article>", ("<p>" + "alpha beta ".repeat(40) + "</p>").repeat(60) + "</article>") + "</body></html>";
  const doc = new JSDOM(html).window.document;
  assert.ok(FS.extract(doc).text.length <= 15000);
});
