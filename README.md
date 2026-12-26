# scrollsys

Scroll short, sourced cards on **system design** and **LLM inference**, one card per screen, like a news-shorts app.
A static PWA: install it on an iPhone with Safari → Share → **Add to Home Screen**. Works offline.

**App:** https://varunojha.github.io/scrollsys/

## How it works
| Part | File |
|---|---|
| App shell | `index.html`, `styles.css`, `app.js` (vanilla JS, no build step) |
| Offline | `sw.js` (shell cache-first, cards network-first) + `manifest.webmanifest` |
| Content | `content/decks.json`, `content/cards/*.json` → `node scripts/build.mjs` → `cards.json` |
| Rules | `docs/CARD-GUIDE.md` (card schema, 60–90 words, sourcing) · `docs/CONTENT-PLAN.md` |

Every card is written from tier-A/B sources (engineering blogs, papers, official docs), checked against them by a
separate pass, and links the originals. Feedback on a card opens a GitHub issue labelled `feedback`.

## Local
```
node scripts/build.mjs        # validate content and write cards.json
python3 -m http.server 8000   # open http://localhost:8000
```
