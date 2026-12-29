import {
  accent,
  Block,
  blue,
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
import { savings, timings } from './evidence';

const laneColors = [ink, blue, teal, '#407e99'];
const lanes = [208, 532, 856, 1180];

// Symmetric routes keep dispatch and return on a single motion path. The
// midpoint is inside the expert, 50 units below the dispatch endpoint.
function route(src: number, dest: number) {
  const x = lanes[src] - 51 + dest * 34;
  const target = lanes[dest] - 51 + src * 34;
  const send = `M${x} 182 C${x} 250 ${target} 240 ${target} 308`;
  const back = `C${target} 476 ${x} 466 ${x} 534`;
  return { send, back: `M${target} 408 ${back}`, full: `${send} V408 ${back}` };
}

export function Parallel({ step }: SceneProps) {
  const ep = step > 0;
  return (
    <Plot label="Four GPUs all-reduce gradients in DDP. In expert parallelism, GPU 0's tokens go to their experts and back through two all-to-all exchanges. We use DDP because our MoE needs 42 of 141 GiB per GPU.">
      <T x={700} y={64} size={38} weight={500} anchor="middle" fill={teal}>
        {ep ? 'Expert parallelism' : 'Data parallelism'}
      </T>
      {lanes.map((x, src) => (
        <g key={src}>
          <g className="sr-reveal" opacity={ep ? 0 : 1}>
            <Path d={`M${x} 207V304`} color={laneColors[src]} />
            <Path d={`M${x} 409V479`} color={teal} arrow={false} />
            <circle cx={x} cy={479} r={8} fill={teal} />
          </g>
          {range(4).map(dest => {
            const { send, back } = route(src, dest);
            return (
              <g key={dest} className="sr-reveal" opacity={!ep ? 0 : src ? 0.12 : 0.95}>
                <path d={send} stroke={laneColors[dest]} fill="none" strokeWidth={src ? 2 : 4} />
                <path d={back} stroke={laneColors[dest]} fill="none" strokeWidth={src ? 2 : 4}
                  className="sr-reveal" opacity={step === 2 ? 1 : 0} />
              </g>
            );
          })}
        </g>
      ))}
      <g className="sr-reveal" opacity={ep ? 0 : 1}>
        <Line x={lanes[0]} x2={lanes[3]} y={479} color={teal} width={4} />
      </g>
      {lanes.map((x, src) => (
        <g key={src}>
          {range(4).map(dest => (
            <circle key={dest} className="sr-transfer-dot"
              style={{
                offsetPath: `path("${route(src, dest).full}")`,
                offsetDistance: !ep ? '0%' : step === 1 ? 'calc(50% - 50px)' : '100%',
                opacity: ep && src ? 0.2 : 1,
              }}
              r={11} fill={laneColors[ep ? dest : src]} stroke={paper} strokeWidth={2} />
          ))}
          <Block x={x-111} y={323} w={222} h={70} fill={ep ? laneColors[src] : ink} stroke="none" color={paper} size={27}>
            {ep ? 'Expert ' + (src+1) : 'Model replica'}
          </Block>
        </g>
      ))}
      {lanes.map((x, i) => (
        <T key={i} x={x} y={140} anchor="middle" size={25} weight={500}>{'GPU ' + i}</T>
      ))}
      <T x={0} y={588} size={29} weight={500} fill={teal}>
        {['All-reduce gradients', 'All-to-all: dispatch from GPU 0', 'All-to-all: return to GPU 0'][step]}
      </T>
      <Reveal show={step === 2}>
        <T x={1400} y={588} anchor="end" size={27} weight={600}>We use DDP: our MoE needs 42 of 141 GiB per GPU</T>
      </Reveal>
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
      <Path d="M502 426 H563" color={muted} />
      <Path d="M1264 426 H1303" color={muted} />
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
            </Reveal>
          )}
        </g>
      ))}
      <Reveal show={merged}>
        <T x={916} y={531} size={27} fill={teal} anchor="middle">1 kernel, 0 intermediate HBM writes</T>
      </Reveal>
    </Plot>
  );
}

const expertColor = '#407e99';
const slotPitch = 176;
const slotX = (r: number) => 4 + r * slotPitch;
const slotCenter = (r: number) => slotX(r) + 80;

// One MobileMoE-S layer. The dense Muon parameters come in this order, so
// DistributedMuon's owner i % 8 gives GPU r the r-th matrix of every layer.
const denseMatrices = [
  { name: 'q', x: 25, w: 70, color: blue },
  { name: 'k', x: 125, w: 70, color: blue },
  { name: 'v', x: 225, w: 70, color: blue },
  { name: 'o', x: 325, w: 70, color: blue },
  { name: 'router', x: 476, w: 26, color: ink },
  { name: 'gate', x: 545, w: 70, color: teal },
  { name: 'up', x: 635, w: 70, color: teal },
  { name: 'down', x: 725, w: 70, color: teal },
];
const expertStrips = [
  { name: 'gate_up', y: 96 },
  { name: 'down', y: 160 },
];
const stripX = 960;
const segment = 52.5;

function MatrixGlyph({ w, h, color }: { w: number; h: number; color: string }) {
  const cols = Math.max(1, Math.floor((w - 6) / 15));
  const rows = Math.floor((h - 6) / 15);
  const cell = (w - 6) / cols;
  return (
    <g>
      <rect width={w} height={h} rx={5} fill={color} />
      {range(rows * cols).map((k) => (
        <rect
          key={k}
          x={4 + (k % cols) * cell}
          y={4 + Math.floor(k / cols) * ((h - 6) / rows)}
          width={cell - 3}
          height={(h - 6) / rows - 3}
          fill={paper}
          opacity={0.3 + ((k * 7) % 5) * 0.12}
        />
      ))}
    </g>
  );
}

function ExpertSegment() {
  return (
    <g>
      <rect width={segment} height={44} fill={expertColor} />
      {range(7).map((k) => (
        <rect key={k} x={3 + k * 7.2} y={5} width={4} height={34} fill={paper} opacity={0.45} />
      ))}
    </g>
  );
}

export function Distributed({ step }: SceneProps) {
  const b = timings[0];
  const status = [
    ['Before: all 8 GPUs orthogonalize every matrix', `Dense ${b.dense[0]} ms · Experts ${b.expert[0]} ms`],
    ['Dense: GPU r owns one matrix in every layer, then broadcasts', `Dense Muon ${b.dense[0]} → ${b.dense[1]} ms`],
    ['Experts: 20 layers × 60 per shape → 150 per GPU, all-gather', `Expert Muon ${b.expert[0]} → ${b.expert[1]} ms`],
  ];
  return (
    <Plot label="One MoE layer has eight dense weight matrices: q, k, v, o, the router, and the shared expert's gate, up and down. Each GPU takes one of them in every layer. Routed expert matrices of the same shape are split evenly, 150 per GPU. Step time at batch 128 fell from 664.9 to 569.1 milliseconds.">
      <T x={0} y={28} size={26} weight={500}>One MoE layer · ×20</T>
      <rect x={0} y={44} width={420} height={196} rx={6} fill="none" stroke={faint} strokeWidth={2} />
      <rect x={450} y={44} width={950} height={196} rx={6} fill="none" stroke={faint} strokeWidth={2} />
      <T x={20} y={80} size={24} weight={500}>Attention</T>
      <T x={545} y={80} size={24} weight={500}>Shared expert</T>
      <T x={870} y={80} size={24} weight={500}>Routed experts · 60 per layer</T>
      {denseMatrices.map((m) => (
        <g key={m.name}>
          <rect x={m.x} y={100} width={m.w} height={70} rx={5} fill="none" stroke={faint} strokeWidth={2} strokeDasharray="6 5" />
          <T x={m.x + m.w / 2} y={204} size={23} anchor="middle">{m.name}</T>
        </g>
      ))}
      {expertStrips.map((s) => (
        <g key={s.name}>
          <rect x={stripX} y={s.y} width={8 * segment} height={44} fill="none" stroke={faint} strokeWidth={2} strokeDasharray="6 5" />
          <T x={stripX - 16} y={s.y + 31} size={23} anchor="end">{s.name}</T>
        </g>
      ))}

      {status.map(([left, right], i) => (
        <Reveal key={i} show={step === i}>
          <T x={0} y={292} size={26} weight={500}>{left}</T>
          <T x={1400} y={292} size={26} weight={600} anchor="end" fill={i ? accent : ink}>{right}</T>
        </Reveal>
      ))}

      {range(8).map((r) => (
        <g key={r}>
          <rect x={slotX(r)} y={318} width={160} height={182} rx={6} fill={paper} stroke={faint} strokeWidth={2} />
          <T x={slotCenter(r)} y={347} size={21} weight={500} anchor="middle">
            {'GPU ' + r + (step ? ' · ' + denseMatrices[r].name : '')}
          </T>
          <Reveal show={step === 0}>
            <g transform={`translate(${slotCenter(r) - 58} 392)`}>
              {denseMatrices.map((m, k) => (
                <rect key={k} x={k * 15} y={0} width={11} height={22} rx={2} fill={m.color} />
              ))}
              <rect x={0} y={34} width={116} height={11} rx={2} fill={expertColor} />
              <rect x={0} y={51} width={116} height={11} rx={2} fill={expertColor} />
            </g>
          </Reveal>
        </g>
      ))}

      {denseMatrices.map((m, r) => (
        <g key={m.name} style={step ? move(slotCenter(r) - m.w / 2, 362) : move(m.x, 100)}>
          <MatrixGlyph w={m.w} h={70} color={m.color} />
        </g>
      ))}
      {expertStrips.map((s, j) =>
        range(8).map((r) => (
          <g
            key={s.name + r}
            style={step === 2 ? move(slotX(r) + 22.5 + j * 62.5, 446) : move(stripX + r * segment, s.y)}
          >
            <ExpertSegment />
          </g>
        )),
      )}

      <Reveal show={step === 2}>
        <T x={0} y={556} size={28} weight={600}>
          {`Full step, batch 128: ${b.before} → ${b.after} ms`}
        </T>
        <T x={1400} y={560} size={44} face="display" anchor="end" fill={teal}>
          −{savings(b)}%
        </T>
      </Reveal>
    </Plot>
  );
}
