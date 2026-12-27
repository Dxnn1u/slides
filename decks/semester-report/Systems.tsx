import {
  accent,
  Block,
  blue,
  Caption,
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
import { savings, timings } from './evidence';

const laneColors = [ink, blue, teal, '#407e99'];
export function Parallel({ step }: SceneProps) {
  const ep = step > 0;
  return (
    <Plot label="DDP synchronizes gradients. Expert parallelism sends token states to the expert owner and returns the output to the source GPU.">
      <T x={700} y={48} anchor="middle" size={40} weight={500}>
        {ep ? 'Expert parallelism' : 'Data parallelism'}
      </T>
      {[320, 1080].map((x,i) => (
        <g key={x}>
          <Caption x={x} y={157} anchor="middle">GPU {i}</Caption>
          <Block x={x-145} y={215} w={290} h={120} fill={ep && i ? teal : ink} color={paper} stroke="none" size={32}>
            {ep ? (i ? 'Expert B' : 'Expert A') : 'Model replica'}
          </Block>
          <T x={x} y={406} size={28} fill={muted} anchor="middle">
            {ep ? (i ? 'Selected expert' : 'Token origin') : (i ? 'Local batch B' : 'Local batch A')}
          </T>
        </g>
      ))}
      {!ep ? (
        <g>
          <Caption x={700} y={228} anchor="middle">Gradient all-reduce</Caption>
          <Path d="M495 266H905" color={blue} />
          <Path d="M905 300H495" color={blue} />
        </g>
      ) : (
        <g>
          <T x={700} y={203} anchor="middle" size={29} fill={step === 1 ? blue : muted}>Token state</T>
          <Path d="M495 240H905" color={step === 1 ? blue : '#adc8d2'} animated={step === 1} />
          <Reveal show={step === 2}>
            <Path d="M905 309H495" color={teal} />
            <T x={700} y={365} anchor="middle" size={29} fill={teal}>Expert output</T>
          </Reveal>
        </g>
      )}
      <T x={700} y={542} anchor="middle" size={34} weight={500} fill={teal}>
        {['Synchronize gradients across replicas.', 'The router selects expert B on GPU 1.', 'GPU 0 combines the returned outputs.'][step]}
      </T>
    </Plot>
  );
}

export function Kernels({ step }: SceneProps) {
  const merged = step >= 2;
  return (
    <Plot label="FlashAttention-3 overlaps memory loads with matrix work. TorchInductor can fuse pointwise operations, avoiding intermediate global memory writes.">
      <T x={0} y={140} size={49} face="display">
        FlashAttention-3
      </T>
      <Caption x={0} y={189}>
        Hopper
      </Caption>
      <Caption x={1395} y={30} anchor="end">
        Time (schematic) →
      </Caption>
      {['Load', 'Compute'].map((l, i) => (
        <g key={l}>
          <T x={531} y={119 + 80 * i} anchor="end" size={26}>
            {l}
          </T>
          <Line x={561} y={109 + i * 80} x2={1395} dash="4 6" />
        </g>
      ))}
      {range(3).map((i) => (
        <g key={i} style={move(568 + i * (step ? 166 : 276), 0)}>
          <Block x={0} y={78} w={103} h={61} fill={sky} stroke="none">
            Tile {i + 1}
          </Block>
          <Block x={107} y={158} w={163} h={61} fill={teal} stroke="none" color={paper}>
            MMA {i + 1}
          </Block>
        </g>
      ))}
      <Reveal show={step > 0} delay={450}>
        <Line x={1173} x2={1173} y={65} y2={237} dash="5 5" color={teal} />
        <T x={1280} y={157} size={27} fill={teal} anchor="middle">
          Time saved
        </T>
      </Reveal>
      <T x={0} y={421} size={49} face="display">
        torch.compile
      </T>
      <Caption x={0} y={470}>
        TorchInductor
      </Caption>
      <T x={429} y={435} size={26} fill={muted}>
        Input
      </T>
      <Path d="M502 426 H563" color={muted} />
      <Path d="M1264 426 H1303" color={muted} />
      <T x={1400} y={435} anchor="end" size={25} fill={muted}>
        Output
      </T>
      {['Scale', 'Add', 'SiLU'].map((op, i) => (
        <g key={op} style={move(568 + i * (merged ? 229 : 266), 387)}>
          <rect
            className="sr-change"
            width={merged ? 230 : 159}
            height={78}
            rx={merged ? 0 : 7}
            fill={merged ? teal : blue}
          />
          <T x={merged ? 115 : 79} y={48} anchor="middle" size={27} fill={paper}>
            {op}
          </T>
          {i < 2 && (
            <Reveal show={!merged}>
              <Path d="M160 39H262" color={muted} />
              <T x={211} y={16} anchor="middle" size={21} fill={muted}>
                HBM
              </T>
            </Reveal>
          )}
        </g>
      ))}
      <T x={916} y={531} size={27} fill={merged ? teal : muted} anchor="middle">
        {merged ? '1 kernel, 0 intermediate HBM writes' : '3 kernels, 2 intermediate HBM writes'}
      </T>
    </Plot>
  );
}

export function Distributed({ step }: SceneProps) {
  const b = timings[0];
  return (
    <Plot label="Dense Muon assigns whole matrices to ranks. Bucketed expert updates run together. Together they lowered step time from 664.9 to 569.1 milliseconds at batch 128.">
      <Caption x={0} y={32}>
        Dense Muon, 4 ranks
      </Caption>
      <T x={0} y={105} face="display" size={52}>
        {step ? 'One rank per matrix' : 'Replicated updates'}
      </T>
      {range(4).map((i) => (
        <g key={i} transform={`translate(0 ${146 + i * 82})`}>
          <T x={0} y={41} size={27} fill={muted}>
            Rank {i}
          </T>
          {range(4).map((j) => (
            <g key={j} transform={`translate(${130 + j * 111} 0)`}>
              <rect
                className="sr-change"
                width={90}
                height={60}
                rx={6}
                fill={laneColors[j]}
                opacity={!step || i === j ? 1 : 0.09}
              />
              <g className="sr-change" opacity={!step || i === j ? 1 : 0}>
                {range(12).map((k) => (
                  <rect
                    key={k}
                    x={12 + (k % 4) * 17}
                    y={10 + Math.floor(k / 4) * 14}
                    width={14}
                    height={11}
                    fill={paper}
                    opacity={0.4 + ((k * 7 + j) % 5) * 0.14}
                  />
                ))}
              </g>
            </g>
          ))}
          <Reveal show={step > 0}>
            <Path d="M568 30 H653" width={2.5} color={laneColors[i]} />
          </Reveal>
        </g>
      ))}
      <Reveal show={step > 0}>
        <Line x={659} x2={659} y={176} y2={422} width={4} color={teal} />
      </Reveal>
      <Reveal show={step > 0}>
        <T x={659} y={518} size={27} anchor="end" fill={teal}>
          Broadcast
        </T>
      </Reveal>
      <g transform="translate(763 0)">
        <Caption x={0} y={32}>
          8 × H200, batch 128, random tokens
        </Caption>
        <T x={0} y={103} size={26} fill={muted}>
          Time per step
        </T>
        <T x={430} y={103} size={26} fill={muted} anchor="end">
          Original
        </T>
        <T x={633} y={103} size={26} fill={muted} anchor="end">
          Distributed
        </T>
        {[
          ['Dense Muon', ...b.dense],
          ['Expert Muon', ...b.expert],
          ['Full step', b.before, b.after],
        ].map(([name, old, next], i) => (
          <g key={name} transform={`translate(0 ${132 + 80 * i})`}>
            {i === 0 && <Line x={0} x2={633} y={0} />}
            <T x={0} y={53} size={29} weight={i === 2 ? 650 : 500}>
              {name}
            </T>
            <T x={430} y={53} size={28} anchor="end">
              {old} ms
            </T>
            <Reveal show={step >= (i ? 2 : 1)}>
              <T x={633} y={53} size={28} weight={650} fill={accent} anchor="end">
                {next} ms
              </T>
            </Reveal>
          </g>
        ))}
        <Reveal show={step === 2}>
          <T x={0} y={495} size={31} fill={muted}>
            Step time
          </T>
          <T x={633} y={499} anchor="end" face="display" size={90} fill={teal}>
            −{savings(b)}%
          </T>
        </Reveal>
      </g>
    </Plot>
  );
}
