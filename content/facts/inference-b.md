# Facts: inference deck, part B (inf-016 to inf-030)

Checked 2026-12-26. Supporting phrases are short quotes or close paraphrases of what each page says. "Derived" means arithmetic on sourced numbers.

| Source key | URL |
|---|---|
| HF | https://huggingface.co/docs/transformers/main/en/llm_tutorial_optimization |
| H100 | https://www.nvidia.com/en-us/data-center/h100/ |
| DBX | https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices |
| BOOK | https://jax-ml.github.io/scaling-book/inference/ |
| GPTF | https://pytorch.org/blog/accelerating-generative-ai-2/ |
| NVO | https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/ |
| GPTQ | https://arxiv.org/abs/2210.17323 |
| AWQ | https://arxiv.org/abs/2306.00978 |
| FP8 | https://docs.vllm.ai/en/latest/features/quantization/llm_compressor/fp8/ |
| KVQ | https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/ |
| KIVI | https://arxiv.org/abs/2402.02750 |
| LEV | https://arxiv.org/abs/2211.17192 |
| CHEN | https://arxiv.org/abs/2302.01318 |
| VSD | https://vllm.ai/blog/2024-10-17-spec-decode |
| MED | https://arxiv.org/abs/2401.10774 |
| EAG | https://arxiv.org/abs/2401.15077 |
| FA1 / FA2 / FA3 | https://arxiv.org/abs/2205.14135 , https://arxiv.org/abs/2307.08691 , https://arxiv.org/abs/2407.08608 |
| PAR | https://docs.vllm.ai/en/latest/serving/parallelism_scaling.html |
| DSV3 | https://arxiv.org/abs/2412.19437 (deployment: https://arxiv.org/html/2412.19437v2 sec 3.4) |
| MIX | https://mistral.ai/news/mixtral-of-experts |
| XG | https://arxiv.org/abs/2411.15100 |
| SL / PUN | https://arxiv.org/abs/2311.03285 , https://arxiv.org/abs/2310.18547 |

Date notes: NVIDIA H100 page and vLLM docs are undated living pages (year in JSON is approximate). PyTorch blog shows "Last updated: 2024-11-14". HF doc year approximate.

## inf-016 Memory math
| Claim | Source | Supporting phrase |
|---|---|---|
| X B params bf16 ~ 2X GB | HF | "requires roughly 2 * X GB of VRAM in bfloat16/float16 precision" |
| Llama-2-70B ~140 GB | HF | "Llama-2-70b requires 2 * 70 GB = 140 GB VRAM" |
| FP8 halves memory | FP8 | "2x reduction in model memory requirements" |
| 70 GB FP8, 35 GB INT4 | Derived | 70e9 x 1 B; 70e9 x 0.5 B |
| H100 SXM 80 GB, NVL 94 GB | H100 | spec table GPU Memory 80GB / 94GB |
| 15 GB KV for 15.5B model at 16K | HF | "8 billion float values ... around 15 GB" (octocoder, 16000 tokens) |
| >1 GPU needs TP/PP | HF | "necessarily require tensor parallelism and/or pipeline parallelism" |

## inf-017 Roofline
| Claim | Source | Supporting phrase |
|---|---|---|
| ~295 tokens critical batch on H100 | BOOK | "For an H100, it is about 295 tokens." |
| Attention never compute-bound in generation | BOOK | "arithmetic intensity is low and constant, so we are always memory bandwidth-bound" |
| TPU v5e 240 -> 120 with int8 weights | BOOK | "240 tokens"; "int8 parameters but do our computation in bf16, the critical batch size drops to 120" |
| Prefill compute-bound, decode memory-bound | DBX | "first token is typically compute-bound, while subsequent decoding is memory-bound" |
| Decode memory-bound | NVO | "this is a memory-bound operation" |

## inf-018 Cost per token
| Claim | Source | Supporting phrase |
|---|---|---|
| H100 SXM 3.35 TB/s | H100 | spec table |
| ~21 ms/token floor for 70 GB | Derived | 70 GB / 3.35 TB/s = 20.9 ms (ignores KV reads) |
| batch 64 on one A100: 14x throughput, 4x latency | DBX | "With one NVIDIA A100 GPU" ... "latency increases by 4x while throughput increases by 14x" |
| compute-bound: doubling batch only adds latency | DBX | "every doubling of batch size just increases the latency without increasing throughput" |
| Llama2-70B needs large batch for cost/perf | DBX | "only achieve good cost/performance at large batch sizes" |
| MBU definition | DBX | "(achieved memory bandwidth) / (peak memory bandwidth)" |
| 72% MBU, Llama-7B, A100 | GPTF | "we get 72% MBU" |

## inf-019 GPTQ / AWQ
| Claim | Source | Supporting phrase |
|---|---|---|
| Dequantize weights for matmul in bf16 | HF | "Y = X * dequantize(W)"; GPTF: "computation itself is still done in bf16" |
| GPTQ second-order, 3-4 bits, 175B in ~4 GPU hours, 3.25x A100, single-GPU 175B | GPTQ abstract | "approximate second-order information"; ~4 GPU hours; ~3.25x A100, ~4.5x A6000 |
| AWQ 1% salient, chosen by activations, scaling not mixed precision, no backprop | AWQ abstract | "Protecting only 1% salient weights"; "activation distribution, not weights" |
| Quantized can be slower without fusion | HF / GPTF | HF: "inference time is often not reduced ... but rather increases"; GPTF: no-compile int8 "much worse than even the fp16" |
| int8 107 -> 157.4 tok/s | GPTF | step 2 heading |
| int4 accuracy loss, group size 32 | GPTF | "int4 weight-only quantization does"; "group size of 32" |

## inf-020 FP8 W8A8
| Claim | Source | Supporting phrase |
|---|---|---|
| 2x memory, up to 1.6x throughput, minimal accuracy | FP8 | "2x reduction ... up to a 1.6x improvement in throughput with minimal impact on accuracy" |
| CC >= 8.9 (Ada, Hopper, Blackwell) | FP8 | "compute capability >= 8.9" |
| Ampere/Turing weight-only W8A16 via Marlin | FP8 | "supported for W8A16 (weight-only FP8) utilizing Marlin kernels" |
| Static per-channel weights, dynamic per-token activations | FP8 | FP8_DYNAMIC scheme description |
| H100 SXM FP8 3,958 vs FP16 1,979 TFLOPS (sparsity) | H100 | spec table, footnote "With sparsity" |

## inf-021 KV cache quant
| Claim | Source | Supporting phrase |
|---|---|---|
| fp8_e4m3 / fp8_e5m2 via kv_cache_dtype | KVQ | option values listed |
| More tokens fit | KVQ | "store more tokens in memory" |
| Uncalibrated scales = 1.0, calibration for accuracy | KVQ | "All quantization scales are set to 1.0" |
| One byte vs two / halving | Derived | FP8 1 byte vs FP16 2 bytes |
| KIVI 2-bit, keys per channel, values per token, 2.6x, 4x batch, 2.35-3.47x | KIVI abstract | as stated; tested on Llama, Falcon, Mistral |
| KV per-token formula | NVO | "2 * (num_layers) * (num_heads * dim_head) * precision_in_bytes" |

## inf-022 Spec decoding
| Claim | Source | Supporting phrase |
|---|---|---|
| Draft + parallel verify, same distribution, 2-3x T5-XXL, no retraining | LEV abstract | "without changing the distribution"; 2X-3X on T5-XXL |
| Verify cost ~ one target token; modified rejection sampling; 2-2.5x Chinchilla 70B | CHEN abstract | as stated |
| High QPS slowdown 1.4x / 1.8x | VSD | "overhead of speculative decoding can outweigh its benefits" |
| 1.5x draft model ShareGPT Llama3-70B 4xH100; 2.8x n-gram CNN/DM | VSD | as stated |

## inf-023 Medusa / EAGLE
| Claim | Source | Supporting phrase |
|---|---|---|
| Extra heads, tree attention, no draft model | MED abstract | as stated |
| Medusa-1 >2.2x lossless; Medusa-2 2.3-3.6x, special training recipe | MED abstract | as stated |
| EAGLE feature-level (second-to-top layer), token advanced one step | EAG abstract | as stated |
| 2.7-3.5x latency, doubled throughput, LLaMA2-Chat 70B, preserves distribution | EAG abstract | "the distribution of the generated text" |
| vLLM: heads avoid separate draft; vocabulary mismatch issue for draft models | VSD | as stated |

## inf-024 FlashAttention
| Claim | Source | Supporting phrase |
|---|---|---|
| IO-aware exact, tiling, HBM vs SRAM | FA1 abstract | "IO-aware exact attention algorithm" using tiling |
| 3x GPT-2 at 1K; Path-X 16K | FA1 abstract | as stated |
| Incremental softmax stats, more FLOPs but faster, linear memory, identical output | HF | "requires more FLOPs"; "memory cost that only increases linearly with N"; "numerical identical" |
| 19 GB QK^T at 16K, 40 heads | HF | "for N=16000 we would need 19 GB" |

## inf-025 FA2 / FA3
| Claim | Source | Supporting phrase |
|---|---|---|
| Fewer non-matmul FLOPs, parallel across thread blocks even one head, warp partitioning | FA2 abstract | as stated |
| ~2x, 50-73% vs 25-40% A100 peak, 225 TFLOPs/s | FA2 abstract | as stated |
| FA2 ~35% on H100 | FA3 abstract | as stated |
| Warp specialization + TMA, interleave softmax/matmul, FP8 block quant | FA3 abstract | as stated |
| 1.5-2.0x, 740 TFLOPS FP16 ~75%, FP8 ~1.2 PFLOPs, 2.6x lower error | FA3 abstract | as stated |

## inf-026 TP / PP / EP
| Claim | Source | Supporting phrase |
|---|---|---|
| TP within node, PP across nodes, TP=GPUs/node, PP=nodes, 8x2 example | PAR | as stated |
| TP expensive without NVLink; multi-node TP needs InfiniBand | PAR | "frequent tensor parallel collectives can be expensive" |
| DP attention + EP MoE in vLLM | PAR | "Data Parallel attention with Expert or Tensor Parallel MoE layers" |
| TP horizontal, PP vertical | NVO | "sharding (horizontally) individual layers"; "sharding the model (vertically)" |
| DeepSeek-V3 decode EP320, one expert per GPU | DSV3 sec 3.4 | as stated |
| Only TP cuts single-request latency | GPTF | "we need to use tensor parallelism" to split one token across devices |

## inf-027 MoE serving
| Claim | Source | Supporting phrase |
|---|---|---|
| 46.7B total, 12.9B per token, 2 of 8, speed/cost of 12.9B | MIX | "46.7B total parameters but only uses 12.9B parameters per token" |
| DeepSeek-V3 671B total, 37B active | DSV3 abstract | as stated |
| Prefill 4 nodes/32 GPUs EP32; decode 40 nodes/320 GPUs TP4 DP80; redundant hot experts | DSV3 sec 3.4 | as stated |
| EP32 so each expert sees a large enough batch | DSV3 sec 3.4 | "each expert processes a sufficiently large batch size" |

## inf-028 CUDA graphs
| Claim | Source | Supporting phrase |
|---|---|---|
| 25.5 tok/s baseline, CPU-overhead bound, A100, Llama-7B | GPTF | "heavily CPU overhead bound" |
| torch.compile reduce-overhead uses CUDAGraphs, generates kernels | GPTF | sidenote section |
| Static KV cache, 107 tok/s, >4x | GPTF | "performance improves by more than 4x" |
| Prefill dynamic, separate compilation strategy | GPTF | "compile the two stages with separate compilation strategies" |
| BS=1 matmuls are mat-vec, memory-bound | GPTF | as stated |
| 241 tok/s full stack | GPTF | conclusion |

## inf-029 Structured output
| Claim | Source | Supporting phrase |
|---|---|---|
| CFG check across vocabulary and stack states adds overhead | XG abstract | as stated |
| Context-independent precheck, context-dependent runtime, persistent stack, grammar transformations | XG abstract | as stated |
| Overlap with GPU, up to 100x, near-zero end-to-end overhead | XG abstract | "up to 100x speedup over existing solutions" |

## inf-030 Multi-LoRA
| Claim | Source | Supporting phrase |
|---|---|---|
| Batch different LoRA models, one base copy, 12x, ~2 ms/token, scheduler | PUN abstract | as stated |
| Adapters in host memory, Unified Paging with KV, custom kernels, thousands, up to 4x vs HF PEFT and vLLM | SL abstract | as stated |
