import { Fragment, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  accent,
  Caption,
  faint,
  ink,
  Line,
  muted,
  paper,
  Path,
  Plot,
  range,
  Reveal,
  T,
  type SceneProps,
} from './Art';
import { dense, predict } from './evidence';

// HTML overlays keep the typeset equations aligned with the SVG at every zoom level.
function Formula({
  x,
  y,
  size,
  math,
  visible = true,
}: {
  x: number;
  y: number;
  size: number;
  math: string;
  visible?: boolean;
}) {
  const html = useMemo(() => katex.renderToString(math, { displayMode: true }), [math]);
  return (
    <div
      className="sr-formula"
      aria-hidden={!visible}
      style={{
        left: `${(100 * x) / 1400}%`,
        top: `${(100 * y) / 580}%`,
        fontSize: `${(100 * size) / 1400}cqw`,
        opacity: visible ? 1 : 0,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// The three columns keep the same gradient entries and change only the scope
// of the update. All three formulas remain available on the printed slide.
const updates = [
  ['AdamW', 'Element-wise scaling', '\\hat m_{ij}/(\\sqrt{\\hat v_{ij}}+\\epsilon)'],
  ['Muon', 'Orthogonalization', 'M = U\\Sigma V^\\top \\;\\mapsto\\; UV^\\top'],
  ['Shampoo', 'Two-sided preconditioning', 'L^{-1/4}\\,G\\,R^{-1/4}'],
] as const;
function UpdateMatrix({ method }: { method: number }) {
  const values = [
    0.2, 0.45, 0.82, 0.2, 0.65, 0.33, 0.31, 0.64, 0.26, 0.11, 0.78, 0.43, 0.16, 0.28, 0.67, 0.9, 0.36, 0.19, 0.56, 0.33,
    0.38, 0.76, 0.22, 0.37, 0.94, 0.41, 0.83, 0.17, 0.49, 0.67,
  ];
  return (
    <g transform="translate(-118 210) scale(0.8)">
      {values.map((v, i) => (
        <rect
          key={i}
          x={(i % 6) * 50}
          y={Math.floor(i / 6) * 50}
          width={45}
          height={45}
          rx={3}
          fill={method === 0 && i === 9 ? ink : accent}
          opacity={method === 0 ? (i === 9 ? 1 : 0.16) : 0.12 + v * 0.88}
        />
      ))}
      {method < 2 ? (
        <rect
          x={method ? -8 : 145}
          y={method ? -8 : 45}
          width={method ? 311 : 55}
          height={method ? 261 : 55}
          fill="none"
          stroke={ink}
          strokeWidth={3}
          rx={5}
        />
      ) : (
        <>
          {range(5).map((i) => (
            <rect key={i} x={-41} y={50 * i} width={25} height={45} rx={2} fill="#915626" opacity={0.4 + i * 0.15} />
          ))}
          {range(6).map((i) => (
            <rect key={i} x={50 * i} y={-41} width={45} height={25} rx={2} fill="#915626" opacity={1 - i * 0.12} />
          ))}
          <T x={-67} y={132} size={28} face="display">
            L
          </T>
          <T x={311} y={-19} size={28} face="display">
            R
          </T>
        </>
      )}
    </g>
  );
}
export function Optimizers({ step }: SceneProps) {
  return (
    <>
      <Plot label="AdamW rescales entries, Muon orthogonalizes a momentum matrix, and Shampoo uses left and right preconditioners.">
        {updates.map(([name, detail], i) => (
          <g key={name} transform={`translate(${220 + i * 480} 0)`}>
            <T x={0} y={56} size={51} face="display" anchor="middle" fill={step === i ? accent : ink}>
              {name}
            </T>
            <Reveal show={step >= i}>
              <T x={0} y={102} anchor="middle" size={28} fill={muted}>
                {detail}
              </T>
            </Reveal>
            <g className="sr-change" opacity={step >= i ? 1 : 0.14}>
              <UpdateMatrix method={i} />
            </g>
          </g>
        ))}
      </Plot>
      {updates.map(([name, , math], i) => (
        <Formula key={name} x={220 + i * 480} y={520} size={33} math={math} visible={step >= i} />
      ))}
    </>
  );
}
function Axes({ index, step }: { index: number; step: number }) {
  const turn = index === 1 && step >= 1,
    final = index === 2 && step === 2;
  const rotated = turn || (index === 2 && step === 1);
  return (
    <g transform={`translate(${220 + index * 480} 291) scale(0.89)`}>
      <g transform="rotate(-28)">
        {[1, 0.76, 0.5, 0.25].map((k, i) => (
          <ellipse
            key={i}
            rx={176 * k}
            ry={78 * k}
            fill={accent}
            fillOpacity=".04"
            stroke="#8ebbbe"
            strokeWidth="1.8"
          />
        ))}
      </g>
      <g className="sr-change" style={{ transform: rotated ? 'rotate(-28deg)' : 'rotate(0deg)' }}>
        <Path d="M-181 0H181 M0 135V-135" color={muted} arrow={false} width={2} />
        {turn && (
          <>
            <T x={189} y={6} face="display" size={28}>
              q₁
            </T>
            <T x={-9} y={-150} face="display" size={28}>
              q₂
            </T>
          </>
        )}
      </g>
      <Path d="M0 0L55 -104" width={final ? 2 : 5} color={final ? faint : ink} />
      {(turn || final) && (
        <g>
          <path d="M0 0L117 -62L95 -103" stroke="#915626" strokeDasharray="5 5" strokeWidth={2} fill="none" />
          <Path animated d="M0 0L95 -103" width={5} color="#915626" />
        </g>
      )}
      <circle r={6} fill={ink} />
    </g>
  );
}
export function Soap({ step }: SceneProps) {
  return (
    <>
      <Plot label="Shampoo supplies an eigenbasis. Adam adapts the coordinates there. Rotate the result back into weight space.">
        {['Shampoo eigenbasis', 'Adam update', 'Original basis'].map((a, i) => (
          <Fragment key={a}>
            <T x={220 + i * 480} y={62} size={43} face="display" anchor="middle" fill={i === step ? accent : ink}>
              {a}
            </T>
            <g className="sr-change" opacity={step >= i ? 1 : 0.18}>
              <Axes index={i} step={step} />
            </g>
            {i < 2 && (
              <Reveal show={step > i}>
                <Path d={`M${412 + i * 480} 291h96`} width={3} />
              </Reveal>
            )}
          </Fragment>
        ))}
      </Plot>
      {['G^\\prime = Q_L^\\top G Q_R', 'U^\\prime = \\mathrm{Adam}(G^\\prime)', 'U = Q_L U^\\prime Q_R^\\top'].map(
        (math, i) => (
          <Formula key={math} x={220 + 480 * i} y={520} size={36} math={math} visible={i <= step} />
        ),
      )}
    </>
  );
}

export function JointSweep({ step }: SceneProps) {
  const explanations = [
    ['Fix the token budget', 'Larger batches mean fewer updates.'],
    ['Sweep learning rates', 'Test each rate at every batch size.'],
    ['Compare pairs', 'Use the same evaluation for every run.'],
  ];
  return (
    <Plot label="Each point is a candidate pair of batch size and learning rate. Compare them at a fixed token budget.">
      <Caption x={380} y={34} anchor="middle">Learning rate</Caption>
      <T x={100} y={104} size={24} fill={muted} anchor="end">High</T>
      <T x={100} y={426} size={24} fill={muted} anchor="end">Low</T>
      {['Small', 'Medium', 'Large'].map((label, col) => (
        <g key={label} transform={`translate(${185 + col * 195} 0)`}>
          <Line x={0} x2={0} y={96} y2={418} dash="4 7" />
          {range(5).map(row => (
            <circle key={row} className="sr-change" cy={418 - row * 80} r={step === 2 ? 18 : 15}
              fill={step === 2 ? accent : paper} stroke={accent} strokeWidth={4}
              opacity={row === 2 || step > 0 ? 1 : 0} style={{ transitionDelay: step === 1 ? col * 110 + 'ms' : '0ms' }} />
          ))}
          <T x={0} y={482} anchor="middle" fill={muted} size={26}>{label}</T>
        </g>
      ))}
      <Caption x={380} y={550} anchor="middle">Global batch size</Caption>
      {explanations.map(([action, detail], i) => (
        <Reveal key={action} show={step >= i}>
          <T x={800} y={108 + 172*i} size={42} weight={500} fill={step === i ? accent : ink}>{action}</T>
          <T x={800} y={160 + 172*i} size={29} fill={muted}>{detail}</T>
        </Reveal>
      ))}
    </Plot>
  );
}

export function Scaling({ step }: SceneProps) {
  const x = (n: number) => 68 + n * 0.98,
    y = (loss: number) => 450 - (loss - 2.2) * 620;
  const curve = (a: number, b: number) =>
    range(61)
      .map((i) => {
        const n = a + ((b - a) * i) / 60;
        return (i ? 'L' : 'M') + x(n) + ' ' + y(predict(n));
      })
      .join(' ');
  return (
    <>
      <Plot label="Three observed losses at about 150, 300 and 500 million parameters. Extrapolating the fitted curve to 750 million gives 2.2575.">
        <Caption x={0} y={27}>
          Evaluation loss
        </Caption>
        {[2.2, 2.4, 2.6, 2.8].map((n) => (
          <g key={n}>
            <Line x={87} y={y(n)} x2={849} dash="5 6" />
            <T x={0} y={y(n) + 9} size={25} fill={muted}>
              {n.toFixed(1)}
            </T>
          </g>
        ))}
        <Reveal show={step >= 1}>
          <path d={curve(dense[0].parameters, dense[2].parameters)} stroke={accent} strokeWidth={4} fill="none" />
        </Reveal>
        {dense.map(({ parameters: n, loss, tokens }) => (
          <g key={n}>
            <circle cx={x(n)} cy={y(loss)} r={11} fill={accent} stroke="white" strokeWidth={3} />
            <T x={x(n) + 22} y={y(loss) - (n < 200 ? 27 : 12)} weight={620} size={31}>
              {loss.toFixed(4)}
            </T>
            <T x={x(n)} y={497} size={27} anchor="middle">
              {Math.round(n / 10) * 10}M
            </T>
            <T x={x(n)} y={540} size={24} anchor="middle" fill={muted}>
              {tokens}B
            </T>
          </g>
        ))}
        <T x={0} y={497} size={23} fill={muted}>
          Params
        </T>
        <T x={0} y={540} size={23} fill={muted}>
          Tokens
        </T>
        <Reveal show={step === 2}>
          <path
            d={curve(dense[2].parameters, 750)}
            stroke="#96601a"
            strokeWidth={4}
            strokeDasharray="9 9"
            fill="none"
          />
          <circle cx={x(750)} cy={y(predict(750))} r={12} stroke="#96601a" fill={paper} strokeWidth={4} />
          <T x={x(750)} y={497} size={27} anchor="middle" fill="#96601a">
            750M
          </T>
          <T x={x(750)} y={540} size={24} anchor="middle" fill="#96601a">
            ≈150B
          </T>
          <T x={x(750)} y={y(predict(750)) - 28} size={31} anchor="middle" fill="#96601a" weight={630}>
            {predict(750).toFixed(4)}
          </T>
        </Reveal>
        <g transform="translate(941 56)">
          <Caption x={0} y={12}>
            Chinchilla
          </Caption>
          <Caption x={0} y={271}>
            Our fit
          </Caption>
          <T x={459} y={271} anchor="end" size={26} fill={ink}>
            ≈200 tokens / parameter
          </T>
        </g>
        <Reveal show={step === 2}>
          <T x={x(750)} y={y(predict(750)) - 102} size={27} anchor="middle" fill="#96601a">
            Forecast
          </T>
        </Reveal>
      </Plot>
      <Formula x={1170} y={159} size={32} math={'L = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}'} />
      <Formula x={1170} y={416} size={30} math={'L \\approx E + K (N/N_0)^{-p}'} visible={step >= 1} />
    </>
  );
}

export function Transfer({ step }: SceneProps) {
  return (
    <Plot label="μP scales training across width. CompleteP also accounts for residual depth. We transferred the learning rate from 300M to 500M.">
      {['Base model', 'μP', 'CompleteP'].map((label, i) => {
        const w = i && step >= 1 ? 278 : 139,
          h = i === 2 && step === 2 ? 8 : 4;
        return (
          <g key={label} transform={'translate(' + (220 + 480 * i) + ' 0)'}>
            <T x={0} y={55} size={51} face="display" anchor="middle" fill={i === step ? accent : ink}>
              {label}
            </T>
            {range(8).map((j) => (
              <rect
                key={j}
                className="sr-change"
                x={-w / 2}
                y={361 - j * 36}
                width={w}
                height={28}
                rx={3}
                fill={j >= 4 ? '#96601a' : i > 0 && step >= 1 ? accent : muted}
                opacity={j < h ? 0.58 + 0.42 * (1 - j / 8) : 0}
              />
            ))}
            <Reveal show={i <= step}>
              <T x={0} y={448} size={31} anchor="middle">
                {['Base learning rate', 'LR scaling by width', 'Residual scale ∝ 1 / depth'][i]}
              </T>
            </Reveal>
          </g>
        );
      })}
      <Reveal show={step === 2}>
        <T x={700} y={564} size={30} anchor="middle" weight={500} fill={accent}>
          300M → 500M
        </T>
      </Reveal>
    </Plot>
  );
}
