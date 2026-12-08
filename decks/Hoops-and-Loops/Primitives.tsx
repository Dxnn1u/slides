import { useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/** Inline animation delay for the CSS entrance vocabulary in styles.css. */
export const d = (ms: number, extra?: CSSProperties): CSSProperties => ({ '--d': `${ms}ms`, ...extra } as CSSProperties);

// Round half away from zero, so a logged 42.8345 reads 42.835 everywhere (toFixed alone gives 42.834).
const round = (value: number, digits: number) => {
  const scale = 10 ** digits;
  return Math.sign(value) * Math.round(Math.abs(value) * scale + 1e-7) / scale;
};
export const fmt = (value: number, digits = 3) => round(value, digits).toFixed(digits);
export const signed = (value: number, digits = 3) => `${value > 0 ? '+' : value < 0 ? '−' : '±'}${fmt(Math.abs(value), digits)}`;

/** A number that counts to its value on a spring-like ease-out. Still renders show the value at once. */
export function CountUp({ value, digits = 3, from = 0, delay = 0, duration = 1100, sign = false, suffix = '' }: {
  value: number; digits?: number; from?: number; delay?: number; duration?: number; sign?: boolean; suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = (v: number) => (sign ? signed(v, digits) : fmt(v, digits)) + suffix;
  useEffect(() => {
    const node = ref.current;
    if (!node || node.closest('[data-still="true"]')) return;
    let frame = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration)), e = 1 - Math.pow(1 - t, 4);
      node.textContent = text(from + (value - from) * e);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    node.textContent = text(from);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span ref={ref} className="hl-num">{text(value)}</span>;
}

/** Steps reveal content in place; the hidden state never takes part in an entrance keyframe. */
export const on = (visible: boolean) => ({ 'data-on': visible ? 'true' : 'false' });
export const dim = (dimmed: boolean) => ({ 'data-dim': dimmed ? 'true' : 'false' });

/** LaTeX, rendered by KaTeX. Only \htmlClass is trusted, so steps can highlight a term. */
export function TeX({ math, block = false, className = '', style }: { math: string; block?: boolean; className?: string; style?: CSSProperties }) {
  const html = useMemo(() => katex.renderToString(math, {
    displayMode: block, throwOnError: false, strict: false,
    trust: context => context.command === '\\htmlClass',
  }), [math, block]);
  return <span className={`hl-tex ${block ? 'hl-tex-block' : ''} ${className}`} style={style} dangerouslySetInnerHTML={{ __html: html }}/>;
}

/** Section eyebrow and title. The eyebrow is shared with the section opener and travels from it. */
export function Heading({ section, label, title }: { section: string; label: string; title: ReactNode }) {
  return <header className="hl-heading">
    <span className="hl-eyebrow" data-morph={`section-${section}`}>{label}</span>
    <h1><span className="hl-mask"><span className="hl-line" style={d(0)}>{title}</span></span></h1>
  </header>;
}

/*
 * Diagrams are drawn the way WWDC25 "What's new in SF Symbols 7" draws a symbol on:
 * outlines trace first, fills settle 110 ms later, labels arrive 180 ms after the outline starts.
 * Shapes live in one SVG; labels are HTML above them so they can hold LaTeX.
 */
export type DNode = {
  x: number; y: number; w: number; h: number; label?: ReactNode; note?: ReactNode;
  kind?: 'box' | 'key' | 'soft' | 'ghost' | 'pill' | 'op' | 'frame' | 'warm' | 'cut';
  at?: number; show?: boolean; r?: number; align?: 'center' | 'top';
};
export type DEdge = { d: string; kind?: 'line' | 'key' | 'faint' | 'dashed' | 'warm'; at?: number; arrow?: boolean; show?: boolean };

export function Diagram({ w, h, nodes, edges = [], children, className = '' }: { w: number; h: number; nodes: DNode[]; edges?: DEdge[]; children?: ReactNode; className?: string }) {
  const id = `hl-dg-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const nodesReady = Math.max(0, ...nodes.map(node => node.at ?? 0)) + 420;
  const visible = (show?: boolean) => show === undefined ? {} : on(show);
  return <div className={`hl-diagram ${className}`} style={{ width: w, height: h }}>
    <svg viewBox={`0 0 ${w} ${h}`} className="hl-fill" aria-hidden="true">
      <defs>
        {(['line', 'key', 'warm', 'faint'] as const).map(kind => <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" className={`hl-arrow hl-arrow-${kind}`}/>
        </marker>)}
      </defs>
      {nodes.map((n, i) => {
        const kind = n.kind ?? 'box';
        if (kind === 'op') return <circle key={i} cx={n.x + n.w / 2} cy={n.y + n.h / 2} r={n.w / 2} className="hl-node hl-node-op hl-draw-box" pathLength={1} style={d(n.at ?? 0)} {...visible(n.show)}/>;
        return <rect key={i} x={n.x} y={n.y} width={n.w} height={n.h} rx={n.r ?? (kind === 'pill' ? n.h / 2 : kind === 'frame' ? 22 : 12)} className={`hl-node hl-node-${kind} hl-draw-box`} pathLength={1} style={d(n.at ?? 0)} {...visible(n.show)}/>;
      })}
      {edges.map((e, i) => <path key={i} d={e.d} className={`hl-edge hl-edge-${e.kind ?? 'line'} hl-draw`} pathLength={1} style={d(nodesReady + (e.at ?? 0))}
        markerEnd={e.arrow === false ? undefined : `url(#${id}-${e.kind === 'key' || e.kind === 'warm' || e.kind === 'faint' ? e.kind : 'line'})`} {...visible(e.show)}/>)}
    </svg>
    {nodes.map((n, i) => (n.label || n.note) && <div key={i} className={`hl-node-label hl-node-label-${n.kind ?? 'box'} ${n.align === 'top' ? 'hl-node-label-top' : ''}`}
      style={d((n.at ?? 0) + 180, { left: n.x, top: n.y, width: n.w, height: n.h })} {...visible(n.show)}>
      {n.label && <span>{n.label}</span>}{n.note && <small>{n.note}</small>}
    </div>)}
    {children}
  </div>;
}
