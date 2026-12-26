# scrollsys — content plan (draft for approval)

Content is the product. The app is a thin static shell (GitHub Pages) over `cards.json`.

## 1. One card format (no quizzes, no mixed types)

Every card has the same shape, so the feed feels uniform:

| Field | Rule |
|---|---|
| `id` | `pg-017` (deck prefix + number), stable forever (feedback refers to it) |
| `deck` | one of the decks in §3 |
| `title` | ≤ 60 chars, states the idea ("Retries can take down your database") |
| `body` | **60–90 words**, own words, one idea |
| `points` | 3–5 bullets for "Read more" |
| `angle` | 1–2 lines: how this shows up in a design interview / real trade-off |
| `sources` | ≥ 1 URL + publisher + date; tier A or B (§2) |
| `visual` | optional SVG diagram (≈30% of cards); else a typographic header |
| `checked` | date the facts were last checked against the source |
| `series` | optional: `chatgpt-design 3/12`, cards that read in order |

## 2. Where content comes from (source tiers)

| Tier | What | Examples |
|---|---|---|
| A | Primary engineering write-ups, papers, official docs | OpenAI engineering (Scaling PostgreSQL, Jan 2026), Figma & Notion (sharding Postgres), Instagram (sharding & IDs), Discord (storing trillions of messages), Uber engineering, Stripe (idempotency, API design), Airbnb (avoiding double payments), Shopify, Netflix tech blog, Zerodha tech blog (zerodha.tech), Zomato engineering blog, Cloudflare blog, AWS Builders' Library, PostgreSQL docs; papers: Dynamo, Spanner, Bigtable, Memcache@Facebook, TAO, vLLM/PagedAttention, FlashAttention, speculative decoding, SGLang/RadixAttention, DeepSeek-V2/V3 (MLA, MoE) |
| B | Strong practitioner blogs | Crunchy Data, pganalyze, Citus, Hugging Face, Anyscale (continuous batching), Databricks (LLM inference perf), NVIDIA TensorRT-LLM docs, Character.AI inference post, Modern Treasury (ledgers), Baseten/Fireworks/Together engineering |
| C | Aggregators / newsletters | Used only to **find** tier A/B sources, never cited as the source |

Rules: summarise in my own words, link the original, no copied passages (short quotes only). A number in a card must appear in its source.

## 3. Starter decks (v1 target ≈ 150 cards)

| Deck | v1 cards | Seed angles |
|---|---|---|
| Postgres deep cuts | 20 | MVCC, vacuum/bloat, indexes (B-tree/GIN/BRIN), replicas & lag, PgBouncer, partitioning, locks, EXPLAIN |
| Sharding & partitioning | 12 | shard keys, hotspots, consistent hashing, resharding, Figma/Notion/Instagram case studies |
| Caching | 12 | cache-aside/write-through, invalidation, stampede, TTL jitter, CDN, Redis internals |
| Microservices | 14 | sagas, outbox, idempotency, retries/backoff, circuit breakers, service mesh, event-driven |
| Design: ChatGPT | 12 (series) | streaming (SSE), conversation storage, rate limits, GPU scheduling, Postgres at OpenAI |
| Design: Payments | 12 (series) | double-entry ledger, idempotency keys, exactly-once myths, reconciliation, PSP webhooks |
| Design: URL shortener | 8 (series) | ID generation, base62, redirects 301/302, read-heavy caching, analytics pipeline |
| LLM inference | 30 | prefill vs decode, KV cache, PagedAttention, continuous batching, quantization, speculative decoding, FlashAttention, MoE, prefix caching, disaggregated serving, GPU memory math, cost/token |
| Engineering-blog digests | 15 | one card per notable post (tier A), incl. Zerodha and Zomato |
| Numbers to know | 15 | latency ladder, QPS per node, memory/token math, back-of-envelope |

Decks are a starter set; new ones come from your feedback ("+ Request a topic").

## 4. How each card is made (pipeline)

```mermaid
flowchart LR
  S[sources.yaml<br/>tier A/B URLs per deck] --> R[Research agents<br/>read sources, extract facts + URL]
  R --> F[facts/*.md<br/>claim + source + date]
  F --> D[Draft cards<br/>only from facts]
  D --> V[Verify agent<br/>re-checks every claim & number<br/>against the source]
  V --> E[Edit pass<br/>rubric §5, word count]
  E --> L[lint script<br/>schema, length, dead links, dupes]
  L --> P[cards.json → GitHub Pages]
  P --> U[You scroll] --> I[Feedback → GitHub issue]
  I --> R
```

- A writer agent never writes from memory alone: each claim traces to a fact file with a URL.
- The verifier is a separate agent that sees only the card + source (not the writer's reasoning).
- `scripts/lint.mjs` fails the build on: missing source, body < 60 or > 90 words, duplicate titles, unreachable URL.

## 5. Quality bar (every card)

1. One idea, readable in ~30 seconds.
2. A concrete mechanism, number, or real system, never vague ("it scales better").
3. Says the trade-off or failure mode.
4. Sourced (tier A/B) and dated.
5. No hype, no filler, no "In today's world…".

## 6. Feedback loop

- Each card: **Feedback** → tags (too shallow, too long, wrong/outdated, unclear, go deeper, more like this, not useful) + note → opens a pre-filled GitHub issue (`feedback` label, card id).
- Each content session starts by reading open issues: fix/rewrite cards, add "go deeper" follow-ups, add requested decks, close issues.
- Later (optional): a weekly scheduled run that adds ~20 cards from new engineering posts.

## 7. Delivery

| Step | Output |
|---|---|
| 1 | Public repo `scrollsys`, static PWA (manifest, service worker, offline), GitHub Pages URL |
| 2 | Batch 1: Postgres, caching, LLM inference (~60 cards) → you install and use |
| 3 | Batch 2: remaining decks (~90 cards), shaped by your first feedback |
| 4 | Ongoing: feedback-driven rewrites + new decks |
