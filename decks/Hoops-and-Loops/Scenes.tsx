import { Fragment, type CSSProperties } from 'react';
import { CountUp, d, Diagram, dim, fmt, on, signed, TeX, type DEdge, type DNode } from './Primitives';
import { architectures, mobileMoe, scaleCheck, stageOne, stageThree, stageTwo, sweepBatches, sweepLrs, winner } from './data';

export type SceneProps = { step: number; still: boolean };

/* ───────────── Baseline: MobileMoE, after the paper's Figure 2 ───────────── */
export function Baseline({ step }: SceneProps) {
  const nodes: DNode[] = [
    { x: 20, y: 24, w: 190, h: 40, kind: 'ghost', label: '⋯', at: 0 },
    { x: 20, y: 112, w: 190, h: 62, kind: 'key', label: 'MoE layer', at: 80 },
    { x: 20, y: 222, w: 190, h: 62, label: 'Attention', note: 'GQA', at: 40 },
    { x: 20, y: 332, w: 190, h: 40, kind: 'ghost', label: '⋯', at: 0 },
    { x: 20, y: 384, w: 190, h: 34, kind: 'ghost', label: <TeX math="\times\,n_l"/>, at: 60 },
    { x: 290, y: 8, w: 582, h: 454, kind: 'frame', at: 220 },
    { x: 318, y: 26, w: 230, h: 26, kind: 'ghost', label: `Expert granularity g = ${mobileMoe[0].granularity}`, at: 420 },
    ...['1', '2', '⋯', String(mobileMoe[0].granularity)].map((label, i): DNode => ({ x: 318 + i * 50, y: 60, w: 44, h: 34, kind: label === '⋯' ? 'ghost' : 'soft', label, at: 460 + i * 40 })),
    { x: 318, y: 214, w: 96, h: 60, label: <TeX math="\mathrm{FFN}_1"/>, at: 360 },
    { x: 426, y: 214, w: 96, h: 60, label: <TeX math="\mathrm{FFN}_2"/>, at: 400 },
    { x: 530, y: 214, w: 40, h: 60, kind: 'ghost', label: '⋯', at: 420 },
    { x: 578, y: 214, w: 96, h: 60, label: <TeX math="\mathrm{FFN}_E"/>, at: 440 },
    { x: 300, y: 418, w: 116, h: 40, kind: 'ghost', label: <span className="hl-small">E routed<br/>experts</span>, at: 500 },
    { x: 718, y: 214, w: 130, h: 60, kind: 'warm', label: <TeX math="\mathrm{FFN}^{(s)}"/>, at: 480 },
    { x: 708, y: 176, w: 150, h: 30, kind: 'ghost', label: <span className="hl-small">shared expert</span>, at: 520 },
    { x: 420, y: 360, w: 200, h: 52, label: 'top-k router', at: 540 },
  ];
  const edges: DEdge[] = [
    { d: 'M115 332 V290', at: 120 }, { d: 'M115 222 V180', at: 160 }, { d: 'M115 112 V70', at: 200 },
    { d: 'M210 112 L290 8', kind: 'faint', arrow: false, at: 240 }, { d: 'M210 174 L290 462', kind: 'faint', arrow: false, at: 240 },
    { d: 'M318 94 L318 214 M514 94 L414 214', kind: 'dashed', arrow: false, at: 520 },
    { d: 'M520 448 V416', at: 600 },
    { d: 'M520 360 C 520 320, 366 322, 366 278', kind: 'key', at: 700 },
    { d: 'M520 360 C 520 320, 626 322, 626 278', kind: 'key', at: 740 },
    { d: 'M520 360 C 520 330, 474 326, 474 278', kind: 'faint', at: 760 },
    { d: 'M520 432 H783 V278', kind: 'warm', at: 780 },
  ];
  return <div className="hl-baseline">
    <figure>
      <Diagram w={880} h={470} nodes={nodes} edges={edges}/>
      <figcaption className="hl-in" style={d(900)}><TeX block math="y=\sum_{i\in\mathcal{T}_k(x)} g_i(x)\,\mathrm{FFN}_i(x)\;+\;\mathrm{FFN}^{(s)}(x)"/></figcaption>
    </figure>
    <div className="hl-family">
      <h2 className="hl-in" style={d(200)}>MobileMoE model sizes</h2>
      <table className="hl-in" style={d(300)}>
        <thead><tr><th/><th><TeX math="d_{\text{model}}"/></th><th><TeX math="n_l"/></th><th><TeX math="n_h"/></th><th><TeX math="g"/></th><th>Active / total parameters</th></tr></thead>
        <tbody>{mobileMoe.map(m => <tr key={m.size} data-pick={m.size === 'S' && step >= 1}><th>{m.size}</th><td>{m.dModel}</td><td>{m.layers}</td><td>{m.heads}</td><td>{m.granularity}</td><td>{m.active} / {m.total}</td></tr>)}</tbody>
      </table>
      <p className="hl-family-note hl-in" style={d(400)}>SwiGLU · GQA (4 KV heads) · <TeX math="d_{\text{ff}}=4\,d_{\text{model}}"/></p>
      <dl className="hl-setup" {...on(step >= 1)}>
        <div><dt>Model</dt><dd>MobileMoE-S</dd></div>
        <div><dt>Data</dt><dd>DCLM</dd></div>
        <div><dt>Training budget</dt><dd>5B tokens</dd></div>
        <div><dt>Optimizer</dt><dd>Muon + AdamW · WSD</dd></div>
        <div><dt>Evaluation</dt><dd>Mean of qa_rc, basic_skills and mmlu</dd></div>
      </dl>
    </div>
  </div>;
}

/* ───────────── Hyperparameter scaling law ───────────── */
export function Law({ step }: SceneProps) {
  return <div className="hl-law" data-focus={step >= 1}>
    <div className="hl-law-formulas">
      <TeX block className="hl-wipe" style={d(100)} math="\eta^*(C,A)=k_\eta\,C^{\gamma_\eta}\,\htmlClass{hl-key}{A^{\delta_\eta}}"/>
      <TeX block className="hl-wipe" style={d(420)} math="B^*(D,A)=k_B\,D^{\gamma_B}\,\htmlClass{hl-key}{A^{\delta_B}}"/>
      <TeX block className="hl-wipe hl-law-ratio" style={d(740)} math="\htmlClass{hl-key}{A}=E_{\text{act}}\,/\,E_{\text{tot}}"/>
    </div>
    <dl className="hl-law-terms hl-in" style={d(1000)}>
      <div><dt><TeX math="\eta^*"/></dt><dd>peak learning rate</dd></div>
      <div><dt><TeX math="B^*"/></dt><dd>global batch (tokens)</dd></div>
      <div><dt><TeX math="C,\ D"/></dt><dd>Compute, training tokens</dd></div>
      <div><dt><TeX math="A"/></dt><dd>Active fraction</dd></div>
    </dl>
  </div>;
}

/* ───────────── Sweep design ───────────── */
export function SweepDesign({ step }: SceneProps) {
  return <div className="hl-design">
    <section className="hl-stage hl-scale" style={d(100)}>
      <header><span>Stage 1</span><b>15</b></header>
      <div className="hl-mini-grid">
        <i/>{sweepBatches.map(batch => <em key={batch}>{batch}</em>)}
        {sweepLrs.map((lr, row) => <Fragment key={lr}><em>{lr}</em>{sweepBatches.map((batch, col) => <span key={batch} className="hl-cell-in" style={d(250 + (row + col) * 50)}/>)}</Fragment>)}
      </div>
      <p>Muon peak LR × global batch<br/>Fixed: AdamW 1.5× · decay 40%</p>
    </section>
    <div className="hl-stage-link" {...on(step >= 1)}><svg viewBox="0 0 64 20"><path d="M2 10 H58 M51 4 L58 10 L51 16" pathLength={1}/></svg><span>Keep best<br/>LR · batch</span></div>
    <section className="hl-stage" {...on(step >= 1)}>
      <header><span>Stage 2</span><b>2</b></header>
      <div className="hl-choice">{stageTwo.map(c => <span key={c.label} data-reused={c.reused}>{c.label}{c.reused && <small>Reused</small>}</span>)}</div>
      <p>AdamW multiplier</p>
    </section>
    <div className="hl-stage-link" {...on(step >= 2)}><svg viewBox="0 0 64 20"><path d="M2 10 H58 M51 4 L58 10 L51 16" pathLength={1}/></svg><span>Keep best<br/>settings</span></div>
    <section className="hl-stage" {...on(step >= 2)}>
      <header><span>Stage 3</span><b>2</b></header>
      <div className="hl-choice">{stageThree.map(c => <span key={c.label} data-reused={c.reused}>{c.label}{c.reused && <small>Reused</small>}</span>)}</div>
      <p>WSD decay ratio</p>
    </section>
    <p className="hl-design-total" {...on(step >= 2)}>15 + 2 + 2 = <b>19</b> new runs, parallel within each stage</p>
  </div>;
}

/* ───────────── Stage 1 heatmap ───────────── */
const ramp = [[241, 242, 245], [205, 219, 236], [117, 160, 207], [38, 104, 172]];
function heat(t: number) {
  const x = Math.min(.999, Math.max(0, t)) * (ramp.length - 1), i = Math.floor(x), f = x - i;
  const [a, b] = [ramp[i], ramp[i + 1]];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
}
export function Heatmap({ step }: SceneProps) {
  const flat = stageOne.flat(), min = Math.min(...flat), max = Math.max(...flat);
  const order = [...flat].sort((a, b) => b - a);
  return <div className="hl-heat" data-focus={step >= 1}>
    <div className="hl-heat-grid">
      <span className="hl-heat-corner hl-fade">LR ＼ batch</span>
      {sweepBatches.map(batch => <span key={batch} className="hl-heat-col hl-fade" style={d(80)}>{batch}</span>)}
      {sweepLrs.map((lr, row) => <Fragment key={lr}>
        <span className="hl-heat-row hl-fade" style={d(120 + row * 40)}>{lr}</span>
        {stageOne[row].map((value, col) => {
          const t = (value - min) / (max - min), rank = order.indexOf(value) + 1;
          return <div key={col} className="hl-heat-cell" data-best={rank === 1} data-light={t > .6}
            {...dim(step >= 1 && rank > 2)} style={d(160 + (row + col) * 60, { '--cell': heat(t) } as CSSProperties)}>
            <b className="hl-fade" style={d(320 + (row + col) * 60)} {...(rank === 1 ? { 'data-morph': 'carry-39136' } : {})}>{fmt(value)}</b>
          </div>;
        })}
      </Fragment>)}
    </div>
    <aside className="hl-heat-side">
      <div className="hl-legend hl-in" style={d(400)}><span>{fmt(min)}</span><i style={{ background: `linear-gradient(90deg, ${[0, .33, .66, 1].map(heat).join(',')})` }}/><span>{fmt(max)}</span><em>Equal-weight mean (%)</em></div>
      <div className="hl-callouts" {...on(step >= 1)}>
        <div className="hl-callout hl-callout-key"><span>Stage 1 winner</span><b>LR 0.003 · batch 128</b><em>39.136%</em></div>
        <div className="hl-callout"><span>Runner-up</span><b>LR 0.002 · batch 32</b><em>39.025% · gap of 0.111</em></div>
      </div>
    </aside>
  </div>;
}

/* ───────────── Stage 2 / 3 refinement ───────────── */
const axis = { low: 38.5, high: 39.7, height: 330 };
const barHeight = (v: number) => (v - axis.low) / (axis.high - axis.low) * axis.height;
function RefinePanel({ title, fixed, rows, visible, delay, carry }: { title: string; fixed: string; rows: typeof stageTwo; visible: boolean; delay: number; carry?: Record<string, string> }) {
  return <section className="hl-refine-panel" {...on(visible)}>
    <header><h2>{title}</h2><p>{fixed}</p></header>
    <div className="hl-refine-plot">
      {[38.5, 38.9, 39.3, 39.7].map(t => <div key={t} className="hl-refine-tick" style={{ bottom: barHeight(t) }}><span>{t.toFixed(1)}</span></div>)}
      {rows.map((row, i) => <div key={row.label} className="hl-refine-bar" data-win={row.win} data-reused={row.reused}>
        {visible && <>
          <div className="hl-refine-fill hl-grow-y" style={d(delay + i * 90, { height: barHeight(row.avg) })}/>
          <div className="hl-refine-label" style={{ bottom: barHeight(row.avg) + 10 }}><b className="hl-fade" style={d(delay + 300 + i * 90)} {...(carry?.[row.label] ? { 'data-morph': carry[row.label] } : {})}>{fmt(row.avg)}</b></div>
        </>}
        <span>{row.label}{row.reused && <small>Reused</small>}</span>
      </div>)}
    </div>
  </section>;
}
export function Refine({ step }: SceneProps) {
  return <div className="hl-refine">
    <RefinePanel title="Stage 2 · AdamW multiplier" fixed="LR 0.003 · batch 128 · decay 40%" rows={stageTwo} visible delay={160} carry={{ '1.5×': 'carry-39136', '1.4×': 'carry-39564' }}/>
    <RefinePanel title="Stage 3 · WSD decay" fixed="LR 0.003 · batch 128 · AdamW 1.4×" rows={stageThree} visible={step >= 1} delay={0}/>
    <p className="hl-axis-note hl-fade" style={d(400)}>Equal-weight mean (%) · Axis minimum 38.5</p>
  </div>;
}

/* ───────────── The winning configuration ───────────── */
export function Winner() {
  const params = [
    { label: 'Muon peak LR', value: '0.003' }, { label: 'Global batch', value: '128' },
    { label: 'AdamW multiplier', value: '1.4×' }, { label: 'WSD decay', value: '40%' },
  ];
  // Schematic learning-rate schedule: short warmup, stable peak, decay over the last 40%.
  const W = 1408, H = 150, x = (p: number) => 60 + p * (W - 80), y = (lr: number) => 20 + (1 - lr) * 100;
  const curve = `M${x(0)} ${y(0)} L${x(.03)} ${y(1)} L${x(.6)} ${y(1)} C ${x(.75)} ${y(1)}, ${x(.85)} ${y(.15)}, ${x(1)} ${y(.03)}`;
  return <div className="hl-winner">
    <div className="hl-winner-core">
      <span className="hl-overline hl-fade" style={d(200)}>Equal-weight mean</span>
      <div className="hl-winner-value"><b className="hl-rise" data-morph="carry-39564" style={d(100)}>{fmt(winner.score.avg)}</b><i className="hl-fade" style={d(500)}>%</i></div>
      <dl className="hl-in" style={d(600)}><div><dt>qa_rc</dt><dd>{fmt(winner.score.qa)}</dd></div><div><dt>basic_skills</dt><dd>{fmt(winner.score.basic)}</dd></div><div><dt>mmlu</dt><dd>{fmt(winner.score.mmlu)}</dd></div></dl>
      <p className="hl-winner-range hl-in" style={d(760)}>19 runs · {fmt(winner.worst)} – {fmt(winner.score.avg)}</p>
    </div>
    <dl className="hl-params hl-scale" style={d(200)}>{params.map((p, i) => <div key={p.label} className="hl-from-right" style={d(380 + i * 90)}><dt>{p.label}</dt><dd>{p.value}</dd></div>)}</dl>
    <figure className="hl-wsd">
      <svg viewBox={`0 0 ${W} ${H}`} aria-label="WSD schedule: warm up, hold peak LR, then decay over the final 40%">
        <rect x={x(.6)} y="14" width={x(1) - x(.6)} height="112" className="hl-wsd-decay hl-fade" style={d(900)}/>
        <line x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)} className="hl-axis-line"/>
        <path d={curve} className="hl-wsd-curve hl-draw" pathLength={1} style={d(700, { animationDuration: '900ms' })}/>
        <text x={x(.06)} y={y(1) - 10} className="hl-svg-small hl-fade" style={d(1000)}>peak LR 0.003</text>
        <text x={x(.8)} y={y(1) - 10} textAnchor="middle" className="hl-svg-small hl-svg-key hl-fade" style={d(1000)}>decay 40%</text>
        <text x={x(1)} y={H - 4} textAnchor="end" className="hl-svg-muted hl-svg-tiny">Training progress →</text>
      </svg>
    </figure>
  </div>;
}

/* ───────────── Distributed Muon: one owner per matrix (Upwash roadmap 038) ───────────── */
const rankTone = ['#13808a', '#4ea4ad', '#8ec5ca', '#c4e1e3'];
type Cell = 'raw' | 'owned' | 'done';
function Matrices({ x, y, rank, cell, at }: { x: number; y: number; rank: number; cell: Cell; at: number }) {
  // Four whole matrices W0..W3. Grey = gradient or momentum; colour = orthogonalized by that matrix's owner.
  return <g className="hl-fade" style={d(at)}>
    {[0, 1, 2, 3].map(i => {
      const mx = x + i * 27, own = i === rank;
      if (cell === 'owned' && !own) return <rect key={i} x={mx} y={y - 11} width={22} height={22} className="hl-matrix-idle"/>;
      return <g key={i}>
        <rect x={mx} y={y - 11} width={22} height={22} fill={cell === 'raw' ? '#d2d2d7' : rankTone[i]} className="hl-matrix-frame-solid"/>
        {cell === 'owned' && <line x1={mx + 11} x2={mx + 11} y1={y - 11} y2={y + 11} className="hl-matrix-grid"/>}
      </g>;
    })}
  </g>;
}
export function DistributedMuon() {
  const steps: { x: number; name: string; note: string; cell: Cell; comm?: boolean }[] = [
    { x: 150, name: 'all_reduce', note: 'DDP · full gradient', cell: 'raw', comm: true },
    { x: 390, name: 'momentum', note: 'Full buffer on every rank', cell: 'raw' },
    { x: 630, name: 'Newton–Schulz', note: 'Owner only: i mod N', cell: 'owned' },
    { x: 870, name: 'broadcast', note: 'bf16 update from owner', cell: 'done', comm: true },
    { x: 1110, name: 'apply update', note: 'Same weights everywhere', cell: 'done' },
  ];
  const lanes = [100, 170, 240, 310];
  return <div className="hl-muon">
    <svg viewBox="0 0 1408 390" className="hl-muon-svg" role="img" aria-label="Every rank all-reduces gradients and updates full momentum. Each whole matrix is orthogonalized only by its owner rank, then broadcast, and every rank applies the same update.">
      {steps.map((s, i) => <g key={s.name} className="hl-fade" style={d(60 + i * 70)}>
        <text x={s.x + 50} y="22" textAnchor="middle" className={`hl-svg-mono ${s.comm ? 'hl-svg-key' : ''}`}>{s.name}</text>
        <text x={s.x + 50} y="44" textAnchor="middle" className="hl-svg-muted hl-svg-tiny">{s.note}</text>
      </g>)}
      {lanes.map((y, r) => <g key={r}>
        <text x="40" y={y + 5} className="hl-svg-muted hl-svg-tiny">rank {r}</text>
        {steps.slice(0, -1).map((s, i) => <path key={i} d={`M${s.x + 116} ${y} H${steps[i + 1].x - 14}`} className="hl-edge hl-edge-faint hl-draw" pathLength={1} style={d(720 + i * 120)}/>)}
        {steps.map((s, i) => <Matrices key={s.name} x={s.x} y={y} rank={r} cell={s.cell} at={200 + i * 120}/>)}
      </g>)}
      <text x="40" y="372" className="hl-svg-muted hl-svg-tiny hl-fade" style={d(900)}>4 ranks and 4 matrices shown · runs use 8 H200s and 160 dense matrices</text>
    </svg>
    <div className="hl-muon-math hl-in" style={d(900)}>
      <TeX block math="\operatorname{owner}(W_i)=i \bmod N"/>
      <p>Whole matrices only: <TeX math="X X^{\top}"/> mixes every row, so a matrix cannot be split<br/>
        Dense Muon <b>47.3 → 17.6 ms</b> per step · optimizer state identical to <code>torch.optim.Muon</code><br/>
        Moonlight's ZeRO-1 version shards memory but repeats NS on every rank; we split the NS work</p>
    </div>
  </div>;
}

/* ───────────── Distributed expert Muon (Upwash roadmap 038) ───────────── */
export function DistributedExpertMuon() {
  const shapes = [{ w: 34, h: 34, tone: '#13808a' }, { w: 34, h: 17, tone: '#8ec5ca' }];
  const buckets = [
    { name: 'gate_up', count: '1,200 × (768×768)' },
    { name: 'down', count: '1,200 × (768×384)' },
  ];
  return <div className="hl-bucket">
    <svg viewBox="0 0 1408 400" className="hl-bucket-svg" role="img" aria-label="Expert matrices are grouped into two shape buckets. Each bucket is split into equal chunks across eight ranks, orthogonalized with a batched Newton–Schulz, and shared with one all-gather per bucket.">
      <text x="0" y="24" className="hl-svg-mono hl-fade">Expert weights · 20 layers × 60 experts</text>
      {[0, 1, 2].map(layer => <g key={layer} className="hl-fade" style={d(150 + layer * 80)}>
        <text x="0" y={92 + layer * 110} className="hl-svg-muted hl-svg-tiny">{layer === 2 ? 'layer 20' : `layer ${layer + 1}`}</text>
        {Array.from({ length: 6 }, (_, e) => {
          const s = shapes[e % 2];
          return <rect key={e} x={74 + e * 52} y={66 + layer * 110 - s.h / 2 + 20} width={s.w} height={s.h} rx="3" fill={s.tone}/>;
        })}
      </g>)}
      {[0, 1].map(b => <g key={b}>
        <path d={`M410 ${140 + b * 140} H500`} className="hl-edge hl-edge-line hl-draw" pathLength={1} style={d(1180 + b * 80)}/>
        {[0, 1, 2, 3, 4].map(k => <rect key={k} x={520 + k * 10} y={124 + b * 140 - k * 8 - shapes[b].h / 2} width={shapes[b].w * 1.6} height={shapes[b].h * 1.6} rx="4" fill={shapes[b].tone} fillOpacity={.25 + k * .17} stroke={shapes[b].tone} className="hl-fade" style={d(560 + b * 80 + k * 40)}/>)}
        <text x="640" y={134 + b * 140} className="hl-svg-mono hl-fade" style={d(760 + b * 80)}>{buckets[b].name}</text>
        <text x="640" y={158 + b * 140} className="hl-svg-muted hl-svg-tiny hl-fade" style={d(760 + b * 80)}>{buckets[b].count}</text>
        <path d={`M820 ${140 + b * 140} H880`} className="hl-edge hl-edge-line hl-draw" pathLength={1} style={d(1260 + b * 80)}/>
        {Array.from({ length: 8 }, (_, r) => <rect key={r} x={894 + r * 26} y={126 + b * 140} width="22" height="28" rx="3" fill={rankTone[r % 4]} className="hl-fade" style={d(900 + b * 80 + r * 30)}/>)}
        <path d={`M1110 ${140 + b * 140} H1170`} className="hl-edge hl-edge-key hl-draw" pathLength={1} style={d(1520 + b * 80)}/>
        <rect x="1180" y={112 + b * 140} width="200" height="56" rx="12" className="hl-node hl-node-key hl-draw-box" pathLength={1} style={d(1380 + b * 80)}/>
        <text x="1280" y={146 + b * 140} textAnchor="middle" className="hl-svg-mono hl-fade" style={d(1460 + b * 80)}>all_gather</text>
      </g>)}
      <text x="998" y="96" textAnchor="middle" className="hl-svg-small hl-fade" style={d(880)}>8 ranks × 150 · vmap NS</text>
      <text x="1280" y="96" textAnchor="middle" className="hl-svg-small hl-fade" style={d(1360)}>1 per bucket</text>
    </svg>
    <div className="hl-bucket-math hl-in" style={d(1100)}>
      <TeX block math="\mathrm{NS}\bigl([\,W_1;\,\dots;\,W_B\,]\bigr)=[\,\mathrm{NS}(W_1);\,\dots;\,\mathrm{NS}(W_B)\,]"/>
      <p>Expert Muon <b>93.5 → 31.1 ms</b> per step · chunks zero-padded when <TeX math="B"/> is not a multiple of <TeX math="N"/><br/>
        Step time with both: batch 128 <b>664.9 → 569.1 ms</b> (+17%) · batch 32 <b>302.2 → 201.4 ms</b> (+50%)<br/>
        Benchmark on 8 H200s with random tokens · not yet used in the campaign runs</p>
    </div>
  </div>;
}

/* ───────────── PLE, after Raschka's Gemma 4 figures ───────────── */
export function Ple() {
  const nodes: DNode[] = [
    { x: 20, y: 18, w: 300, h: 404, kind: 'frame', at: 0 },
    { x: 25, y: 26, w: 138, h: 28, kind: 'ghost', label: <span className="hl-small">Transformer block ℓ</span>, at: 40 },
    { x: 60, y: 334, w: 220, h: 50, label: 'Attention', at: 120 },
    { x: 155, y: 284, w: 30, h: 30, kind: 'op', label: '+', at: 200 },
    { x: 60, y: 204, w: 220, h: 50, label: 'Feed-forward', at: 260 },
    { x: 155, y: 154, w: 30, h: 30, kind: 'op', label: '+', at: 320 },
    { x: 155, y: 74, w: 30, h: 30, kind: 'op', label: '+', at: 380 },
    { x: 196, y: 128, w: 40, h: 26, kind: 'ghost', label: <TeX math="z"/>, at: 340 },
    { x: 60, y: 440, w: 220, h: 38, label: <span className="hl-small">token embedding <TeX math="e_t"/></span>, at: 60 },
    { x: 60, y: 494, w: 220, h: 36, kind: 'pill', label: <span className="hl-small">token IDs <TeX math="t"/></span>, at: 20 },
    // PLE path, after the block computes z
    { x: 372, y: 147, w: 150, h: 44, label: <TeX math="\operatorname{gate}(z)"/>, at: 520 },
    { x: 556, y: 154, w: 30, h: 30, kind: 'op', label: '⊙', at: 580 },
    { x: 660, y: 147, w: 120, h: 44, kind: 'warm', label: <TeX math="p_\ell"/>, at: 640 },
    { x: 501, y: 92, w: 140, h: 40, label: <TeX math="W_{\text{up}}"/>, at: 700 },
    { x: 501, y: 34, w: 140, h: 40, label: 'RMSNorm', at: 760 },
    // how p is built
    { x: 372, y: 404, w: 150, h: 40, label: <TeX math="W_{\text{proj}}"/>, at: 300 },
    { x: 620, y: 491, w: 200, h: 42, kind: 'warm', label: <TeX math="E_{\text{PLE}}[t]"/>, at: 340 },
    { x: 705, y: 409, w: 30, h: 30, kind: 'op', label: '+', at: 400 },
    { x: 600, y: 300, w: 240, h: 42, label: <span className="hl-small">× 1/√2, then slice layer ℓ</span>, at: 460 },
  ];
  const edges: DEdge[] = [
    { d: 'M170 494 V478', at: 40 }, { d: 'M170 440 V384', at: 100 }, { d: 'M170 334 V314', at: 180 }, { d: 'M170 284 V254', at: 240 },
    { d: 'M170 204 V184', at: 300 }, { d: 'M170 154 V104', at: 360 }, { d: 'M170 74 V8', at: 420 },
    { d: 'M170 404 H40 V299 H155', kind: 'faint', at: 200 }, { d: 'M170 269 H40 V169 H155', kind: 'faint', at: 280 },
    { d: 'M185 169 H372', kind: 'warm', at: 500 }, { d: 'M522 169 H556', kind: 'warm', at: 560 }, { d: 'M660 169 H586', kind: 'warm', at: 620 },
    { d: 'M571 154 V132', kind: 'warm', at: 680 }, { d: 'M571 92 V74', kind: 'warm', at: 740 }, { d: 'M501 54 H260 V89 H185', kind: 'warm', at: 800 },
    { d: 'M280 459 H300 V424 H372', at: 280 }, { d: 'M522 424 H705', at: 380 }, { d: 'M280 512 H620', kind: 'warm', at: 320 },
    { d: 'M720 491 V439', kind: 'warm', at: 380 }, { d: 'M720 409 V342', kind: 'warm', at: 440 }, { d: 'M720 300 V191', kind: 'warm', at: 500 },
  ];
  return <div className="hl-arch-fig">
    <Diagram w={880} h={540} nodes={nodes} edges={edges}/>
    <aside className="hl-arch-math">
      <TeX block className="hl-in" style={d(600)} math="p=\tfrac{1}{\sqrt{2}}\bigl(E_{\text{PLE}}[t]+W_{\text{proj}}\,e_t\bigr)"/>
      <TeX block className="hl-in" style={d(720)} math="\mathrm{out}_\ell=z_\ell+\operatorname{RMSNorm}\!\bigl(W_{\text{up}}\,(\operatorname{gate}(z_\ell)\odot p_\ell)\bigr)"/>
      <p className="hl-model-size">Gemma 4 E2B · 2.3B effective / 5.1B total parameters</p>
    </aside>
  </div>;
}

/* ───────────── STEM, after the paper's Figure 2 (a) and (c) ───────────── */
function FfnDiagram({ stem }: { stem: boolean }) {
  const nodes: DNode[] = [
    { x: 150, y: 8, w: 140, h: 40, kind: 'pill', label: stem ? <TeX math="\text{input }x(t)"/> : <TeX math="\text{input }x"/>, at: 0 },
    { x: 220, y: 96, w: 190, h: 52, label: <TeX math="\mathrm{SiLU}(W^{g}\,\cdot)"/>, at: 80 },
    stem
      ? { x: 10, y: 178, w: 170, h: 72, kind: 'warm', label: <TeX math="U_\ell[t]"/>, note: 'embedding table', at: 160 }
      : { x: 30, y: 188, w: 140, h: 52, label: <TeX math="W^{u}\,\cdot"/>, at: 160 },
    { x: 298, y: 197, w: 34, h: 34, kind: 'op', label: '⊙', at: 240 },
    { x: 220, y: 280, w: 190, h: 52, label: <TeX math="W^{d}\,\cdot"/>, at: 300 },
    { x: 245, y: 372, w: 140, h: 40, kind: 'pill', label: <TeX math="\text{output }y"/>, at: 360 },
  ];
  if (stem) nodes.push({ x: 40, y: 96, w: 110, h: 40, kind: 'pill', label: <TeX math="\text{token }t"/>, at: 120 });
  const edges: DEdge[] = [
    { d: 'M220 48 V70 H315 V94', at: 60 },
    stem ? { d: 'M95 136 V176', kind: 'warm', at: 180 } : { d: 'M220 48 V70 H100 V186', at: 140 },
    { d: 'M315 148 V195', at: 200 },
    { d: `M${stem ? 180 : 170} 214 H296`, kind: stem ? 'warm' : 'line', at: 260 },
    { d: 'M315 231 V278', at: 320 }, { d: 'M315 332 V370', at: 380 },
  ];
  return <Diagram w={430} h={416} nodes={nodes} edges={edges}/>;
}
export function Stem({ step }: SceneProps) {
  return <div className="hl-stem">
    <figure className="hl-in" style={d(0)}>
      <figcaption className="hl-fig-label">(a) SwiGLU FFN</figcaption>
      <FfnDiagram stem={false}/>
      <TeX block math="y=W^{d}\bigl(\mathrm{SiLU}(W^{g}x)\odot W^{u}x\bigr)"/>
    </figure>
    <figure className="hl-in" style={d(160)}>
      <figcaption className="hl-fig-label hl-fig-label-key">(c) STEM</figcaption>
      <FfnDiagram stem/>
      <TeX block math="y_\ell=W^{d}_\ell\bigl(\mathrm{SiLU}(W^{g}_\ell x)\odot U_\ell[t]\bigr)"/>
    </figure>
    <aside className="hl-stem-notes">
      <div className="hl-variants" {...on(step >= 1)}><span>Layers tested</span><b>One third</b><b>One half</b><b>All layers</b></div>
    </aside>
  </div>;
}

/* ───────────── Gated attention, after the paper's Figure 1 (left) ───────────── */
export function GatedAttention({ step }: SceneProps) {
  const proj = [{ x: 40, label: 'W_q', name: 'Query' }, { x: 270, label: 'W_k', name: 'Key' }, { x: 500, label: 'W_v', name: 'Value' }];
  const nodes: DNode[] = [
    ...proj.flatMap((p, i): DNode[] => [
      { x: p.x + 8, y: 414, w: 160, h: 56, kind: 'soft', at: i * 40 },
      { x: p.x, y: 422, w: 160, h: 56, label: <TeX math={p.label}/>, at: 30 + i * 40 },
      { x: p.x, y: 482, w: 160, h: 24, kind: 'ghost', label: <span className="hl-small">{p.name}</span>, at: 60 + i * 40 },
      { x: p.x + 65, y: 352, w: 30, h: 30, kind: 'op', label: <span className="hl-faint-label">G<sub>{4 - i}</sub></span>, at: 140 + i * 40 },
    ]),
    { x: 40, y: 262, w: 620, h: 56, label: 'Scaled Dot-Product Attention', at: 260 },
    { x: 280, y: 182, w: 140, h: 44, label: 'Concat', at: 340 },
    { x: 333, y: 122, w: 34, h: 34, kind: 'op', label: <b className="hl-key-label">G<sub>1</sub></b>, at: 420 },
    { x: 386, y: 124, w: 210, h: 30, kind: 'ghost', label: <span className="hl-small hl-key-label">Gate tested here</span>, at: 480 },
    { x: 270, y: 54, w: 160, h: 44, label: <TeX math="W_o"/>, at: 500 },
    { x: 335, y: 2, w: 30, h: 30, kind: 'op', label: <span className="hl-faint-label">G<sub>5</sub></span>, at: 560 },
  ];
  const edges: DEdge[] = [
    ...proj.flatMap((p, i): DEdge[] => [{ d: `M${p.x + 80} 422 V386`, arrow: false, at: 100 + i * 40 }, { d: `M${p.x + 80} 352 V322`, at: 200 + i * 40 }]),
    { d: 'M350 262 V230', at: 320 }, { d: 'M350 182 V160', kind: 'key', at: 400 }, { d: 'M350 122 V102', kind: 'key', at: 460 }, { d: 'M350 54 V36', at: 540 },
  ];
  const cells = Array.from({ length: 8 });
  return <div className="hl-gate">
    <Diagram w={700} h={510} nodes={nodes} edges={edges} className="hl-gate-fig"/>
    <aside className="hl-gate-side">
      <TeX block className="hl-in" style={d(500)} math="Y'=Y\odot\sigma(X\,W_\theta)"/>
      <p className="hl-in" style={d(580)}><TeX math="Y"/>: per-head SDPA output · <TeX math="X"/>: pre-norm hidden state.</p>
      <div className="hl-gate-shapes">
        <div className="hl-scale" style={d(700)}>
          <h3>headwise <TeX math="\sigma\in\mathbb{R}^{n\times q}"/></h3>
          <div className="hl-cells">{cells.map((_, i) => <i key={i}/>)}<b>⊙</b><i className="hl-cell-key"/></div>
          <p>One scalar per head</p>
        </div>
        <div {...on(step >= 1)}>
          <h3>elementwise <TeX math="\sigma\in\mathbb{R}^{n\times q\times d_k}"/></h3>
          <div className="hl-cells">{cells.map((_, i) => <i key={i}/>)}<b>⊙</b>{cells.map((_, i) => <i key={i} className="hl-cell-key"/>)}</div>
          <p>One gate per dimension · ≈ <TeX math="d_k"/>× the gate parameters</p>
        </div>
      </div>
    </aside>
  </div>;
}

/* ───────────── Architecture results at 5B tokens ───────────── */
const archScale = 380, zero = 760;
export function ArchResults({ step }: SceneProps) {
  return <div className="hl-arch">
    <svg viewBox="0 0 1000 520" className="hl-arch-svg" role="img" aria-label="Mean difference from baseline: PLE +0.250, STEM −0.129, −0.493 and −0.734, G1 elementwise −0.857 and headwise −0.959.">
      {[-1, -.5, .25].map(t => <g key={t} className="hl-fade"><line x1={zero + t * archScale} y1="40" x2={zero + t * archScale} y2="500" className="hl-grid-line"/><text x={zero + t * archScale} y="518" textAnchor="middle" className="hl-svg-muted hl-svg-tiny">{signed(t, 2)}</text></g>)}
      <line x1={zero} y1="40" x2={zero} y2="500" className="hl-zero hl-draw" pathLength={1} style={d(60)}/>
      <text x={zero} y="26" textAnchor="middle" className="hl-svg-muted hl-svg-tiny hl-fade">baseline 39.564%</text>
      {architectures.map((a, i) => {
        const y = 62 + i * 72, width = Math.abs(a.delta) * archScale, x = a.delta > 0 ? zero : zero - width;
        return <g key={a.id} className={`hl-arch-row hl-arch-${a.family}`} {...dim(step >= 1 && a.family === 'ple')}>
          <text x="0" y={y + 22} className="hl-svg-label hl-fade" style={d(100 + i * 50)}>{a.name}</text>
          <text x="0" y={y + 46} className="hl-svg-muted hl-svg-tiny hl-fade" style={d(100 + i * 50)}>{fmt(a.avg)}%</text>
          <rect x={x} y={y + 4} width={width} height="32" rx="6" className={`hl-arch-bar hl-grow-x ${a.delta < 0 ? 'hl-grow-from-right' : ''}`} style={d(220 + i * 70)}/>
          <text x={a.delta > 0 ? x + width + 14 : zero + 14} y={y + 27} className="hl-svg-value hl-fade" style={d(560 + i * 70)}>{signed(a.delta)}</text>
        </g>;
      })}
    </svg>
    <aside className="hl-side">
      <div className="hl-hero hl-in" style={d(500)}><span>Only positive gain</span><b><CountUp value={0.25} sign delay={700}/></b><em>Gemma 4 PLE · 39.814%</em></div>
      <div className="hl-callouts" {...on(step >= 1)}>
        <div className="hl-callout"><span>STEM</span><b>Replacing more layers costs more points</b><em>−0.129 → −0.493 → −0.734</em></div>
        <div className="hl-callout hl-callout-key"><span>Gated attention</span><b>Both gates trail the baseline</b></div>
      </div>
    </aside>
  </div>;
}

/* ───────────── Gated attention at 10B tokens ───────────── */
const gateAxis = { low: 37, high: 42, x: 210, width: 600 };
const gateX = (v: number) => gateAxis.x + (v - gateAxis.low) / (gateAxis.high - gateAxis.low) * gateAxis.width;
export function GatedScale({ step }: SceneProps) {
  const groups = [
    { label: '5B tokens', baseline: scaleCheck.fiveB.baseline, gated: scaleCheck.fiveB.gated, delta: scaleCheck.fiveB.delta },
    { label: '10B tokens', baseline: scaleCheck.tenB.baseline.avg, gated: scaleCheck.tenB.gated.avg, delta: scaleCheck.tenB.delta },
  ];
  const deltas: [string, number][] = [
    ['qa_rc', scaleCheck.tenB.gated.qa - scaleCheck.tenB.baseline.qa],
    ['basic_skills', scaleCheck.tenB.gated.basic - scaleCheck.tenB.baseline.basic],
    ['mmlu', scaleCheck.tenB.gated.mmlu - scaleCheck.tenB.baseline.mmlu],
  ];
  return <div className="hl-gated">
    <svg viewBox="0 0 880 500" className="hl-gated-svg" role="img" aria-label="G1 elementwise trails by 0.857 at 5B tokens and by 0.171 at 10B tokens.">
      {[37, 38, 39, 40, 41, 42].map(t => <g key={t} className="hl-fade"><line x1={gateX(t)} x2={gateX(t)} y1="20" y2="452" className="hl-grid-line"/><text x={gateX(t)} y="478" textAnchor="middle" className="hl-svg-muted hl-svg-tiny">{t}</text></g>)}
      {groups.map((g, i) => {
        const y = 50 + i * 220;
        return <g key={g.label}>
          <text x="0" y={y + 46} className="hl-svg-label hl-svg-big hl-fade" style={d(80 + i * 360)}>{g.label}</text>
          {([['Baseline', g.baseline, 'hl-gated-base'], ['G1 elementwise', g.gated, 'hl-gated-gate']] as const).map(([name, value, cls], k) => <g key={name}>
            <text x="0" y={y + 96 + k * 50} className="hl-svg-muted hl-svg-small hl-fade" style={d(120 + i * 360)}>{name}</text>
            <rect x={gateAxis.x} y={y + 74 + k * 50} width={gateX(value) - gateAxis.x} height="30" rx="6" className={`${cls} hl-grow-x`} style={d(200 + i * 360 + k * 100)}/>
            <text x={gateX(value) - 10} y={y + 95 + k * 50} textAnchor="end" className="hl-svg-value-light hl-fade" style={d(560 + i * 360 + k * 100)}>{fmt(value)}</text>
          </g>)}
          <g className="hl-fade" style={d(760 + i * 360)}>
            <path d={`M${gateX(g.gated)} ${y + 138} V${y + 150} H${gateX(g.baseline)} V${y + 138}`} className="hl-gap-bracket"/>
            <text x={gateX(g.baseline) + 16} y={y + 156} className="hl-svg-delta">{signed(g.delta)}</text>
          </g>
        </g>;
      })}
    </svg>
    <aside className="hl-side" {...on(step >= 1)}>
      <div className="hl-hero"><span>Reduction in deficit</span><b>{step >= 1 ? <CountUp value={80} digits={0} suffix="%" delay={150}/> : '80%'}</b><em>−0.857 → −0.171</em></div>
      <div className="hl-delta-list"><h3>10B tokens: G1 − baseline</h3>{deltas.map(([name, value]) => <div key={name}><span>{name}</span><i><b data-sign={value > 0 ? 'up' : 'down'} style={{ width: `${Math.abs(value) * 100}px` }}/></i><em>{signed(value)}</em></div>)}</div>
    </aside>
  </div>;
}
