import {
  blue,
  Caption,
  ink,
  KeyValue,
  Line,
  muted,
  paper,
  Path,
  Plot,
  Reveal,
  sky,
  T,
  teal,
  type SceneProps,
} from './Art';
import { combine, pct, pp, recipes, seeds } from './evidence';

const methods = [
  {
    name: 'RegMix',
    action: 'Fixed proportions',
    limit: 'Proxy training cost',
    mix: [
      [0.5, 0.3, 0.2],
      [0.5, 0.3, 0.2],
      [0.5, 0.3, 0.2],
      [0.5, 0.3, 0.2],
    ],
  },
  {
    name: 'RegMix-D',
    action: 'Scheduled proportions',
    limit: 'Transfer across model sizes',
    mix: [
      [0.55, 0.2, 0.25],
      [0.45, 0.2, 0.35],
      [0.25, 0.25, 0.5],
      [0.15, 0.3, 0.55],
    ],
  },
  {
    name: 'Olmix',
    action: 'Changing sources',
    limit: 'Retesting new sources',
    mix: [
      [0.5, 0.3, 0.2],
      [0.5, 0.3, 0.2],
      [0.25, 0.22, 0.15, 0.38],
      [0.25, 0.22, 0.15, 0.38],
    ],
  },
];
export function Mixtures({ step }: SceneProps) {
  return (
    <Plot label="Three illustrative data mixtures. A static recipe, a training schedule, and a recipe recomputed when a source is added.">
      <Caption x={0} y={31}>
        Method
      </Caption>
      <Caption x={410} y={31}>
        Example mixtures
      </Caption>
      <Caption x={935} y={31}>
        Practical constraint
      </Caption>
      {methods.map(({ name, action, limit, mix }, i) => (
        <g key={name} transform={`translate(0 ${61 + i * 169})`}>
          <T x={0} y={79} size={50} face="display" fill={step === i ? teal : ink}>
            {name}
          </T>
          <T x={0} y={126} size={27} fill={muted}>
            {action}
          </T>
          <g transform="translate(410 49)" className="sr-change" opacity={i <= step ? 1 : 0.17}>
            {mix.map((portions, j) => (
              <g key={j} transform={`translate(${j * 97} 0)`}>
                {[teal, sky, blue, ink].map((color, k) => {
                  const p = i <= step ? portions : methods[0].mix[0];
                  return (
                    <rect
                      className="sr-change"
                      key={k}
                      x={0}
                      y={p.slice(0, k).reduce((a, b) => a + b, 0) * 72}
                      width={i === 0 || (i === 2 && j === 2) ? 97 : 94}
                      height={Math.max(0, (p[k] || 0) * 72 - 2)}
                      fill={color}
                    />
                  );
                })}
              </g>
            ))}
          </g>
          <Reveal show={step >= i}>
            <T x={935} y={94} size={32} weight={500}>
              {limit}
            </T>
          </Reveal>
        </g>
      ))}
    </Plot>
  );
}

function Ranking() {
  const y = (n: number) => 426 - (n - 43) * 25;
  return (
    <g>
      <Caption x={0} y={31}>
        Lab 8 mean (%)
      </Caption>
      {[45, 50, 55].map((n) => (
        <g key={n}>
          <Line x={54} x2={706} y={y(n)} dash="4 6" />
          <T x={0} y={y(n) + 9} size={24} fill={muted}>
            {n}
          </T>
        </g>
      ))}
      {recipes.map(({ lab8, rank }) => (
        <g key={rank}>
          <Line
            x={80 + (rank - 1) * 25}
            x2={80 + (rank - 1) * 25}
            y={y(lab8)}
            y2={441}
            color={rank <= 5 ? '#80beb8' : '#c9d9e4'}
            width={3}
          />
          <circle cx={80 + (rank - 1) * 25} cy={y(lab8)} r={9} fill={rank <= 5 ? teal : blue} />
          {[1, 5, 10, 15, 20, 25].includes(rank) && (
            <T x={80 + (rank - 1) * 25} y={480} size={25} anchor="middle">
              {rank}
            </T>
          )}
        </g>
      ))}
      <T x={380} y={539} size={26} fill={muted} anchor="middle">
        Checkpoint rank
      </T>
      <T x={223} y={109} fill={teal} size={26} weight={620}>
        Filtered DCLM
      </T>
      <Path d="M201 100 H161 V123" color={teal} width={2} />
    </g>
  );
}
export function SeedPlot() {
  const sx = (n: number) => 178 + (n - 53) * 172;
  return (
    <g>
      <Caption x={0} y={31}>
        Top 5 of 25 recipes, 3 seeds each
      </Caption>
      <T x={0} y={92} size={25} fill={muted}>
        DCLM QC
      </T>
      <T x={756} y={92} size={26} fill={muted} anchor="end">
        Lab 8 mean ± SD (%)
      </T>
      {[53, 54, 55].map((n) => (
        <g key={n}>
          <Line x={sx(n)} y={129} x2={sx(n)} y2={492} dash="4 6" />
          <T x={sx(n)} y={542} size={25} anchor="middle" fill={muted}>
            {n}
          </T>
        </g>
      ))}
      {seeds.map(({ name, mean, sd }, i) => {
        const color = i < 2 ? teal : muted;
        return (
          <g key={name} transform={`translate(0 ${166 + i * 76})`}>
            <T x={0} y={9} size={28}>
              {name.replace('DCLM-Baseline QC ', '')}
            </T>
            <Line x={sx(mean - sd)} x2={sx(mean + sd)} y={0} color={color} width={4} />
            {[-1, 1].map((m) => (
              <Line key={m} x={sx(mean + m * sd)} x2={sx(mean + m * sd)} y={-9} y2={9} color={color} />
            ))}
            <circle cx={sx(mean)} r={10} fill={color} stroke={paper} strokeWidth={2} />
            <T x={756} y={9} size={28} anchor="end" fill={color} weight={580}>
              {mean.toFixed(2)} ± {sd.toFixed(2)}
            </T>
          </g>
        );
      })}
    </g>
  );
}
export function DataDecide({ step }: SceneProps) {
  const intro = step === 0;
  return (
    <Plot label={intro
      ? 'Lab 8 gives equal weight to qa_rc, basic_skills and MMLU.'
      : 'All five leading checkpoints used quality-filtered DCLM. A separate MobileMoE-S run gained 2.738 percentage points over the tuned DCLM baseline.'}>
      <Reveal show={intro}>
        <T x={700} y={195} anchor="middle" size={36} fill={muted}>
          Three evaluations, equal weight
        </T>
      </Reveal>
      <g
        className="sr-change"
        style={{ transform: intro ? 'translate(700px, 308px) scale(1)' : 'translate(1104px, 31px) scale(0.4643)' }}
      >
        <T x={0} y={0} anchor="middle" size={56} weight={500}>
          Lab 8 mean = (<tspan fill={teal}>qa_rc</tspan> + <tspan fill={teal}>basic_skills</tspan> + <tspan fill={teal}>MMLU</tspan>) / 3
        </T>
      </g>
      {!intro && (
        <g className="sr-appear" style={{ animationDelay: '0.36s' }}>
          <g key={step === 1 ? 'ranking' : 'seeds'} className="sr-appear">
            {step === 1 ? <Ranking /> : <SeedPlot />}
          </g>
          <g transform="translate(906 0)">
            {step < 3 ? (
              <g className="sr-appear" key={step}>
                <Caption x={0} y={215}>
                  {step === 1 ? 'Recipe selection' : 'Gap between the top two'}
                </Caption>
                <T x={-5} y={349} size={step === 1 ? 116 : 99} face="display" fill={teal}>
                  {step === 1 ? `${recipes.length} → ${seeds.length}` : `${(seeds[0].mean - seeds[1].mean).toFixed(2)} pp`}
                </T>
              </g>
            ) : (
              <g className="sr-appear" key="target">
                <Caption x={0} y={105}>
                  MobileMoE-S, 5B tokens
                </Caption>
                <T x={-5} y={232} face="display" size={94} fill={teal}>
                  {pp(combine.dclm.avg, combine.data.avg)}
                </T>
                <KeyValue x={0} y={371} width={486} name="Tuned DCLM" value={pct(combine.dclm.avg)} />
                <KeyValue x={0} y={452} width={486} name="Selected recipe" value={pct(combine.data.avg)} highlight />
              </g>
            )}
          </g>
        </g>
      )}
    </Plot>
  );
}
