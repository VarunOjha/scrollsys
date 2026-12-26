# caching deck: independent verification (2026-12-26)

All sources fetched directly (NSDI '13 PDF and XFetch PDF downloaded and text-searched; others via WebFetch/curl). Writer's facts file not used. 8-word n-gram overlap check against all fetched sources: no copied run longer than 9 words.

| card id | verdict | what changed |
|---|---|---|
| ca-001 | ok | All claims match AWS Strategies page and Coherence docs (write-delay lag bound, coalescing, never-fail/rollback, cluster-durable). Dates kept (no dates on pages). |
| ca-002 | ok | Look-aside, delete-not-update (idempotent), reordered concurrent sets, version-key namespacing (extra round trip, LRU fall-off, no atomic group expiry) all confirmed. |
| ca-003 | ok | x=42/43 race, six to ten nines, <1 in 10 billion after 5 min, Polaris acting as a cache server, version field, 64-bit lease, LL/SC all confirmed. |
| ca-004 | fixed (minor) | Lease rate limit is a default config: added "by default". 17K/s to 1.3K/s, one week, Gutter ~1%, 10-25%, request coalescing, cap downstream rate confirmed. |
| ca-005 | fixed (minor) | Lock failure mode corrected to paper's wording (no item or stale item served until lock expires, not "stalls"); beta point reworded to paper's meaning (stronger stampede guarantee if earlier expiry OK). Live AWS cache-validity URL now redirects to ElastiCache Strategies/BestPractices pages with no jitter text; no live canonical AWS page found, so archived whitepaper kept (content verified from the archive copy). |
| ca-006 | fixed (minor) | "once needed rolling restarts" to "often needed" (paper: "would often require a rolling restart"). 4%, 18x, remote markers, replay, shared replication channel confirmed. |
| ca-007 | fixed | Body arithmetic was garbled (server "serves 500K/s" then "still see 1M/s" with no 1M target). Now states the paper's setup: capacity 500K/s, goal 1M/s, split keys leaves each server at 1M/s, replication gives 500K/s each. 20% hot key, IP-based replica choice, AWS hot-key replication and --hotkeys/LFU confirmed. |
| ca-008 | ok | Sampled LRU, samples 5, pool since 3.0, 10 samples, LFU 4.0 Morris counter, ~1M saturation, 1-min decay, volatile-* = noeviction, ElastiCache default volatile-lru, INFO metrics confirmed. |
| ca-009 | fixed (minor) | "Pure caches often disable persistence" to "sometimes" (docs: "sometimes used when caching"). RDB/AOF numbers confirmed. |
| ca-010 | fixed | Angle advised "s-maxage plus stale-while-revalidate", which Cloudflare's own page says not to do ("s-maxage disables stale-while-revalidate"). Angle now pairs max-age with SWR and flags the s-maxage trap. Cache-keys source date set to page's dateModified 2026-10-30. |
| ca-011 | ok | Negative cache with own TTL, something cached on errors, failures seen from not caching negatives, soft/hard TTL, stale vs errors, "addicted to" cache confirmed. |
| ca-012 | fixed | Removed AWS point and AWS source (card must rest on zerodha.tech only); replaced with Kite's E-Tag/304 saving terabytes of bandwidth monthly. In-process map claim tightened to the post's example (rarely changing table loaded at boot). Angle now ties RAM bound to showing one trading day's data, as the post says. All other claims confirmed in the two posts. |

Totals: 5 ok, 7 fixed. `node scripts/build.mjs --check`: 0 errors, 0 warnings.
