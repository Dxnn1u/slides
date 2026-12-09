import type { CSSProperties, ReactNode } from 'react';
import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import { Bullets, CountUp, TeX, d, on } from './Primitives';
import { BusyBars, LineChart, NODES, THREADS, causalStaticModel, mpiModel } from './Charts';
import { PhotoCredits } from './Photo';
import { results } from './results';

export type SceneProps = { step: number; still: boolean; active?: boolean };

/* ------------------------------------------------------------------ helpers */

const highlighter = hljs.newInstance();
highlighter.registerLanguage('cpp', cpp);
function Code({ source, title }: { source: string; title: string }) {
  const lines = highlighter.highlight(source.replace(/^\n|\n$/g, ''), { language: 'cpp' }).value.split('\n');
  return <figure className="ac-code ac-scale" style={d(120)}>
    <figcaption><i/><i/><i/><span>{title}</span></figcaption>
    <pre>{lines.map((html, i) => <div key={i} className="ac-code-line">
      <span className="ac-ln">{i + 1}</span><code dangerouslySetInnerHTML={{ __html: html || ' ' }}/>
    </div>)}</pre>
  </figure>;
}

/** 結果頁右側：預測 → 實測 → 解釋。 */
type Claim = { kind: 'predict' | 'measure' | 'explain'; body: ReactNode };
const claimLabel = { predict: '預測', measure: '實測', explain: '解釋' };
function Claims({ items, delay = 500 }: { items: Claim[]; delay?: number }) {
  return <div className="ac-claims">{items.map((c, i) =>
    <div key={i} className={`ac-claim ac-claim-${c.kind} ac-from-right`} style={d(delay + i * 140)}>
      <span>{claimLabel[c.kind]}</span><div>{c.body}</div>
    </div>)}</div>;
}

const pendingNote = <><b>實測待填</b><br/>Phase 2 跑完後補上曲線</>;

/* ------------------------------------------------------------------ 問題 */

export function Goal(_: SceneProps) {
  return <div className="ac-goal">
    <div className="ac-hero ac-scale" style={d(100)}>
      <span>一層 attention forward（N = 32k、H = 12、d = 64）</span>
      <b><CountUp value={3.3} delay={250}/><small> TFLOP</small></b>
      <em>計算量 <TeX math="4N^2dH"/>，隨序列長度平方成長</em>
    </div>
    <Bullets delay={250} items={[
      <>用 <b>OpenMP</b>（節點內 112 核）與 <b>MPI</b>（跨節點）平行化 attention</>,
      <>量出加速曲線，並解釋為什麼沒有達到理想加速</>,
      <>平台：國網中心 <b>創進一號 F1</b>（純 CPU 叢集）</>,
    ]}/>
    <div className="ac-goal-cards">
      {[
        ['核心', 'OpenMP + MPI 加速', '單節點 1 → 112 thread、多節點 1 → 16 節點', '#2668ac'],
        ['看點 1', 'Causal 負載不均', '三角形的工作量，排程怎麼分才平均', '#a8741a'],
        ['看點 2', 'Ring vs All-gather', '通訊能不能藏在計算後面', '#13808a'],
      ].map(([tag, t, p, c], i) => <div key={tag} className="ac-card ac-scale" style={d(500 + i * 110, { '--tone': c } as CSSProperties)}>
        <span>{tag}</span><h3>{t}</h3><p>{p}</p>
      </div>)}
    </div>
  </div>;
}

export function Setting(_: SceneProps) {
  const table = (rows: [string, ReactNode][]) => <dl className="ac-spec">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  return <div className="ac-two-col">
    <section className="ac-panel ac-scale" style={d(100)}>
      <h2>問題設定</h2>
      {table([
        ['精度', 'float32'],
        ['維度', 'd = 64、H = 12（同 GPT-2 small）、batch = 1'],
        ['序列長度', '單節點 4k – 32k；多節點 8k、32k、64k'],
        ['mask', 'non-causal 與 causal'],
        ['輸入', '固定 seed 的 N(0,1) 亂數 Q / K / V'],
      ])}
      <p className="ac-small">速度只取決於 N、d、H 與 mask，與數值內容無關，所以用亂數即可。</p>
    </section>
    <section className="ac-panel ac-scale" style={d(220)}>
      <h2>F1 每個節點</h2>
      {table([
        ['CPU', <>2 × Xeon Platinum 8480+，<b>112 核</b></>],
        ['NUMA', <>SNC4：<b>8 個 NUMA node</b>，每個 14 核</>],
        ['向量', 'AVX-512（一次 16 個 float）'],
        ['FP32 峰值', '≈ 14.3 TFLOPS（以 2.0 GHz 計）'],
        ['網路', 'InfiniBand NDR200 ≈ 25 GB/s'],
      ])}
      <p className="ac-small">工具鏈：Intel oneAPI 2024（icpx、Intel MPI、MKL）。</p>
    </section>
  </div>;
}

/* ------------------------------------------------------------------ 演算法 */

function TiledDiagram({ step }: { step: number }) {
  const n = 8, s = 50, ox = 170, oy = 90, qRow = 3;
  const kvDone = step === 0 ? 0 : step === 1 ? 1 : n;
  return <svg className="ac-diagram" viewBox="0 0 640 540" width={640} height={540} aria-label="query tile 對 KV tile">
    <text className="ac-dlabel" x={ox + n * s / 2} y={40} textAnchor="middle">Kᵀ 分成 KV tile →</text>
    {Array.from({ length: n }, (_, j) => <rect key={`k${j}`} className="ac-dk ac-cell-in" style={d(150 + j * 30)} data-hot={j < kvDone || (step === 1 && j === 0)} x={ox + j * s + 2} y={56} width={s - 4} height={22} rx={4}/>)}
    <text className="ac-dlabel" x={60} y={oy + qRow * s + s / 2} textAnchor="middle" dominantBaseline="middle">Q tile</text>
    {Array.from({ length: n }, (_, i) => <rect key={`q${i}`} className="ac-dq ac-cell-in" style={d(150 + i * 30)} data-hot={i === qRow} x={120} y={oy + i * s + 2} width={30} height={s - 4} rx={4}/>)}
    {Array.from({ length: n * n }, (_, k) => {
      const i = Math.floor(k / n), j = k % n;
      const state = i !== qRow ? 'idle' : j < kvDone ? 'done' : 'todo';
      return <rect key={k} className="ac-dcell ac-cell-in" style={d(250 + (i + j) * 25)} data-state={state} x={ox + j * s + 2} y={oy + i * s + 2} width={s - 4} height={s - 4} rx={5}/>;
    })}
    <text className="ac-dnote" x={ox + n * s / 2} y={oy + n * s + 40} textAnchor="middle">
      {step === 0 ? '整個 S = QKᵀ 是 N × N，但從不完整存下來' : step === 1 ? '一塊 S tile 只有 64 × 64，放得進 L1 / L2' : '掃完一列 KV tile，這個 Q tile 的輸出就完成'}
    </text>
  </svg>;
}

export function Tiled({ step }: SceneProps) {
  const rows = [
    ['S = Q·Kᵀ（一塊）', '64 個 query × 64 個 key，像小型矩陣乘法'],
    ['區塊內 softmax', '這一塊的最大值 m₂、Σexp，再乘上 V 的區塊'],
    ['合併進累積結果', '用 online softmax 把這一塊併進 (m, ℓ, a)'],
  ];
  return <div className="ac-media">
    <TiledDiagram step={step}/>
    <div className="ac-side">
      <ol className="ac-steps">{rows.map(([t, p], i) => <li key={t} {...on(step >= i)}><span>{i + 1}</span><div><h3>{t}</h3><p>{p}</p></div></li>)}</ol>
      <p className="ac-note ac-from-right" style={d(500)}>一塊 K / V 被 64 個 query 重複使用 → 計算密集、<b>不受記憶體頻寬限制</b>（FlashAttention 的做法）。</p>
    </div>
  </div>;
}

export function Merge(_: SceneProps) {
  return <div className="ac-two-col ac-two-col-center">
    <div>
      <p className="ac-lead ac-in" style={d(100)}>每個 query 只記三樣東西：</p>
      <dl className="ac-spec ac-spec-math">
        {[['m', '目前看過的最大 score'], ['\\ell', '\\textstyle\\sum e^{s-m}'], ['a', '\\textstyle\\sum e^{s-m}\\,v\\quad(d\\text{ 維})']].map(([k, v], i) =>
          <div key={k} className="ac-from-right" style={d(200 + i * 100)}><dt><TeX math={k}/></dt><dd>{i === 0 ? v : <TeX math={v}/>}</dd></div>)}
      </dl>
      <p className="ac-note ac-from-right" style={d(550)}>合併有<b>結合律、交換律</b>：區塊用什麼順序到都可以 → tile 之間、MPI rank 之間共用<b>同一個函式</b>（<code>merge.h</code>）。</p>
    </div>
    <div className="ac-formula ac-scale" style={d(300)}>
      <TeX block math="m = \max(m_1, m_2)"/>
      <TeX block math="\ell = \ell_1 e^{m_1-m} + \ell_2 e^{m_2-m}"/>
      <TeX block math="a = a_1 e^{m_1-m} + a_2 e^{m_2-m}"/>
      <TeX block className="ac-formula-key" math="o = a\,/\,\ell"/>
    </div>
  </div>;
}

/* ------------------------------------------------------------------ OpenMP */

export function Strategy(_: SceneProps) {
  const rows: [string, string, ReactNode, boolean][] = [
    ['i（query）', '輸出的列', 'MPI 切給 rank ＋ OpenMP 切給 thread', true],
    ['h（head）', '12 個 head 互相獨立', <>OpenMP，與 query tile 一起 <code>collapse(2)</code></>, true],
    ['j（key）', 'softmax 與 PV 的加總', '不平行；ring 只是把 K / V 分批送到', false],
    ['d', '64 維向量', 'SIMD（AVX-512）', false],
  ];
  return <div className="ac-stack">
    <p className="ac-quote ac-in" style={d(100)}>原則：平行化<b>輸出</b>的維度，不平行化<b>加總</b>的維度。</p>
    <table className="ac-table"><thead><tr><th>維度</th><th>意義</th><th>誰負責</th></tr></thead><tbody>
      {rows.map(([a, b, c, key], i) => <tr key={a} data-key={key} className="ac-from-right" style={d(220 + i * 90)}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}
    </tbody></table>
    <p className="ac-note ac-in" style={d(650)}>代價：可用的平行度只有 <TeX math="H\cdot N/64"/> 個工作項目（N = 32k 時 6144 個）。切到 16 節點後每個 rank 只剩 384 個，分給 112 thread 除不盡 → 先天損失約 14%。</p>
  </div>;
}

const ompSource = `
#pragma omp parallel for collapse(2) schedule(runtime)
for (int h = 0; h < H; ++h)              // 12 個 head
  for (int t = 0; t < num_q_tiles; ++t)  // 每 64 個 query 一塊
    for (int j0 = 0; j0 < N; j0 += 64) { // 掃過所有 KV tile
      if (causal && j0 > last_row(t)) break;  // 整塊被 mask
      tile_qk(...);       // S = Q·Kᵀ        (AVX-512)
      tile_softmax(...);  // m₂, exp, ℓ₂
      tile_pv(...);       // a₂ = P·V
      merge_state(...);   // 併入 (m, ℓ, a)
    }`;

export function OmpCode(_: SceneProps) {
  return <div className="ac-code-layout">
    <Code source={ompSource} title="kernels/tiled.cpp（簡化）"/>
    <Bullets delay={350} items={[
      <><code>collapse(2)</code>：head × query tile 一起切，工作項目夠多</>,
      <><code>schedule(runtime)</code>：static / dynamic / 首尾配對可在執行時切換</>,
      <><b>first-touch</b>：資料用同樣的分配平行初始化，頁面落在會讀它的 NUMA node</>,
      <>內層迴圈全部向量化（vector length 16）</>,
    ]}/>
  </div>;
}

const THREAD_TONES = ['#0071e3', '#c07a00', '#14907c', '#c43832'];

function CausalDiagram({ step }: { step: number }) {
  const n = 8, s = 46, ox = 20, oy = 20, P = 4, pair = step >= 1;
  const owner = (i: number) => pair ? [0, 1, 2, 3, 3, 2, 1, 0][i] : Math.floor(i / (n / P));
  const load = Array.from({ length: P }, (_, p) => Array.from({ length: n }, (_, i) => owner(i) === p ? i + 1 : 0).reduce((a, b) => a + b, 0));
  return <svg className="ac-diagram" viewBox="0 0 740 440" width={740} height={440} aria-label="causal 三角形的 thread 分配">
    {Array.from({ length: n * n }, (_, k) => {
      const i = Math.floor(k / n), j = k % n;
      if (j > i) return <rect key={k} className="ac-masked" x={ox + j * s + 2} y={oy + i * s + 2} width={s - 4} height={s - 4} rx={4}/>;
      return <rect key={k} className="ac-tcell ac-cell-in" style={{ fill: THREAD_TONES[owner(i)], ...d(150 + (i + j) * 30) }} x={ox + j * s + 2} y={oy + i * s + 2} width={s - 4} height={s - 4} rx={4}/>;
    })}
    <text className="ac-dnote" x={ox + n * s / 2} y={oy + n * s + 34} textAnchor="middle">{pair ? '首尾配對：第 k 列配第 N−1−k 列' : 'static：連續切成 4 段'}</text>
    <text className="ac-dlabel" x={440} y={oy + 10}>各 thread 工作量</text>
    {load.map((v, p) => <g key={p}>
      <text className="ac-dtick" x={440} y={oy + 60 + p * 72} dominantBaseline="middle">T{p}</text>
      <rect className="ac-load" x={480} y={oy + 46 + p * 72} width={(v / 16) * 200} height={28} rx={4} style={{ fill: THREAD_TONES[p] }}/>
      <text className="ac-dtick" x={480 + (v / 16) * 200 + 10} y={oy + 60 + p * 72} dominantBaseline="middle">{v}</text>
    </g>)}
  </svg>;
}

export function Causal({ step }: SceneProps) {
  return <div className="ac-media ac-media-wide">
    <CausalDiagram step={step}/>
    <div className="ac-side">
      <p className="ac-lead ac-in" style={d(100)}>第 i 列只看前 i 個 key → 工作量是<b>三角形</b>。</p>
      <div className="ac-callout ac-callout-warm ac-from-right" style={d(300)}>
        <span>static</span>
        <p>最後一段最重。12 個 head 把三角形切成 12 段後，加速上限約</p>
        <TeX block math="S_\text{static} \approx \frac{P^2}{2P-H}"/>
        <p>112 thread 時只有約 <b>59×</b>。</p>
      </div>
      <div className="ac-callout ac-callout-cool" {...on(step >= 1)}>
        <span>首尾配對 / dynamic</span>
        <p>每個工作項目的份量一樣，或做完再領 → 接近 non-causal 的加速。</p>
      </div>
    </div>
  </div>;
}

/* ------------------------------------------------------------------ MPI */

function RankRing({ ring }: { ring: boolean }) {
  const cx = 200, cy = 180, r = 118;
  const pos = (k: number) => [cx + r * Math.cos(-Math.PI / 2 + k * Math.PI / 2), cy + r * Math.sin(-Math.PI / 2 + k * Math.PI / 2)];
  const id = `ac-arrow-${ring ? 'ring' : 'ag'}`;
  let e = 0;
  return <svg className="ac-diagram" viewBox="0 0 400 360" width={400} height={360} aria-label={ring ? 'ring' : 'all-gather'}>
    <defs><marker id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" className="ac-arrowhead"/></marker></defs>
    {[0, 1, 2, 3].map(a => [0, 1, 2, 3].filter(b => ring ? b === (a + 1) % 4 : b !== a).map(b => {
      const [x1, y1] = pos(a), [x2, y2] = pos(b);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), k = 44 / len, off = ring ? 0 : 6;
      const nx = -dy / len * off, ny = dx / len * off;
      return <path key={`${a}-${b}`} className="ac-edge ac-draw" pathLength={1} style={d(450 + (e++) * 40)}
        d={`M${x1 + dx * k + nx},${y1 + dy * k + ny} L${x2 - dx * k + nx},${y2 - dy * k + ny}`} markerEnd={`url(#${id})`}/>;
    }))}
    {[0, 1, 2, 3].map(k => { const [x, y] = pos(k); return <g key={k}>
      <circle className="ac-node ac-draw-box" pathLength={1} style={d(100 + k * 70)} cx={x} cy={y} r={40}/>
      <text className="ac-node-t ac-fade" style={d(280 + k * 70)} x={x} y={y - 8} textAnchor="middle">rank {k}</text>
      <text className="ac-node-s ac-fade" style={d(280 + k * 70)} x={x} y={y + 16} textAnchor="middle">Q{k} K{k} V{k}</text>
    </g>; })}
  </svg>;
}

export function MpiModes({ step }: SceneProps) {
  return <div className="ac-two-col">
    <section className="ac-panel ac-panel-center ac-scale" style={d(80)}>
      <RankRing ring={false}/>
      <h2>All-gather</h2>
      <p>一次收齊所有 K / V，再算自己那段 query。簡單，但通訊<b>完全露出來</b>。</p>
    </section>
    <section className="ac-panel ac-panel-center" {...on(step >= 1)}>
      {step >= 1 && <RankRing ring/>}
      {step < 1 && <div style={{ height: 360 }}/>}
      <h2>Ring</h2>
      <p>Q 不動，K / V 沿環傳 P − 1 次；<b>算這一塊時同時傳下一塊</b>（double buffer）。</p>
      <p className="ac-small">兩種寫法：blocking <code>Sendrecv</code>、<code>Isend/Irecv → 計算 → Wait</code>；另有不傳資料的對照組。</p>
    </section>
  </div>;
}

export function Overlap(_: SceneProps) {
  return <div className="ac-stack">
    <div className="ac-two-col ac-two-col-center">
      <div className="ac-formula ac-formula-grid ac-scale" style={d(100)}>
        <span>每步計算</span><TeX math="4c^2dH\,/\,F"/>
        <span>每步通訊</span><TeX math="8cdH\,/\,B"/>
        <span>重疊條件</span><TeX className="ac-formula-key" math="c \ge c^* = 2F/B"/>
      </div>
      <Bullets delay={300} items={[
        <>c：每個 rank 的 query 數 = N / P</>,
        <>F：kernel <b>實測</b>速度；B：網路頻寬</>,
        <>F = 14.3 TFLOPS、B = 25 GB/s → c* ≈ <b>1150</b>；kernel 只達峰值 16%（Phase 1 實測）→ c* ≈ <b>185</b></>,
      ]}/>
    </div>
    <div className="ac-callout ac-from-right" style={d(700)}>
      <p><b>strong scaling 上限</b> <TeX math="P_\text{max} \approx N / c^*"/>：N = 32k 時約 28 – 180 個節點，比我們能用的 16 節點多 → 大 N 看不到轉折，所以另外跑 <b>N = 8k</b> 讓 N/P 接近 c*。</p>
    </div>
  </div>;
}

/* ------------------------------------------------------------------ 結果 */

export function ROmp(_: SceneProps) {
  const g = results.gflops;
  return <div className="ac-result">
    <LineChart xTicks={THREADS} xLabel="threads（N = 32k，non-causal）" yLog yMax={112} yTicks={THREADS} yLabel="speedup（相對單執行緒）"
      refs={[{ label: '理想', kind: 'ideal', points: THREADS.map(p => [p, p] as const) }]}
      endFormat={v => `${v.toFixed(0)}×`} nudge={{ tiled: 0, MKL: 22, 理想: -24 }}
      series={results.omp}/>
    <Claims items={[
      { kind: 'predict', body: <>接近線性；可能的損失：全核時脈下降、工作項目除不盡、跨 NUMA。</> },
      { kind: 'measure', body: <>112 thread：tiled <b>97×</b>、MKL <b>95×</b>。56 thread 時只有 44×。</> },
      { kind: 'explain', body: <>時脈幾乎不掉（perf：單核 2.50、112 核 2.46 GHz），6144 個工作項目也幾乎整除 → 損失小。
        56 thread 的凹陷與時脈降到 2.22 GHz 同時出現，但時脈只解釋一半，<b>原因待查</b>。</> },
    ]}/>
    <p className="ac-result-foot ac-fade" style={d(1100)}>tiled {g.tiled.toLocaleString()} GFLOP/s（峰值 {Math.round(100 * g.tiled / g.peak)}%）；MKL 版 {g.mkl.toLocaleString()} GFLOP/s（{Math.round(100 * g.mkl / g.peak)}%），快 4 倍卻一樣接近線性 → 加速不是靠 kernel 慢撐出來的。</p>
  </div>;
}

export function RCausal(_: SceneProps) {
  const s = results.causalSpeedup;
  return <div className="ac-result">
    <LineChart xTicks={[14, 28, 56, 112]} xLabel="threads（N = 32k）" yMax={1.2} yTicks={[0, 0.25, 0.5, 0.75, 1]} yFormat={v => v.toFixed(2)}
      yLabel="causal 加速 ÷ non-causal 加速"
      refs={[{ label: '理想', kind: 'ideal', points: [[14, 1], [112, 1]] },
             { label: '模型 P/(2P−H)', kind: 'model', points: causalStaticModel }]}
      endFormat={v => v.toFixed(2)} nudge={{ dynamic: -10, 首尾配對: 10, 理想: 0, static: -8, '模型 P/(2P−H)': 10 }}
      series={results.causal}/>
    <Claims items={[
      { kind: 'predict', body: <>static 加速 ≈ <TeX math="P^2/(2P-H)"/> = 59×，比值 0.53；dynamic、首尾配對接近 1。</> },
      { kind: 'measure', body: <>112 thread：static <b>{s.static}×</b>（比值 0.61）、dynamic <b>{s.dynamic}×</b>、首尾配對 <b>{s.pair}×</b>。</> },
      { kind: 'explain', body: <>static 的加速和模型幾乎一樣；比值高於 0.53，是因為分母 non-causal 本身只有 97×，不是 112×。</> },
    ]}/>
  </div>;
}

export function RBusy(_: SceneProps) {
  const b = results.busy;
  const span = (v: readonly number[]) => `${Math.min(...v).toFixed(2)} – ${Math.max(...v).toFixed(2)} s`;
  return <div className="ac-stack">
    <BusyBars data={[
      { label: 'static', tone: 'amber', values: b.static, note: span(b.static) },
      { label: 'dynamic', tone: 'blue', values: b.dynamic, note: span(b.dynamic) },
      { label: '首尾配對', tone: 'teal', values: b.pair, note: span(b.pair) },
    ]}/>
    <p className="ac-note ac-in" style={d(900)}>static 的 12 段鋸齒正好是 12 個 head：每個 head 的三角形被連續切給約 9 個 thread，拿到尾段的 thread 做最久。總時間由最慢的 thread 決定 → 1.17 s 對 dynamic 的 0.67 s。</p>
  </div>;
}

export function RMpi(_: SceneProps) {
  return <div className="ac-result">
    <LineChart xTicks={NODES} xLabel="nodes（N = 32k）" yLog yMax={16} yTicks={NODES} yLabel="speedup（相對 1 節點）"
      refs={[{ label: '理想', kind: 'ideal', points: NODES.map(n => [n, n] as const) },
             { label: '整除上限', kind: 'model', points: mpiModel }]}
      nudge={{ 理想: -10, 整除上限: 12 }}
      series={results.mpi} pending={pendingNote}/>
    <Claims items={[
      { kind: 'predict', body: <>non-causal 接近線性；16 節點時整除損失約 14%。all-gather 通訊約 8 ms（N = 32k），無法重疊。</> },
      { kind: 'predict', body: <>causal 連續切分：rank 之間效率 <TeX math="P/(2P-1)"/>，16 rank 約 0.52。</> },
      { kind: 'measure', body: <>單節點已先驗證：2 rank × 56 thread 的 causal 比 1 × 112 慢 <b>43%</b>（模型 50%）→ 之後每節點 1 rank。</> },
    ]}/>
  </div>;
}

export function RRing(_: SceneProps) {
  return <div className="ac-result">
    <div className="ac-placeholder ac-scale" style={d(100)}>
      <b>實測待填</b>
      <p>每個 rank、每一步的計算時間與等待時間（timeline）</p>
      <p>露出的通訊 = t<sub>ring</sub> − t<sub>nocomm</sub></p>
    </div>
    <Claims delay={250} items={[
      { kind: 'predict', body: <>N/P ≫ c* 時，ring 能把通訊藏起來。</> },
      { kind: 'predict', body: <><code>Isend → 計算 → Wait</code> 不一定真的重疊：MPI 不保證背景推進，MB 等級的訊息走 rendezvous。</> },
      { kind: 'predict', body: <>N = 8k 在多節點時才看得到轉折。</> },
    ]}/>
  </div>;
}

/* ------------------------------------------------------------------ 進度 */

export function Progress(_: SceneProps) {
  const rows: [string, string, 'done' | 'next' | 'todo', string][] = [
    ['Phase 0', '程式與正確性', 'done', '4 個 kernel、MPI all-gather / ring；正確性測試全部通過'],
    ['Phase 1', '單節點：OpenMP、causal 排程', 'done', '圖 1、圖 2；所有 run 誤差 ≤ 1.4e-6；選定每節點 1 rank × 112 thread'],
    ['Phase 2', '多節點：MPI、ring vs all-gather', 'next', '1 → 16 節點，N = 8k / 32k / 64k → 圖 3、圖 4'],
    ['Phase 3', '整理', 'todo', '對照模型預測、完成投影片'],
  ];
  return <div className="ac-stack">
    <ol className="ac-phases">{rows.map(([n, t, s, p], i) => <li key={n} data-state={s} className="ac-from-right" style={d(120 + i * 110)}>
      <span className="ac-phase-n">{n}</span>
      <div><h3>{t}</h3><p>{p}</p></div>
      <span className="ac-status">{s === 'done' ? '✓ 完成' : s === 'next' ? '→ 下一步' : '○ 未開始'}</span>
    </li>)}</ol>
    <p className="ac-note ac-in" style={d(700)}>待查：56 thread 時加速掉到 44×，時脈只解釋一半；自己寫的 tiled kernel 只到峰值 16%（MKL 版 61%）。</p>
  </div>;
}

/* ------------------------------------------------------------------ 參考 */

const papers: [string, string, string][] = [
  ['Ring Attention', 'Liu et al., 2023 — ring 傳 KV 與重疊條件', 'https://arxiv.org/abs/2310.01889'],
  ['Striped Attention', 'Brandon et al., 2023 — causal ring 的負載不均', 'https://arxiv.org/abs/2311.09431'],
  ['FlashAttention-2', 'Dao, 2023 — 在序列長度維度平行化', 'https://arxiv.org/abs/2307.08691'],
  ['Online normalizer calculation for softmax', 'Milakov & Gimelshein, 2018', 'https://arxiv.org/abs/1805.02867'],
  ['The Llama 3 Herd of Models', '2024 — all-gather 式 context parallelism', 'https://arxiv.org/abs/2407.21783'],
  ['Flash-Decoding', 'Dao et al., 2023 — 切 KV 並用 log-sum-exp 合併', 'https://crfm.stanford.edu/2023/10/12/flashdecoding.html'],
];
export function References({ step, active }: SceneProps) {
  if (step >= 1) return <PhotoCredits/>;
  return <div className="ac-refs">{papers.map(([t, p, url], i) =>
    <a key={t} href={active ? url : undefined} target="_blank" rel="noreferrer" className="ac-from-right" style={d(100 + i * 80)}><b>{t}</b><span>{p}</span></a>)}
  </div>;
}
