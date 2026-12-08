# Hoops and Loops · Speaker notes

These MobileMoE-S pretraining experiments report scores as percentages. The equal-weight mean averages `base_easy:qa_rc`, `basic_skills` and `mmlu`. Score differences are in percentage points.

## Overview

### 1 · Hoops and Loops
Introduce the four experiments on MobileMoE-S.

### 2 · Four experimental questions
Preview the best hyperparameter score (39.564%), Distributed Muon, the PLE gain (+0.250) and the gain from changing data (+2.738).

## Hyperparameters

### 4 · The MobileMoE baseline
The diagram follows Figure 2 of MobileMoE (Meta, arXiv 2605.27358). Attention feeds an MoE layer. The router selects the top-k fine-grained experts per token. A shared expert is always active.

The final S, M and L models all use expert granularity g = 8 ([MobileMoE, Section 3.3](https://arxiv.org/html/2605.27358v1#S3.SS3)). Each original routed expert is split into eight narrower sub-experts.

S/M/L have widths of 768/1024/1280, depths of 20/26/32, active parameter counts of 0.3/0.5/0.9B and total counts of 1.3/2.8/5.3B. On the second step, identify the setup used throughout: MobileMoE-S on DCLM, 5B tokens, Muon plus AdamW and a WSD schedule.

### 5 · How sparsity affects MoE hyperparameters
The study (arXiv 2609.08690) predicts peak learning rate and global batch size from compute C (or token count D) and active fraction A. It covers about 1,800 Muon + WSD pretraining runs. Highlight A on the second step. The log does not establish whether the formulas determined this experiment’s grid.

### 6 · Three stages narrow the sweep
1. Cross five learning rates (0.0015, 0.0017, 0.002, 0.0025, 0.003) with three batch sizes (32, 64, 128). Keep AdamW at 1.5× and decay at 40% for these 15 runs.
2. Keep the winning LR and batch. Test AdamW at 1.4× and 1.6×, reusing the 1.5× result.
3. Keep the winning optimizer settings. Test 20% and 30% decay, reusing the 40% result.

### 7 · Stage 1
LR 0.003 and batch 128 lead at 39.136%. Both are upper bounds of the sweep. The runner-up, LR 0.002 and batch 32, reaches 39.025%.

### 8 · Stages 2 and 3
AdamW multipliers of 1.4×, 1.5× and 1.6× score 39.564, 39.136 and 39.128. Decay fractions of 20%, 30% and 40% score 39.018, 38.737 and 39.564. Point out 39.136, the reused Stage 1 result, before comparing it with the new winner at 39.564.

### 9 · Best settings
LR 0.003, batch 128, AdamW 1.4× and 40% WSD decay give 39.564%. The schedule is schematic. The log omits the warmup length and decay shape.

## Parallelism

### 11 · Distributed Muon
Training uses plain DDP on eight H200s: after the all-reduce every rank holds the full gradient and updates the full momentum. Newton–Schulz is the expensive step, so each whole matrix gets one owner, rank `i mod N`. The owner orthogonalizes it and broadcasts the bf16 update, and every rank applies the same update. Matrices are never split by rows, because the X·Xᵀ term mixes every row with every other row. MobileMoE-S has 160 dense Muon matrices: q, k, v, o, the router and the shared expert's gate, up and down, in each of 20 layers. Dense Muon drops from 47.3 to 17.6 ms per step, and the optimizer state is identical to `torch.optim.Muon`.

Contrast with Algorithm 1 of *Muon is Scalable for LLM Training* (Moonlight). It runs on ZeRO-1: gradients are reduce-scattered, every rank gathers the full matrix and runs Newton–Schulz on it, and keeps only its own shard of the update. That version saves memory and repeats the Newton–Schulz work on every rank. Ours keeps the memory and splits the Newton–Schulz work. Memory is not our bottleneck: DDP peaks at about 42 GiB of the H200's 141 GB. Newton–Schulz is: at batch 32 the campaign's optimizers take 47% of the step. Moonlight's estimate that Newton–Schulz costs 1–3% of the step comes from much larger models.

### 12 · Distributed Expert Muon
The routed experts are 20 layers × 60 experts. That gives two shapes of matrix: 1,200 gate_up matrices of 768×768 and 1,200 down matrices of 768×384. Each shape becomes a bucket. The bucket is split into eight equal contiguous chunks of 150 whole matrices, zero-padded when the count is not a multiple of the world size. Each rank runs a vmapped Newton–Schulz on its chunk, and one `all_gather_into_tensor` per bucket shares the results. Expert Muon drops from 93.5 to 31.1 ms per step.

End to end, with the two optimizers combined, the step at batch 128 goes from 664.9 to 569.1 ms (17% more throughput), and at batch 32 from 302.2 to 201.4 ms (50% more). This is a benchmark with random tokens on one eight-H200 node. A 400-step smoke run on synthetic data matched the campaign's loss within run-to-run noise. The campaign runs shown in this deck still use the original optimizers.

## Architecture

### 14 · Per-layer embeddings
The simplified diagram follows Raschka’s Gemma 4 PLE illustration. The hidden state modulates a token-specific vector at each layer, and the update joins the residual stream. The log says “PTE vs STEM,” while the results table identifies Gemma 4 PLE. The slides use the table’s terminology.

### 15 · STEM
Panels (a) and (c) follow Figure 2 of STEM. A token-ID lookup in Uℓ[t] replaces the up-projection. Gate and down-projections remain dense. No routing is required for the lookup, so its table can be prefetched from CPU memory. The runs replace one third, one half or all layers.

### 16 · Gated attention
The diagram follows the left panel of Figure 1. G1 applies a sigmoid gate after SDPA. Headwise gating uses a scalar per head. Elementwise gating uses one gate per dimension.

### 17 · Results at 5B tokens
Differences from the 39.564 baseline:

| Architecture | Difference |
| --- | ---: |
| PLE | +0.250 |
| STEM, one third of layers | −0.129 |
| STEM, half of layers | −0.493 |
| STEM, all layers | −0.734 |
| G1 elementwise | −0.857 |
| G1 headwise | −0.959 |

### 18 · Follow-up at 10B tokens
The deficit shrinks from −0.857 to −0.171, an 80% reduction. At 10B tokens the differences are −1.047 on qa_rc, +0.465 on basic_skills and +0.068 on mmlu.

## Data

### 20 · Lab 8 rankings
Quality-filtered DCLM-Baseline variants take all five top spots. Unfiltered DCLM-Baseline ranks 11th and C4 ranks last.

### 21 · Variation across seeds
The top three span 0.22 points with roughly ±0.16 variation. Their ordering is unresolved. Retaining 7–10% beats retaining 20%. At 7% retention, FW2 beats FW3.

### 22 · Where the lead comes from
The largest gaps are on basic_skills and MMLU, which receive more weight in Lab 8.

### 23 · Changing the evaluation
Falcon+CC QC Orig 10% ranks sixth on Lab 8, second on QA alone and first on OLMES. Its Lab 8 gap to fifth place is 1.50 points, about five standard deviations.

## Results

### 25 · New data + PLE
Follow the three bars from DCLM (39.564) to the new data (42.302, +2.738), then to new data plus PLE (42.835, +0.532). The reference line marks DCLM at 10B tokens (41.355). “New data” refers to the best DataDecide recipe, following the log entry “Compare DCLM with the best DataDecide recipe (MobileMoE-S, 5B tokens).” Confirm this interpretation if the run metadata differs.

### 26 · Takeaways
The tuned baseline reaches 39.564%. Changing data adds 2.738 points and adding PLE adds 0.532. Doubling the token budget reduces the G1 deficit by 80%.

### 27 · Open questions
The results motivate four questions: Does the tuning optimum lie beyond the sweep boundary? Will gating improve with more tokens? Will PLE still help at 10B tokens? Will the findings extend to MobileMoE-M and L? These are open questions for future experiments.

## References
The closing reference slides link the papers, data sources and photographs. The photographs use the Unsplash License.
