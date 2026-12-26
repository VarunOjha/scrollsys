# Facts: postgres deck (checked 2026-12-26)

Abbrev: DOCS = https://www.postgresql.org/docs/current/ ; OAI = https://openai.com/index/scaling-postgresql/ (2026-01-22)

## pg-001 MVCC
| Claim | URL | Supporting phrase |
|---|---|---|
| UPDATE/DELETE leave old version | DOCS routine-vacuuming.html | "an UPDATE or DELETE of a row does not immediately remove the old version of the row" |
| Snapshot per statement | DOCS mvcc-intro.html | "each SQL statement sees a snapshot of data (a database version) as it was some time ago" |
| Reads/writes don't block | DOCS mvcc-intro.html | "reading never blocks writing and writing never blocks reading" |
| VACUUM reclaims space | DOCS routine-vacuuming.html | "reclaimed for reuse by new rows ... This is done by running VACUUM" |
| OpenAI: row copies -> amplification, bloat | OAI | MVCC section: copies entire rows on update; write amplification, read amplification, bloat, autovacuum tuning challenges |

## pg-002 Autovacuum
| Claim | URL | Supporting phrase |
|---|---|---|
| threshold 50, scale 0.2, naptime 1min, 3 workers, max_threshold 100M | DOCS runtime-config-autovacuum.html | "The default is 50 tuples." / "The default is 0.2 (20% of table size)." / "default is one minute" / "The default is 3." / "The default is 100,000,000 tuples." |
| Formula base + scale*tuples (100M rows -> ~20M) | DOCS routine-vacuuming.html | "vacuum base threshold + vacuum scale factor * number of tuples" (arithmetic: 50+0.2*1e8) |
| Plain VACUUM concurrent, rarely returns space to OS | DOCS routine-vacuuming.html | "standard form of VACUUM can run in parallel with production"; "will not return the space to the operating system, except..." |
| VACUUM FULL ACCESS EXCLUSIVE; avoid | DOCS routine-vacuuming.html | "VACUUM FULL requires an ACCESS EXCLUSIVE lock"; "strive to use standard VACUUM and avoid VACUUM FULL" |

## pg-003 XID wraparound
| Claim | URL | Supporting phrase |
|---|---|---|
| 32 bits, >4 billion | DOCS routine-vacuuming.html | "transaction IDs have limited size (32 bits) ... (more than 4 billion transactions)" |
| Vacuum every 2 billion | same | "vacuum every table in every database at least once every two billion transactions" |
| Freezing meaning | same | "VACUUM will mark rows as frozen ... visible to all current and future transactions" |
| Forced even if disabled; 200M default | same + runtime-config-autovacuum.html | "This will happen even if autovacuum is disabled."; "default is a relatively low 200 million transactions" |
| 3 million left -> refuse XIDs; read-only only | DOCS routine-vacuuming.html | "refuse to assign new XIDs once there are fewer than three million transactions left"; "only read-only transactions can be started" |
| Notion cited wraparound | https://www.notion.com/blog/sharding-postgres-at-notion | TXID wraparound risk listed as reason to shard |

## pg-004 Index types
| Claim | URL | Supporting phrase |
|---|---|---|
| B-tree default; equality/range; BETWEEN, IN | DOCS indexes-types.html | "By default, the CREATE INDEX command creates B-tree indexes"; "such as BETWEEN and IN" |
| GIN inverted index, entry per component | same | "GIN indexes are 'inverted indexes' ... separate entry for each component value" |
| GIN for arrays, jsonb, tsvector | DOCS gin.html | built-in opclasses array_ops, jsonb_ops, jsonb_path_ops, tsvector_ops |
| GIN update slow, many inserts | DOCS gin.html | "inserting or updating one heap row can cause many inserts into the index" |
| Pending list slows search | DOCS gin.html | "a large list of pending entries will slow searches significantly" |
| BRIN min/max per block range; physical correlation | DOCS indexes-types.html | "minimum and maximum values ... for each block range"; "well-correlated with the physical order" |
| BRIN small, lossy, recheck | DOCS brin.html | "a BRIN index is very small"; "these indexes are lossy"; "query executor is in charge of rechecking" |
| pages_per_range trade-off | DOCS brin.html | "the smaller the number, the larger the index becomes ... more data blocks can be skipped" |
| Hash equality only | DOCS indexes-types.html | "can only handle simple equality comparisons" |
| GiST framework, nearest neighbor | DOCS indexes-types.html | "an infrastructure within which many different indexing strategies"; nearest-neighbor example |

## pg-005 Partial / covering
| Claim | URL | Supporting phrase |
|---|---|---|
| Partial = subset by predicate | DOCS indexes-partial.html | "index built over a subset of a table; the subset is defined by a conditional expression" |
| Smaller, fewer index updates, avoid common values | same | "avoid indexing common values ... speed up many table update operations" |
| WHERE must imply predicate; plan time; params don't work | same | "WHERE condition of the query mathematically implies the predicate"; "parameterized query clauses do not work with a partial index" |
| INCLUDE / index-only scan | DOCS indexes-index-only-scans.html | "adding an INCLUDE clause listing the extra columns" |
| Win only if pages all-visible | same | "a win only if a significant fraction of the table's heap pages have their all-visible map bits set" |
| Payload bloats index | same | "non-key columns duplicate data ... bloat the size of the index" |
| Not part of uniqueness; B-tree/GiST/SP-GiST only | same | "uniqueness condition applies to just column x"; "only B-tree, GiST and SP-GiST indexes currently support included columns" |

## pg-006 EXPLAIN
| Claim | URL | Supporting phrase |
|---|---|---|
| ANALYZE executes; roll back | DOCS using-explain.html | "EXPLAIN actually executes the query"; "you can roll the command back afterwards" |
| Arbitrary cost units; ms | same | "costs are measured in arbitrary units"; "'actual time' values are in milliseconds" |
| Per-execution averages; multiply by loops | same | "averages per-execution"; "Multiply by the loops value" |
| Estimated vs actual rows most important; dead-on unusual | same | "most important to look for is whether the estimated row counts are reasonably close"; "quite unusual in practice" |
| BUFFERS hit/read; ANALYZE implies BUFFERS | same | "Buffers: shared hit=36 read=6"; "The ANALYZE option implicitly enables the BUFFERS option." |
| LIMIT mismatch; don't extrapolate | same | LIMIT example; "should not be extrapolated to situations much different" |

## pg-007 Connections / PgBouncer
| Claim | URL | Supporting phrase |
|---|---|---|
| Process per user | DOCS connect-estab.html | "PostgreSQL implements a 'process per user' client/server model"; "connects to exactly one backend process" |
| Azure cap 5,000; 50 ms -> 5 ms | OAI | max "5,000" connections; "50 milliseconds (ms) to 5 ms" |
| PgBouncer per replica, co-located | OAI | each replica has its own PgBouncer; co-located by region |
| Transaction pooling definition | https://www.pgbouncer.org/features.html | "A server connection is assigned to a client only during a transaction." |
| Statement pooling forbids multi-statement | same | "Multi-statement transactions are disallowed." |
| Broken features: SET/RESET, LISTEN, WITH HOLD, PREPARE, session advisory locks | same | feature table, "Never" for transaction pooling |
| Protocol prepared statements need max_prepared_statements | same | "change max_prepared_statements to a non-zero value" |

## pg-008 Replication
| Claim | URL | Supporting phrase |
|---|---|---|
| Async default, typically < 1 s | DOCS warm-standby.html | "Streaming replication is asynchronous by default ... typically under one second" |
| on = WAL on disk on both | same | "written to the write-ahead log on disk of both the primary and standby server" |
| remote_apply = visible to queries | same | "replayed the transaction, making it visible to user queries" |
| Round trip; locks held; contention | same | "minimum wait time is the round-trip time"; "transaction locks continue to be held" |
| Crashed sync standby stalls commits | same | "commits may never be completed if any one of the synchronous standbys should crash" |
| ANY 2 quorum; per-transaction setting | same | "ANY 2 (s1, s2, s3)"; "on a per-transaction basis" |
| VACUUM conflicts cancel standby queries; hot_standby_feedback bloat | DOCS hot-standby.html | "cleanup on the primary will remove row versions that are still visible to a transaction on the standby"; "may result in undesirable table bloat" |

## pg-009 WAL / checkpoints
| Claim | URL | Supporting phrase |
|---|---|---|
| Log before data; no page flush on commit | DOCS wal-intro.html | "changes to data files ... must be written only after those changes have been logged"; "do not need to flush data pages to disk on every transaction commit" |
| REDO recovery | same | "roll-forward recovery, also known as REDO" |
| 5 min / 1 GB | DOCS wal-configuration.html | "The default settings are 5 minutes and 1 GB, respectively." |
| Recovery from latest checkpoint | same | "looks at the latest checkpoint record to determine ... REDO" |
| Full page after checkpoint | same | "first modification of a data page after each checkpoint results in logging the entire page content" |
| 0.9 default; 1.0 risky; warnings | same | "With the default value of 0.9"; "1.0 is quite likely to result in checkpoints not being completed on time"; "recommending increasing max_wal_size" |

## pg-010 Partitioning
| Claim | URL | Supporting phrase |
|---|---|---|
| Range/list/hash | DOCS ddl-partitioning.html | range, list, hash definitions |
| DROP/DETACH faster, no VACUUM | same | "far faster than a bulk operation ... entirely avoid the VACUUM overhead" |
| Pruning | same | enable_partition_pruning skips partitions |
| Unique keys include partition key | same | "must include all of the partition key columns" |
| Too many partitions slow planning; metadata per session; never assume | same | "longer query planning times"; "metadata to be loaded into the local memory of each session"; "Never just assume that more partitions are better" |
| Rule of thumb > physical memory | same | "size of the table should exceed the physical memory" |
| Zerodha daily vs monthly | https://zerodha.tech/blog/working-with-postgresql/ | partitioned by month; per-day "slowed down the query speeds over date ranges by a huge margin" |

## pg-011 Lock queue
| Claim | URL | Supporting phrase |
|---|---|---|
| ALTER TABLE forms take ACCESS EXCLUSIVE; only mode blocking SELECT | DOCS explicit-locking.html | "Many forms of ALTER INDEX and ALTER TABLE also acquire a lock at this level"; "Only an ACCESS EXCLUSIVE lock blocks a SELECT" |
| Held until transaction end | same | "held until the end of the transaction" |
| GoCardless incident, ~15 s | https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/ | "long-running read query on the parent table collided with the migration"; "piled up behind it"; "around 15 seconds of unexpected API downtime" |
| lock_timeout; abort deploy | same | "Set lock_timeout in your migration scripts to a pause your app can tolerate"; "better to abort a deploy than take your application down" |
| OpenAI 5-second schema timeout | OAI | "strict 5-second timeout" |

## pg-012 HOT / fillfactor
| Claim | URL | Supporting phrase |
|---|---|---|
| HOT conditions | DOCS storage-hot.html | "does not modify any columns referenced by the table's indexes"; "sufficient free space on the page" |
| No new index entries; pruning during SELECT | same | "New index entries are not needed"; "completely removed during normal operation, including SELECTs" |
| BRIN summarizing exception | same | "not including summarizing indexes" (BRIN) |
| Lower fillfactor helps; pg_stat_all_tables | same | "decreasing a table's fillfactor"; pg_stat_all_tables |
| Default 100; 70 example; never-updated keep 100 | DOCS sql-createtable.html | "100 (complete packing) is the default"; WITH (fillfactor=70); "never updated, complete packing is the best choice" |

## pg-013 Isolation
| Claim | URL | Supporting phrase |
|---|---|---|
| Read Committed default; RU = RC | DOCS transaction-iso.html | "Read Committed is the default"; "Read Uncommitted mode behaves like Read Committed" |
| RR snapshot per txn; concurrent update abort; write skew | same | "snapshot as of the start of the first non-transaction-control statement"; "could not serialize access due to concurrent update"; "not likely to work correctly without careful use of explicit locks" |
| SSI predicate locks don't block; 40001; retry | same | "these locks do not cause any blocking"; "SQLSTATE value of '40001'"; "retry the whole transaction" |
| READ ONLY, short txns; seq scan relation lock; SIReadLock | same | "Declare transactions as READ ONLY when possible"; "A sequential scan will always necessitate a relation-level predicate lock" |
| DEFERRABLE can block | same | "the only case where Serializable transactions block" |

## pg-014 JSONB
| Claim | URL | Supporting phrase |
|---|---|---|
| Binary, slower input, faster processing, indexing | DOCS datatype-json.html | "slightly slower to input ... significantly faster to process ... supports indexing" |
| Drops whitespace/order/dupes | same | "does not preserve white space, does not preserve the order of object keys, and does not keep duplicate object keys" |
| jsonb_ops vs jsonb_path_ops | same | "does not support the key-exists operators"; "usually much smaller than a jsonb_ops index" |
| Row lock, small atomic docs | same | "any update acquires a row-level lock on the whole row"; "limiting JSON documents to a manageable size" |
| Update writes new version | DOCS routine-vacuuming.html | UPDATE leaves old version (MVCC) |

## pg-015 Logical replication / CDC
| Claim | URL | Supporting phrase |
|---|---|---|
| Publish/subscribe; replica identity usually PK; cross-version | DOCS logical-replication.html | "publish and subscribe model"; "replication identity (usually a primary key)"; "Replicating between different major versions" |
| DDL, sequences, large objects not replicated | DOCS logical-replication-restrictions.html | "database schema and DDL commands are not replicated"; "Incremental sequence changes are not replicated"; "Large objects ... are not replicated" |
| Decoding definition | DOCS logicaldecoding-explanation.html | "extracting all persistent changes to a database's tables into a coherent, easy to understand format" |
| Slots retain WAL/catalog rows; crash-safe; shutdown risk; drop unused | same | "neither required WAL nor required rows from the system catalogs can be removed"; "crash-safe"; "could cause the database to shut down to prevent transaction ID wraparound"; "should be dropped" |

## pg-016 OpenAI architecture
| Claim | URL | Supporting phrase |
|---|---|---|
| Jan 2026, 800M users | OAI | published January 22, 2026 |
| Single unsharded Azure primary; ~50 replicas multi-region | OAI | "a single primary"; "nearly 50 read replicas spread over multiple regions" |
| Millions QPS; 10x growth | OAI | "millions of queries per second"; "grown by more than 10x" |
| p99 low double-digit ms; five nines | OAI | "low double-digit millisecond p99 client-side latency and five-nines availability" |
| Cosmos DB migration; no new tables; replicas for reads | OAI | write migration to Azure Cosmos DB; new tables barred; read offloading |
| Cascading replication testing, >100 replicas | OAI | "potentially over a hundred replicas" |

## pg-017 OpenAI guardrails
| Claim | URL | Supporting phrase |
|---|---|---|
| Upstream triggers: cache failure, 12-table join, write storms, retries | OAI | SEV causes; "12 tables" join |
| Cache leasing; rate limits 4 layers; idle-in-transaction timeout | OAI | cache locking and leasing; app/pooler/proxy/query rate limiting; idle_in_transaction_session_timeout |
| 5 s schema timeout; no rewrites; priority tiers | OAI | "strict 5-second timeout"; table rewrites avoided; low/high priority instances |
| ImageGen 10x writes, only SEV-0 | OAI | "only one SEV-0 PostgreSQL incident"; write traffic rose more than 10x |
| ORM digest blocking; backfills > week | OAI | block query digests; backfills can take over a week |

## pg-018 Notion
URL: https://www.notion.com/blog/sharding-postgres-at-notion (2021-10-06)
| Claim | Supporting phrase |
|---|---|
| Autovacuum stalling; TXID wraparound fear | autovacuum stalling; wraparound would halt writes |
| Workspace ID key | each block belongs to exactly one workspace |
| 480 logical shards = schemas, 32 DBs, 15 each | 480 logical shards across 32 physical databases, 15 per DB |
| 480 divisors; 32->40->48; 512 doubling | many factors; power of two forces doubling |
| Double writes via audit log; ~3-day backfill; dark reads; reverse audit log unused | migration section |

## pg-019 Figma
URL: https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/ (2024-03-14)
| Claim | Supporting phrase |
|---|---|
| ~100x since 2020 | "almost 100x since 2020" |
| Dozen vertical partitions; tables several TB, billions rows; vacuum; RDS IOPS | vertical partitioning section |
| Evaluated CockroachDB, TiDB, Spanner, Vitess | alternatives considered |
| DBProxy in Go; colos; logical sharding via views | DBProxy / colos sections |
| No atomic cross-shard txns; hashed keys | trade-offs |
| Sept 2023, ~9 months, ~10 s partial availability | results |

## pg-020 Zerodha
URL: https://zerodha.tech/blog/working-with-postgresql/ (2021-04-22)
| Claim | Supporting phrase |
|---|---|
| Hundreds of billions rows; ~20 TB, four shards | "hundreds of billions of rows"; "close to 20 TB, across four sharded nodes" |
| ~99% writes at night EOD | about 99% of writes during EOD |
| Denormalize, drop FKs, autovacuum off, cron VACUUM ANALYZE | schema + vacuuming sections |
| postgres_fdw over Citus (hundreds of queries) | sharding section |
| Current FY on primary | primary holds current financial year |
| Cache DB table per result; dropped nightly; fsync off | sql-jobber section |
| work_mem ~600 MB vs 4 MB | tuning section |

## Dropped / not used
- Xata lock-queue post: publication date not verifiable; replaced by GoCardless + docs.
- max_standby_streaming_delay 30 s default, max_slot_wal_keep_size: not confirmed on fetched pages.
- Andres Freund connection-scalability numbers: not fetched, not used.
- Instagram / GitLab cases: not researched; no claims used.
- Zerodha 7M-table / Postgres 16 upgrade figures: only from secondary pages, not used.
