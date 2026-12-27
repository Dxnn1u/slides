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

export type Source = readonly [label: string, url: string];
const paper = (name: string, id: string): Source => [name, 'https://arxiv.org/abs/' + id];
const log = (name: string, slug: string): Source => [name, 'https://app.notion.com/p/cerulean-dot-works/' + slug];
const upwash = (name: string, slug: string): Source => [
  name,
  'https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/' + slug + '.md',
];

export const refs = {
  lab6: log('Experiment log (Nov 14–17)', 'Lab-6-40daca4a7ce280228d02cdf85288d3dd'),
  forecast: log('Forecast notes', 'Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc'),
  lab7: log('Experiment log (Nov 19–24)', 'Lab-7-41baca4a7ce2807e9db7d8e4e4006d81'),
  sweep: log('Experiment log (Dec 5–6)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  experiments: log('Experiment log (Dec 7–8)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  lab8: log('Experiment log (Dec 5–8)', 'Lab-8-42baca4a7ce280229faee316f642918a'),
  config: upwash('Upwash training setup', '034-lab8-mobilemoe'),
  bench: upwash('Upwash benchmark', '038-distributed-muon'),
  moments: paper('Adam', '1412.6980'),
  wsd: paper('MiniCPM', '2404.06395'),
  cosine: paper('SGDR', '1608.03983'),
  poly: ['Polynomial decay', 'https://huggingface.co/docs/transformers/main_classes/optimizer_schedules'],
  adam: paper('AdamW', '1711.05101'),
  muon: paper('Muon', '2502.16982'),
  shampoo: paper('Shampoo', '1802.09568'),
  soap: paper('SOAP', '2409.11321'),
  chinchilla: paper('Chinchilla', '2203.15556'),
  mup: paper('μTransfer', '2203.03466'),
  complete: [
    'CompleteP',
    'https://proceedings.neurips.cc/paper_files/paper/2025/hash/c917d8b9e01427f3184d80ade22f4d1f-Abstract-Conference.html',
  ],
  reg: paper('RegMix', '2407.01492'),
  dynamic: paper('RegMix-D', '2606.18663'),
  olmix: paper('Olmix', '2602.12237'),
  decide: paper('DataDecide', '2504.11393'),
  moe: paper('MobileMoE', '2605.27358'),
  ple: ['Per-layer embeddings', 'https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/'],
  switch: ['Switch Transformer, Fig. 2', 'https://arxiv.org/pdf/2101.03961#page=5'],
  deepseek: ['DeepSeekMoE, Fig. 2', 'https://arxiv.org/pdf/2401.06066#page=5'],
  ddp: paper('PyTorch DDP', '2006.15704'),
  ep: paper('GShard', '2006.16668'),
  fa3: paper('FlashAttention-3', '2407.08608'),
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
