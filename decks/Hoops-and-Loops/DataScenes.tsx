import type { CSSProperties, ReactNode } from 'react';
import { CountUp, d, dim, fmt, on, signed } from './Primitives';
import { combine, familyLabels, pooledSd, recipes, seeds, type Family, type Score } from './data';
import { photographs } from './Photo';
import type { SceneProps } from './Scenes';

export const familyColor: Record<Family, string> = {
  'dclm-qc': '#1f8a52', dclm: '#3c79bd', falcon: '#7461c4', fineweb: '#d0782c', dolma: '#cc5a52', c4: '#a1a1a6',
};

/* ───────────── 25 recipes on Lab 8 ───────────── */
const lab = { low: 40, high: 56, x: 388, width: 600, row: 21.6 };
const labX = (v: number) => lab.x + (v - lab.low) / (lab.high - lab.low) * lab.width;
export function Ranking({ step }: SceneProps) {
  const callout = new Set([1, 11, 25]);
  const quiet = (rank: number) => step >= 1 && rank > 5 && !callout.has(rank);
  return <div className="hl-ranking">
    <div className="hl-chart">
      <svg viewBox="0 0 1060 568" className="hl-fill" role="img" aria-label="Lab 8 scores for 25 training recipes. Quality-filtered DCLM recipes take the top five places.">
        {[40, 44, 48, 52, 56].map(t => <g key={t} className="hl-fade"><line x1={labX(t)} y1="0" x2={labX(t)} y2="545" className="hl-grid-line"/><text x={labX(t)} y="564" textAnchor="middle" className="hl-svg-muted hl-svg-tiny">{t}</text></g>)}
        {recipes.map((recipe, i) => {
          const y = i * lab.row;
          return <g key={recipe.name} {...dim(quiet(recipe.rank))}>
            <text x="22" y={y + 15} textAnchor="end" className="hl-svg-rank hl-fade" style={d(100 + i * 25)}>{recipe.rank}</text>
            <rect x={lab.x} y={y + 4} width={labX(recipe.lab8) - lab.x} height="13" fill={familyColor[recipe.family]} className="hl-grow-x" style={d(250 + i * 35)}/>
            <text x={labX(recipe.lab8) + 8} y={y + 15} className="hl-svg-value-small hl-fade" style={d(600 + i * 35)}>{recipe.lab8.toFixed(2)}</text>
          </g>;
        })}
      </svg>
      <ol className="hl-names">{recipes.map((recipe, i) => <li key={recipe.name} style={{ top: i * lab.row }} data-hot={recipe.rank <= 5} {...dim(quiet(recipe.rank))}>
        <span className="hl-fade" style={d(120 + i * 25)} {...(recipe.rank <= 5 ? { 'data-morph': `recipe-${recipe.rank}` } : {})}>{recipe.name}</span>
      </li>)}</ol>
    </div>
    <aside className="hl-side">
      <ul className="hl-legend-list hl-from-right" style={d(400)}>{(Object.keys(familyLabels) as Family[]).map(f => <li key={f}><i style={{ background: familyColor[f] }}/>{familyLabels[f]}</li>)}</ul>
      <div className="hl-callouts" {...on(step >= 1)}>
        <div className="hl-callout hl-callout-key"><span>Top five</span><b>All five use quality-filtered DCLM</b><em>54.39 – 53.53</em></div>
        <div className="hl-callout"><span>Unfiltered DCLM-Baseline</span><b>11th place</b><em>50.08</em></div>
        <div className="hl-callout"><span>C4</span><b>Last place</b><em>43.77</em></div>
      </div>
    </aside>
  </div>;
}

/* ───────────── Seeds: is the top-3 order real? ───────────── */
const seedAxis = { low: 53.0, high: 54.8, x: 420, width: 700 };
const seedX = (v: number) => seedAxis.x + (v - seedAxis.low) / (seedAxis.high - seedAxis.low) * seedAxis.width;
const seedY = (i: number) => 48 + i * 88;
export function Seeds({ step }: SceneProps) {
  return <div className="hl-seeds">
    <div className="hl-chart hl-seed-chart">
      <svg viewBox="0 0 1408 480" className="hl-fill" role="img" aria-label="First-run scores and three-seed means with standard deviations for the top five recipes">
        {[53.0, 53.5, 54.0, 54.5].map(t => <g key={t} className="hl-fade"><line x1={seedX(t)} y1="10" x2={seedX(t)} y2="452" className="hl-grid-line"/><text x={seedX(t)} y="474" textAnchor="middle" className="hl-svg-muted hl-svg-tiny">{t.toFixed(1)}</text></g>)}
        {seeds.map((seed, i) => {
          const y = seedY(i), lo = seedX(seed.mean - seed.sd), hi = seedX(seed.mean + seed.sd);
          return <g key={seed.name} {...dim(step >= 1 && i >= 3)}>
            <circle cx={seedX(seed.first)} cy={y} r="9" className="hl-seed-first hl-fade" style={d(250 + i * 90)}/>
            <g className="hl-fade" style={d(1100 + i * 90)}>
              <line x1={lo} y1={y} x2={hi} y2={y} className="hl-whisker"/>
              <line x1={lo} y1={y - 10} x2={lo} y2={y + 10} className="hl-whisker"/>
              <line x1={hi} y1={y - 10} x2={hi} y2={y + 10} className="hl-whisker"/>
            </g>
            <circle cx={seedX(seed.mean)} cy={y} r="7" className="hl-seed-mean hl-slide-x" style={d(500 + i * 90, { '--from': `${seedX(seed.first) - seedX(seed.mean)}px` } as CSSProperties)}/>
            <text x="1170" y={y + 7} className="hl-svg-value hl-fade" style={d(1200 + i * 90)}>{seed.mean.toFixed(2)} <tspan className="hl-svg-muted">± {seed.sd.toFixed(2)}</tspan></text>
          </g>;
        })}
        <g {...on(step >= 1)} className="hl-svg-reveal">
          <path d="M1336 34 H1352 V242 H1336" className="hl-bracket"/>
          <text x="1364" y="134" className="hl-svg-label hl-svg-key">Tied</text>
          <text x="1364" y="160" className="hl-svg-muted hl-svg-tiny">0.22 apart</text>
        </g>
      </svg>
      <ol className="hl-seed-names">{seeds.map((seed, i) => <li key={seed.name} style={{ top: seedY(i) - 15 }} {...dim(step >= 1 && i >= 3)}>
        <span className="hl-fade" style={d(150)} data-morph={`recipe-${i + 1}`}>{seed.name}</span>
      </li>)}</ol>
    </div>
    <div className="hl-seed-foot">
      <div className="hl-seed-key hl-in" style={d(1300)}><span><i className="hl-key-ring"/>First run</span><span><i className="hl-key-dot"/>Three-seed mean ± SD</span></div>
      <div className="hl-seed-notes" {...on(step >= 1)}>
        <span>Retention: <b>7–10%</b> &gt; 20%</span>
        <span>At 7% retention: <b>FW2</b> &gt; FW3</span>
        <span>Seed SD <b>{pooledSd.lab8}</b></span>
      </div>
    </div>
  </div>;
}

/* ───────────── Where does the lead come from? ───────────── */
const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b), mid = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const metrics = [
  { key: 'qa', label: 'qa_rc', low: 48, high: 56 },
  { key: 'basic', label: 'basic_skills', low: 48, high: 72 },
  { key: 'mmlu', label: 'mmlu', low: 30, high: 41 },
] as const;
export function Strips({ step }: SceneProps) {
  const top = recipes.filter(r => r.rank <= 5), rest = recipes.filter(r => r.rank > 5);
  return <div className="hl-strips">
    {metrics.map((metric, m) => {
      const y = (v: number) => 380 - (v - metric.low) / (metric.high - metric.low) * 360;
      const topMedian = median(top.map(r => r[metric.key])), restMedian = median(rest.map(r => r[metric.key]));
      const ticks = Array.from({ length: 5 }, (_, i) => metric.low + (metric.high - metric.low) * i / 4);
      return <section key={metric.key} className="hl-strip" {...dim(step >= 1 && metric.key === 'qa')}>
        <header className="hl-in" style={d(100 + m * 120)}><h2>{metric.label}</h2><b>{signed(topMedian - restMedian, 1)}</b></header>
        <svg viewBox="0 0 420 400" aria-label={`${metric.label}: top-five median ${topMedian.toFixed(2)}, median of the other 20 ${restMedian.toFixed(2)}`} role="img">
          {ticks.map(t => <g key={t} className="hl-fade"><line x1="52" x2="410" y1={y(t)} y2={y(t)} className="hl-grid-line"/><text x="40" y={y(t) + 5} textAnchor="end" className="hl-svg-muted hl-svg-tiny">{t.toFixed(0)}</text></g>)}
          {rest.map((r, i) => <circle key={r.name} cx={262 + (i * 37) % 118} cy={y(r[metric.key])} r="5.5" fill={familyColor[r.family]} fillOpacity=".55" className="hl-fade" style={d(300 + m * 120 + i * 20)}/>)}
          {top.map((r, i) => <circle key={r.name} cx={112 + i * 17} cy={y(r[metric.key])} r="8" className="hl-strip-top hl-drop" style={d(650 + m * 120 + i * 40)}/>)}
          <line x1="88" x2="202" y1={y(topMedian)} y2={y(topMedian)} className="hl-median hl-median-key hl-grow-x" style={d(1000 + m * 120)}/>
          <line x1="250" x2="392" y1={y(restMedian)} y2={y(restMedian)} className="hl-median hl-grow-x" style={d(1000 + m * 120)}/>
          <text x="145" y="398" textAnchor="middle" className="hl-svg-small">Top five</text>
          <text x="320" y="398" textAnchor="middle" className="hl-svg-muted hl-svg-small">Other 20</text>
        </svg>
      </section>;
    })}
    <p className="hl-strip-note">Median difference (points) · Top five minus other 20</p>
  </div>;
}

/* ───────────── Rankings move with the evaluation ───────────── */
const columns = [{ key: 'rank', label: 'Lab 8', x: 380 }, { key: 'qaRank', label: 'QA-only', x: 680 }, { key: 'olmesRank', label: 'OLMES', x: 980 }] as const;
const rankY = (rank: number) => 48 + (rank - 1) * 20.4;
const featured: Record<string, string> = { 'Falcon+CC QC Orig 10%': '#d0782c', 'DCLM-Baseline QC 7% FW2': '#1f8a52', 'DCLM-Baseline QC 10%': '#3c79bd' };
export function RankShift({ step }: SceneProps) {
  return <div className="hl-shift">
    <svg viewBox="0 0 1060 568" className="hl-shift-svg" role="img" aria-label="Ranks of the same 25 recipes on Lab 8, QA alone and OLMES">
      {columns.map((c, i) => <g key={c.key} className="hl-fade" style={d(100 + i * 100)}><text x={c.x} y="20" textAnchor="middle" className="hl-svg-label">{c.label}</text><line x1={c.x} x2={c.x} y1="36" y2="550" className="hl-grid-line"/></g>)}
      {recipes.map((r, i) => {
        const color = featured[r.name], points = columns.map(c => `${c.x},${rankY(r[c.key])}`).join(' ');
        return <g key={r.name} {...dim(step >= 1 && r.name !== 'Falcon+CC QC Orig 10%' && r.rank !== 5)}>
          <text x="356" y={rankY(r.rank) + 5} textAnchor="end" className={`hl-fade ${color ? 'hl-svg-recipe hl-svg-recipe-hot' : 'hl-svg-recipe'}`} style={d(150 + i * 20, color ? { fill: color } : undefined)}>{r.name}</text>
          <polyline points={points} className={color ? 'hl-shift-line hl-shift-hot hl-draw' : 'hl-shift-line hl-draw'} pathLength={1} style={d(850 + (color ? 700 : i * 22), color ? { stroke: color, animationDuration: '1400ms' } : undefined)}/>
          {columns.map(c => <circle key={c.key} cx={c.x} cy={rankY(r[c.key])} r={color ? 5 : 3} fill={color ?? '#c7c7cc'} className="hl-fade" style={d(400 + i * 20)}/>)}
          {color && <text x={columns[2].x + 16} y={rankY(r.olmesRank) + 5} className="hl-svg-small hl-fade" style={d(1600, { fill: color })}>#{r.olmesRank}</text>}
        </g>;
      })}
    </svg>
    <aside className="hl-side">
      <div className="hl-hero hl-hero-ochre hl-in" style={d(1200)}><span>Falcon+CC QC Orig 10%</span><b>6 → 2 → 1</b><em>Lab 8 · QA-only · OLMES</em></div>
      <div className="hl-callouts" {...on(step >= 1)}>
        <div className="hl-callout hl-callout-key"><span>Gap beyond seed variation</span><b>1.50 points from fifth place</b><em>About 5 standard deviations (σ = 0.27)</em></div>
      </div>
    </aside>
  </div>;
}

/* ───────────── Data + PLE ───────────── */
const fall = { low: 38, high: 43.5, height: 420, top: 30 };
const fallY = (v: number) => fall.top + (fall.high - v) / (fall.high - fall.low) * fall.height;
export function Combine({ step }: SceneProps) {
  const bars = [
    { from: fall.low, to: combine.dclm.avg, label: ['DCLM', 'Best settings'], cls: 'hl-fall-base', text: fmt(combine.dclm.avg), morph: 'carry-39564', show: true },
    { from: combine.dclm.avg, to: combine.data.avg, label: ['New data', 'Best DataDecide recipe'], cls: 'hl-fall-data', text: signed(combine.data.avg - combine.dclm.avg), morph: 'carry-2738', show: step >= 1 },
    { from: combine.data.avg, to: combine.ple.avg, label: ['+ PLE', 'Gemma 4'], cls: 'hl-fall-ple', text: signed(combine.ple.avg - combine.data.avg), morph: 'carry-0532', show: step >= 2 },
  ];
  const rows: [string, keyof Score][] = [['qa_rc', 'qa'], ['basic_skills', 'basic'], ['mmlu', 'mmlu'], ['Equal-weight mean', 'avg']];
  const total = step >= 2 ? combine.ple.avg : step >= 1 ? combine.data.avg : combine.dclm.avg;
  return <div className="hl-combine">
    <div className="hl-chart hl-combine-chart">
      <svg viewBox="0 0 860 520" className="hl-fill" role="img" aria-label="DCLM scores 39.564, new data 42.302 and new data plus PLE 42.835. DCLM at 10B tokens scores 41.355.">
        {[38, 39, 40, 41, 42, 43].map(t => <g key={t} className="hl-fade"><line x1="60" x2="850" y1={fallY(t)} y2={fallY(t)} className="hl-grid-line"/><text x="44" y={fallY(t) + 5} textAnchor="end" className="hl-svg-muted hl-svg-tiny">{t}</text></g>)}
        <g className="hl-fade" style={d(700)}>
          <line x1="60" x2="850" y1={fallY(combine.dclm10B)} y2={fallY(combine.dclm10B)} className="hl-ref-line"/>
          <text x="846" y={fallY(combine.dclm10B) - 10} textAnchor="end" className="hl-svg-muted hl-svg-tiny">DCLM · 10B tokens · {fmt(combine.dclm10B)}</text>
        </g>
        {bars.map((b, i) => {
          // Later steps mount on reveal so their bars grow from the previous level.
          if (!b.show) return null;
          const x = 110 + i * 250;
          return <g key={i}>
            {i > 0 && <line x1={x - 90} x2={x} y1={fallY(b.from)} y2={fallY(b.from)} className="hl-fall-link hl-fade" style={d(240)}/>}
            <rect x={x} y={fallY(b.to)} width="160" height={fallY(b.from) - fallY(b.to)} className={`${b.cls} hl-grow-y`} style={d(i === 0 ? 200 : 0)}/>
            <text x={x + 80} y="482" textAnchor="middle" className="hl-svg-label hl-fade">{b.label[0]}</text>
            <text x={x + 80} y="508" textAnchor="middle" className="hl-svg-muted hl-svg-tiny hl-fade">{b.label[1]}</text>
          </g>;
        })}
      </svg>
      {bars.map((b, i) => b.show && <div key={i} className="hl-fall-label" style={{ left: 110 + i * 250, top: fallY(b.to) - 46 }}>
        <span className="hl-fade" style={d(i === 0 ? 700 : 500)} data-morph={b.morph}>{b.text}</span>
      </div>)}
    </div>
    <aside className="hl-side">
      <div className="hl-hero hl-in" style={d(400)}><span>MobileMoE-S · 5B tokens</span><b><CountUp key={step} value={total} from={step >= 2 ? combine.data.avg : step >= 1 ? combine.dclm.avg : 38} delay={step ? 350 : 500} suffix="%"/></b><em>{step >= 2 ? 'New data + PLE' : step >= 1 ? 'New data' : 'DCLM'}</em></div>
      <table className="hl-score-table" {...on(step >= 2)}>
        <thead><tr><th/><th>DCLM</th><th>New data</th><th>+ PLE</th></tr></thead>
        <tbody>{rows.map(([label, key]) => <tr key={key} data-avg={key === 'avg'}><th>{label}</th><td>{fmt(combine.dclm[key], 2)}</td><td>{fmt(combine.data[key], 2)}</td><td data-key={key === 'basic' || key === 'avg'}>{fmt(combine.ple[key], 2)}</td></tr>)}</tbody>
      </table>
    </aside>
  </div>;
}

/* ───────────── Conclusions & open questions ───────────── */
export function Takeaways() {
  const items = [
    { value: '39.564%', morph: 'carry-39564', title: 'Hyperparameters', text: 'Best score across 19 runs', tone: 'hyper' },
    { value: '+2.738', morph: 'carry-2738', title: 'Data', text: 'DataDecide over DCLM at 5B tokens', tone: 'data' },
    { value: '+0.532', morph: 'carry-0532', title: 'Architecture', text: 'PLE gain on the new data', tone: 'arch' },
    { value: '−80%', morph: undefined, title: 'Scale', text: 'G1 deficit at 10B vs. 5B tokens', tone: 'infra' },
  ];
  return <div className="hl-takeaways">{items.map((item, i) => <div key={item.title} className={`hl-takeaway hl-tone-${item.tone}`} style={d(i * 110)}>
    <span className="hl-in" style={d(100 + i * 110)}>{item.title}</span>
    <b className="hl-rise" style={d(60 + i * 110)} {...(item.morph ? { 'data-morph': item.morph } : {})}>{item.value}</b>
    <p className="hl-in" style={d(200 + i * 110)}>{item.text}</p>
  </div>)}</div>;
}

export function OpenQuestions() {
  const questions = [
    'Does the optimum lie outside the sweep?',
    'Will gated attention pull ahead with more tokens?',
    'Does PLE still help at 10B tokens?',
    'Do these results hold for MobileMoE-M and L?',
  ];
  return <ol className="hl-questions">{questions.map((q, i) => <li key={q} style={d(100 + i * 120)}>
    <h2 className="hl-in" style={d(260 + i * 120)}>{q}</h2>
  </li>)}</ol>;
}

/* ───────────── References ───────────── */
export const papers = [
  ['Hyperparameter Scaling Laws Across MoE Sparsity', 'arXiv 2609.08690', 'https://arxiv.org/abs/2609.08690'],
  ['MobileMoE: Scaling On-Device Mixture of Experts', 'arXiv 2605.27358', 'https://arxiv.org/abs/2605.27358'],
  ['Muon is Scalable for LLM Training', 'arXiv 2502.16982', 'https://arxiv.org/abs/2502.16982'],
  ['Gated Attention for Large Language Models', 'NeurIPS 2025 · arXiv 2505.06708', 'https://arxiv.org/abs/2505.06708'],
  ['STEM: Scaling Transformers with Embedding Modules', 'arXiv 2601.10639', 'https://arxiv.org/abs/2601.10639'],
  ['Per-Layer Embeddings (Gemma 4)', 'LLM Architecture Gallery', 'https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/'],
  ['DataDecide: How to Predict Best Pretraining Data', 'arXiv 2504.11393', 'https://arxiv.org/abs/2504.11393'],
  ['DataComp-LM (DCLM)', 'arXiv 2406.11794', 'https://arxiv.org/abs/2406.11794'],
] as const;
export function References({ step, active }: SceneProps & { active: boolean }) {
  const Link = ({ href, children }: { href: string; children: ReactNode }) => active ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : <div>{children}</div>;
  if (step === 0) return <div className="hl-refs">{papers.map(([title, venue, url], i) => <div key={url} className="hl-in" style={d(100 + i * 50)}><Link href={url}><b>{title}</b><span>{venue}</span></Link></div>)}</div>;
  return <div className="hl-photo-refs">{Object.values(photographs).map((photo, i) => <div key={photo.src} className="hl-in" style={d(100 + i * 60)}><Link href={photo.url}><img src={photo.src} alt=""/><b>{photo.title}</b><span>{photo.credit}</span></Link></div>)}<p className="hl-photo-license hl-in" style={d(600)}>Unsplash License · Images cropped and resized</p></div>;
}
