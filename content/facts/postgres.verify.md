# postgres deck verification (2026-12-26)

Verifier fetched every listed source (postgresql.org docs = "current" = PG 19; pgbouncer.org; OpenAI, Notion, Figma, Zerodha, GoCardless posts). Writer's facts file not used.

| card id | verdict | what changed |
|---|---|---|
| pg-001 | ok | MVCC + OpenAI write/read amplification and bloat confirmed |
| pg-002 | fixed | "checks tables every minute" -> visits each database about once a minute (naptime is per database). Defaults 50/0.2/1min/3, max_threshold 100M, VACUUM FULL lock + advice confirmed |
| pg-003 | ok | 32-bit, 2B freeze interval, 200M freeze_max_age (forced even if disabled), 3M cutoff, read-only only, error text confirmed; Notion cites wraparound |
| pg-004 | ok | B-tree/Hash/GiST/GIN/BRIN descriptions, GIN fastupdate, BRIN lossy + pages_per_range confirmed |
| pg-005 | ok | partial index predicate/param rules, INCLUDE support (B-tree, GiST, SP-GiST), all-visible requirement confirmed |
| pg-006 | ok | units, loops, BEGIN/ROLLBACK, ANALYZE implies BUFFERS, LIMIT, toy-table caveat, "dead-on" confirmed |
| pg-007 | fixed | point "session pooling ... saves little" (unsourced opinion) -> holds a server connection for the whole session. OpenAI 5,000 / 50 ms->5 ms / PgBouncer per replica confirmed; transaction-mode incompatibilities confirmed |
| pg-008 | ok | <1 s async lag, on vs remote_apply, round trip + locks held, commits may never complete, ANY 2 quorum, per-transaction setting confirmed |
| pg-009 | ok | 5 min / 1 GB / 0.9, full-page writes, 1.0 warning, checkpoint_warning confirmed |
| pg-010 | ok | partitioning docs + Zerodha daily-vs-monthly result confirmed |
| pg-011 | fixed | "then retry" not in GoCardless post -> fail fast / run again later; angle "killing long queries" -> finding long-running queries (post says eliminate/log them); added OpenAI source for the 5-second schema-change point. Note: GoCardless page shows only "Last edited Jun 2024" (original likely 2015, unconfirmed); date left as 2024-06 |
| pg-012 | ok | HOT conditions, BRIN summarizing exception, fillfactor 100 default and never-updated advice (CREATE TABLE) confirmed |
| pg-013 | ok | isolation levels, SSI non-blocking, SIReadLock, 40001, READ ONLY, seq-scan relation locks, DEFERRABLE block confirmed |
| pg-014 | ok | jsonb vs json, GIN opclasses, path_ops hashing + empty structure, whole-row lock advice confirmed |
| pg-015 | ok | logical replication restrictions (schema, sequences, large objects), slot retention and wraparound shutdown confirmed. PG 19 adds ALTER SUBSCRIPTION ... REFRESH SEQUENCES, but incremental changes still not replicated |
| pg-016 | ok | 800M users, single unsharded primary, ~50 replicas, millions QPS, >10x load, low double-digit ms p99, five nines, Cosmos DB, no new tables, new workloads default sharded, cascading in testing all confirmed |
| pg-017 | fixed | "Most incidents started upstream" -> several SEVs shared one upstream-spike pattern (post never says "most"); "table rewrites banned" -> only lightweight changes avoiding rewrites (post wording). 12-table join, leasing, 4 rate-limit layers, idle_in_transaction timeout, 5 s, priority tiers, ImageGen >10x SEV-0, digests, week-long backfills confirmed |
| pg-018 | fixed | "By 2021" -> "By mid-2020" (post's date for hitting monolith limits). 480/32/15, divisors, 512 doubling, audit log, ~3-day backfill, dark reads, reverse audit log confirmed |
| pg-019 | ok | ~100x since 2020, a dozen vertical DBs, several TB / billions of rows, IOPS, alternatives, Go DBProxy, colos, views, hashed keys, no atomic cross-shard txns, Sept 2023 / ~9 months / ~10 s confirmed |
| pg-020 | fixed | "current financial year" -> "current year" (post wording). 20 TB / 4 nodes / 99% night writes / FKs dropped / autovacuum off / cron VACUUM ANALYZE / Citus / cache DB fsync off / work_mem 600 MB vs 4 MB / no cross-node parallelism confirmed |

Counts: 14 ok, 6 fixed. `node scripts/build.mjs --check`: 0 errors, 0 warnings.
