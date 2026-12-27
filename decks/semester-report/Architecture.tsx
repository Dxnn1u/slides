import {
  Block, blue, Caption, faint, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps,
} from './Art';
import { architectures, combine, pct } from './evidence';

// Reuse the same pair of tokens across both slides so the routing change is explicit.
function ExpertRow({ y, label, active, shared, combineOutputs }: {
  y: number; label: string; active: number; shared: boolean; combineOutputs: boolean;
}) {
  return (
    <g transform={`translate(0 ${y})`}>
      <T x={0} y={12} size={33} weight={500}>{label}</T>
      {shared ? (
        <Block x={190} y={-40} w={248} h={80} fill={teal} color={paper} stroke={teal} size={29}>Shared FFN</Block>
      ) : (
        <Block x={190} y={-40} w={248} h={80} fill={ink} color={paper} stroke={ink} size={29}>Dense FFN</Block>
      )}
      {shared ? <Reveal show={combineOutputs}><T x={540} y={14} size={48} anchor="middle" fill={teal}>+</T></Reveal> :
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
      <ExpertRow label="Token A" y={180} active={0} shared={shared} combineOutputs={step > 0} />
      <Reveal show={shared || step > 0}>
        <ExpertRow label="Token B" y={370} active={2} shared={shared} combineOutputs={step > 0} />
      </Reveal>
      <T x={700} y={543} anchor="middle" size={34} weight={500} fill={teal}>
        {shared
          ? step === 0 ? 'Every token also uses the same shared expert.' : 'Add the shared output to the weighted routed output.'
          : 'Dense layers reuse one FFN. MoE routes each token to selected experts.'}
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
  return (
    <Plot label="Token lookup and projected embeddings provide a slice for each layer. The hidden state gates that slice before a residual addition. Scores compare the same recipe without and with PLE.">
      <Caption x={0} y={32}>Prepare one vector per layer</Caption>
      <Block x={0} y={82} w={235} h={66}>Token ID lookup</Block>
      <Block x={0} y={182} w={235} h={66} size={22}>Projected embedding</Block>
      <Path d="M235 115H268V165H297" />
      <Path d="M235 215H268V165" arrow={false} />
      <circle cx={326} cy={165} r={26} fill={ink} />
      <T x={326} y={176} size={36} anchor="middle" fill={paper}>+</T>
      <Path d="M354 165H420" />
      <T x={565} y={99} anchor="middle" size={25} fill={muted}>Split by layer</T>
      {['1', '2', '3', '…'].map((label, i) => (
        <Block key={label} x={426 + i*72} y={128} w={64} h={74} fill={i === 1 ? teal : paper}
          color={i === 1 ? paper : muted} stroke={i === 1 ? teal : faint}>{label}</Block>
      ))}
      <Path d="M530 202V308H327V347" />
      <Caption x={0} y={317}>Inside layer 2</Caption>
      <Block x={245} y={350} w={164} h={68} fill={teal} color={paper} stroke={teal}>Gate</Block>
      <Path d="M409 384H452" />
      <Block x={455} y={350} w={225} h={68} size={22}>Project + normalize</Block>
      <Path d="M568 418V484" />
      <T x={0} y={522} size={27}>Hidden state</T>
      <Path d="M165 513H536" color={ink} />
      <Path d="M327 513V422" color={ink} />
      <circle cx={327} cy={513} r={5} fill={ink} />
      <circle cx={568} cy={513} r={26} fill={ink} />
      <T x={568} y={524} size={36} anchor="middle" fill={paper}>+</T>
      <Path d="M596 513H710" color={ink} />
      <Line x={763} x2={763} y={0} y2={560} />
      <Caption x={827} y={32}>Mean score at 5B tokens</Caption>
      {pairs.map(([name, before, after], i) => (
        <g key={name} transform={`translate(827 ${116 + i * 245})`}>
          <T x={0} y={0} size={36} weight={500}>{name}</T>
          <T x={0} y={64} size={26} fill={muted}>Without PLE</T>
          <T x={0} y={131} size={48} face="display">{pct(before)}</T>
          <Reveal show={step > i}>
            <Path d="M226 115H307" />
            <T x={343} y={64} size={26} fill={teal}>With PLE</T>
            <T x={343} y={131} size={48} face="display" fill={teal}>{pct(after)}</T>
          </Reveal>
        </g>
      ))}
    </Plot>
  );
}
