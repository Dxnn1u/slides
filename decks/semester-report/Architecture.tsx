import {
  accent, Block, blue, Caption, faint, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps,
} from './Art';
import { architectures, combine, pp } from './evidence';

// Reuse the same pair of tokens across both slides so the routing change is explicit.
function ExpertRow({ y, label, active, shared }: { y: number; label: string; active: number; shared: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <T x={0} y={12} size={33} weight={500}>{label}</T>
      {shared ? (
        <Block x={190} y={-40} w={248} h={80} fill={teal} color={paper} stroke={teal} size={29}>Shared FFN</Block>
      ) : (
        <Block x={190} y={-40} w={248} h={80} fill={ink} color={paper} stroke={ink} size={29}>Dense FFN</Block>
      )}
      {shared ? <T x={540} y={14} size={48} anchor="middle" fill={teal}>+</T> :
        <Line x={550} x2={550} y={-68} y2={68} />}
      <Block x={640} y={-32} w={155} h={64}>Router</Block>
      <Path d={active === 0 ? 'M795 0H853' : `M795 0H827V-69H${920 + active * 136}V-47`} color={blue} />
      {range(4).map(j => (
        <Block key={j} x={863 + 136*j} y={-40} w={114} h={80}
          fill={active === j ? blue : paper} color={active === j ? paper : muted}
          stroke={active === j ? blue : faint} size={28}>E{j+1}</Block>
      ))}
    </g>
  );
}

function ExpertComparison({ step, shared }: SceneProps & { shared: boolean }) {
  return (
    <Plot label={shared ? 'Each token uses the shared expert plus a routed expert.' : 'A dense layer uses the same feed-forward network for every token. A sparse layer selects experts per token.'}>
      <Caption x={314} y={50} anchor="middle">{shared ? 'Always active' : 'Dense'}</Caption>
      <Caption x={1010} y={50} anchor="middle">{shared ? 'Selected by the router' : 'Sparse MoE'}</Caption>
      <ExpertRow label="Token A" y={180} active={0} shared={shared} />
      <Reveal show={step > 0}>
        <ExpertRow label="Token B" y={370} active={2} shared={shared} />
      </Reveal>
      <T x={700} y={543} anchor="middle" size={34} weight={500} fill={teal}>
        {shared ? 'Add the shared output to the weighted routed output.' : 'Dense layers reuse one FFN. MoE routes each token to selected experts.'}
      </T>
    </Plot>
  );
}

export function Experts({ step }: SceneProps) {
  return <ExpertComparison step={step} shared={false} />;
}
export function SharedExpert({ step }: SceneProps) {
  return <ExpertComparison step={step} shared />;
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
