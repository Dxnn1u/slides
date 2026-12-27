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

const updates = [
  {
    name: 'AdamW',
    problem: 'Gradient scales vary by weight',
    action: 'Adapt each weight’s step size',
    detail: ['Track the typical gradient size for', 'each weight and scale its step accordingly.'],
  },
  {
    name: 'Muon',
    problem: 'A few directions dominate',
    action: 'Balance the matrix directions',
    detail: ['Make the momentum matrix nearly', 'orthogonal to balance its directions.'],
  },
  {
    name: 'Shampoo',
    problem: 'Gradients move together',
    action: 'Use row and column correlations',
    detail: ['Track how rows and columns vary together.', 'Use both patterns to adjust the update.'],
  },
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
        </>
      )}
    </g>
  );
}
export function Optimizers({ step }: SceneProps) {
  const overview = step === 0 || step === updates.length + 1;
  return (
    <Plot label="AdamW adjusts each weight, Muon balances matrix directions and Shampoo tracks row and column correlations.">
      {updates.map(({ name, problem, action, detail }, i) => {
        const selected = step === i + 1;
        const x = 220 + i * 480;
        return (
          <g key={name}>
            <Reveal show={overview} delay={310}>
              <T x={x} y={56} size={51} face="display" anchor="middle">{name}</T>
              <T x={x} y={102} anchor="middle" size={28} fill={muted}>{problem}</T>
              <T x={x} y={505} anchor="middle" size={28} weight={500} fill={accent}>{action}</T>
            </Reveal>
            <g
              className="sr-matrix-zoom"
              data-focused={selected}
              opacity={overview || selected ? 1 : 0}
              style={{
                transform: selected ? 'translate(300px, -240px) scale(1.8)' : `translate(${x}px, 0)`,
              }}
            >
              <UpdateMatrix method={i} />
            </g>
            <g className="sr-optimizer-detail" opacity={selected ? 1 : 0} aria-hidden={!selected}>
              <T x={620} y={110} size={67} face="display" fill={accent}>{name}</T>
              <Caption x={620} y={219}>Problem</Caption>
              <T x={620} y={278} size={47} weight={500}>{problem}</T>
              <Caption x={620} y={387}>Approach</Caption>
              {detail.map((line, index) => <T key={line} x={620} y={445 + index * 50} size={36}>{line}</T>)}
            </g>
          </g>
        );
      })}
    </Plot>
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
        {['Find the axes', 'Adjust the step', 'Rotate back'].map((a, i) => (
          <Fragment key={a}>
            <T x={220 + i * 480} y={62} size={43} face="display" anchor="middle" fill={i === step ? accent : ink}>
              {a}
            </T>
            <Reveal show={step >= i}>
              <T x={220 + i * 480} y={510} size={28} anchor="middle" fill={muted}>
                {['Shampoo finds shared directions', 'Adam scales each direction', 'Update the original weights'][i]}
              </T>
            </Reveal>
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
    </>
  );
}

export function JointSweep({ step }: SceneProps) {
  const explanations = [
    ['Sweep learning rates', 'Hold the middle batch size fixed.'],
    ['Sweep batch sizes', 'Keep the best LR from the first sweep.'],
    ['Search the full grid', 'The best LR may change with batch size.'],
  ];
  return (
    <Plot label="Illustrative search. Sweep the middle column, then one row, then all pairs at the same token budget.">
      <Caption x={380} y={34} anchor="middle">Learning rate</Caption>
      <T x={100} y={104} size={24} fill={muted} anchor="end">High</T>
      <T x={100} y={426} size={24} fill={muted} anchor="end">Low</T>
      <rect className="sr-change" x={step ? 138 : 333} y={step === 1 ? 139 : 59}
        width={step ? 484 : 94} height={step === 1 ? 78 : 398} rx={18} fill="#dceee3" />
      {['Small', 'Medium', 'Large'].map((label, col) => (
        <g key={label} transform={`translate(${185 + col * 195} 0)`}>
          {range(5).map(row => {
            const selected = step === 0 ? col === 1 : step === 1 ? row === 3 : true;
            return <circle key={row} className="sr-change" cy={418 - row * 80} r={selected ? 17 : 10}
              fill={selected ? accent : col === 1 ? muted : paper} stroke={selected ? accent : faint} strokeWidth={3}
              style={{ transitionDelay: selected ? (step === 1 ? col : 4-row)*65+'ms' : '0ms' }} />;
          })}
          <T x={0} y={491} anchor="middle" fill={muted} size={26}>{label}</T>
        </g>
      ))}
      <Reveal show={step < 2} delay={500}>
        <circle cx={380} cy={178} r={28} fill="none" stroke="#a25b19" strokeWidth={4} />
      </Reveal>
      <Caption x={380} y={552} anchor="middle">Global batch size</Caption>
      {explanations.map(([action, detail], i) => (
        <Reveal key={action} show={step >= i}>
          <T x={800} y={122 + 172*i} size={41} weight={500} fill={step === i ? accent : ink}>{action}</T>
          <T x={800} y={173 + 172*i} size={28} fill={muted}>{detail}</T>
        </Reveal>
      ))}
    </Plot>
  );
}

export function AdamUpdate({ step }: SceneProps) {
  return (
    <Plot label="Adam adapts a combined gradient and L2 penalty. AdamW applies weight decay separately.">
      {['Adam with L2', 'AdamW'].map((method, i) => (
        <Reveal key={method} show={step >= i}>
          <g transform={`translate(0 ${i * 288})`}>
            <T x={0} y={70} size={44} weight={500} fill={i ? accent : ink}>{method}</T>
            <T x={0} y={137} size={31} fill={muted}>
              {i ? 'Decay stays independent of gradient history.' : 'Gradient history changes the penalty’s effect.'}
            </T>
            {(i ? ['Gradient', 'Adapt the step', 'Apply separate decay'] : ['Gradient and L2 penalty', 'Adapt both together', 'Update the weight']).map((label, j) => (
              <g key={label}>
                <T x={191 + j * 500} y={227} size={32} weight={500} anchor="middle" fill={i && j === 2 ? accent : ink}>{label}</T>
                {j < 2 && <Path d={`M${385 + j * 500} 216h112`} />}
              </g>
            ))}
          </g>
        </Reveal>
      ))}
      <Line x={0} x2={1400} y={277} />
    </Plot>
  );
}

const schedules = [
  { name: 'Warmup–stable–decay (WSD)', color: '#00756e', value: (x: number) => Math.min(1,(1-x)/0.3) },
  { name: 'Cosine decay', color: '#24598a', value: (x: number) => (1+Math.cos(Math.PI*x))/2 },
  { name: 'Polynomial decay', color: '#a25b19', value: (x: number) => (1-x)**2 },
];

export function Schedules({ step }: SceneProps) {
  return <>
    <Plot label="After a common warmup, WSD holds the peak before a late linear decline. Cosine and quadratic decay begin immediately.">
      <Caption x={0} y={33}>Relative learning rate</Caption>
      <Line x={66} x2={66} y={84} y2={467} />
      <Line x={66} x2={826} y={467} />
      <Line x={66} x2={826} y={104} dash="5 7" />
      <Line x={161} x2={161} y={104} y2={467} dash="5 7" />
      <T x={27} y={114}>1</T><T x={27} y={475}>0</T>
      <T x={161} y={514} anchor="middle" size={24}>Warmup ends</T>
      <T x={826} y={514} anchor="end" size={26}>Training progress →</T>
      <Path d="M66 467L161 104" color={ink} arrow={false} width={5} />
      {schedules.map(({name,color,value},i) => (
        <Reveal key={name} show={step >= i}>
          <Path d={range(101).map(j => (j ? 'L' : 'M')+(161+6.65*j)+' '+(467-363*value(j/100))).join(' ')}
            color={color} arrow={false} width={6} />
          <T x={936} y={72+166*i} fill={color} size={35} weight={500}>{name}</T>
        </Reveal>
      ))}
      <T x={936} y={127} size={27} fill={muted}>Hold peak LR, then decay linearly</T>
      <T x={936} y={556} size={24} fill={muted}>x = progress after warmup</T>
    </Plot>
    <Formula x={1082} y={297} size={30} math={String.raw`(1+\cos(\pi x))/2`} visible={step>=1}/>
    <Formula x={1082} y={464} size={31} math={String.raw`(1-x)^p,\quad p=2`} visible={step>=2}/>
  </>;
}

export function WeightDecay({ step }: SceneProps) {
  return (
    <Plot label="Compare decay settings under the same training conditions, then repeat after changing the learning rate schedule.">
      {[
        ['Keep fixed', 'LR schedule, batch size and token budget'],
        ['Vary', 'Weight decay from zero to strong'],
        ['Compare', 'Validation loss at the same token count'],
      ].map(([action, detail], i) => (
        <g key={action} transform={`translate(0 ${85 + 128 * i})`}>
          <T x={0} y={0} fill={accent} size={38} weight={500}>{action}</T>
          <T x={375} y={0} size={38}>{detail}</T>
          <Line x={0} x2={1400} y={49} />
        </g>
      ))}
      <Reveal show={step > 0}>
        <T x={0} y={492} size={40} weight={500}>Changed the LR schedule?</T>
        <T x={0} y={553} size={32} fill={accent}>Retest weight decay. The learning rate also controls how much weights shrink.</T>
      </Reveal>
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
