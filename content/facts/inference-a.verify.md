# inference-a verification (2026-12-26)

Each source fetched directly (arXiv API abstracts, arXiv HTML for MixAttention, vendor blogs, vLLM/OpenAI docs, HF config). Arithmetic re-done by hand.

| card | verdict | what changed |
|---|---|---|
| inf-001 | ok | Prefill compute-bound / decode memory-bound confirmed (Databricks, NVIDIA); Splitwise wording confirmed in abstract. |
| inf-002 | ok | Latency = TTFT + TPOT x tokens and throughput definition confirmed (Databricks); SSE/stream=true/typed delta events confirmed (OpenAI docs). |
| inf-003 | fixed (source) | Math checked: 2x32x8x128x2 = 131,072 B; 8K tok = 1 GiB; 128K = 16 GiB. Config confirmed (32 layers, 8 KV heads, head_dim 128, bf16). Added Databricks as source for the n_kv_heads form of the formula (NVIDIA's uses full heads). |
| inf-004 | ok | 60-80% waste, <4%, 55% sharing, 24x/3.5x (blog); 2-4x vs FT/Orca (paper) confirmed. |
| inf-005 | fixed | Orca 36.9x, Anyscale 8x/23x, OPT-13B A100 40GB confirmed. Point 4 "gain shrinks near saturation" reworded to what Anyscale says: as load rises batches fill, fewer slots open, latency climbs. |
| inf-006 | fixed (URL) | 6.4x (paper), LRU + cache-aware scheduling, reuse cases (LMSYS), full-block hashing with prefix (vLLM) confirmed. vLLM docs URL -> canonical trailing-slash form. |
| inf-007 | fixed (URL) | 2.6x/3.7x/5.6x, chunked prefill default, decode priority, 2048 for ITL confirmed. URL canonicalized. |
| inf-008 | ok | DistServe 7.4x / 12.6x, Splitwise 1.4x @ 20% lower cost and 2.35x confirmed. |
| inf-009 | ok | MQA single KV head, GQA intermediate, 5% uptraining compute, 32 vs 8 heads confirmed. |
| inf-010 | fixed | "up to 5.76x" -> "5.76x the maximum generation throughput" (abstract wording). 93.3%, 42.5%, 236B/21B, 128K confirmed. |
| inf-011 | fixed | Calibration: vLLM docs recommend llm-compressor calibration, not vLLM estimating scales itself; reworded. E4M3/E5M2 support, scale 1.0 default, sliding-window sensitivity confirmed. URL canonicalized. |
| inf-012 | ok | All claims in LMCache abstract (beyond GPU capacity, vLLM+SGLang, PD transfer, GPU/CPU/storage/network, 15x). |
| inf-013 | fixed (URL) | RECOMPUTE default, latency impact, gpu_memory_utilization / max_num_seqs / max_num_batched_tokens confirmed. URL canonicalized. |
| inf-014 | fixed | Title "cut costs 33x by attacking KV" overclaimed (blog credits architecture, KV cache and inter-turn caching) -> "33x serving-cost cut targeted KV memory". Character.AI blog does not itself describe sliding-window + cross-layer sharing; body now says MixAttention "tests variants of that design" (paper's wording). "shrinks by 1/l" -> "cuts the cache to 1/l". "Full-attention cache in deeper layers is needed" softened to paper's claim: matters more than in early layers. 20k QPS, 33x, 13.5x, <1 cent/hr, 1,024 window confirmed. |
| inf-015 | ok | Anyscale "throughput set by batch fitting in memory" and Databricks "doubling batch only adds latency" confirmed. |
