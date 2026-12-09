import type { ReactNode } from 'react';
import type { Point, Series } from './results';
import { d } from './Primitives';

/* 小型 SVG 折線圖：單一 y 軸、淺灰格線、2.5px 線、端點附白圈；參考線（理想、模型）用中性灰。
   實測線用三個類別色（blue / amber / teal，已驗證色盲可分），身分由圖例 + 線尾標籤提供，文字一律用文字色。
   進場：參考線先描，實測線接著描，端點最後落下（Hoops and Loops 的 draw-on）。 */

type Ref = { label: string; points: readonly Point[]; kind: 'ideal' | 'model' };

type ChartProps = {
  width?: number; height?: number;
  xTicks: readonly number[]; xLog?: boolean; xLabel: string;
  yMax: number; yTicks: readonly number[]; yLabel: string; yFormat?: (v: number) => string;
  /** 對數 y 軸（加速曲線用雙對數，理想加速是一條直線）；yMin 為對數軸下限 */
  yLog?: boolean; yMin?: number;
  refs?: readonly Ref[]; series: readonly Series[];
  /** 線尾標籤的數字格式 */
  endFormat?: (v: number) => string;
  /** 線尾標籤的垂直微調，避免重疊（key 為 label） */
  nudge?: Record<string, number>;
  pending?: ReactNode; pendingAt?: 'top' | 'bottom';
};

const PAD = { l: 92, r: 200, t: 20, b: 74 };

export function LineChart({
  width = 900, height = 520, xTicks, xLog = true, xLabel, yMax, yTicks, yLabel,
  yFormat = v => String(v), yLog = false, yMin = 1, refs = [], series, pending, pendingAt = 'top',
  endFormat = v => v.toFixed(v < 2 ? 2 : 0), nudge = {},
}: ChartProps) {
  const x0 = xTicks[0], x1 = xTicks[xTicks.length - 1];
  const fx = (x: number) => xLog ? Math.log2(x / x0) / Math.log2(x1 / x0) : (x - x0) / (x1 - x0);
  const X = (x: number) => PAD.l + fx(x) * (width - PAD.l - PAD.r);
  const fy = (y: number) => yLog ? Math.log2(y / yMin) / Math.log2(yMax / yMin) : y / yMax;
  const Y = (y: number) => height - PAD.b - fy(y) * (height - PAD.t - PAD.b);
  const path = (pts: readonly Point[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('');
  const end = (pts: readonly Point[]) => pts[pts.length - 1];
  const drawn = series.filter(s => s.points.length);

  return <figure className="ac-chart">
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${yLabel} vs ${xLabel}`}>
      {yTicks.map(v => <g key={`y${v}`} className="ac-grid">
        <line x1={PAD.l} x2={width - PAD.r} y1={Y(v)} y2={Y(v)}/>
        <text x={PAD.l - 14} y={Y(v)} textAnchor="end" dominantBaseline="middle">{yFormat(v)}</text>
      </g>)}
      {xTicks.map(v => <text key={`x${v}`} className="ac-tick" x={X(v)} y={height - PAD.b + 30} textAnchor="middle">{v}</text>)}
      <text className="ac-axis" x={(PAD.l + width - PAD.r) / 2} y={height - 10} textAnchor="middle">{xLabel}</text>
      <text className="ac-axis" transform={`translate(22 ${(PAD.t + height - PAD.b) / 2}) rotate(-90)`} textAnchor="middle">{yLabel}</text>

      {refs.map((r, i) => {
        const [ex, ey] = end(r.points);
        return <g key={r.label} className={`ac-ref ac-ref-${r.kind}`}>
          <path d={path(r.points)} pathLength={1} className="ac-draw" style={d(150 + i * 120)}/>
          <text x={X(ex) + 12} y={Y(ey) + (nudge[r.label] ?? 0)} dominantBaseline="middle" className="ac-fade" style={d(500 + i * 120)}>{r.label}</text>
        </g>;
      })}

      {drawn.map((s, k) => {
        const [ex, ey] = end(s.points), at = 450 + k * 220;
        return <g key={s.label} className="ac-series" data-tone={s.tone}>
          <path d={path(s.points)} pathLength={1} className="ac-draw-slow" style={d(at)}/>
          {s.points.map(([x, y], i) => <circle key={x} cx={X(x)} cy={Y(y)} r={5} className="ac-drop" style={d(at + 200 + i * 60)}/>)}
          <text x={X(ex) + 14} y={Y(ey) + (nudge[s.label] ?? 0)} dominantBaseline="middle" className="ac-fade" style={d(at + 800)}>
            {s.label} <tspan className="ac-end-value">{endFormat(ey)}</tspan>
          </text>
        </g>;
      })}

      {drawn.length === 0 && pending && <foreignObject x={PAD.l + 40} y={pendingAt === 'top' ? PAD.t + 20 : height - PAD.b - 140} width={420} height={120}>
        <div className="ac-pending">{pending}</div>
      </foreignObject>}
    </svg>
    {drawn.length > 0 && <figcaption className="ac-legend ac-fade" style={d(300)}>
      {drawn.map(s => <span key={s.label}><i className="ac-key" data-tone={s.tone}/>{s.label}</span>)}
      {refs.map(r => <span key={r.label}><i className={`ac-key ac-key-${r.kind}`}/>{r.label}</span>)}
    </figcaption>}
  </figure>;
}

/** 112 個 thread 的忙碌時間，三個排程並排（small multiples，同一個 y 軸）。 */
export function BusyBars({ data, yMax = 1.2 }: { data: { label: string; tone: string; values: readonly number[]; note: string }[]; yMax?: number }) {
  const w = 440, h = 330, pl = 52, pb = 44, pt = 12;
  const Y = (v: number) => h - pb - (v / yMax) * (h - pb - pt);
  return <div className="ac-busy">
    {data.map((s, k) => {
      const bw = (w - pl - 8) / s.values.length;
      return <figure key={s.label}>
        <figcaption><b>{s.label}</b><span>{s.note}</span></figcaption>
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={`${s.label} 每個 thread 的忙碌時間`}>
          {[0, 0.4, 0.8, 1.2].map(v => <g key={v} className="ac-grid">
            <line x1={pl} x2={w - 4} y1={Y(v)} y2={Y(v)}/>
            {k === 0 && <text x={pl - 10} y={Y(v)} textAnchor="end" dominantBaseline="middle">{v.toFixed(1)}</text>}
          </g>)}
          <g className="ac-grow-y" data-tone={s.tone} style={d(250 + k * 200)}>
            {s.values.map((v, i) => <rect key={i} x={pl + i * bw + .4} y={Y(v)} width={Math.max(bw - .8, 1)} height={Y(0) - Y(v)} rx={1}/>)}
          </g>
          {[0, 56, 111].map(t => <text key={t} className="ac-tick" x={pl + (t + .5) * bw} y={h - pb + 24} textAnchor="middle">{t}</text>)}
          <text className="ac-axis" x={(pl + w) / 2} y={h - 2} textAnchor="middle">thread</text>
        </svg>
      </figure>;
    })}
  </div>;
}

/* ---------------------------------------------------------------- models */

export const THREADS = [1, 2, 4, 7, 14, 28, 56, 112] as const;
export const NODES = [1, 2, 4, 8, 16] as const;

/** 工作項目整除損失下的加速上限：items / ceil(items / P) */
export function quantized(items: number, p: number) { return items / Math.ceil(items / p); }

/** causal + static：比值上限 P / (2P − H) */
export const causalStaticModel: Point[] = [14, 28, 56, 112].map(p => [p, p / (2 * p - 12)]);
/** MPI：N = 32k，每節點 1 rank × 112 thread；每 rank 工作項目 = 12·⌈(N/P)/64⌉ */
export const mpiModel: Point[] = NODES.map(n => [n, n * quantized(12 * Math.ceil(32768 / n / 64), 112) / quantized(12 * 512, 112)]);
