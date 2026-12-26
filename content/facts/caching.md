# Facts: caching deck (checked 2026-12-26)

Source keys used below:

| Key | URL |
|---|---|
| FB | https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf (Scaling Memcache at Facebook, NSDI 2013) |
| META | https://engineering.fb.com/2022/06/08/core-infra/cache-made-consistent/ (Lu Pan, 2022-06-08) |
| AWSB | https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies (Jas Chhabra, 2019-12-05; old aws.amazon.com/builders-library URL 301s here) |
| AWS-STRAT | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html |
| AWS-PE | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/PerformanceEfficiencyPillar.html |
| AWS-JIT | https://web.archive.org/web/20240105020906/https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/cache-validity.html (live URL now 301s to AWS-STRAT; whitepaper published 2021-03-08) |
| ORA | https://docs.oracle.com/en/middleware/standalone/coherence/14.1.1.2206/develop-applications/caching-data-sources.html |
| MC | https://docs.memcached.org/userguide/usecases/ |
| XF | https://cseweb.ucsd.edu/~avattani/papers/cache_stampede.pdf (Vattani, Chierichetti, Lowenstein, PVLDB 8(8), 2015) |
| R-EVICT | https://redis.io/docs/latest/develop/reference/eviction/ |
| R-PERS | https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/ |
| CF-KEY | https://developers.cloudflare.com/cache/how-to/cache-keys/ |
| CF-CC | https://developers.cloudflare.com/cache/concepts/cache-control/ |
| ZT-SCALE | https://zerodha.tech/blog/scaling-with-common-sense/ (Kailash Nadh, 2020-06-14) |
| ZT-PG | https://zerodha.tech/blog/working-with-postgresql/ (2021-04-22) |

## ca-001 Cache patterns
| Claim | Source | Supporting phrase |
|---|---|---|
| Lazy loading: app reads DB on miss and writes cache | AWS-STRAT | "Your application next writes the data received from the store to the cache." |
| Miss = three trips | AWS-STRAT | "Each cache miss results in three trips" |
| Lazy loading → stale data | AWS-STRAT | "data in the cache can become stale" |
| Node failure not fatal, higher latency | AWS-STRAT | "Node failures aren't fatal for your application" / "with increased latency" |
| Write-through: two trips per write | AWS-STRAT | "Every write involves two trips" |
| Write-through: new node missing data; churn | AWS-STRAT | "If you spin up a new node... there is missing data" / "Cache churn. Most data is never read" |
| Combine with lazy loading + TTL | AWS-STRAT | "minimize this by implementing lazy loading with write-through"; "Adding TTL" |
| Read-through: cache delegates miss load | ORA | "Coherence automatically delegates to the CacheStore and asks it to load X" |
| Write-behind: async after delay, coalescing | ORA | "asynchronously written to the data source after a configured delay"; "coalesced and only written once" |
| Never lags > delay | ORA | "never lags behind the cache by more than the write-behind delay" |
| Cache becomes system of record; cluster-durable | ORA | "write-behind effectively makes the cache the system-of-record"; "cluster-durable (rather than disk-durable)" |
| DB writes must never fail or rollbacks handled | ORA | "the database transactions must never fail; if this cannot be guaranteed, then rollbacks must be accommodated" |

## ca-002 Invalidation
| Claim | Source | Supporting phrase |
|---|---|---|
| Demand-filled look-aside; write DB then delete | FB §2 | "we use memcache as a demand-filled look-aside cache"; "issues SQL statements to the database and then sends a delete request" |
| Delete because idempotent | FB §2 | "We choose to delete cached data instead of updating it because deletes are idempotent." |
| Concurrent sets reordered → stale | FB §3.2.1 | "This can occur when concurrent updates to memcache get reordered." |
| Not authoritative; deleting/evicting is safe | FB §2, §5 | "Memcache is not the authoritative source of the data"; "deleting or evicting keys is always a safe action" |
| Version key namespace; increment to invalidate | MC | "set up a tertiary key with a version number inside it"; "Invalidating the namespace simply requires editing that key" |
| Old keys fall off LRU | MC | "they will eventually fall off the end of the LRU and be reclaimed" |
| Extra round trip | MC | "You end up doing an extra round trip to memcached to figure the namespace" |

## ca-003 Fill race
| Claim | Source | Supporting phrase |
|---|---|---|
| x=42 fill vs x=43 mutation; invalidation arrives first; 42 stays | META | "before the reply “x=42” reaches the cache host, someone mutates x to 43"; "“x=42” in the cache indefinitely" |
| Older data must never overwrite newer | META | "older data should never overwrite newer data" |
| Lease = 64-bit token bound to key; delete invalidates | FB §3.2.1 | "The lease is a 64-bit token bound to the specific key"; "memcached has invalidated the lease token due to receiving a delete request" |
| LL/SC analogy | FB §3.2.1 | "similar to how load-link/store-conditional operates" |
| Six nines → ten nines | META | "from 99.9999 percent (six nines) to 99.99999999 percent (10 nines)" |
| <1 in 10 billion inconsistent after 5 min | META | "Less than 1 out of 10 billion cache writes would be inconsistent in TAO after five minutes." |
| Polaris receives invalidations, checks replicas | META | "pretends to be a cache server and receives cache invalidation events" |

## ca-004 Thundering herd
| Claim | Source | Supporting phrase |
|---|---|---|
| Herd definition | FB §3.2.1 | "A thundering herd happens when a specific key undergoes heavy read and write activity." |
| One token per key every 10 s | FB §3.2.1 | "return a token only once every 10 seconds per key" |
| Others told to wait; set within ms | FB §3.2.1 | "special notification telling the client to wait a short amount of time"; "within a few milliseconds" |
| One week; 17K/s → 1.3K/s | FB §3.2.1 | "for one week"; "peak database query rate of 17K/s. With leases, the peak database query rate was 1.3K/s" |
| Provision for peak | FB §3.2.1 | "we provision our databases based on peak load" |
| Stale values option | FB §3.2.1 | "A get request can return a lease token or data that is marked as stale." |
| Gutter ~1%; 10–25% failures → hits | FB §3.3 | "Gutter accounts for approximately 1% of the memcached servers"; "converts 10%–25% of failures into hits each day" |
| Request coalescing | AWSB | "only one pending request is out for uncached resources" |
| Cap downstream rate in outage | AWSB | "cap the maximum rate of requests sent to the downstream service" |

## ca-005 Stampede
| Claim | Source | Supporting phrase |
|---|---|---|
| 10 req/s × 3 s rebuild = 30 recomputes | XF §1 | "accessed 10 times per second, and the recomputation of the item takes 3 seconds, then 30 requests will recompute the item" |
| Locking downsides | XF §1 | "doubling the number of write operations"; "tuning a time-to-live for the lock"; "this approach is not fault-tolerant" |
| XFetch condition | XF Fig. 3 | "if !value or Time() − ∆β log(rand()) ≥ expiry then" (∆ = measured recompute time stored with value) |
| β defaults to 1; raise for more protection | XF Fig. 3 | "The parameter β defaults to 1"; "It can be increased for even better guarantees" |
| Optimal | XF abstract/§3 | "Our algorithms are theoretically optimal"; "Exponential distribution is optimal in the full range of λ" |
| Venue/date | XF p.1 | "Proceedings of the VLDB Endowment, Vol. 8, No. 8"; "2150-8097/15/04" |
| TTL jitter; less DB load and cache CPU | AWS-JIT | "add some time jitter to your TTLs"; "reduce the pressure on your backend database and also reduce the CPU use on your cache engine" |

## ca-006 McSqueal
| Claim | Source | Supporting phrase |
|---|---|---|
| SQL amended with keys to invalidate after commit | FB §4.1 | "SQL statements that modify authoritative state are amended to include memcache keys that need to be invalidated once the transaction commits" |
| mcsqueal on every DB, broadcasts to all frontend clusters in region | FB §4.1 | "We deploy invalidation daemons (named mcsqueal) on every database"; "broadcasts these deletes to the memcache deployment in every frontend cluster in that region" |
| 4% of deletes invalidate | FB §4.1 | "only 4% of all deletes issued result in the actual invalidation of cached data" |
| 18× batching | FB §4.1 | "The batching results in an 18× improvement in the median number of deletes per packet." |
| Web-server broadcast problems; replay | FB §4.1 | "less effective at batching"; "rolling restart"; "allows mcsqueal to simply replay invalidations that may have been lost or misrouted" |
| Remote markers | FB §5 | "sets a remote marker rk in the region"; "direct its query to the master or local region"; "trade additional latency when there is a cache miss, for a decreased probability of reading stale data" |
| Shared channel with replication | FB §5 | "sharing the same channel of communication for the delete stream as the database replication" |

## ca-007 Hot keys
| Claim | Source | Supporting phrase |
|---|---|---|
| One key = 20% of server's requests; rehash risks overload | FB §3.3 | "a single key can account for 20% of a server's requests. The server that becomes responsible for this hot key might also become overloaded" |
| 100 items, 500k req/s, split → both 1M; replicate → 500k | FB §3.2.3 | "holding 100 items and capable of responding to 500k requests per second"; "both servers still have to process 1M requests per second"; "reduces the load per server to 500k" |
| Replica by client IP; invalidations to all replicas | FB §3.2.3 | "Each client chooses replicas based on its own IP address"; "requires delivering invalidations to all replicas" |
| ElastiCache: replicate hot keys, client writes all | AWS-PE PE2 | "Consider replicating hot keys across multiple nodes"; "requires the client to write to multiple primary nodes" |
| --hotkeys with LFU | AWS-PE PE2 | "detect hot keys using valkey-cli --hotkeys if an LFU max-memory policy is in place" |
| Large collections on one node | AWS-PE PE2 | "stored in single Keys, which reside on a single node"; "spread out data access across many discrete Keys" |

## ca-008 Eviction
| Claim | Source | Supporting phrase |
|---|---|---|
| Not true LRU because memory | R-EVICT | "The reason Redis does not use a true LRU implementation is because it costs more memory." |
| Samples, evicts longest idle | R-EVICT | "samples a small number of keys at random and then evicts the ones with the longest time since last access" |
| Default 5 samples; pool since 3.0 | R-EVICT | "maxmemory-samples 5"; "From Redis 3.0 onwards, the algorithm also tracks a pool of good candidates" |
| 10 samples ≈ true LRU, more CPU | R-EVICT | "raise the sample size to 10 at the cost of some additional CPU usage to closely approximate true LRU" |
| LFU since 4.0, Morris counter, ~1M saturation, 1-minute decay | R-EVICT | "Starting with Redis 4.0"; "Morris counter"; "Saturate the counter at, around, one million requests"; "Decay the counter every one minute" |
| noeviction errors on writes | R-EVICT | "the server will return an error when you try to execute commands that cache new data" |
| allkeys-lru good default | R-EVICT | "allkeys-lru is a good default option" |
| volatile-* like noeviction without TTLs | R-EVICT | "The volatile-xxx policies behave like noeviction if no keys have an associated expiration." |
| ElastiCache default volatile-lru | AWS-PE PE5 | "The default policy volatile-lru" |

## ca-009 Persistence
| Claim | Source | Supporting phrase |
|---|---|---|
| RDB / AOF / none / both | R-PERS | "RDB (Redis Database)"; "AOF (Append Only File)"; "No persistence"; "RDB + AOF" |
| None used for caching | R-PERS | "This is sometimes used when caching." |
| RDB every ≥5 min, lose minutes | R-PERS | "you'll usually create an RDB snapshot every five minutes or more"; "be prepared to lose the latest minutes of data" |
| Fork can pause up to a second | R-PERS | "may result in Redis stopping serving clients for some milliseconds or even for one second" |
| everysec default, lose 1 s | R-PERS | "The suggested (and default) policy is to fsync every second"; "you may lose 1 second of data" |
| always slow; no ≈ 30 s Linux | R-PERS | "Very very slow, very safe"; "Normally Linux will flush data every 30 seconds" |
| Both for PostgreSQL-like safety | R-PERS | "you should use both persistence methods is if you want a degree of data safety comparable to what PostgreSQL can provide" |
| AOF bigger; RDB faster restarts; AOF loaded when both | R-PERS | "AOF files are usually bigger"; "RDB allows faster restarts with big datasets"; "the AOF file will be used to reconstruct" |
| Cache entries are copies, safe to evict | R-EVICT | "Since cache entries are copies of persistently-stored data, it is usually safe to evict them" |

## ca-010 CDN caching
| Claim | Source | Supporting phrase |
|---|---|---|
| Default key: full URL incl. query string + Origin header etc. | CF-KEY | "Full URL: scheme, host, and URI with query string"; "Origin header sent by client (for CORS support)" |
| More key fields → lower hit rate / fragmentation | CF-KEY | "they may reduce your cache hit rate and result in cache sharding" |
| Ignore query string | CF-KEY | "the query string in the URI that is no longer included" |
| Plan availability | CF-KEY | query string/headers/cookie/host/user options Enterprise-only; ignore/sort query string on all plans |
| SWR async, UPDATING | CF-CC | "stale-while-revalidate is now fully asynchronous"; "immediately receives stale content with an UPDATING status" |
| stale-if-error on 5xx only | CF-CC | "triggers when your origin returns a 5xx status code" (404 not an error) |
| s-maxage overrides max-age; disables SWR | CF-CC | "overrides" max-age in shared caches; s-maxage disables stale-while-revalidate |

## ca-011 Negative caching
| Claim | Source | Supporting phrase |
|---|---|---|
| Negative cache with distinct TTL | AWSB | "consider maintaining a negative cache with a distinct TTL" |
| Something in cache on errors | AWSB | "it is important that we ensure something is in the cache in error cases" |
| Real failures from not caching negatives | AWSB | "a failure to cache negative responses led to increased failure rates and faults" |
| Soft/hard TTL | AWSB | "use two TTLs: a soft TTL and a hard TTL"; "the existing cache data will continue to be used until the hard TTL is reached" |
| Stale vs errors | AWSB | "evaluating when it is better for clients to see stale data versus errors" |
| Addicted / modal behavior | AWSB | "a service that has become addicted to its cache"; "An unanticipated shift in the distribution of this modal behavior can potentially lead to disaster." |

## ca-012 Zerodha Kite
| Claim | Source | Supporting phrase |
|---|---|---|
| All Kite data from hot Redis | ZT-SCALE §10 | "Every bit of data that is shown on Kite... comes from a "hot" Redis cache. Orders, positions, portfolio, absolutely everything." |
| O(1) lookup, bytes to HTTP, no serialisation | ZT-SCALE §10 | "does an O(1) lookup from an in-memory Redis instance, reads bytes, and dumps the bytes to the HTTP connection"; "no computational logic or JSON serialisation" |
| Async filler service | ZT-SCALE §10 | "the responsibility of an independent asynchronous service elsewhere" |
| Persistence off; 2X RAM; multiple instances | ZT-SCALE §10 | "Disk persistence is turned off on these cache instances"; "not to expend 2X RAM for persisting"; "running multiple independent instances provide high availability" |
| Millions of users, few hundred GB | ZT-SCALE §10 | "data for millions of users, kept in memory as a few hundred GBs" |
| In-process map for rarely changing 100K rows | ZT-SCALE §10.2 | "read the entire 100K rows from the database and put them in an in-memory map" |
| E-Tags / 304; Redis map per user per resource | ZT-SCALE §10.3 | "We send an E-Tag with all the HTTP API responses on Kite"; "a Redis map that maintains the E-Tags per user per resource"; "deleted when the cache becomes invalid, forcing a full HTTP 200" |
| Console Postgres hot cache, dropped nightly | ZT-PG | "another dedicated Postgres instance as a hot cache"; "We simply drop the cache DB and recreate it every night" |
| External + in-memory fallback | AWSB | "use the external cache in conjunction with an in-memory cache that we can fall back to" |

## Dropped / not used
- Zomato: no verifiable caching post on blog.zomato.com; only a 2016 Medium post on moving the feed off Redis (not about caching) and third-party slides. Dropped.
- Instagram "Thundering Herds & Promises" (2019): site did not respond; not used.
- Source `date` "2026" = living docs with no publication date, accessed 2026-12-26.
