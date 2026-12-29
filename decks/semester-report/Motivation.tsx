import { useId } from 'react';
import { T, ink, muted, teal, range } from './Art';

type Props = {
  title: string;
  id: string;
  step: number;
  chapters: { title: string; color: string; takeaway: string; points?: readonly string[] }[];
};

const positions = [
  // Label x/y, then the scale and pan x/y for the closing recap.
  [815, 418, 1.21, -65, -115],
  [105, 67, 1.22, 65, 5],
  [385, 67, 1.25, 45, 5],
  [595, 527, 1.17, 0, -85],
];

function Network() {
  const layers = [[-20, 20], [-36, 0, 36], [-20, 20]];
  return layers.map((ys, i) => (
    <g key={i} transform={`translate(${(i - 1) * 44} 0)`}>
      {ys.map(y => (
        <g key={y}>
          {layers[i + 1]?.map(next => (
            <line key={next} x1={8} y1={y} x2={36} y2={next} stroke="#79a4b3" strokeWidth={2} />
          ))}
          <circle cy={y} r={9} fill={i === 1 ? teal : ink} />
        </g>
      ))}
    </g>
  ));
}

export function Motivation({ title, id, chapters, step }: Props) {
  const arrow = useId();
  if (id === 'motivation') {
    return (
      <div className="sr-chapter">
        <div className="sr-kicker">Motivation</div>
        <h1>{title}</h1>
      </div>
    );
  }
  if (id === 'training-question') {
    return <h1 className="sr-question">{title}</h1>;
  }
  const recap = id === 'takeaways';
  const map = id === 'training-map' || recap;
  const focus = recap ? chapters[step - 1] : undefined;
  const highlight = (...steps: number[]) => focus && steps.includes(step) ? 'sr-highlight' : undefined;
  const heading = focus?.takeaway ?? (recap ? 'Four decisions in the training loop' : title);
  // Keep the training loop in view while moving the selected label toward the center.
  const [, , zoom, dx, dy] = focus && !focus.points ? positions[step - 1] : [0, 0, 1, 0, 0];
  return (
    <div className="sr-motivation">
      <div className="sr-map-context">
        <div className="sr-kicker">{recap ? title : 'Motivation'}</div>
        <h1 key={heading} className={recap ? 'sr-appear' : undefined}>{heading}</h1>
      </div>
      <div className="sr-recap-body" data-points={focus?.points ? true : undefined}>
      {focus?.points && (
        <ul key={heading} className="sr-points sr-appear">
          {focus.points.map((point, i) => (
            <li key={point} className={i === focus.points!.length - 1 && point.startsWith('One seed') ? 'sr-points-note' : undefined}>{point}</li>
          ))}
        </ul>
      )}
      <svg className="sr-plot" viewBox="0 0 1190 560" role="img" aria-label="One training step, from a batch of tokens to a model weight update">
        <defs>
          <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 10 5 0 10Z" fill={muted} />
          </marker>
        </defs>
        <g className="sr-map-camera" style={{ transform: `translate(${dx}px, ${dy}px) translateX(595px) scale(${zoom}) translateX(-595px)` }}>
          <g className="sr-map-context" data-dim={focus && step < 4 ? true : undefined}>
            <g fill="none" stroke={muted} strokeWidth={2.5} markerEnd={`url(#${arrow})`}>
              <path d="M151 193H290" />
              <path d="M440 193H620" />
              <path d="M756 193H964" />
              <path d="M1094 193Q1140 193 1140 239V314Q1140 360 1094 360H872" />
              <path d="M584 360H411Q365 360 365 314V284" />
            </g>
            <g className={highlight(2)} transform="translate(88 193)">
              {range(3).map(i => (
                <g key={i} transform={`translate(-42 ${i * 24 - 33})`}>
                  <rect width={84} height={18} rx={4} fill="#c3dfe2" />
                  <rect width={[32, 61, 45][i]} height={18} rx={4} fill={i === 1 ? teal : ink} />
                </g>
              ))}
            </g>
            <g className={highlight(3)} transform="translate(365 193)"><Network /></g>
            <g fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round">
              <path d="M647 156V228H734" stroke="#8cacb9" strokeWidth={2} />
              <path d="M655 160Q668 217 725 218" />
              <circle cx={725} cy={218} r={6} fill={teal} stroke="none" />
            </g>
            <g className={highlight(1)} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round">
              <path d="M989 160Q1028 281 1071 160" stroke="#8cacb9" />
              <path d="M1067 157L1037 205M1037 189V205H1053" stroke={teal} />
            </g>
            {['Dataset', 'Model', 'Loss', 'Gradient'].map((label, i) => (
              <g key={label} className={highlight([2, 3, -1, 1][i])}>
                <T x={[88, 365, 690, 1030][i]} y={270} size={26} anchor="middle">{label}</T>
              </g>
            ))}
            <g className={highlight(1)}>
              <path d="M620 345L635 367L652 351L665 366" fill="none" stroke={teal} strokeWidth={3} />
              <circle cx={665} cy={366} r={5} fill={teal} />
              <T x={682} y={368} size={26}>Weight update</T>
            </g>
            {!map && <circle className="sr-pulse" r={8} fill={teal} />}
          </g>
          {map && chapters.map(({ title, color }, i) => {
            const [x, y] = positions[i];
            return (
              <g key={title} className={i ? 'sr-map-context' : undefined}
                data-focus={focus ? i === step - 1 : undefined}
                style={{ transformOrigin: `${x}px ${y}px` }}>
                <g className={recap ? undefined : 'sr-appear'} style={{ animationDelay: `${i * 180}ms` }}>
                  <g stroke={color} strokeWidth={2} fill="none" opacity={0.65}>
                    {[1, 2].includes(i) && <path d={`M${x} 85V130`} strokeDasharray="4 5" />}
                    {i === 3 && <path d="M12 465V483Q12 515 44 515H455M735 515H1146Q1178 515 1178 483V465" />}
                  </g>
                  <text x={x} y={y} textAnchor="middle" fill={color} fontSize={32} fontWeight={600}>
                    <tspan fontWeight={400}>{String(i + 1).padStart(2, '0')}</tspan>
                    <tspan dx={12}>{title}</tspan>
                  </text>

                </g>
              </g>
            );
          })}
          {!map && (
            <g className="sr-appear" style={{ animationDelay: '3.4s' }}>
              <T x={595} y={520} size={36} anchor="middle" weight={500}>
                Training time ≈ <tspan fill={teal}>Steps</tspan> × <tspan fill={teal}>Time per step</tspan>
              </T>
            </g>
          )}
        </g>
      </svg>
      </div>
    </div>
  );
}
