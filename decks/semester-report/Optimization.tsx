import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  accent,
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
import loss16 from './assets/flock-loss-9l1squnr.png';
import loss15 from './assets/flock-loss-8w9460qn.png';
import lossHalf from './assets/flock-loss-oby75muf.png';

// Flock auto-ranges the step axis per run. These are the 114,440-step
// positions (about 15B tokens) in the original 1080px screenshots.
const lossRuns = [
  { src: loss16, rates: '0.004 / 0.0064', cutoff: 741, dev: '2.8690', outcome: 'Spike at 15.57B' },
  { src: loss15, rates: '0.004 / 0.0060', cutoff: 746, dev: '2.8669', outcome: 'Spike at 20.77B' },
  { src: lossHalf, rates: '0.002 / 0.0032', cutoff: 582, dev: '2.8718', outcome: 'Finished 30B' },
];

export function NextStep({ step }: SceneProps) {
  const selected = step > 0;
  return (
    <Plot label="Proposed experiment. Use validation loss curves to select initial weights for a new training run.">
      <T x={0} y={100} size={37} weight={500}>Tuning checkpoints</T>
      {range(3).map(row => (
        <g key={row} transform={`translate(0 ${207 + row * 86})`}>
          <T x={0} y={10} size={29}>{['Low LR', 'Mid LR', 'High LR'][row]}</T>
          <Path d="M145 0H567" width={2} color={muted}/>
          {range(5).map(col => {
            const pick = selected && row === 1 && col === 3;
            return <circle key={col} cx={179 + col * 85} r={pick ? 15 : 10}
              fill={pick ? accent : paper} stroke={pick ? accent : muted} strokeWidth={3}/>;
          })}
        </g>
      ))}
      {selected ? (
        <g className="sr-appear">
          <Path d="M449 278Q455 251 483 251H587Q613 251 613 225V202Q613 176 639 176H670" color={accent}/>
          <T x={700} y={157} size={38} weight={600} fill={accent}>Warm start</T>
          <T x={700} y={211} size={32}>Checkpoint selected by validation loss</T>
          <T x={700} y={333} size={38} weight={600}>Cold start</T>
          <T x={700} y={387} size={32}>Random initialization</T>
          <T x={700} y={514} size={35} weight={500} fill={accent}>GPU-hours to target validation loss</T>
        </g>
      ) : (
        <g>
          <Path d="M610 293H696" color={accent}/>
          <T x={745} y={270} size={37} weight={500}>Validation loss curves</T>
          <T x={745} y={335} size={37} weight={500} fill={accent}>Checkpoint selection</T>
        </g>
      )}
    </Plot>
  );
}

export function LossSpikes({ step }: SceneProps) {
  const revealed = step > 0;
  return (
    <div className="sr-loss">
      <div className="sr-loss-runs">
        {lossRuns.map(run => (
          <figure key={run.src}>
            <div>LR {run.rates}</div>
            <div className="sr-loss-chart">
              <img
                src={run.src}
                alt={`Flock training loss by step, ${run.rates}. ${revealed ? run.outcome : 'Through 15B tokens'}`}
              />
              <span className="sr-loss-mask" aria-hidden style={{ left: `${run.cutoff / 1080 * 100}%` }} />
            </div>
            <figcaption>
              {revealed ? run.outcome : `Dev loss at 15B · ${run.dev}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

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
  { name: 'AdamW', action: 'Per-weight scaling', problem: 'First and second moments' },
  { name: 'Muon', action: 'Matrix orthogonalization', problem: 'Orthogonalized momentum' },
  { name: 'Shampoo', action: 'Row and column statistics', problem: 'Two-sided preconditioning' },
  { name: 'SOAP', action: 'Adam in rotated axes', problem: 'Gradient covariance' },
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
const soapStages = [
  updates[3].problem, 'Axis alignment', 'Per-axis scaling', 'Original coordinates',
] as const;
const soapStart = 2 * updates.length - 1;
export const optimizerSteps = soapStart + soapStages.length + 1;

export function Optimizers({ step }: SceneProps) {
  const soapStage = step - soapStart;
  const overview = step === optimizerSteps - 1 || (step < soapStart && step % 2 === 0);
  return (
    <Plot label="AdamW adjusts each weight, Muon balances matrix directions, Shampoo tracks row and column correlations, and SOAP applies Adam in Shampoo’s basis.">
      {updates.map(({ name, problem, action }, i) => {
        const soap = name === 'SOAP';
        const selected = soap ? !!soapStages[soapStage] : step === 2 * i + 1;
        // Keep the last caption intact while it fades out into the final overview.
        const heading = soap
          ? soapStages[Math.max(0, Math.min(soapStage, soapStages.length - 1))]
          : problem;
        const x = (i + 0.5) * 1400 / updates.length;
        return (
          <g key={name}>
            <g className="sr-overview-label" opacity={overview ? 1 : 0} aria-hidden={!overview}>
              <T x={x} y={56} size={51} face="display" anchor="middle">{name}</T>
              <T x={x} y={505} anchor="middle" size={24} weight={500} fill={accent}>{action}</T>
            </g>
            <g
              className="sr-matrix-zoom"
              data-focused={selected}
              opacity={overview || selected ? 1 : 0}
              style={{
                transform: selected ? 'translate(300px, -240px) scale(1.8)' : `translate(${x}px, 0)`,
              }}
            >
              {soap ? <SoapAxes stage={selected ? soapStage : 0} /> : <UpdateMatrix method={i} />}
            </g>
            <g className="sr-optimizer-detail" opacity={selected ? 1 : 0} aria-hidden={!selected}>
              <T x={620} y={235} size={67} face="display" fill={accent}>{name}</T>
              <T x={620} y={322} size={46} weight={500}>{heading}</T>
            </g>
          </g>
        );
      })}
    </Plot>
  );
}
function SoapAxes({ stage }: { stage: number }) {
  return (
    <g transform="translate(0 308) scale(0.8)">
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
      <g className="sr-change" style={{
        transform: stage === 1 || stage === 2 ? 'rotate(-28deg)' : 'rotate(0deg)',
      }}>
        <Path d="M-181 0H181 M0 135V-135" color={muted} arrow={false} width={2} />
      </g>
      <Path d="M0 0L55 -104" width={4} color={ink} />
      <Reveal show={stage >= 2}>
        <path className="sr-change" opacity={stage === 2 ? 1 : 0} d="M0 0L117 -62L95 -103" stroke="#915626" strokeDasharray="5 5" strokeWidth={2} fill="none" />
        <Path d="M0 0L95 -103" width={5} color="#915626" />
      </Reveal>
      <circle r={6} fill={ink} />
    </g>
  );
}

export function JointSweep({ step }: SceneProps) {
  const explanations = ['Sweep learning rates', 'Sweep batch sizes', 'Search the full grid'];
  return (
    <Plot label="Illustrative search. Sweep the middle column, then one row, then all pairs at the same token budget.">
      <rect className="sr-change" x={step ? 138 : 333} y={step === 1 ? 139 : 59}
        width={step ? 484 : 94} height={step === 1 ? 78 : 398} rx={18} fill="#dceee3" />
      <T x={70} y={253} size={28} weight={500} anchor="middle">LR ↑</T>
      <T x={380} y={520} size={28} weight={500} anchor="middle">Batch →</T>
      {range(3).map(col => (
        <g key={col} transform={`translate(${185 + col * 195} 0)`}>
          {range(5).map(row => {
            const selected = step === 0 ? col === 1 : step === 1 ? row === 3 : true;
            return <circle key={row} className="sr-change" cy={418 - row * 80} r={selected ? 17 : 10}
              fill={selected ? accent : col === 1 ? muted : paper} stroke={selected ? accent : faint} strokeWidth={3}
              style={{ transitionDelay: selected ? (step === 1 ? col : 4-row)*65+'ms' : '0ms' }} />;
          })}
        </g>
      ))}
      <Reveal show={step < 2} delay={500}>
        <circle cx={380} cy={178} r={28} fill="none" stroke="#a25b19" strokeWidth={4} />
      </Reveal>
      {explanations.map((action, i) => (
        <Reveal key={action} show={step >= i}>
          <T x={800} y={150 + 152*i} size={41} weight={500} fill={step === i ? accent : ink}>{action}</T>
        </Reveal>
      ))}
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
    </Plot>
    <Formula x={1082} y={297} size={30} math={String.raw`(1+\cos(\pi x))/2`} visible={step>=1}/>
    <Formula x={1082} y={464} size={31} math={String.raw`(1-x)^p,\quad p=2`} visible={step>=2}/>
  </>;
}

export function WeightDecay() {
  return (
    <Plot label="Compare decay settings under the same training conditions.">
      {[
        ['Keep fixed', 'LR schedule, batch size and token budget'],
        ['Vary', 'Weight decay from zero to strong'],
        ['Compare', 'Validation loss at the same token count'],
      ].map(([action, detail], i) => (
        <g key={action} transform={`translate(0 ${128 + 157 * i})`}>
          <T x={0} y={0} fill={accent} size={38} weight={500}>{action}</T>
          <T x={375} y={0} size={38}>{detail}</T>
          <Line x={0} x2={1400} y={49} />
        </g>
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
        <T x={85} y={32} weight={500}>Loss ↓</T>
        {[2.2, 2.4, 2.6, 2.8].map((n) => (
          <g key={n}>
            <Line x={87} y={y(n)} x2={849} dash="5 6" />
          </g>
        ))}
        <Reveal show={step >= 1}>
          <path d={curve(dense[0].parameters, dense[2].parameters)} stroke={accent} strokeWidth={4} fill="none" />
        </Reveal>
        {dense.map(({ parameters: n, loss }) => (
          <g key={n}>
            <circle cx={x(n)} cy={y(loss)} r={11} fill={accent} stroke="white" strokeWidth={3} />
            <T x={x(n) + 22} y={y(loss) - (n < 200 ? 27 : 12)} weight={620} size={31}>
              {loss.toFixed(4)}
            </T>
            <T x={x(n)} y={497} size={27} anchor="middle">
              {Math.round(n / 10) * 10}M
            </T>
          </g>
        ))}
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
          <T x={x(750)} y={y(predict(750)) - 28} size={31} anchor="middle" fill="#96601a" weight={630}>
            {predict(750).toFixed(4)}
          </T>
        </Reveal>
        <g transform="translate(941 56)">
          <T x={0} y={12} weight={500}>Scaling law</T>
          <T x={0} y={271} weight={500}>Fitted curve</T>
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
