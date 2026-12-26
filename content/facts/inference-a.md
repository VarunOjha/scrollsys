# Facts: inference deck, part A (inf-001 … inf-015)

Checked 2026-12-26. Each claim, its URL, and the phrase found on the page. "Derived" means arithmetic from sourced values.

| Key | URL |
|---|---|
| DBX | https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices (2023-10-12) |
| NV | https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/ (2023-11-17) |
| SPLIT | https://arxiv.org/abs/2311.18677 |
| OAI | https://developers.openai.com/api/docs/guides/streaming-responses |
| L31 | https://huggingface.co/unsloth/Meta-Llama-3.1-8B-Instruct/raw/main/config.json (ungated mirror of meta-llama config) |
| VPAPER | https://arxiv.org/abs/2309.06180 |
| VBLOG | https://vllm.ai/blog/2023-06-20-vllm (2023-06-20) |
| ORCA | https://www.usenix.org/conference/osdi22/presentation/yu |
| ANY | https://www.anyscale.com/blog/continuous-batching-llm-inference (2023-06-22) |
| SGL | https://arxiv.org/abs/2312.07104 |
| LMSYS | https://lmsys.org/blog/2024-01-17-sglang/ (2024-01-17) |
| VAPC | https://docs.vllm.ai/en/latest/design/prefix_caching.html |
| SARATHI | https://arxiv.org/abs/2403.02310 |
| VOPT | https://docs.vllm.ai/en/latest/configuration/optimization.html |
| DIST | https://arxiv.org/abs/2401.09670 |
| GQA | https://arxiv.org/abs/2305.13245 |
| DSV2 | https://arxiv.org/abs/2405.04434 |
| VFP8 | https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache.html |
| LMC | https://arxiv.org/abs/2510.09665 |
| CAI | https://blog.character.ai/optimizing-ai-inference-at-character-ai (2024-06-20) |
| MIX | https://arxiv.org/abs/2409.15012 (HTML v1 read) |

## inf-001 Prefill vs decode
| Claim | Src | Supporting phrase |
|---|---|---|
| Prefill processes prompt tokens in parallel | DBX | "the tokens in the input prompt are processed in parallel" |
| Prefill saturates GPU | NV | "effectively saturates GPU utilization" |
| Decode memory-bound, transfer dominates | NV / DBX | "a memory-bound operation"; "subsequent decoding is memory-bound operation" |
| Compute- vs memory-intensive phases; separate machines | SPLIT | "a compute-intensive prompt computation, and a memory-intensive token generation"; "splitting the two phases ... on to separate machines" |

## inf-002 TTFT / TPOT
| Claim | Src | Phrase |
|---|---|---|
| TTFT definition | DBX | "How quickly users start seeing the model's output after entering their query" |
| TPOT definition | DBX | "Time to generate an output token for each user" |
| Latency formula | DBX | "latency = (TTFT) + (TPOT) * (the number of tokens to be generated)" |
| Throughput definition | DBX | "number of output tokens per second an inference server can generate across all users and requests" |
| SSE streaming, stream=true, typed events | OAI | "HTTP streaming (`stream=true`) over server-sent events (SSE)"; events like response.output_text.delta |

## inf-003 KV cache size
| Claim | Src | Phrase / note |
|---|---|---|
| Per-token formula, factor 2 = K and V | NV | "Size of KV cache per token in bytes = 2 * (num_layers) * (num_heads * dim_head) * precision_in_bytes" (we use kv_heads, per GQA) |
| Llama 3.1 8B: 32 layers, 8 KV heads, head_dim 128, bf16, 131072 max positions | L31 | num_hidden_layers 32, num_key_value_heads 8, head_dim 128, torch_dtype bfloat16, max_position_embeddings 131072 |
| 131,072 B = 128 KiB/token; 8K → 1 GiB; 128K → 16 GiB | Derived | 2×32×8×128×2 |
| Llama 2 7B, 4096 tokens ≈ 2 GB | NV | "1 * 4096 * 2 * 32 * 4096 * 2 bytes, which is ~2 GB" |
| Cache grows with batch | DBX | "a large batch means larger KV cache size" |

## inf-004 PagedAttention
| Claim | Src | Phrase |
|---|---|---|
| 60–80% waste in existing systems | VBLOG | "waste 60% – 80% of memory due to fragmentation and over-reservation" |
| <4% waste | VBLOG | "a mere waste of under 4%" |
| Blocks/pages analogy, block table, allocate as generated | VBLOG | blocks↔pages, tokens↔bytes, sequences↔processes; block table |
| Copy-on-write sharing, up to 55% | VBLOG | "Copy-on-Write"; memory for parallel sampling cut up to 55% |
| 2–4× vs FasterTransformer, Orca, same latency; SOSP 2023 | VPAPER | "improves the throughput of popular LLMs by 2-4×"; comments "SOSP 2023" |
| 24× HF, 3.5× TGI | VBLOG | "up to 24x higher throughput compared to HF and up to 3.5x higher throughput than TGI" |

## inf-005 Continuous batching
| Claim | Src | Phrase |
|---|---|---|
| Iteration-level scheduling, selective batching, OSDI 2022 | ORCA | scheduler runs one iteration per step; batching applied to "a selected set of operations" |
| 36.9× vs FasterTransformer, GPT-3 175B, same latency | ORCA | page prints "36:9×" (typo for 36.9×) |
| 8× from continuous batching; 23× with vLLM | ANY | "Up to 23x throughput improvement using continuous batching"; 8x over naive |
| OPT-13B, A100 40GB, simulated | ANY | benchmark setup |
| p50 latency improves; advantage shrinks near saturation | ANY | "Continuous batching systems improve median latency" |
| In-flight batching name | NV | "immediately evicts finished sequences from the batch" |

## inf-006 Prefix caching
| Claim | Src | Phrase |
|---|---|---|
| Radix tree, LRU, cache-aware scheduling | LMSYS | "retains the KV cache for both prompts and generation results in a radix tree"; "Least Recently Used (LRU) eviction policy, complemented by a cache-aware scheduling policy" |
| Reuse cases | LMSYS | "few-shot learning examples, questions in self-consistency, chat history in multi-turn chat" |
| Up to 6.4× throughput | SGL | "up to 6.4x higher throughput" |
| Block hash covers block + prefix; full blocks only; LRU of ref-count-0 | VAPC | "hash each kv-cache block by the tokens in the block and the tokens in the prefix before the block"; "We only cache full blocks" |

## inf-007 Chunked prefill
| Claim | Src | Phrase |
|---|---|---|
| Chunks, stall-free | SARATHI | "splits a prefill request into near equal sized chunks"; "adds new requests in a batch without pausing ongoing decodes" |
| 2.6× Mistral-7B 1×A100; 3.7× Yi-34B 2×A100; 5.6× Falcon-180B | SARATHI | abstract numbers vs vLLM |
| Default on, decode prioritized, 2048 → better ITL, higher → better TTFT | VOPT | "chunked prefill is enabled by default whenever possible"; "prioritizes decode requests"; "Smaller values (e.g., 2048) achieve better ITL" |
| "10,000-token prompt" | Illustrative example, not a sourced number |

## inf-008 Disaggregation
| Claim | Src | Phrase |
|---|---|---|
| Interference; separate GPUs; 7.4× / 12.6×; OSDI 2024 | DIST | "strong prefill-decoding interferences"; "serve 7.4x more requests or 12.6x tighter SLO" |
| 1.4× at 20% lower cost; 2.35× same cost/power; state transfer | SPLIT | "1.4x higher throughput at 20% lower cost"; "state transfer from the machine running prompt computation" |

## inf-009 GQA / MQA
| Claim | Src | Phrase |
|---|---|---|
| MQA single KV head, speeds decoding, may degrade quality | GQA | "only uses a single key-value head, drastically speeds up decoder inference"; "can lead to quality degradation" |
| GQA intermediate heads; quality near MHA, speed near MQA; 5% uptraining; EMNLP 2023 | GQA | "quality close to multi-head attention with comparable speed to MQA"; "5% of original pre-training compute" |
| GQA with 1 KV head = MQA | DBX | "when the number of KV heads is 1, GQA is the same as Multi-Query-Attention" |
| 32 Q heads / 8 KV heads → 4× | L31 + derived | |

## inf-010 MLA
| Claim | Src | Phrase |
|---|---|---|
| Compress KV into latent | DSV2 | "compressing the Key-Value (KV) cache into a latent vector" |
| 93.3%, 5.76×, 42.5%, 236B/21B, 128K | DSV2 | abstract |

## inf-011 FP8 KV cache
| Claim | Src | Phrase |
|---|---|---|
| Reduces memory, more tokens, throughput | VFP8 | "store more tokens in memory, leading to improved throughput" |
| E4M3 (CUDA 11.8+, ROCm), E5M2 (CUDA 11.8+) | VFP8 | kv_cache_dtype options |
| Calibration; default scale 1.0 | VFP8 | "All quantization scales are set to `1.0`" |
| Sliding-window more sensitive | VFP8 | "sliding-window) are more sensitive to KV-cache quantization" |
| Halves vs 16-bit | Derived (1 vs 2 bytes) |

## inf-012 KV offloading
| Claim | Src | Phrase |
|---|---|---|
| Stored KV far exceeds GPU memory | LMC | "far exceeding the capacity of GPU memory" |
| GPU/CPU/storage/network tiers; cross-query reuse; PD disaggregation | LMC | "flexible cache orchestration across GPU, CPU, storage, and network layers" |
| Up to 15× with vLLM | LMC | "up to 15x improvement in throughput" |

## inf-013 Preemption
| Claim | Src | Phrase |
|---|---|---|
| Preempt when KV insufficient; default RECOMPUTE not SWAP; latency impact | VOPT | "the default preemption mode is `RECOMPUTE` rather than `SWAP`"; "can adversely affect end-to-end latency" |
| Mitigations | VOPT | gpu_memory_utilization; lower max_num_seqs / max_num_batched_tokens |

## inf-014 Character.AI
| Claim | Src | Phrase |
|---|---|---|
| ~20,000 QPS; ≥33× since 2022; 13.5× vs APIs; <1 cent/hour; KV + inter-turn caching | CAI | "serves around 20,000 queries per second"; "reduced our serving costs by at least 33X" |
| Sliding window + cross-layer KV sharing; 1/l reduction; 1024 window; deep standard layer needed | MIX | "combine Sliding Window Attention with KV cache sharing across layers"; "reduced by factor of 1/l"; "at least one standard attention KV cache that is computed in the deeper layers" |
| Dropped: MQA 8×, 1-in-6 global layers, >20× KV reduction, 95% cache rate, int8 training | The detailed post (research.character.ai/optimizing-inference) now redirects; could only confirm via third-party summaries. |

## inf-015 Batch size
| Claim | Src | Phrase |
|---|---|---|
| Latency rises with batch; doubling past compute-bound only adds latency; throughput/TPOT trade-off | DBX | "Request latency increases with batch size"; "every doubling of batch size just increases the latency without increasing throughput" |
| Throughput set by batch fitting in memory; memory-IO bound | ANY | "throughput is largely determined by how large a batch you can fit into high-bandwidth GPU memory" |
| Decode bottleneck is weight/data transfer | NV | memory transfer "dominates the latency" |

## Dropped topics
- None beyond the Character.AI details above. OpenAI/ChatGPT-specific streaming architecture not found in primary sources; only the API's SSE behaviour is cited (in inf-002).
