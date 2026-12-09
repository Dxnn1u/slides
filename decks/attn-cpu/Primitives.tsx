import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/* 版面元件，做法參照 Hoops and Loops：進場延遲用 --d，步驟用 data-on，公式用 KaTeX。 */

/** 進場動畫延遲（styles.css 的 ac-in / ac-rise / ac-scale… 都讀 --d）。 */
export const d = (ms: number, extra?: CSSProperties): CSSProperties => ({ '--d': `${ms}ms`, ...extra } as CSSProperties);

/** 步驟：隱藏狀態不參與進場動畫，顯示時原地淡入。 */
export const on = (visible: boolean) => ({ 'data-on': visible ? 'true' : 'false' });
export const dim = (dimmed: boolean) => ({ 'data-dim': dimmed ? 'true' : 'false' });

/** 數字從 from 數到 value；預覽與靜態畫面直接顯示終值。 */
export function CountUp({ value, digits = 1, from = 0, delay = 0, duration = 1100, suffix = '' }: {
  value: number; digits?: number; from?: number; delay?: number; duration?: number; suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = (v: number) => v.toFixed(digits) + suffix;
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
  return <span ref={ref} className="ac-num">{text(value)}</span>;
}

/** LaTeX（KaTeX）。只信任 \htmlClass，讓步驟可以標亮某一項。 */
export function TeX({ math, block = false, className = '' }: { math: string; block?: boolean; className?: string }) {
  const html = useMemo(() => katex.renderToString(math, {
    displayMode: block, throwOnError: false, strict: false,
    trust: context => context.command === '\\htmlClass',
  }), [math, block]);
  return <span className={`ac-tex ${block ? 'ac-tex-block' : ''} ${className}`} dangerouslySetInnerHTML={{ __html: html }}/>;
}

/** 眉標（章節名，從開頭頁的大標題飛過來）＋ 標題。 */
export function Heading({ section, label, title }: { section: string; label: string; title: ReactNode }) {
  return <header className="ac-heading">
    <span className="ac-eyebrow" data-morph={`section-${section}`}>{label}</span>
    <h1><span className="ac-mask"><span className="ac-line">{title}</span></span></h1>
  </header>;
}

export function Bullets({ items, delay = 200 }: { items: ReactNode[]; delay?: number }) {
  return <ul className="ac-bullets">{items.map((item, i) => <li key={i} className="ac-from-right" style={d(delay + i * 90)}>{item}</li>)}</ul>;
}
