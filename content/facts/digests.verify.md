# digests: verification log (2026-12-26)

Each source was fetched by the verifier. Zerodha, Figma, Notion, Discord, and Stripe were fetched with WebFetch. The four Zomato posts were fetched with curl because WebFetch timed out. All 12 URLs resolve, and the titles, publishers, and dates in `sources` match the posts.

| card id | verdict | what changed |
|---|---|---|
| dg-001 | fixed | The lesson "fix schema, indexes, vacuum before you shard" is not stated in the post. It now matches the post's actual line: "better indexing usually beats a distributed database." "Reconciliation" became "end-of-day processing". Trimmed to 88 words. |
| dg-002 | ok | None. (304 is implied by the post's ETag/200 wording. The serialization skip applies to "most requests" on the hot path.) |
| dg-003 | fixed | "Go workers" became "worker pools", because the signer is a Java (OpenPDF) service. The 18-minute baseline was LaTeX (lualatex), not Chrome, so the line now says "about a minute, versus 18 on LaTeX". "Each evening" became "After each trading day". |
| dg-004 | fixed | "JSON blobs" became "mostly JSON". "Many SQLite files" became "multiple", since the post gives no production shard count. The 3.3x figure is now marked as a write-only benchmark result (synthetic, run on one laptop). The durability wording was tightened. |
| dg-005 | ok | None. |
| dg-006 | fixed | "8,400 orders" became "8,400 orders per minute", which is the post's unit. |
| dg-007 | fixed | The 0.7% vs 23.4% miss rates come from a single day (17 Nov 2026, Android) and are now framed that way. The provisioning sentence was shortened. |
| dg-008 | ok | None. ("Estimated" savings matches "potential to save more than a million dollars".) |
| dg-009 | fixed | The point "every step stayed reversible" was overstated: the post says physical-shard rollback needs complex coordination. It now reads "one-way migrations avoided; logical sharding rolls back with a config change." |
| dg-010 | fixed | The mid-2020 date in the post refers to capacity limits, so the opening was reworded. The point about record-version comparison in the backfill is the post's general advice, not a confirmed property of Notion's script, and is now labelled as advice. |
| dg-011 | ok | None. (The "nine days" is correctly stated as an estimate.) |
| dg-012 | fixed | "The client cannot tell which" became "Often the client cannot tell which", because the post says some failures are clearly safe to retry. "POST needs a key" became "Stripe applies keys to POST requests". |

Result: 4 ok, 8 fixed, 0 unconfirmed. `build.mjs --check` reports 0 errors and 0 warnings.
