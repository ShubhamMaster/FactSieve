# FactSieve — live news check (browser extension)

Shows a small badge in the corner of **news articles** while you read them:
**Likely fake**, **Likely real** or **Not sure**, with the calibrated confidence and the words that moved the score.
It uses the FactSieve API of this project (`backend/`, TF-IDF + logistic regression, calibrated, with abstention).

> **A screening aid, not a fact-checker.** It judges writing style only and never looks anything up. On news from other
> sources it is much less accurate than on its training data (paper: AUROC 90.1 % in-corpus, 57.9 % on other corpora).
> Never use the badge to decide what is true, to remove or to rank content.

![badge](test/shots/news_article_details.png)

## Install (Chrome, Edge, Brave, Opera — any Chromium browser)
1. Start the FactSieve server: `run.bat` in the project folder (or `python -m uvicorn backend.main:app --port 8000`).
2. Open `chrome://extensions` (Edge: `edge://extensions`), switch on **Developer mode**, click **Load unpacked** and choose this
   folder (`chrome_extension`).
3. Open any news article. The badge appears at the bottom right after about a second. Click it for the details.

Not included: Firefox and Safari (they need a different manifest) and a Chrome Web Store listing.

## What it does and does not touch
* A page is read **only if it looks like a news article**: JSON-LD `NewsArticle`, `og:type=article`, a publish date, an
  article section/author, a news-like URL, and at least 150 words in at least 3 paragraphs. Home pages, section/index pages
  (mostly links), search, mail, social feeds, video, code, shopping and banking sites are skipped
  (`lib/newsdetect.js`, list `BLOCKED_HOSTS`). Other pages get no badge and nothing leaves the browser.
* On a news page the headline and the body paragraphs (without navigation, related stories, comments and footer; at most
  15 000 characters) are sent to the server in Options (default: `http://localhost:8000`, your own computer).
  The server stores nothing (see the main README).
* The right-click entry **Check selection with FactSieve** checks any text you select, on any page, when you ask for it.
* Single-page sites are handled: the page is re-checked when the address changes or the article text appears late.

## Options (toolbar icon → Options)
* **Server address** — use a hosted FactSieve (`https://…`) instead of your own computer; the browser asks once to allow it.
* **Confidence needed** — below it the badge says *Not sure* instead of guessing (default 0.80, as in the paper).
* **Hidden sites** — hosts where the badge is never shown (also the *Hide on this site* button on the badge).
* Toolbar popup: server status, verdict of the current tab, *Check this page now* (forces a check even if the page was not
  recognised as news), and switches for automatic checking and showing the verdict without asking (off = a small
  “check this article” button).
The toolbar icon also shows `FAKE`, `REAL` or `?` for the current tab.

## How it is built
| File | Role |
|---|---|
| `manifest.json` | Manifest V3; permissions `storage`, `contextMenus`; hosts `localhost:8000`; any other server is requested at run time |
| `lib/newsdetect.js` | news-page detection and article-text extraction (pure DOM code, unit-tested) |
| `content.js` | runs on pages, shows the badge in a Shadow DOM (page CSS cannot change it), re-checks on navigation |
| `background.js` | service worker: calls `/api/analyze` (content scripts cannot, because of page CORS), caches results, toolbar badge, context menu |
| `popup/`, `options/` | toolbar popup and options page |
| `test/pages/` | fictional pages: news articles, home page, index page, forum thread, search results, late-rendering article |
| `tests/` | `test_newsdetect.js` (11 tests, jsdom) and `e2e_playwright.py` (12 checks in a real Chromium with the extension loaded) |

## Tests (run on 15 Dec 2026)
* `node --test tests/test_newsdetect.js` — 11 / 11 passed (needs `npm i jsdom`).
* `python tests/e2e_playwright.py <project root>` — 12 / 12 passed in Chromium with the extension loaded: badge on three news
  articles and on an article whose text appears 2 s late; no badge on a home page, an index page, a forum thread, a search
  page and a 60-word article; details card with the disclaimer; “offline” badge when the server is stopped.
  Needs `pip install playwright` and `playwright install chromium`.
* The fictional test articles are invented illustrations. The e2e run shows that the extension works, **not** that the
  verdicts are right: no accuracy was measured on real web pages.

## Limits
* The verdict comes from one model that reads style. A calm, well-written false story can be marked *Likely real*, and a real
  story in sensational language can be marked *Likely fake* or *Not sure*.
* Only English text is meaningful.
* Needs a running FactSieve server (your own computer by default). If it is off, the badge says *offline*.
* Results are cached in the browser's background process for the same text and threshold (a restart clears the cache).
* The extension was tested in Chromium only; it has not been tried in Chrome, Edge or Brave themselves.
