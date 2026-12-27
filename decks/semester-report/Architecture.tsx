import {
  Block, blue, Caption, faint, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps,
} from './Art';
import { architectures, combine, pct } from './evidence';

// Switch Transformer Fig. 2 and DeepSeekMoE Fig. 2(c), simplified to one
// routed expert per token. Keep the routed branch stationary across pages.
function RoutedBranch({ token }: { token: number }) {
  const selected = token === 0 ? 0 : 2;
  return (
    <g transform="translate(984 0)">
      <Block x={-105} y={154} w={210} h={60} stroke={blue} color={blue} size={27}>Top-1 router</Block>
      {range(4).map(i => {
        const x = (i - 1.5) * 167;
        const active = selected === i;
        return (
          <g key={i}>
            <Reveal show={active}>
              <Path d={`M0 215 C0 256 ${x} 232 ${x} 279`} color={blue} width={4} />
              <Path d={`M${x} 357 C${x} 404 0 373 0 417`} color={blue} width={4} />
            </Reveal>
            <Block x={x-73} y={284} w={146} h={72} size={26}
              fill={active ? blue : paper} color={active ? paper : muted} stroke={active ? blue : faint}>
              Expert {i+1}
            </Block>
          </g>
        );
      })}
      <T x={0} y={449} anchor="middle" fill={blue} weight={500} size={28}>Weighted output</T>
    </g>
  );
}

function Token({ x, index }: { x: number; index: number }) {
  return <Block x={x-84} y={64} w={168} h={58} fill={ink} stroke={ink} color={paper} size={27}>
    Token {index ? 'B' : 'A'}
  </Block>;
}

export function Experts({ step }: SceneProps) {
  return (
    <Plot label="The same dense FFN processes both tokens. The router selects expert 1 for A and expert 3 for B.">
      <Line x={555} x2={555} y={0} y2={483} />
      <Caption x={261} y={25} anchor="middle">Dense</Caption>
      <Caption x={984} y={25} anchor="middle">Sparse MoE</Caption>
      <Token x={261} index={step} />
      <Token x={984} index={step} />
      <Path d="M261 123V278" color={ink} />
      <Block x={91} y={284} w={340} h={72} fill={ink} stroke={ink} color={paper} size={29}>Feed-forward network</Block>
      <Path d="M261 357V417" color={ink} />
      <T x={261} y={449} anchor="middle" weight={500}>Output</T>
      <Path d="M984 123V150" color={blue} />
      <RoutedBranch token={step} />
      <T x={700} y={558} size={33} anchor="middle" weight={500}>
        {step ? 'Token B uses the same dense network, but the router selects expert 3.' :
          'Token A uses the full dense network or one selected expert.'}
      </T>
    </Plot>
  );
}

export function SharedExpert({ step }: SceneProps) {
  // Start with token B, matching the previous slide's final frame.
  const token = 1 - step;
  return (
    <Plot label="Every token runs the shared expert. Its output is added to the weighted output from a token-specific routed expert.">
      <Token x={700} index={token} />
      <Path d="M615 93H261V279" color={teal} width={4} />
      <Path d="M785 93H984V150" color={blue} width={4} />
      <T x={232} y={197} anchor="end" size={27} fill={teal} weight={500}>Always on</T>
      <Block x={91} y={284} w={340} h={72} fill={teal} stroke={teal} color={paper} size={29}>Shared expert</Block>
      <Path d="M261 357V435H668" color={teal} width={4} />
      <RoutedBranch token={token} />
      <Path d="M859 435H732" color={blue} width={4} />
      <circle cx={700} cy={435} r={28} fill={ink} />
      <T x={700} y={447} size={39} anchor="middle" fill={paper}>+</T>
      <Path d="M700 464V504" color={ink} />
      <T x={700} y={544} anchor="middle" size={32} weight={500}>Output</T>
    </Plot>
  );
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
      <T x={827} y={82} size={30} fill={teal} weight={500}>qa_rc　·　basic_skills　·　MMLU</T>
      {pairs.map(([name, before, after], i) => (
        <g key={name} transform={`translate(827 ${162 + i * 223})`}>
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
