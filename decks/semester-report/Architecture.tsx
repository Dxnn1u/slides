import {
  Block, blue, Caption, faint, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps,
} from './Art';
import { architectures, combine, pct } from './evidence';

// Switch Transformer Fig. 2 and DeepSeekMoE Fig. 2(c), simplified to one
// routed expert per token. Keep the routed branch stationary across pages.
function RoutedBranch() {
  return (
    <g transform="translate(984 0)">
      <Block x={-105} y={154} w={210} h={60} stroke={blue} color={blue} size={27}>Top-1 router</Block>
      {range(4).map(i => {
        const x = (i - 1.5) * 167;
        const active = i + 1 === 3;
        return (
          <g key={i}>
            {active && <>
              <Path d={`M0 215 C0 256 ${x} 232 ${x} 279`} color={blue} width={4} />
              <Path d={`M${x} 357 C${x} 404 0 373 0 417`} color={blue} width={4} />
            </>}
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

function Token({ x }: { x: number }) {
  return <Block x={x-84} y={64} w={168} h={58} fill={ink} stroke={ink} color={paper} size={27}>
    Token B
  </Block>;
}

export function Experts() {
  return (
    <Plot label="Token B enters a stack of N attention and feed-forward layers, then the LM head. In the MoE example the router selects expert 3.">
      {[false,true].map((moe,i) => (
        <g key={i} transform={`translate(${325+730*i} 0)`}>
          <T x={0} y={23} size={33} anchor="middle" weight={500}>{moe ? 'Sparse MoE' : 'Dense'}</T>
          <T x={0} y={78} anchor="middle" size={25} fill={muted}>Token B embedding</T>
          <Path d="M0 86V137"/>
          <rect x={-310} y={115} width={620} height={339} rx={16} stroke={faint} strokeWidth={2} fill="none"/>
          <T x={291} y={157} size={24} anchor="end" fill={muted}>× N layers</T>
          <Block x={-135} y={141} w={270} h={54}>Self-attention</Block>
          {moe ? <>
            <Path d="M0 196V227" color={blue}/>
            <Block x={-113} y={231} w={226} h={50} color={blue} stroke={blue}>Top-1 router</Block>
            <Path d="M0 282L73 322" color={blue}/>
            {range(4).map(j => <Block key={j} x={-281+j*145} y={326} w={127} h={55} size={23}
              fill={j===2?blue:paper} color={j===2?paper:muted}>Expert {j+1}</Block>)}
            <Path d="M73 382L0 425" color={blue}/>
          </> : <>
            <Path d="M0 196V290"/>
            <Block x={-210} y={294} w={420} h={79} fill={ink} color={paper}>Feed-forward network</Block>
            <Path d="M0 374V425"/>
          </>}
          <circle cy={432} r={6} fill={ink}/>
          <Path d="M0 438V493" color={ink}/>
          <Block x={-135} y={498} w={270} h={62} fill={teal} color={paper}>LM head</Block>
        </g>
      ))}
    </Plot>
  );
}

export function SharedExpert() {
  return (
    <Plot label="The shared expert output is added to the weighted output of expert 3 for token B.">
      <Token x={700} />
      <Path d="M615 93H261V279" color={teal} width={4} />
      <Path d="M785 93H984V150" color={blue} width={4} />
      <T x={232} y={197} anchor="end" size={27} fill={teal} weight={500}>Always on</T>
      <Block x={91} y={284} w={340} h={72} fill={teal} stroke={teal} color={paper} size={29}>Shared expert</Block>
      <Path d="M261 357V435H668" color={teal} width={4} />
      <RoutedBranch />
      <Path d="M859 435H732" color={blue} width={4} />
      <circle cx={700} cy={435} r={28} fill={ink} />
      <T x={700} y={447} size={39} anchor="middle" fill={paper}>+</T>
      <Path d="M700 464V504" color={ink} />
      <T x={700} y={544} anchor="middle" size={32} weight={500}>Output</T>
    </Plot>
  );
}

// First follow one token through the stack, then zoom into its second layer.
export function Ple({ step }: SceneProps) {
  if (step === 0) return (
    <Plot label="The token embedding starts the hidden stream. PLE also prepares a separate vector for each layer.">
      <Caption x={0} y={37}>One token</Caption>
      <Caption x={496} y={37}>Layer-specific vectors</Caption>
      <Caption x={1080} y={37}>Hidden stream</Caption>
      <Block x={0} y={105} w={177} h={67} fill={ink} color={paper}>Token ID</Block>
      <Path d="M178 138H299" color={ink}/>
      <Block x={303} y={105} w={322} h={67}>Token embedding</Block>
      <Path d="M626 138H1170V220" color={ink}/>
      <Path d="M88 172V390H220"/>
      <Block x={224} y={358} w={262} h={64}>PLE lookup</Block>
      <Path d="M465 173V239"/>
      <Block x={360} y={242} w={210} h={60}>Projection</Block>
      <Path d="M571 272H625V356"/>
      <Path d="M487 390H591"/>
      <circle cx={625} cy={390} r={30} fill={teal}/>
      <T x={625} y={402} size={38} fill={paper} anchor="middle">+</T>
      <T x={625} y={465} size={26} anchor="middle" fill={teal}>Split by layer</T>
      <Path d="M656 390H714 M714 257V523" arrow={false} />
      {range(3).map(i => {
        const y = 390 + (i - 1) * 133;
        return <g key={i}>
          <Path d={`M714 ${y}H779`} />
          <Block x={784} y={y-30} w={140} h={60} fill={i===1?teal:paper} color={i===1?paper:teal}>Slice {i+1}</Block>
          <Path d={`M925 ${y}H1035`} />
          <Block x={1040} y={y-33} w={260} h={66} stroke={i===1?teal:faint}>Layer {i+1}</Block>
          {i<2 && <Path d={`M1170 ${y+34}v62`} color={ink}/>}
        </g>;
      })}
    </Plot>
  );
  if (step === 1) return (
    <Plot label="In layer 2 the hidden state gates slice 2. Project and normalize the result before adding it to the original hidden state.">
      <Caption x={0} y={40}>Inside layer 2</Caption>
      <Block x={0} y={385} w={295} h={78} fill={ink} color={paper}>After attention + FFN</Block>
      <Path d="M296 424H1060" color={ink} width={4}/>
      <T x={680} y={479} anchor="middle" size={28} fill={muted}>Original hidden state</T>
      <circle cx={388} cy={424} r={6} fill={ink}/>
      <Path d="M388 424V198H473" color={ink}/>
      <Block x={477} y={163} w={160} h={70}>Gate</Block>
      <Path d="M638 198H725"/>
      <Block x={644} y={17} w={228} h={65} fill={teal} color={paper}>Slice 2</Block>
      <Path d="M758 83V164"/>
      <circle cx={758} cy={198} r={30} fill={teal}/>
      <T x={758} y={211} anchor="middle" size={40} fill={paper}>×</T>
      <Path d="M789 198H927"/>
      <Block x={931} y={163} w={315} h={70}>Project + normalize</Block>
      <Path d="M1090 234V390"/>
      <circle cx={1090} cy={424} r={30} fill={ink}/>
      <T x={1090} y={436} size={39} anchor="middle" fill={paper}>+</T>
      <Path d="M1121 424H1204" color={ink}/>
      <Block x={1209} y={391} w={185} h={66}>Layer 3</Block>
      <T x={758} y={285} size={28} anchor="middle" fill={teal}>Gated token information</T>
    </Plot>
  );
  return (
    <Plot label="Average scores with and without PLE for two data recipes.">
      <Caption x={0} y={55}>Mean score at 5B tokens</Caption>
      <T x={1390} y={55} size={32} anchor="end" fill={teal}>qa_rc　·　basic_skills　·　MMLU</T>
      <Caption x={703} y={180} anchor="middle">Without PLE</Caption>
      <Caption x={1200} y={180} anchor="middle">With PLE</Caption>
      {([['DCLM',combine.dclm.avg,architectures[0].avg],['Selected recipe',combine.data.avg,combine.ple.avg]] as const).map(([name,a,b],i) => (
        <g key={name} transform={`translate(0 ${222+i*173})`}>
          <Line x={0} x2={1400} y={0}/>
          <T x={0} y={102} size={43} weight={500}>{name}</T>
          <T x={703} y={109} size={62} anchor="middle">{pct(a)}</T>
          <Path d="M895 87H1000"/>
          <T x={1200} y={109} size={62} anchor="middle" fill={teal} weight={500}>{pct(b)}</T>
        </g>
      ))}
    </Plot>
  );
}
