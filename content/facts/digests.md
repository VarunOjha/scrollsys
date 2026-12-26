# Facts: digests deck (checked 2026-12-26)

All pages fetched 2026-12-26. Supporting phrases are quoted or closely paraphrased from the page.
Dropped (could not fetch, Medium returned 403 / timeout): Airbnb "Avoiding Double Payments in a Distributed Payments System" (medium.com/airbnb-engineering), Instagram "Sharding & IDs at Instagram" (instagram-engineering.com). Replaced with dg-002 (Zerodha) and dg-008 (Zomato).

| id | source URL | published |
|---|---|---|
| dg-001 | https://zerodha.tech/blog/working-with-postgresql/ | 22 Apr 2021 |
| dg-002 | https://zerodha.tech/blog/scaling-with-common-sense/ | 14 Jun 2020 |
| dg-003 | https://zerodha.tech/blog/1-5-million-pdfs-in-25-minutes/ | 14 Feb 2024 |
| dg-004 | https://zerodha.tech/blog/high-performance-distributed-blob-storage/ | 19 Nov 2026 |
| dg-005 | https://www.zomato.com/blog/switching-from-tidb-to-dynamodb | January 11, 2024 |
| dg-006 | https://www.zomato.com/blog/a-tale-of-scale-behind-the-scenes-at-zomato-tech-for-nye-2023 | February 29, 2024 |
| dg-007 | https://www.zomato.com/blog/when-the-order-must-ring-building-a-real-time-mqtt-channel-for-restaurant-partners | December 7, 2026 |
| dg-008 | https://www.zomato.com/blog/building-a-cost-effective-logging-platform-using-clickhouse-for-petabyte-scale | July 20, 2023 |
| dg-009 | https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/ | March 14, 2024 |
| dg-010 | https://www.notion.com/blog/sharding-postgres-at-notion | October 6, 2021 |
| dg-011 | https://discord.com/blog/how-discord-stores-trillions-of-messages | March 6, 2023 |
| dg-012 | https://stripe.com/blog/idempotency | February 22, 2017 |

## dg-001 Zerodha Postgres
| claim | supporting phrase |
|---|---|
| hundreds of billions of rows, ~20 TB, four nodes | "hundreds of billions of rows ... currently close to 20 TB, across four sharded nodes" |
| 99% of writes at night EOD | "99% of the writes happen at night, when our daily “EOD” (End Of Day) processes" |
| denormalized, dropped FKs | "we denormalized most of our data" / "eventually dropped foreign keys ... during EOD bulk imports" |
| monthly partitions | section on partitioning: monthly chosen since reports mostly span a month |
| Citus rejected (rewrite hundreds of queries); postgres_fdw chosen | sharding section, citus_data vs postgres_fdw |
| under two hours, no schema changes | "less than two hours"; "We sharded our 20TB DB in two hours with zero changes to our schemas." |
| autovacuum off, nightly VACUUM ANALYZE; work_mem ~600 MB | vacuuming and tuning sections |
| hot cache: tens of millions of tables daily, dropped nightly | "our cache DB ends up with tens of millions of tables at the end of every day" / "drop the cache DB and recreate it every night" |
| fdw limits | network transfer slows large aggregations; no cross-node parallelism |

## dg-002 Kite caching
| claim | supporting phrase |
|---|---|
| all Kite data from hot Redis | "Every bit of data that is shown on Kite ... comes from a “hot” Redis cache. Orders, positions, portfolio" |
| O(1) lookup, bytes to HTTP, no serialization | "does an O(1) lookup ... dumps the bytes to the HTTP connection. There is no computational logic or JSON serialisation" |
| one day's data, few hundred GB | "only has to display data for the particular trading day" / "a few hundred GBs worth of byte blobs" |
| async filler; persistence off | "independent asynchronous service" / "Disk persistence is turned off" |
| ETags per user per resource, 304, terabytes | "Redis map that maintains the E-Tags per user per resource" / "saves us terabytes of bandwidth every month" |
| database bottleneck | "5. The bottleneck is almost always the database." |

## dg-003 PDFs
| claim | supporting phrase |
|---|---|
| 1.5M+ users/day trade; signed PDF each | "1.5+ million users have been executing stock and derivative transactions" |
| old: 7-8 hours, single server | "the entire process took between 7 to 8 hours" / "large single, vertically scaled server" |
| chained jobs, Go, Redis state | Tasqueue chain generate_pdf/sign_pdf/email; "global job states are stored in a Redis instance" |
| Chrome -> LaTeX -> Typst; 2000 pages 18 min -> ~1 min | "A 2000-page contract note takes approximately 1 minute to compile with Typst ... lualatex’s 18 minutes" |
| ksuid shared prefix -> one partition; 10 fixed prefixes | "bulk of our requests were being directed to the same partition, 2CTgQ" / "evenly distributed across these 10 fixed partition keys" |
| EFS op limit; S3 cheaper | EFS "35k ops/sec" limit; "opted to store our files on S3" |
| Nomad cluster every midnight | "provision a fresh Nomad cluster ... every midnight" |
| ~25 minutes | "1.5+ million PDF contract notes in about 25 minutes" |

## dg-004 Blobasaur
| claim | supporting phrase |
|---|---|
| blobs few KB to several MB | "opaque blobs (mostly JSON) ranging from a few kilobytes to several megabytes" |
| writes ~50% | "writes make up roughly 50% of our production traffic" |
| SSDB unmaintained, 1 MB cap | "SSDB became unmaintained" / "forcing us to cap blob sizes at 1 MB" |
| Rust, Redis protocol, SQLite | "open source sharded blob server written in Rust that speaks the Redis protocol and uses SQLite" |
| consistent hashing; per-shard writer group commit | "multi-probe consistent hashing" / "single BEGIN IMMEDIATE ... COMMIT transaction" |
| 16 shards 3.3x writes | "With 16 shards, write throughput increases 3.3x" |
| relaxed durability | "Relaxed durability is acceptable: This store holds non-critical UI and workspace preferences" |
| zstd 63.6 KiB -> 5.5 KiB | compression table "63.6 KiB 5.5 KiB about 11x" |
| rejected options | ScyllaDB, PostgreSQL BYTEA, SeaweedFS, S3/MinIO listed with reasons |

## dg-005 Zomato billing
| claim | supporting phrase |
|---|---|
| ledgers/payouts, verticals, ~10M events/day | "processes around 10 million events on a typical day"; Food delivery, Dining Out, Blinkit and Hyperpure |
| 5 -> 25 nodes; overprovision for peaks | "expanded our cluster size from 5 nodes to 25 nodes" / "manually scaled up and kept overprovisioned" |
| bigger node became write primary | "designated node becoming the primary for write operations, leading to higher CPU usage" |
| single table, adjacency list | "unified DynamoDB table using the adjacency list design pattern" |
| PK = merchant ID + payout cycle + vertical | "combining the merchant ID, payout cycle, and business vertical" |
| GSI division number | "<index-key>_<division-number>" |
| dual write, zero downtime | "zero downtime ... dual write, replication, data synchronization" |
| 2,000 -> 8,000 RPM; 90% response time; 50% cost | "throughput of only 2,000 requests per minute" / "increased to 8,000 RPM" / "average decrease of 90% in microservice response time" / "monthly expenses saw a notable 50% reduction" |
| Kafka | "asynchronous messaging approach using Kafka" |

## dg-006 Zomato NYE 2023
| claim | supporting phrase |
|---|---|
| 8,400 orders/min; 80.92M RPM | "order rate skyrocketed to 8400 orders per minute" / "peak of 80.92 million requests per minute" |
| 14,000 min benchmarking, 100+ services, 50M RPM | "14,000 minutes of benchmarking across over 100 services, achieving a peak throughput of 50 million requests per minute" |
| auto-abort on critical alerts; read-only/safe writes; isolation; gradual load | benchmarking approach list |
| chaos: upstream latency, kill switches, cache misses | chaos-testing list |
| 11,000 EC2 | "spanning across 11,000 EC2 instances" |
| ElastiCache 35 TB, 1B GET/min | "35 TB in memory" / "1 billion GET operations" |
| Kafka 450M+/min; RDS 610k selects/s | "450+ million messages per minute" / "610k select queries and 16,000 write transactions per second" |

## dg-007 Zomato MQTT
| claim | supporting phrase |
|---|---|
| sockets reach only live connections | "a socket push reaches a device only if its connection is live at that instant" |
| EMQX, additive to push | "The broker is EMQX"; "MQTT is additive to push" |
| backend provisions session; no app release | "shipped as a server change. None needed an app release." |
| per-user -> per-device topics | "moved order events from a topic per user to a topic per device" |
| multiplier 1.5 -> 10; 57M -> 19M connects | "We raised the multiplier to 10 ... from roughly 57 million a day to roughly 19 million" |
| 0.7% vs 23.4% | "MQTT missed 0.7% against 23.4% for sockets" (17 Nov 2026, 1.23M Android orders) |
| 3s shared deadline -> 5s per publish | "one overall deadline of 3 seconds" / "Each publish now gets its own budget of 5 seconds" |
| JWT bound to client, exact topics | authentication section |
| web 7.7% | "MQTT misses 7.7% of orders on web" |

## dg-008 Zomato LogStore
| claim | supporting phrase |
|---|---|
| 150M logs/min, 50 TB/day | "maximum production rate of 150 million logs per minute ... over 50 TB of uncompressed logs per day" |
| Elasticsearch costly, overprovisioned | "self-hosted Elasticsearch ... over-provision our clusters" |
| Go workers, 20,000 per table, 5 s lag | "grouped up to 20,000 messages per table, ensuring a maximum lag of 5 seconds" |
| native format 1.8x | "speed boost of approximately 1.8 times compared to using HTTP" |
| map column for unmatched fields | "all unmatched columns are dumped into a map<String, String> column" |
| tokenbf_v1 bloom filter | secondary indexes / bloom filter sections |
| no replication (S3, EBS backup) | "We opted out of replication ... data is already persistent on S3 and the attached EBS is being backed up" |
| cold tier 24h, delete 3 months | "cold tier from the hot tier after every 24 hours ... delete the data after 3 months" |
| >$1M/yr | "potential to save more than a million dollars* per year*" |

## dg-009 Figma
| claim | supporting phrase |
|---|---|
| ~100x since 2020; dozen vertical partitions | "grown almost 100x since 2020" / "a dozen vertically partitioned databases" |
| evaluated CockroachDB, TiDB, Spanner, Vitess | "we explored CockroachDB, TiDB, Spanner, and Vitess" |
| colos | "colocations (which we affectionately call “colos”)" |
| hash of shard key | "we decided to use the hash of the sharding key for routing" / range scans less efficient |
| views for logical sharding | "we chose to represent our shards with Postgres views" |
| DBProxy (Go) | "we built out a new golang service, DBProxy" |
| Sept 2023, ten seconds partial availability | "first horizontally sharded table in September 2023 ... only ten seconds of partial availability on database primaries" |
| scatter-gather cost | "each scatter-gather contributes the same amount of load as it would if the database was unsharded" |

## dg-010 Notion
| claim | supporting phrase |
|---|---|
| mid-2020; VACUUM stalling; TXID wraparound | "By mid-2020" / "VACUUM process began to stall consistently" / "transaction ID (TXID) wraparound" |
| workspace ID partition key | "Partition block data by workspace ID" |
| 480 logical shards / 32 DBs / schema | "480 logical shards evenly distributed across 32 physical databases"; "Logical shard, represented as a Postgres schema (15 per database, 480 total)" |
| 480 many factors; 32 -> 40 -> 48 | "scale from 32 to 40 to 48 hosts" |
| 500 GB/table, 10 TB/db | "upper bound of 500 GB per table and 10 TB per physical database" |
| audit log over logical replication | "We chose the audit log strategy over logical replication" |
| ~3 days backfill | "our final script took around three days" |
| dark reads | "“Dark” reads" section |
| five minutes downtime | "took Notion down for five minutes of scheduled maintenance" |
| shard earlier | "Shard earlier." |

## dg-011 Discord
| claim | supporting phrase |
|---|---|
| partition by channel + bucket | "We partition our messages by the channel they’re sent in, along with a bucket" |
| 177 nodes early 2022 | "At the beginning of 2022, it had 177 nodes with trillions of messages" |
| hot partitions, quorum | "Since we perform reads and writes with quorum consistency level, all queries to the nodes that serve the hot partition suffer" |
| Rust data services, request coalescing | "The big feature our data services provide is request coalescing" |
| consistent hash on channel ID | "consistent hash-based routing ... For messages, this is a channel ID" |
| 3 months -> 9 days | "estimated time to completion: three months" / "new estimate: nine days!" |
| 3.2M msgs/s; tombstones | "up to 3.2 million per second" / "gigantic ranges of tombstones" |
| 72 nodes; p99 40-125 -> 15 ms; insert 5-70 -> 5 ms | "177 Cassandra nodes to just 72 ScyllaDB nodes" / p99 figures |

## dg-012 Stripe
| claim | supporting phrase |
|---|---|
| three failure modes | "initial connection could fail" / "fail midway" / "succeed, but the connection break" |
| idempotency key, unique ID per operation | "a client generates a unique ID to identify just that operation" |
| Idempotency-Key header on POST | "implements idempotency keys on mutating endpoints (i.e. anything under POST)" |
| cached result returned | "the server simply replies with a cached result of the successful operation" |
| PUT/DELETE idempotent | "the PUT and DELETE verbs are idempotent" |
| backoff 2^n, jitter, thundering herd | "waits proportionally to 2^n" / "random “jitter”" / "thundering herd problem" |
| Ruby library | "The Stripe Ruby library retries on failure automatically with an idempotency key" |
