// Experiment scores come from the 2026.12.05–12.08 experiment log.
// Scores are percentages; "avg" is the equal-weight mean of qa_rc, basic_skills and mmlu.

export type Score = { qa: number; basic: number; mmlu: number; avg: number };

export const sweepLrs = [0.0015, 0.0017, 0.002, 0.0025, 0.003] as const;
export const sweepBatches = [32, 64, 128] as const;

/** Stage 1: Muon peak LR × global batch, AdamW multiplier 1.5, WSD decay 40%. Rows follow sweepLrs. */
export const stageOne: number[][] = [
  [38.432, 37.835, 37.447],
  [38.797, 37.996, 37.977],
  [39.025, 38.383, 37.785],
  [38.295, 38.477, 37.936],
  [38.955, 38.893, 39.136],
];

/** Stage 2 reads LR 0.003 / batch 128 and varies the AdamW multiplier (1.5 is reused from stage 1). */
export const stageTwo = [
  { label: '1.4×', avg: 39.564, reused: false, win: true },
  { label: '1.5×', avg: 39.136, reused: true, win: false },
  { label: '1.6×', avg: 39.128, reused: false, win: false },
];
/** Stage 3 reads stage 2's winner and varies the WSD decay ratio (40% is reused). */
export const stageThree = [
  { label: '20%', avg: 39.018, reused: false, win: false },
  { label: '30%', avg: 38.737, reused: false, win: false },
  { label: '40%', avg: 39.564, reused: true, win: true },
];

export const winner = {
  lr: 0.003, batch: 128, adamw: 1.4, decay: 40,
  score: { qa: 42.723, basic: 46.947, mmlu: 29.023, avg: 39.564 } satisfies Score,
  worst: 37.447, runs: 19,
};

export const architectures = [
  { id: 'ple', name: 'Gemma 4 PLE', family: 'ple', avg: 39.814, delta: 0.250 },
  { id: 'stem-third', name: 'STEM · one third of layers', family: 'stem', avg: 39.435, delta: -0.129 },
  { id: 'stem-half', name: 'STEM · half of layers', family: 'stem', avg: 39.071, delta: -0.493 },
  { id: 'stem-all', name: 'STEM · all layers', family: 'stem', avg: 38.830, delta: -0.734 },
  { id: 'g1-element', name: 'G1 · elementwise', family: 'gate', avg: 38.707, delta: -0.857 },
  { id: 'g1-head', name: 'G1 · headwise', family: 'gate', avg: 38.605, delta: -0.959 },
] as const;

export type Family = 'dclm-qc' | 'dclm' | 'falcon' | 'fineweb' | 'dolma' | 'c4';
export type Recipe = {
  rank: number; name: string; family: Family; lab8: number; qa: number; basic: number; mmlu: number;
  qaOnly: number; qaRank: number; olmes: number; olmesRank: number;
};
const r = (rank: number, name: string, family: Family, lab8: number, qa: number, basic: number, mmlu: number,
  qaOnly: number, qaRank: number, olmes: number, olmesRank: number): Recipe =>
  ({ rank, name, family, lab8, qa, basic, mmlu, qaOnly, qaRank, olmes, olmesRank });

export const recipes: Recipe[] = [
  r(1, 'DCLM-Baseline QC 7% FW2', 'dclm-qc', 54.39, 55.56, 68.45, 39.16, 55.74, 1, 58.98, 3),
  r(2, 'DCLM-Baseline QC 10%', 'dclm-qc', 54.18, 54.51, 69.70, 38.34, 54.56, 11, 58.90, 4),
  r(3, 'DCLM-Baseline QC FW 10%', 'dclm-qc', 53.96, 55.24, 66.63, 40.02, 55.43, 4, 58.46, 6),
  r(4, 'DCLM-Baseline QC 20%', 'dclm-qc', 53.73, 55.38, 67.95, 37.87, 55.63, 3, 58.99, 2),
  r(5, 'DCLM-Baseline QC 7% FW3', 'dclm-qc', 53.53, 53.71, 66.91, 39.96, 53.74, 14, 57.08, 12),
  r(6, 'Falcon+CC QC Orig 10%', 'falcon', 51.92, 55.22, 64.60, 35.94, 55.72, 2, 59.51, 1),
  r(7, 'Falcon+CC QC Tulu 10%', 'falcon', 51.10, 54.63, 62.56, 36.12, 55.16, 6, 57.48, 8),
  r(8, 'FineWeb-Edu', 'fineweb', 50.83, 54.34, 60.47, 37.68, 54.87, 8, 57.42, 9),
  r(9, 'DCLM-Baseline QC FW 3%', 'dclm-qc', 50.58, 51.08, 62.96, 37.71, 51.15, 21, 54.49, 20),
  r(10, 'Falcon+CC QC 10%', 'falcon', 50.22, 54.31, 60.47, 35.89, 54.93, 7, 58.66, 5),
  r(11, 'DCLM-Baseline', 'dclm', 50.08, 54.53, 60.43, 35.28, 55.20, 5, 57.33, 10),
  r(12, 'DCLM 75% / Dolma 25%', 'dclm', 49.90, 54.11, 60.62, 34.98, 54.74, 9, 54.90, 17),
  r(13, 'DCLM 50% / Dolma 50%', 'dclm', 49.57, 53.79, 60.42, 34.51, 54.42, 12, 56.56, 13),
  r(14, 'DCLM 25% / Dolma 75%', 'dclm', 49.47, 53.10, 61.06, 34.24, 53.65, 15, 55.83, 14),
  r(15, 'Falcon+CC QC 20%', 'falcon', 48.65, 53.88, 57.58, 34.50, 54.66, 10, 57.65, 7),
  r(16, 'Dolma1.7（no Flan）', 'dolma', 48.19, 51.64, 60.55, 32.36, 52.16, 17, 54.47, 21),
  r(17, 'Dolma1.7（no Reddit）', 'dolma', 48.06, 50.76, 61.35, 32.07, 51.16, 20, 54.69, 19),
  r(18, 'FineWeb-Pro', 'fineweb', 47.95, 53.08, 55.07, 35.70, 53.84, 13, 57.12, 11),
  r(19, 'Dolma1.7', 'dolma', 47.11, 49.04, 60.44, 31.83, 49.34, 24, 53.70, 23),
  r(20, 'Dolma1.6++', 'dolma', 46.87, 48.88, 60.02, 31.70, 49.18, 25, 51.73, 25),
  r(21, 'Falcon', 'falcon', 46.02, 51.32, 53.34, 33.41, 52.12, 18, 55.23, 16),
  r(22, 'Dolma1.7（no code）', 'dolma', 45.89, 49.82, 56.38, 31.48, 50.40, 22, 54.05, 22),
  r(23, 'Falcon+CC', 'falcon', 45.47, 51.55, 52.18, 32.66, 52.47, 16, 55.55, 15),
  r(24, 'Dolma1.7（no math, code）', 'dolma', 45.04, 49.09, 54.52, 31.49, 49.70, 23, 53.65, 24),
  r(25, 'C4', 'c4', 43.77, 50.33, 49.34, 31.64, 51.31, 19, 54.82, 18),
];

export const familyLabels: Record<Family, string> = {
  'dclm-qc': 'DCLM-Baseline QC', dclm: 'DCLM / Dolma blend', falcon: 'Falcon', fineweb: 'FineWeb', dolma: 'Dolma', c4: 'C4',
};

/** Top five recipes, re-run with two extra seeds (three in total). */
export const seeds = [
  { name: 'DCLM-Baseline QC 7% FW2', first: 54.39, mean: 54.11, sd: 0.37 },
  { name: 'DCLM-Baseline QC 10%', first: 54.18, mean: 54.03, sd: 0.17 },
  { name: 'DCLM-Baseline QC FW 10%', first: 53.96, mean: 53.89, sd: 0.36 },
  { name: 'DCLM-Baseline QC 20%', first: 53.73, mean: 53.48, sd: 0.26 },
  { name: 'DCLM-Baseline QC 7% FW3', first: 53.53, mean: 53.41, sd: 0.10 },
];
export const pooledSd = { lab8: 0.27, qa: 0.22, basic: 0.81, mmlu: 0.13 };

export const scaleCheck = {
  fiveB: { baseline: 39.564, gated: 38.707, delta: -0.857 },
  tenB: {
    baseline: { qa: 45.261, basic: 48.349, mmlu: 30.456, avg: 41.355 } satisfies Score,
    gated: { qa: 44.214, basic: 48.814, mmlu: 30.524, avg: 41.184 } satisfies Score,
    delta: -0.171,
  },
};

export const combine = {
  dclm: winner.score,
  data: { qa: 44.7821, basic: 50.1388, mmlu: 31.9860, avg: 42.3023 } satisfies Score,
  ple: { qa: 44.7671, basic: 51.7398, mmlu: 31.9968, avg: 42.8345 } satisfies Score,
  dclm10B: scaleCheck.tenB.baseline.avg,
};

// Final S/M/L architecture, MobileMoE §3.3 (arXiv:2605.27358).
export const mobileMoe = [
  { size: 'S', layers: 20, dModel: 768, heads: 12, granularity: 8, active: '0.3B', total: '1.3B' },
  { size: 'M', layers: 26, dModel: 1024, heads: 16, granularity: 8, active: '0.5B', total: '2.8B' },
  { size: 'L', layers: 32, dModel: 1280, heads: 20, granularity: 8, active: '0.9B', total: '5.3B' },
];
