import { Fragment } from 'react';
import {
  accent,
  Block,
  blue,
  Caption,
  faint,
  ink,
  Line,
  move,
  muted,
  paper,
  Path,
  Plot,
  range,
  Reveal,
  sky,
  T,
  teal,
  type SceneProps,
} from './Art';
import { architectures, combine, pp, routerStudy } from './evidence';

const sets = [
  [3, 17, 34, 52],
  [5, 23, 34, 49],
];
export function Experts({ step }: SceneProps) {
  const chosen = sets[step];
  return (
    <Plot label="MobileMoE-S routes each token to four of sixty experts. A shared expert processes every token. The two token routes are illustrative.">
      <Caption x={90} y={155} anchor="middle">
        Token
      </Caption>
      <Caption x={706} y={30} anchor="middle">
        60 routed experts
      </Caption>
      <Caption x={1354} y={155} anchor="middle">
        Output
      </Caption>
      <Path d="M137 244H243" color={ink} />
      <Block x={242} y={202} w={170} h={84} fill={ink} color={paper} stroke={ink}>
        Top-4 router
      </Block>
      <Path d="M90 291 V484 H577" color={teal} />
      <Block x={577} y={448} w={260} h={72} fill="#d7f2ee" stroke={teal} color={teal} size={27}>
        Shared expert
      </Block>
      <Path d="M837 484 H1190 V278" color={teal} />
      <Path d="M1222 244 H1313" color={ink} />
      <circle cx={1190} cy={244} r={32} fill={paper} stroke={ink} strokeWidth={3} />
      <T x={1190} y={257} anchor="middle" size={41}>
        +
      </T>
      <circle cx={90} cy={244} r={47} fill={step ? teal : blue} />
      <T x={90} y={256} fill={paper} anchor="middle" size={35}>
        {step ? 'B' : 'A'}
      </T>
      <T x={1354} y={257} anchor="middle" face="display" size={54}>
        y
      </T>
      {chosen.map((id) => {
        const x = 493 + (id % 10) * 47,
          y = 101 + Math.floor(id / 10) * 55;
        const lane = y - 27;
        return (
          <g key={id}>
            <Path
              animated
              d={`M412 244C455 244 423 ${lane} 478 ${lane}H${x - 27}L${x - 14} ${y - 14}`}
              width={2.5}
              color={blue}
              arrow={false}
            />
            <Path
              animated
              d={`M${x + 14} ${y - 14} L${x + 27} ${lane} H947 C1040 ${lane} 1070 244 1156 244`}
              width={2.5}
              color={blue}
            />
          </g>
        );
      })}
      {range(60).map((id) => {
        const picked = chosen.includes(id),
          x = 493 + (id % 10) * 47,
          y = 101 + Math.floor(id / 10) * 55;
        return (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              className="sr-change"
              r={picked ? 18 : 9}
              fill={picked ? blue : faint}
              stroke={paper}
              strokeWidth={2}
            />
          </g>
        );
      })}
      <T x={1190} y={130} size={25} fill={muted} anchor="middle">
        Weighted sum
      </T>
    </Plot>
  );
}

export function Ple({ step }: SceneProps) {
  const pairs = [
    ['DCLM', combine.dclm.avg, architectures[0].avg],
    ['Selected recipe', combine.data.avg, combine.ple.avg],
  ] as const;
  const layer = step === 0 ? 0 : 1;
  return (
    <Plot label="Layer-specific token inputs feed a gated residual branch. PLE gained 0.250 points on DCLM and 0.532 points on the selected recipe.">
      <Block x={0} y={242} w={131} h={70}>
        Token ID
      </Block>
      <Path d="M131 277 H190" />
      <Block x={190} y={242} w={262} h={70} fill={ink} color={paper} stroke={ink} size={24}>
        Lookup + projection
      </Block>
      <Caption x={565} y={43} anchor="middle">
        Layer inputs
      </Caption>
      {range(3).map((i) => {
        const y = 130 + i * 147,
          picked = i === layer;
        return (
          <g key={i}>
            <Path d={`M452 277C512 277 471 ${y} 525 ${y}`} color={picked ? blue : faint} width={picked ? 4 : 2} />
            <g className="sr-change" opacity={picked ? 1 : 0.48}>
              {range(5).map((j) => (
                <rect
                  key={j}
                  x={532 + j * 14}
                  y={y - 21}
                  width={11}
                  height={42}
                  fill={picked ? blue : muted}
                  opacity={0.38 + ((i * 3 + j) % 5) * 0.15}
                />
              ))}
              <Path d={`M606 ${y}h43`} color={picked ? blue : muted} />
              <Block x={651} y={y - 33} w={148} h={66} fill={picked ? '#d8eef8' : paper} stroke={picked ? blue : faint}>
                Layer {i + 1}
              </Block>
            </g>
          </g>
        );
      })}
      <T x={727} y={204} anchor="middle" size={27} fill={muted}>
        ↓
      </T>
      <T x={727} y={351} anchor="middle" size={27} fill={muted}>
        ↓
      </T>
      <T x={727} y={504} anchor="middle" size={31} fill={muted}>
        ⋮
      </T>
      <Caption x={1000} y={58}>
        Mean gain at 5B tokens
      </Caption>
      {pairs.map(([label, before, after], i) => (
        <g key={label} transform={`translate(1000 ${125 + i * 225})`}>
          <T x={0} y={39} size={34} weight={500}>
            {label}
          </T>
          <Reveal show={step > i}>
            <T x={-3} y={137} size={73} face="display" fill={accent}>
              {pp(before, after)}
            </T>
          </Reveal>
        </g>
      ))}
    </Plot>
  );
}

export function Routing({ step }: SceneProps) {
  const counts = step ? [15, 4, 3, 2] : [6, 6, 6, 6];
  return (
    <Plot label="A schematic load imbalance and a separate published stability ablation from ST-MoE. Our setup used load-dependent expert biases and a router z-loss.">
      <Caption x={0} y={32}>
        24 assignments (example)
      </Caption>
      <T x={0} y={110} size={49} face="display">
        {step ? 'Uneven load' : 'Balanced load'}
      </T>
      {range(4).map((i) => (
        <g key={i}>
          <T x={0} y={188 + i * 70} size={24}>
            E{i + 1}
          </T>
          <T x={608} y={190 + i * 70} size={27} anchor="end" weight={630}>
            {counts[i]}
          </T>
        </g>
      ))}
      {range(24).map((i) => {
        const row = counts.findIndex((_, j) => counts.slice(0, j + 1).reduce((a, b) => a + b, 0) > i);
        const col = i - counts.slice(0, row).reduce((a, b) => a + b, 0);
        return (
          <g key={i} style={move(75 + col * 33, 181 + row * 70)}>
            <circle r={11.5} fill={row === 0 ? blue : sky} />
          </g>
        );
      })}
      <Reveal show={step >= 1}>
        <Caption x={0} y={523} fill={teal}>
          Lab 8 · Adaptive routing bias
        </Caption>
      </Reveal>
      <g transform="translate(718 0)">
        <Caption x={0} y={32}>
          ST-MoE, Table 4
        </Caption>
        <T x={0} y={110} size={49} face="display">
          Router ablation
        </T>
        <T x={0} y={180} size={24} fill={muted}>
          Method
        </T>
        <T x={420} y={180} size={24} fill={muted} anchor="end">
          Stable runs
        </T>
        <T x={680} y={180} size={24} fill={muted} anchor="end">
          −log perplexity ↑
        </T>
        {routerStudy.map(([method, ok, quality], i) => (
          <Fragment key={method}>
            {i === 0 && <Line x={0} x2={680} y={206} />}
            <Reveal show={i === 0 || step >= i}>
              <T x={0} y={254 + 73 * i} size={27} fill={i === 2 ? teal : ink}>
                {method}
              </T>
              <T x={420} y={254 + 73 * i} size={28} anchor="end">
                {ok}
              </T>
              <T x={680} y={254 + 73 * i} size={28} anchor="end" weight={610} fill={i === 2 ? teal : ink}>
                {quality}
              </T>
            </Reveal>
          </Fragment>
        ))}
        <Reveal show={step >= 2}>
          <Caption x={0} y={523} fill={teal}>
            Lab 8 · Router z-loss weight 0.0001
          </Caption>
        </Reveal>
      </g>
    </Plot>
  );
}
