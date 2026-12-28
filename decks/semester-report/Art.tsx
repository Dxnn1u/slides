import { type CSSProperties, type ReactNode, useId } from 'react';

export type SceneProps = { step: number; still?: boolean };
export const ink = '#0b2a41',
  muted = '#466578',
  faint = '#b4ccd6',
  paper = '#f8fcfd',
  blue = '#126ca7',
  teal = '#00766f',
  sky = '#78c3e6',
  accent = 'var(--sr-accent)';
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const move = (x: number, y: number): CSSProperties => ({
  transform: `translate(${x}px, ${y}px)`,
  transition: 'transform .65s var(--sr-ease)',
});

export function Plot({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="sr-plot" viewBox="0 0 1400 580" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

type LabelProps = {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  weight?: number;
  fill?: string;
  face?: 'display' | 'label' | 'normal';
};
export function T({
  x,
  y,
  children,
  anchor = 'start',
  size = 28,
  weight = 400,
  fill = ink,
  face = 'normal',
}: LabelProps) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill} className={'sr-' + face}>
      {children}
    </text>
  );
}
export function ColumnLabel({ x, y, children, anchor = 'start', fill = ink }: LabelProps) {
  return (
    <T x={x} y={y} anchor={anchor} size={28} weight={500} face="label" fill={fill}>
      {children}
    </T>
  );
}
export function Reveal({ show, children, delay = 0 }: { show: boolean; children: ReactNode; delay?: number }) {
  return (
    <g
      className="sr-reveal"
      opacity={show ? 1 : 0}
      aria-hidden={!show}
      style={{ transitionDelay: show ? delay + 'ms' : '0ms' }}
    >
      {children}
    </g>
  );
}
export function Line({
  x,
  y,
  x2,
  y2 = y,
  color = faint,
  width = 2,
  dash,
}: {
  x: number;
  y: number;
  x2: number;
  y2?: number;
  color?: string;
  width?: number;
  dash?: string;
}) {
  return <line x1={x} y1={y} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}
export function Path({
  d,
  color = accent,
  width = 3,
  arrow = true,
  animated = false,
}: {
  d: string;
  color?: string;
  width?: number;
  arrow?: boolean;
  animated?: boolean;
}) {
  const id = useId();
  return (
    <g>
      {arrow && (
        <defs>
          <marker
            id={id}
            markerWidth="12"
            markerHeight="12"
            refX="10"
            refY="6"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M1 1L10 6L1 11" fill="none" stroke={color} strokeWidth="2.5" />
          </marker>
        </defs>
      )}
      <path
        className={animated ? 'sr-trace' : ''}
        pathLength={1}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        markerEnd={arrow ? 'url(#' + id + ')' : undefined}
      />
    </g>
  );
}
export function Block({
  x,
  y,
  w,
  h = 58,
  children,
  fill = paper,
  color = ink,
  stroke = faint,
  size = 25,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  children: ReactNode;
  fill?: string;
  color?: string;
  stroke?: string;
  size?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={fill} stroke={stroke} strokeWidth={2} />
      <T x={x + w / 2} y={y + h / 2 + size * 0.34} anchor="middle" size={size} fill={color} weight={570}>
        {children}
      </T>
    </g>
  );
}
