// The Lab 8 tables are shared with the December talk. We checked the entries used here
// against the 5–8 December logs. Do not combine screening and training scores.
export {
  stageOne,
  sweepBatches,
  sweepLrs,
  stageTwo,
  stageThree,
  winner,
  recipes,
  seeds,
  combine,
  architectures,
} from '../Hoops-and-Loops/data';

export type Source = readonly [label: string, url: string, citation?: string];
// Publication year for conference papers, first posting for preprints.
const paper = (name: string, id: string, citation: string): Source =>
  [name, id.startsWith('https:') ? id : 'https://arxiv.org/abs/' + id, citation];
const log = (name: string, slug: string): Source => [name, 'https://app.notion.com/p/cerulean-dot-works/' + slug];
const upwash = (name: string, slug: string): Source => [
  name,
  'https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/' + slug + '.md',
];

const flockRun = (name: string, id: string): Source => [
  name,
  'https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/' + id + '?panel=train%2Floss',
];

export const refs = {
  shortSweep: flockRun('3B sweep winner', 's8nkxu2t'),
  spike16: flockRun('Loss spike at 15.57B', '9l1squnr'),
  spike15: flockRun('Loss spike at 20.77B', '8w9460qn'),
  halfRate: flockRun('Half LR, 30B tokens', 'oby75muf'),
  lab6: log('Experiment log (Nov 14–17)', 'Lab-6-40daca4a7ce280228d02cdf85288d3dd'),
  forecast: log('Forecast notes', 'Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc'),
  lab7: log('Experiment log (Nov 19–24)', 'Lab-7-41baca4a7ce2807e9db7d8e4e4006d81'),
  sweep: log('Experiment log (Dec 5–6)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  experiments: log('Experiment log (Dec 7–8)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  lab8: log('Experiment log (Dec 5–8)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  config: upwash('Upwash training setup', '034-lab8-mobilemoe'),
  bench: upwash('Upwash benchmark', '038-distributed-muon'),
  moments: paper('Adam', '1412.6980', 'Kingma & Ba, 2015'),
  wsd: paper('WSD', '2404.06395', 'Hu et al., 2024'),
  cosine: paper('SGDR', '1608.03983', 'Loshchilov & Hutter, 2017'),
  adam: paper('AdamW', '1711.05101', 'Loshchilov & Hutter, 2019'),
  muon: paper('Muon', '2502.16982', 'J. Liu et al., 2025'),
  shampoo: paper('Shampoo', '1802.09568', 'Gupta et al., 2018'),
  soap: paper('SOAP', '2409.11321', 'Vyas et al., 2025'),
  chinchilla: paper('Chinchilla', '2203.15556', 'Hoffmann et al., 2022'),
  mup: paper('μTransfer', '2203.03466', 'Yang et al., 2022'),
  complete: paper('CompleteP', 'https://proceedings.neurips.cc/paper_files/paper/2025/hash/c917d8b9e01427f3184d80ade22f4d1f-Abstract-Conference.html', 'Dey et al., 2025'),
  reg: paper('RegMix', '2407.01492', 'Q. Liu et al., 2025'),
  dynamic: paper('RegMix-D', '2606.18663', 'Zhao et al., 2026'),
  olmix: paper('Olmix', '2602.12237', 'M. Chen et al., 2026'),
  paloma: paper('Paloma', '2312.10523', 'Magnusson et al., 2024'),
  dolma: paper('Dolma', '2402.00159', 'Soldaini et al., 2024'),
  pile: paper('The Pile', '2101.00027', 'Gao et al., 2020'),
  star: paper('StarCoder', '2305.06161', 'R. Li et al., 2023'),
  dclm: paper('DCLM', '2406.11794', 'J. Li et al., 2024'),
  fineweb: paper('FineWeb-Edu', '2406.17557', 'Penedo et al., 2024'),
  decide: paper('DataDecide', '2504.11393', 'Magnusson et al., 2025'),
  moe: paper('MobileMoE', '2605.27358', 'Y. Chen et al., 2026'),
  gemma: paper('PLE', '2607.02770', 'Gemma Team, 2026'),
  stem: paper('STEM', '2601.10639', 'Sadhukhan et al., 2026'),
  gate: paper('Gated Attention', '2505.06708', 'Qiu et al., 2025'),
  mmlu: paper('MMLU', '2009.03300', 'Hendrycks et al., 2021'),
  switch: paper('Switch Transformers, Fig. 2', 'https://arxiv.org/pdf/2101.03961#page=5', 'Fedus et al., 2022'),
  deepseek: paper('DeepSeekMoE, Fig. 2', 'https://arxiv.org/pdf/2401.06066#page=5', 'Dai et al., 2024'),
  ddp: paper('DDP', '2006.15704', 'S. Li et al., 2020'),
  ep: paper('GShard', '2006.16668', 'Lepikhin et al., 2020'),
  fa3: paper('FlashAttention-3', '2407.08608', 'Shah et al., 2024'),
  torch: paper('PyTorch 2', 'https://doi.org/10.1145/3620665.3640366', 'Ansel et al., 2024'),
  ple: ['PLE diagram', 'https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/', 'Raschka, LLM Architecture Gallery'],
  poly: ['Polynomial decay', 'https://huggingface.co/docs/transformers/main_classes/optimizer_schedules'],
  compile: ['TorchInductor', 'https://docs.pytorch.org/docs/stable/torch.compiler.html'],
} satisfies Record<string, Source>;

// Lab 6's dense models. The forecast is at nominal 750M, not the 745.75M config.
export const dense = [
  { parameters: 149.82528, tokens: 30, loss: 2.7821 },
  { parameters: 298.273792, tokens: 60, loss: 2.4756 },
  { parameters: 498.73152, tokens: 100, loss: 2.3347 },
];
export const predict = (n: number) => 2.05655268 + 0.72554732 * (n / dense[0].parameters) ** -0.79725338;

// Upwash 038, job 981167. Random tokens, 10 timed steps, max across ranks.
export const timings = [
  { batch: 128, before: 664.9, after: 569.1, dense: [47.3, 17.6], expert: [93.5, 31.1], throughput: [394, 461] },
  { batch: 32, before: 302.2, after: 201.4, dense: [47.2, 17.7], expert: [93.8, 31.3], throughput: [217, 325] },
] as const;

export const savings = (b: (typeof timings)[number]) => (100 * (1 - b.after / b.before)).toFixed(1);
export const pp = (from: number, to: number) => '+' + (to - from).toFixed(3) + ' pp';
// Keep the extra decimal in the Dec 8 log so subtracting the displayed means
// agrees with the gain rounded to three decimal places.
const formatScore = new Intl.NumberFormat('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 4 });
export const pct = (n: number) => formatScore.format(n) + '%';

// Flock, asciibase64, Lab 5. Displayed eval/perplexity at each evaluation,
// ending at 104,857,600 tokens. LR denotes the matrix LR for hybrid runs.
export const optimizerSource: Source = ['Flock · eval/perplexity', 'https://flock.cerulean.works/cerulean-labs/lab5-training-llama?filters=%5B%5B%22owner%22%2C%22eq%22%2C2%5D%5D&q=os-20261008-short&view=charts&panel=eval%2Fperplexity'];
// This separate run used a different schedule and stopped at step 1,231.
// Only the two observations in the 800-step chart window belong on this plot.
export const soapSource: Source = ['Flock · SOAP', 'https://flock.cerulean.works/cerulean-labs/lab5-training-llama/runs/5eb795e0dfb14ab690ea86d7fa84252d?panel=eval%2Fperplexity'];
export const soapObservations = [
  { step: 400, tokens: 52428800, ppl: 261.1 },
  { step: 763, tokens: 100007936, ppl: 118.9 },
] as const;
export const evalSteps = [80, 160, 240, 320, 400, 480, 560, 640, 720, 800];
export const optimizerRuns = [
  { family: 'Muon + AdamW', lr: 0.08, schedule: 'WSD', id: '3f47c752c851477b8ee7c6c859ab2180', ppl: [768.9, 469.1, 601.9, 390.9, 349, 346.8, 336.5, 338.5, 304, 259.4] },
  { family: 'Muon + AdamW', lr: 0.08, schedule: 'Cosine', id: 'a3b21769aab84452bf7d06bda67b07c5', ppl: [766.6, 469.1, 579.5, 358.4, 298.4, 266, 233, 209.7, 191.8, 178.5] },
  { family: 'Muon + AdamW', lr: 0.08, schedule: 'Linear', id: '56fe22411e2b41c49cddda4a5ce7813d', ppl: [765.2, 465, 541.5, 342.6, 283.7, 254.5, 226.1, 200.3, 178.3, 160.7] },
  { family: 'Muon + AdamW', lr: 0.04, schedule: 'WSD', id: '142f3d5933fc411295d2ec073b33d6d4', ppl: [759.7, 411.5, 443.5, 269.1, 200, 163.8, 139.3, 124.9, 104.2, 87.48] },
  { family: 'Muon + AdamW', lr: 0.04, schedule: 'Cosine', id: '854ac9446a0043d18140649d1ada79d8', ppl: [755.8, 405.8, 430, 252.6, 183.5, 143.5, 117, 100.6, 90.35, 83.59] },
  { family: 'Muon + AdamW', lr: 0.04, schedule: 'Linear', id: '17d1ba3cdc1448afbc06d13a0a016f39', ppl: [758.6, 405.4, 419, 250.6, 184.8, 144.8, 118, 100.6, 88.22, 79.32] },
  { family: 'Muon + AdamW', lr: 0.02, schedule: 'WSD', id: '0785d60573f847fa99bc913a76cb15c0', ppl: [807.9, 404.5, 393.6, 215, 134.7, 101.4, 86.74, 78.6, 65.25, 55.45] },
  { family: 'Muon + AdamW', lr: 0.02, schedule: 'Cosine', id: 'f0b8cee2d00f431b8ec3cd4bbe205627', ppl: [804.7, 403, 386.5, 210.7, 136.4, 99.71, 80.65, 70.16, 63.67, 59.39] },
  { family: 'Muon + AdamW', lr: 0.02, schedule: 'Linear', id: 'f8906b985e6e44d790c4cfc98ae9c7dd', ppl: [805.6, 404, 380.4, 212.5, 140, 102.2, 82.21, 70.92, 63.05, 57.48] },
  { family: 'AdamW', lr: 0.0012, schedule: 'WSD', id: 'c869c16fcbe84145b9df829a12e4ef92', ppl: [1427, 828.1, 955.7, 536.7, 401.5, 351.1, 302.8, 286.4, 238, 204] },
  { family: 'AdamW', lr: 0.0012, schedule: 'Cosine', id: '50911aab86b34babba1d792f9bcb82e6', ppl: [1410, 806.5, 874.1, 512.2, 382.3, 319.3, 276.1, 247.4, 227.4, 214.3] },
  { family: 'AdamW', lr: 0.0012, schedule: 'Linear', id: '74892f6aba6d4f7db6bf1f7d7c2e8273', ppl: [1402, 800.9, 877.1, 508.7, 380.1, 323, 276.6, 245.4, 219, 199] },
  { family: 'AdamW', lr: 0.0006, schedule: 'WSD', id: '559693096395456184b6907f280fd13a', ppl: [1470, 807.9, 943.8, 499.5, 355.8, 299.9, 255.5, 228.5, 187.5, 160.5] },
  { family: 'AdamW', lr: 0.0006, schedule: 'Cosine', id: '0a3280df3c784efbabb650682479a4ab', ppl: [1474, 804.3, 810.9, 472.9, 346.9, 287.3, 246.7, 220.9, 203.6, 191.5] },
  { family: 'AdamW', lr: 0.0006, schedule: 'Linear', id: '407857fa77104e0cb87548165afa413d', ppl: [1460, 807.1, 856.3, 477, 355.4, 294.2, 251.6, 223.9, 201, 184] },
  { family: 'AdamW', lr: 0.0003, schedule: 'WSD', id: '5c3b0a4e87d54969880f9360a0d83e34', ppl: [1414, 789.4, 858.2, 482.3, 348.3, 284, 237.9, 206.8, 165, 140.9] },
  { family: 'AdamW', lr: 0.0003, schedule: 'Cosine', id: 'c7a2edecf9144abab7d18a58bb9f82bc', ppl: [1415, 786.4, 822.7, 477.1, 353.5, 290.2, 249.2, 224.3, 207.4, 196.6] },
  { family: 'AdamW', lr: 0.0003, schedule: 'Linear', id: 'fe8e48cb07594d18a6b8cf1eb423ba40', ppl: [1412, 789.8, 830, 483.6, 361.3, 299.1, 253.5, 225, 202, 187] },
] as const;

// Flock lab7-data-curation, paloma_val/macro_bpb. Each row uses
// data seeds 1, 2, 3 and 42. E is a separate handcrafted comparator.
const mean = (v: number[]) => v.reduce((a,b) => a + b, 0) / v.length;
export const mixes = {
  N12: mean([1.4205626389184127,1.4163172433014413,1.4181113545506345,1.4201862765298505]),
  T03: mean([1.4065630599668557,1.3998314735931223,1.3998741756621067,1.4027075847438146]),
  E: mean([1.4010350438204364,1.3965139878953243,1.4018161495399888,1.4016988758304323]),
  P050: mean([1.3998582278847187,1.3969860085711243,1.3985501922346477,1.3972890149425123]),
  SCP1: mean([1.3993909153382624,1.3947126652345234,1.3942766976130274,1.3969380539137992]),
  P000: mean([1.4159770846407198,1.4161753836224058,1.4144112253970522,1.4155301487670784]),
};
export const mixSteps = [
  { name: 'Flatten the prior', from: mixes.N12, to: mixes.T03 },
  { name: 'Fit and optimize', from: mixes.T03, to: mixes.P050 },
  { name: 'Balance code languages', from: mixes.P050, to: mixes.SCP1 },
].map(d => ({...d, gain: d.from - d.to, share: Math.round(100 * (d.from - d.to) / (mixes.N12 - mixes.SCP1))}));

// Flock, 35% decay, same base LR. Values are logged peaks, not fitted optima.
export const transferRates = [
  { model: '300M', budget: '60B', base: 0.0015, muon: 0.001299038105676658, adamw: 0.0024, run: 'bdjlt9si' },
  { model: '500M', budget: '100B', base: 0.0015, muon: 0.0010606601717798214, adamw: 0.0024, run: 'mv9bpf6o' },
];

// Direct stream, fold A. The optimizer proposed a new mix after the 1.5B trials.
export const finalists = [
  { label: 'Fixed reference', id: 'p00', proxy: 1.2900715150611681, final: 1.2308782558887725 },
  { label: 'Best eligible sample', id: 'p22', proxy: 1.2820713509567634, final: 1.22356192085198 },
  { label: 'Second eligible sample', id: 'p16', proxy: 1.2824152007144085, final: 1.2309754968967361 },
  { label: 'Regression pick', id: 'opt', proxy: null, final: 1.236423651021456 },
];

// Measured startup (compile + warmup) and steady-state tokens per second.
// Full-run times below assume constant throughput and exclude evaluation.
export const compileModes = [
  { name: 'Default', startup: 27.2, throughput: 2561742 },
  { name: 'Max-autotune', startup: 305, throughput: 2601377 },
];
export const trainingSeconds = (mode: typeof compileModes[number], billions: number) =>
  billions * 1e9 / mode.throughput;
export const extraStartup = compileModes[1].startup - compileModes[0].startup;
export const secondsSaved = (billions: number) =>
  trainingSeconds(compileModes[0], billions) - trainingSeconds(compileModes[1], billions);
export const breakEvenBillions = extraStartup / secondsSaved(1);

// Dxnn1u's scaling runs, default torch.compile recipe (model+loss, fused AdamW, prefetch,
// optimizer compiled on the LR plateau), 8 x H200. Startup = Slurm job start to the first
// of 21 consecutive 100-step windows at >= 95% of the run's median tokens/s, from the
// local .wandb timestamps. Medians over runs; cache state at launch was not logged.
export const coldStarts = [
  { model: '150M', runs: 6, startup: 103.2, throughput: 2130039, billions: 15 },
  { model: '300M', runs: 9, startup: 114.0, throughput: 1329803, billions: 60 },
  { model: '500M', runs: 4, startup: 161.2, throughput: 796604, billions: 100 },
];
export const runSeconds = (row: typeof coldStarts[number]) => row.billions * 1e9 / row.throughput;
export const startupShare = (row: typeof coldStarts[number]) => row.startup / (row.startup + runSeconds(row));

// Separate 5,898,240,000-token ablations. Columns: size in M, N12, SCP1.
export const scalePairs = [
  [150,1.1314342344377832,1.11687156293259],
  [300,1.0662813591873601,1.0543119674547308],
  [500,1.0340974338685276,1.0213766311758659],
  [750,1.011532452675993,1.0008262228363618],
];
export const resultSource = (project: string, run: string): Source =>
  [run, 'https://flock.cerulean.works/cerulean-labs/' + project + '/runs/' + run];
export const mixSource = (id: string) => resultSource('lab7-data-curation', id);
export const moeSources = ['m86fb802ba7985ae', 'm8ea0b8518496e54', 'm8767bae62c663e9', 'm894a4cfcc3f5b78']
  .map(id => resultSource('lab8', id));
