import { Block, Caption, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps } from './Art';

// RegMix §3, RegMix-D Fig. 1 (offline), Olmix §4 (mixture reuse).
const methods = [
  ['RegMix', 'Final proxy losses', 'Predict mixture loss', 'One fixed mixture'],
  ['RegMix-D', 'Proxy loss curves', 'Predict stage losses', 'A mixture schedule'],
  ['Olmix', 'Changed sources', 'Reuse relative weights', 'A revised mixture'],
];

export function Mixtures({ step }: SceneProps) {
  return (
    <Plot label="RegMix selects one mixture. Offline RegMix-D plans a schedule. Olmix reuses relative weights when data sources change.">
      {['Method', 'Input', 'Decision', 'Output'].map((label, i) => (
        <Caption key={label} x={[0, 300, 665, 1080][i]} y={35}>{label}</Caption>
      ))}
      {methods.map(([name, input, decision, output], i) => (
        <g key={name} transform={`translate(0 ${80 + i * 166})`}>
          <Line x={0} x2={1400} y={0} />
          <T x={0} y={93} size={44} weight={500} fill={step === i ? teal : ink}>{name}</T>
          <Reveal show={step >= i}>
            <T x={300} y={91} size={29}>{input}</T>
            <Path d="M570 81H632" />
            <T x={665} y={91} size={29}>{decision}</T>
            <Path d="M997 81H1050" />
            <T x={1080} y={91} size={31} fill={teal} weight={500}>{output}</T>
          </Reveal>
        </g>
      ))}
    </Plot>
  );
}

const stages = [
  ['Reuse checkpoints', 'Skip candidate pretraining'],
  ['Rank recipes', 'Evaluate on our tasks'],
  ['Check the shortlist', 'Repeat across seeds'],
  ['Train the target', 'Use the selected recipe'],
];

export function DataDecide({ step }: SceneProps) {
  return (
    <Plot label="We evaluated pretrained DataDecide checkpoints, checked promising recipes across seeds, and trained MobileMoE-S on the selected data.">
      <Caption x={0} y={36}>DataDecide checkpoints</Caption>
      <Caption x={1390} y={36} anchor="end">MobileMoE-S</Caption>
      {stages.map(([title, subtitle], i) => (
        <g key={title} transform={`translate(${155 + i * 362} 0)`}>
          <Reveal show={step >= i}>
            {i > 0 && <Path d="M-236 200H-121" />}
            {i === 0 && range(3).map(j => (
              <rect key={j} x={-94 + j * 14} y={138 + j * 14} width={160} height={92} rx={6}
                fill={j === 2 ? ink : paper} stroke={ink} strokeWidth={3} />
            ))}
            {i === 1 && [176, 140, 98, 66].map((w,j) => (
              <rect key={j} x={-88} y={145 + j * 31} width={w} height={19} rx={4} fill={j < 2 ? teal : '#adc8d2'} />
            ))}
            {i === 2 && [teal, ink].map((color, j) => (
              <g key={color} transform={`translate(0 ${169 + j * 62})`}>
                <Line x={-82} x2={82} y={0} color={color} />
                {range(3).map(k => <circle key={k} cx={-62 + k * 62} r={13} fill={color} />)}
              </g>
            ))}
            {i === 3 && <Block x={-106} y={151} w={212} h={98} fill={teal} stroke={teal} color={paper} size={30}>Pretrain</Block>}
            <T x={0} y={343} anchor="middle" size={34} weight={500} fill={i === step ? teal : ink}>{title}</T>
            <T x={0} y={397} anchor="middle" size={25} fill={muted}>{subtitle}</T>
          </Reveal>
        </g>
      ))}
      <Reveal show={step >= 1}>
        <g className="sr-change" style={{ transform: `translate(700px, 535px) scale(${step === 1 ? 1 : 0.65})` }}>
          <T x={0} y={0} anchor="middle" size={56} fill={teal} weight={500}>
            qa_rc　·　basic_skills　·　MMLU
          </T>
        </g>
      </Reveal>
    </Plot>
  );
}
