import { Block, blue, Caption, ink, Line, muted, paper, Path, Plot, range, Reveal, T, teal, type SceneProps } from './Art';

// Schematic source shares, not measured ratios. Olmix preserves the Web:Books
// ratio when the two existing domains are reused as a group.
const sources = [['Web', teal], ['Books', blue], ['Code', '#bc7429']];
const strategies = [
  { name: 'RegMix', caption: 'One recipe', inputs: 'Final proxy losses', shares: [[.6, .4], [.6, .4], [.6, .4]] },
  { name: 'RegMix-D', caption: 'A schedule', inputs: 'Proxy loss curves', shares: [[.8, .2], [.5, .5], [.3, .7]] },
  { name: 'Olmix', caption: 'Reuse past ratios', inputs: 'Add a new source', shares: [[.6, .4], [.42, .28, .3]] },
];

function MixBar({ x, shares }: { x: number; shares: number[] }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {shares.map((share, i) => (
        <rect key={i} x={shares.slice(0, i).reduce((sum, v) => sum + v, 0) * 210}
          width={share * 210 - 2} height={56} fill={sources[i][1]} />
      ))}
    </g>
  );
}

export function Mixtures({ step }: SceneProps) {
  return (
    <Plot label="Illustrative source shares. RegMix selects a fixed mixture. RegMix-D varies it by training stage. Olmix reuses the relative weights of web and books when adding code.">
      <Caption x={0} y={30}>Illustrative source shares</Caption>
      {sources.map(([name, color], i) => (
        <g key={name} transform={`translate(${783 + i * 206} 8)`}>
          <rect width={24} height={24} fill={color} />
          <T x={36} y={23} size={28}>{name}</T>
        </g>
      ))}
      {strategies.map(({ name, caption, inputs, shares }, i) => (
        <g key={name} transform={`translate(0 ${70 + i * 170})`}>
          <Line x={0} x2={1400} y={0} />
          <T x={0} y={76} size={43} weight={500} fill={step === i ? teal : ink}>{name}</T>
          <T x={0} y={121} size={27} fill={muted}>{inputs}</T>
          <Reveal show={step >= i}>
            <g transform="translate(340 48)">
              {shares.map((mix, j) => {
                const x = j * (i === 2 ? 500 : 250);
                return (
                  <g key={j}>
                    <MixBar x={x} shares={mix} />
                    <T x={x+105} y={94} anchor="middle" size={24} fill={muted}>
                      {(i === 2 ? ['Original', 'Revised'] : ['Early', 'Middle', 'Late'])[j]}
                    </T>
                  </g>
                );
              })}
              {i === 2 && (
                <g>
                  <T x={355} y={13} anchor="middle" fill={sources[2][1]} size={26}>Add code</T>
                  <Path d="M240 36H470" color={muted} />
                </g>
              )}
            </g>
            <T x={1100} y={87} size={32} weight={500} fill={teal}>{caption}</T>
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
    <Plot label="We evaluated pretrained DataDecide checkpoints, checked promising recipes across seeds, and trained the target model on the selected data.">
      <Caption x={0} y={36}>DataDecide checkpoints</Caption>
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
    </Plot>
  );
}
