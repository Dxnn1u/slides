import {
  accent,
  blue,
  Caption,
  faint,
  ink,
  Line,
  muted,
  paper,
  Path,
  Plot,
  Reveal,
  T,
  teal,
  type SceneProps,
} from './Art';
import { architectures, combine, pct, pp, recipes, savings, stageThree, stageTwo, timings, winner } from './evidence';

export function Takeaway({ step }: SceneProps) {
  const points = [
    ['Tuned DCLM', combine.dclm.avg],
    ['Selected data', combine.data.avg],
    ['Selected data + PLE', combine.ple.avg],
  ] as const;
  const xs = [166, 695, 1224],
    ys = points.map(([, n]) => 365 - (n - combine.dclm.avg) * 65);
  return (
    <Plot label="At 5B tokens, the Mean evaluation score rose from 39.564 to 42.3023 to 42.8345 percent. Changing the data produced the larger gain.">
      <Caption x={0} y={29}>
        Mean evaluation score
      </Caption>
      {points.map(([name, n], i) => (
        <Reveal key={name} show={step >= i}>
          {i > 0 && (
            <g>
              <Line x={xs[i - 1]} x2={xs[i]} y={ys[i - 1]} y2={ys[i]} width={3.5} color={i === 1 ? blue : teal} />
              <T
                x={xs[i] - 260}
                y={(ys[i - 1] + ys[i]) / 2 + 68}
                anchor="middle"
                size={38}
                weight={620}
                fill={i === 1 ? blue : teal}
              >
                {pp(points[i - 1][1], n)}
              </T>
            </g>
          )}
          <Line x={xs[i]} x2={xs[i]} y={ys[i] + 20} y2={443} dash="4 8" color="#83a9b8" />
          <circle cx={xs[i]} cy={ys[i]} r={13} stroke={paper} strokeWidth={4} fill={[ink, blue, teal][i]} />
          <T
            x={xs[i]}
            y={ys[i] - (i === 0 ? 88 : 51)}
            face="display"
            size={72}
            anchor="middle"
            fill={[ink, blue, teal][i]}
          >
            {pct(n)}
          </T>
          <T x={xs[i]} y={502} anchor="middle" size={34} weight={500}>
            {name}
          </T>
        </Reveal>
      ))}
    </Plot>
  );
}

export function SweepDetail() {
  return (
    <Plot label="Fifteen initial settings plus two new multiplier runs and two new decay runs. The best learning rate and batch both lay on the search boundary.">
      <Caption x={0} y={41}>
        Stage 1
      </Caption>
      <T x={0} y={144} face="display" size={56} fill={accent}>
        LR × batch
      </T>
      {[
        ['Grid', '5 × 3'],
        ['Muon LR', '0.003'],
        ['Batch', '128'],
      ].map(([name, value], i) => (
        <g key={name} transform={'translate(0 ' + (200 + i * 83) + ')'}>
          {i === 0 && <Line x={0} x2={413} y={0} />}
          <T x={0} y={53} size={31}>
            {name}
          </T>
          <T x={413} y={53} size={31} weight={i ? 600 : 400} fill={i ? accent : ink} anchor="end">
            {value}
          </T>
        </g>
      ))}
      {[stageTwo, stageThree].map((rows, i) => (
        <g key={i} transform={`translate(${500 + 485 * i} 0)`}>
          <Caption x={0} y={40}>
            Stage {i + 2}
          </Caption>
          <T x={0} y={144} size={56} face="display" fill={accent}>
            {i ? 'WSD decay' : 'AdamW ratio'}
          </T>
          {rows.map(({ label, avg, reused, win }, j) => (
            <g key={label} transform={`translate(0 ${200 + j * 83})`}>
              {j === 0 && <Line x={0} x2={415} y={0} />}
              <T x={0} y={53} size={31}>
                {label}
              </T>
              {reused && (
                <T x={108} y={52} size={24} fill={muted}>
                  reused
                </T>
              )}
              <T x={415} y={53} size={31} anchor="end" fill={win ? accent : ink} weight={win ? 700 : 480}>
                {pct(avg)}
              </T>
            </g>
          ))}
        </g>
      ))}
      <T x={0} y={545} size={35} weight={600}>
        15 + 2 + 2 = {winner.runs} training runs
      </T>
      <T x={1400} y={544} size={27} anchor="end" fill={muted}>
        Seed 42 · 2,048 tokens/sequence · 5B targets/run
      </T>
    </Plot>
  );
}

export function RankDetail({ step }: SceneProps) {
  const chosen = [recipes[0], recipes[5]];
  const xs = [466, 851, 1260];
  return (
    <Plot label="Falcon plus CC QC Orig 10 percent ranks sixth on our evaluation, second on QA only, and first under OLMES.">
      <Caption x={0} y={36}>
        First seed, rank 1 is best
      </Caption>
      {['Our mean', 'QA only', 'OLMES'].map((name, i) => (
        <g key={name}>
          <T x={xs[i]} y={109} size={35} anchor="middle" fill={muted}>
            {name}
          </T>
          <Line x={xs[i]} x2={xs[i]} y={140} y2={538} dash="4 6" />
        </g>
      ))}
      {chosen.map((row, i) => {
        const ranks = [row.rank, row.qaRank, row.olmesRank],
          color = i ? teal : blue;
        return (
          <g key={i}>
            <T x={0} y={200 + i * 320} size={31} fill={color} weight={600}>
              {i ? 'Falcon+CC QC Orig 10%' : 'DCLM QC 7% FW2'}
            </T>
            <Reveal show={!!step}>
              <Path
                d={ranks.map((rank, j) => (j ? 'L' : 'M') + xs[j] + ' ' + (190 + (rank - 1) * 64)).join(' ')}
                color={color}
                width={4}
                arrow={false}
              />
            </Reveal>
            {ranks.map((rank, j) => (
              <Reveal key={j} show={j === 0 || !!step}>
                <circle cx={xs[j]} cy={190 + (rank - 1) * 64} r={24} fill={color} />
                <T x={xs[j]} y={199 + (rank - 1) * 64} size={25} anchor="middle" fill={paper}>
                  {rank}
                </T>
              </Reveal>
            ))}
          </g>
        );
      })}
    </Plot>
  );
}

export function Interaction() {
  const rows = [
    ['DCLM', combine.dclm.avg, architectures[0].avg],
    ['Selected recipe', combine.data.avg, combine.ple.avg],
  ] as const;
  const diff = combine.ple.avg - combine.data.avg - architectures[0].delta;
  return (
    <Plot label="PLE improved the mean under both data recipes. There is no replicated interaction estimate.">
      <Caption x={0} y={49}>
        MobileMoE-S, Mean evaluation score at 5B tokens
      </Caption>
      {['Data', 'Without PLE', 'With PLE', 'Difference'].map((s, i) => (
        <T key={s} x={[0, 672, 1033, 1390][i]} y={148} anchor={i ? 'end' : 'start'} size={30} fill={muted}>
          {s}
        </T>
      ))}
      {rows.map(([name, base, ple], i) => (
        <g key={name} transform={`translate(0 ${180 + i * 118})`}>
          {i === 0 && <Line x={0} x2={1400} y={0} />}
          <T x={0} y={77} size={40}>
            {name}
          </T>
          {[pct(base), pct(ple), pp(base, ple)].map((s, j) => (
            <T
              key={j}
              x={[672, 1033, 1390][j]}
              y={77}
              anchor="end"
              size={42}
              fill={j === 2 ? accent : ink}
              weight={550}
            >
              {s}
            </T>
          ))}
        </g>
      ))}
      <T x={0} y={514} size={36} weight={500}>
        Difference in gains
      </T>
      <T x={1390} y={518} anchor="end" size={60} face="display" fill={teal}>
        {diff.toFixed(3)} pp
      </T>
    </Plot>
  );
}

export function Bench({ step }: SceneProps) {
  return (
    <Plot label="Batch 128 and batch 32 step times measured on eight H200s, ten timed steps with random tokens.">
      <Caption x={0} y={40}>
        Max. step time across ranks (ms)
      </Caption>
      <Caption x={1400} y={40} anchor="end">
        8 × H200, 10 timed steps, random tokens
      </Caption>
      {[0, 200, 400, 600].map((n) => (
        <g key={n}>
          <Line x={210 + n} x2={210 + n} y={95} y2={490} color={faint} dash="5 6" />
          <T x={210 + n} y={537} size={24} anchor="middle" fill={muted}>
            {n}
          </T>
        </g>
      ))}
      {timings.map((b, i) => (
        <g key={b.batch} transform={`translate(0 ${120 + 211 * i})`}>
          <T x={0} y={77} size={32} weight={600}>
            Batch {b.batch}
          </T>
          {[b.before, b.after].map((ms, j) => (
            <g key={j}>
              <rect x={210} y={6 + j * 70} width={ms} height={47} fill={j ? teal : ink} />
              <T x={230} y={38 + j * 70} fill={paper} size={26}>
                {j ? 'Distributed' : 'Original'}
              </T>
              <T x={230 + ms} y={37 + j * 70} size={28}>
                {ms.toFixed(1)}
              </T>
            </g>
          ))}
          <Reveal show={!!step}>
            <T x={1400} y={52} anchor="end" fill={teal} face="display" size={58}>
              −{savings(b)}%
            </T>
            <T x={1400} y={109} size={26} anchor="end">
              {b.throughput.join('k → ')}k targets/s
            </T>
          </Reveal>
        </g>
      ))}
    </Plot>
  );
}
