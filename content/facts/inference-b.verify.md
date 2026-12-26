# inference-b verification (2026-12-26)

Every listed source was fetched live (HF docs, NVIDIA H100 page, vLLM docs and blog, DeepMind scaling book, Databricks, NVIDIA tech blog, PyTorch blog, arXiv abstracts plus DeepSeek-V3 HTML section 3.4). All URLs resolved. Arithmetic rechecked: 70B x 2 B = 140 GB, x1 = 70 GB, x0.5 = 35 GB; 70 GB / 3.35 TB/s = 20.9 ms; 107/25.5 = 4.2x; 157/107 = 1.47x.

| card | verdict | what changed |
|---|---|---|
| inf-016 | ok | - |
| inf-017 | fixed | Title now scoped to H100: the ~295-token crossover is specific to the hardware |
| inf-018 | fixed | "doubling the batch only adds latency" -> "adds latency without adding throughput" |
| inf-019 | ok | - |
| inf-020 | ok | - |
| inf-021 | fixed | vLLM docs say dataset-calibrated scales give the best accuracy, not "per-tensor" scales specifically |
| inf-022 | ok | - |
| inf-023 | ok | - |
| inf-024 | ok | - |
| inf-025 | ok | - |
| inf-026 | fixed | TP=GPUs/node, PP=nodes is vLLM's recommended rule, not a "default"; "Only TP cuts latency" softened to match PyTorch blog |
| inf-027 | fixed | Angle was wrong: DeepSeek's paper ties large expert batches to EP32 in prefill; at decode, per-expert batch is small (usually under 256 tokens) |
| inf-028 | fixed | "replay with one launch" (not in source) -> torch.compile reduce-overhead applies CUDA graphs; the 50% gain is fused int8 vs fp16, now stated that way |
| inf-029 | fixed | Grammar-transformation point reworded to what the abstract supports (expand context so more tokens can be prechecked) |
| inf-030 | ok | - |
