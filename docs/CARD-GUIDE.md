# scrollsys card guide (for writers and verifiers)

## File format
Each deck is one JSON file: `content/cards/<deck>.json` = an array of cards:

```json
{
  "id": "pg-001",
  "deck": "postgres",
  "tag": "MVCC",
  "title": "Postgres never updates a row in place",
  "body": "60–90 words, own words, one idea…",
  "points": ["3–5 short bullets for Read more"],
  "angle": "1–2 sentences: how it shows up in a design interview or a real trade-off.",
  "sources": [{"title": "…", "publisher": "…", "url": "https://…", "date": "2024-05"}],
  "checked": "2026-12-26",
  "series": null
}
```

| Field | Rule |
|---|---|
| `id` | deck prefix + 3 digits, unique, never reused |
| `tag` | 1–3 words, ≤ 18 chars; shown large on the card header |
| `title` | ≤ 60 chars; states the idea, not the topic ("Retries can take down your database", not "Retries") |
| `body` | **60–90 words** (hard limit), plain text, no markdown |
| `points` | 3–5 bullets, each ≤ 25 words |
| `angle` | ≤ 40 words |
| `sources` | ≥ 1; tier A (primary eng blog, paper, official docs) or tier B (strong practitioner blog). Never newsletters/aggregators/Medium reposts as the source. `date` = publication date (YYYY or YYYY-MM or YYYY-MM-DD) |
| `checked` | date the facts were checked |
| `series` | null, or `{"name": "chatgpt-design", "part": 3}` |

## Quality bar
1. One idea, readable in ~30 seconds.
2. A concrete mechanism, number, or real system. Never vague ("it scales better").
3. States the trade-off or failure mode.
4. Every factual claim and every number must appear in a listed source. If you cannot find a source, drop the claim.
5. Own words. No copied sentences; a quote ≤ 10 words max.
6. No hype, filler, emoji, or "In today's world…". Audience: senior/staff engineer prepping system design and LLM inference.

## Facts file
Writers keep `content/facts/<deck>.md`: per card id, the claims used, each with the URL and the supporting phrase found on the page. Verifiers check cards against the sources (fetch them), not against the writer's notes.
