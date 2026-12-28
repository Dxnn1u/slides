import {
  Block, ColumnLabel, faint, ink, Line, paper, Path, Plot, range, Reveal, T, teal, type SceneProps,
} from './Art';
import { architectures, combine, pct, winner } from './evidence';

// G1 in Qiu et al., Fig. 1. Lab 8, Dec 7, 5B tokens.
export function GatedAttention({ step }: SceneProps) {
  const scores = [
    ['Baseline', winner.score.avg],
    ['Elementwise', architectures.find(a => a.id === 'g1-element')!.avg],
    ['Headwise', architectures.find(a => a.id === 'g1-head')!.avg],
  ] as const;
  return <Plot label="G1 multiplies the SDPA output by a sigmoid gate before output projection. MobileMoE-S scores are the mean of QA, basic skills and MMLU.">
    <Block x={0} y={38} w={198} h={70} fill={ink} color={paper}>Hidden state</Block>
    <Path d="M198 73H288" color={ink}/>
    <Block x={292} y={38} w={186} h={70}>Q, K, V</Block>
    <Path d="M478 73H561" color={ink}/>
    <Block x={565} y={38} w={200} h={70}>SDPA</Block>
    <Path d={step ? 'M765 73H924' : 'M765 73H1095'} color={ink}/>
    <Reveal show={step>0}>
      <Path d="M99 108V211H288" color={teal}/>
      <Block x={292} y={177} w={473} h={68} stroke={teal} color={teal} size={28}>Linear projection → Sigmoid</Block>
      <Path d="M765 211H960V111" color={teal}/>
      <circle cx={960} cy={73} r={33} fill={teal}/>
      <T x={960} y={85} size={42} fill={paper} anchor="middle">×</T>
      <T x={985} y={166} size={27} fill={teal} weight={600}>G1</T>
      <Path d="M993 73H1095" color={ink}/>
    </Reveal>
    <Block x={1099} y={38} w={299} h={70}>Output projection</Block>
    <Reveal show={step>1}>
      <Line x={0} x2={1400} y={298}/>
      <T x={0} y={364} size={30} weight={500}>5B tokens · DCLM</T>
      <T x={0} y={443} size={29}>Mean accuracy</T>
      <T x={0} y={525} size={29}>Δ vs. baseline (pp)</T>
      {scores.map(([name,score],i) => (
        <g key={name} transform={`translate(${505+i*360} 0)`}>
          <ColumnLabel x={0} y={364} anchor="middle">{name}</ColumnLabel>
          <T x={0} y={448} size={52} weight={500} anchor="middle" fill={i ? ink : teal}>{pct(score)}</T>
          <T x={0} y={526} size={35} weight={500} anchor="middle" fill={i ? '#a34827' : ink}>
            {i ? (score-winner.score.avg).toFixed(3).replace('-', '−') : '—'}
          </T>
        </g>
      ))}
    </Reveal>
  </Plot>;
}

// First follow one token through the stack, then zoom into its second layer.
export function Ple({ step, still }: SceneProps) {
  if (still) return <PleFrame step={step}/>;
  return range(3).map(i => (
    <div key={i} className="sr-ple-frame" aria-hidden={step !== i}>
      <PleFrame step={i}/>
    </div>
  ));
}

function PleFrame({ step }: SceneProps) {
  if (step === 0) return (
    <Plot label="The token embedding starts the hidden stream. PLE also prepares a separate vector for each layer.">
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
      <Block x={0} y={385} w={295} h={78} fill={ink} color={paper}>After attention + FFN</Block>
      <Path d="M296 424H1060" color={ink} width={4}/>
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
      <T x={1390} y={55} size={32} anchor="end" fill={teal}>qa_rc　·　basic_skills　·　MMLU</T>
      <ColumnLabel x={703} y={180} anchor="middle">Base</ColumnLabel>
      <ColumnLabel x={1200} y={180} anchor="middle">+ PLE</ColumnLabel>
      {([['DCLM',combine.dclm.avg,architectures[0].avg],['Filtered DCLM',combine.data.avg,combine.ple.avg]] as const).map(([name,a,b],i) => (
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
