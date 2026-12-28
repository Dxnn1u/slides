import { type ReactNode } from 'react';
import { Plot, ColumnLabel, Line, Path, Reveal, T, ink, muted, teal, blue, paper, type SceneProps } from './Art';
import { transferRates, finalists, compileModes, trainingSeconds, extraStartup, secondsSaved, breakEvenBillions,
  optimizerRuns, soapObservations, evalSteps, mixes, mixSteps, scalePairs, timings, savings } from './evidence';

const rust = '#a34827';
const fmt = (n: number) => n.toFixed(4);

function Figure({ title, children }: { title: string; children: ReactNode }) {
  return <Plot label={title}>
    <g transform="translate(0 27)">{children}</g>
  </Plot>;
}

const groups = (['AdamW', 'Muon + AdamW'] as const).map((family, i) => {
  const runs = optimizerRuns.filter(run => run.family === family)
    .sort((a, b) => a.ppl.at(-1)! - b.ppl.at(-1)!);
  return { family, color: i ? teal : rust, runs, median: runs[Math.floor(runs.length / 2)].ppl.at(-1) };
});

export function OptimizerComparison({step}: SceneProps) {
  const violet = '#6041ab';
  const x = (trainingStep: number) => 94 + 990 * (trainingStep - 80) / (800 - 80);
  const y = (ppl: number) => 474 - 79 * Math.log2(ppl / 50);
  const points = (ppl: readonly number[]) => ppl.map((v,i) => `${x(evalSteps[i])},${y(v)}`).join(' ');
  return <Plot label="Evaluation perplexity for nine AdamW and nine Muon + AdamW configurations. Bold lines show the best of each sweep at step 800. Diamonds mark one separate SOAP run at steps 400 and 763.">
    <T x={0} y={25} size={27} weight={500}>Eval perplexity ↓ (log scale)</T>
    <T x={1084} y={25} size={26} anchor="end">131,072 tokens per step</T>
    {[50,100,200,400,800,1600].map(v => <g key={v}>
      <T x={74} y={y(v)+8} size={24} anchor="end">{v}</T>
      <Line x={94} x2={1084} y={y(v)}/>
    </g>)}
    {evalSteps.map(v => <T key={v} x={x(v)} y={514} size={24} anchor="middle">{v}</T>)}
    <T x={589} y={564} size={27} anchor="middle">Training step</T>
    <Reveal show={step >= 2}>
      {groups.map(({ runs, color }) => runs.slice(1).map(run =>
        <polyline key={run.id} points={points(run.ppl)} fill="none" stroke={color}
          strokeWidth={3} opacity={0.36} strokeLinejoin="round"/>))}
    </Reveal>
    {groups.map(({family, runs, median, color}, i) => {
      const best = runs[0].ppl;
      const end = y(best.at(-1)!);
      const offset = i ? 14 : -30;
      return <Reveal key={family} show={step >= i}>
        <polyline points={points(best)} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round"/>
        {best.map((v,j) => <circle key={j} cx={x(evalSteps[j])} cy={y(v)} r={j===9?9:5} fill={color}/>)}
        <Line x={1090} x2={1110} y={end} y2={end+offset} color={color} width={2}/>
        <g transform={`translate(1120 ${end+offset})`}>
          <T x={0} y={-29} size={29} weight={600} fill={color}>{family}</T>
          <T x={0} y={18} size={44} weight={600} fill={color}>{best.at(-1)}</T>
          <T x={145} y={15} size={24}>Best @ 800</T>
          <Reveal show={step >= 2}>
            <T x={0} y={55} size={24}>Median {median} · n = {runs.length}</T>
          </Reveal>
        </g>
      </Reveal>;
    })}
    <Reveal show={step >= 3}>
      <path d="M1134 64l13 13-13 13-13-13Z" fill={violet}/>
      <T x={1160} y={87} size={29} weight={600} fill={violet}>SOAP · 1 run</T>
      {soapObservations.map((point,i) => <g key={point.step}>
        <path d="M0 -15L15 0 0 15 -15 0Z" transform={`translate(${x(point.step)} ${y(point.ppl)})`}
          fill={violet} stroke={paper} strokeWidth={3} data-soap-step={point.step}/>
        <T x={1120} y={138+i*48} size={25}>Step {point.step}</T>
        <T x={1388} y={138+i*48} size={34} anchor="end" weight={600} fill={violet}>{point.ppl}</T>
      </g>)}
    </Reveal>
  </Plot>;
}

export function SmallModelTuning({ step }: SceneProps) {
  const stages = [
    ['Small-model sweep', 'Base learning rate'],
    ['LR scaling law', 'Model width'],
    ['Target-model check', 'Long-run stability'],
  ];
  return <Plot label="Proposed small-model search, width-based LR transfer and long-run verification. Two logged runs at the same base LR.">
    <ColumnLabel x={0} y={47} fill={teal}>Proposed workflow</ColumnLabel>
    {stages.map(([label, detail], i) => <g key={label} transform={`translate(${i*510} 0)`}>
      <T x={0} y={123} size={38} weight={500}>{label}</T>
      <T x={0} y={177} size={30}>{detail}</T>
      {i<2 && <Path d="M384 112H469" color={teal}/>}
    </g>)}
    <Reveal show={step>0}>
      <Line x={0} x2={1400} y={248}/>
      <ColumnLabel x={0} y={318} fill={teal}>Logged runs</ColumnLabel>
      {['Tokens', 'Base LR', 'Muon peak LR', 'AdamW peak LR'].map((v,i)=>
        <ColumnLabel key={v} x={[418,695,1030,1398][i]} y={318} anchor="end">{v}</ColumnLabel>)}
      {transferRates.map((r,i)=><g key={r.model} transform={`translate(0 ${414+100*i})`}>
        <T x={0} y={0} size={39} weight={500}>{r.model}</T>
        <T x={418} y={0} size={36} anchor="end">{r.budget}</T>
        <T x={695} y={0} size={36} anchor="end">{r.base.toFixed(4)}</T>
        <T x={1030} y={0} size={40} anchor="end" fill={teal} weight={600}>{r.muon.toFixed(6)}</T>
        <T x={1398} y={0} size={36} anchor="end">{r.adamw.toFixed(4)}</T>
      </g>)}
    </Reveal>
  </Plot>;
}

export function ManualMix({step}: SceneProps) {
  return <Figure title="Handcrafted recipes  ·  150M model  ·  5B tokens  ·  Paloma macro BPB ↓">
    {['Original Dolma','Hand-mixed'].map((label,i)=><g key={label} transform={`translate(0 ${145+i*169})`}>
      <T x={0} y={45} size={33} weight={500}>{label}</T>
      <rect x={344} width={i?600:800} height={70} fill={blue} rx={3}/>
      <T x={i?644:744} y={45} anchor="middle" fill={paper}>Dolma {i?'75':'100'}%</T>
      {i===1&&<>
        <rect x={944} width={120} height={70} fill={teal}/>
        <rect x={1064} width={80} height={70} fill={rust}/>
        <T x={1004} y={45} fill={paper} anchor="middle" size={25}>15%</T>
        <T x={1104} y={45} fill={paper} anchor="middle" size={25}>10%</T>
        <T x={1036} y={118} fill={teal} size={25} anchor="end">Reddit</T>
        <T x={1060} y={118} fill={rust} size={25}>Pile GitHub</T>
      </>}
      <Reveal show={!i||step>0}><T x={1390} y={50} size={46} fill={i?teal:ink} anchor="end" weight={500}>{i?'1.1463':'1.1640'}</T></Reveal>
    </g>)}
  </Figure>;
}

export function MixSearch({step}: SceneProps) {
  return <Figure title="Our Olmix search  ·  12 domains  ·  1B tokens per proxy  ·  schematic">
    {[['Sample','12 domains'],['Train','30M proxies'],['Fit','309 tasks'],['Solve','One mixture']].map(([name,label],i)=><Reveal key={name} show={step>=(i===3?2:i?1:0)}>
      <g transform={`translate(${i*360} 0)`}>
        <ColumnLabel x={0} y={120} fill={teal}>{name}</ColumnLabel>
        {i===0&&[597,198,71,21,13,31,20,27,13,4,2,2].map((v,j)=><rect key={j} x={j*21} y={306-146*(v/597)**0.3} width={15} height={146*(v/597)**0.3} fill={blue}/>)}
        {i===1&&Array.from({length:20},(_,j)=><rect key={j} x={j%5*49} y={166+Math.floor(j/5)*36} width={34} height={23} fill={j%3?blue:teal} rx={3}/>)}
        {i===2&&<>
          <Path d="M5 300Q102 174 245 175" arrow={false} color={teal} width={4}/>
          {[282,291,236,250,208,221,180,196,178,168].map((y,j)=><circle key={j} cx={10+24*j} cy={y} r={6} fill={blue}/>)}
        </>}
        {i===3&&[173,135,112,107,103,74,67,60,55,47,36,29].map((v,j)=><rect key={j} x={j*21} y={306-v*.82} width={15} height={v*.82} fill={teal}/>)}
        {i>0&&<Path d="M-83 235H-26" color={muted}/>}
        <T x={0} y={373} size={39} weight={500}>{label}</T>
      </g>
    </Reveal>)}
  </Figure>;
}

export function Extrapolation({step}: SceneProps) {
  return <Figure title="30M proxies  ·  Paloma validation BPB ↓  ·  measured means over four data seeds">
    {['No KL penalty','KL penalty (0.05)'].map((label,i)=><Reveal key={label} show={!i||step===2}>
      <g transform={`translate(0 ${183+i*167})`}>
        <T x={0} y={12} weight={500} size={36}>{label}</T>
        <Line x={390} x2={1370} y={0}/>
        {!i&&<><circle cx={460} r={13} stroke={blue} fill={paper} strokeWidth={4}/><T x={460} y={-38} size={30} anchor="middle" fill={blue}>Predicted 1.3902</T></>}
        {!i&&step>0&&<Path d="M482 0H1261" color={rust}/>}
        <Reveal show={step>0}><circle cx={i?721:1283} r={14} fill={i?teal:rust}/>
        <T x={i?721:1370} y={-38} size={31} anchor={i?'middle':'end'} fill={i?teal:rust} weight={500}>Measured {fmt(i?mixes.P050:mixes.P000)}</T></Reveal>
      </g>
    </Reveal>)}
  </Figure>;
}

export function MixWaterfall({step}: SceneProps) {
  const y=(v:number)=>111+(mixes.N12-v)*12600;
  return <Figure title="30M proxies  ·  validation BPB ↓  ·  four data seeds  ·  shares follow this sequence">
    <T x={0} y={100} size={33} weight={500}>Natural</T>
    <T x={0} y={142} size={29} weight={500}>{fmt(mixes.N12)}</T>
    <Line x={136} x2={212} y={111} dash="6 4"/>
    {mixSteps.map(({from,to,share,gain},i)=>{
      const x=212+i*387;
      return <Reveal key={i} show={i<=step}>
        <rect x={x} y={y(from)} width={185} height={gain*12600} fill={[teal,blue,rust][i]} />
        <Line x={x+185} x2={x+(i===2?390:387)} y={y(to)} dash="5 4"/>
        <T x={x+92} y={y(from)-22} weight={600} anchor="middle" size={34}>{share}%</T>
        <T x={x+200} y={y(to)-12} size={29} weight={500}>{fmt(to)}</T>
        <T x={x+92} y={449} size={28} anchor="middle">{['Flatten prior','Optimize mix','Balance languages'][i]} · −{fmt(gain)}</T>
      </Reveal>;
    })}
    <Reveal show={step>0}>
      <T x={1376} y={120} size={34} weight={500} anchor="end">Hand mix · {fmt(mixes.E)}</T>
    </Reveal>
  </Figure>;
}

// Lab 7 Olmix domains. Natural shares follow token counts. The final mix uses the
// KL-regularized Olmix weights; StarCoder keeps 7.4% but samples 57 languages evenly.
const sourceShares = [
  ['DCLM', 59.7, 17.3], ['Web (CC)', 19.8, 13.5], ['Falcon', 7.1, 11.2], ['C4', 2.1, 10.7],
  ['Reddit', 1.3, 10.3], ['StarCoder*', 3.1, 7.4], ['Academic', 2.0, 6.7], ['Pile (rest)', 2.7, 6.0],
  ['Other', 1.3, 5.5], ['Pile GitHub', 0.4, 4.7], ['News', 0.2, 3.6], ['Reference', 0.2, 2.9],
] as const;

export function TransferTest({step}: SceneProps) {
  return <Plot label="Paloma macro BPB for the natural and final 12-source mixtures at each model size, with the token share of each source. Each reduction is the natural mix minus the final mix at the same model size and token count.">
    <T x={0} y={40} size={29} weight={500}>Paloma BPB ↓ · 5.90B tokens per run</T>
    {['Model','Natural mix','Final mix','Reduction'].map((n,i)=>
      <ColumnLabel x={[0,330,540,800][i]} key={n} y={110} anchor={i?'end':'start'}>{n}</ColumnLabel>)}
    <Line x={0} x2={800} y={134}/>
    {scalePairs.map(([size,n,s],i)=><g transform={`translate(0 ${184+i*70})`} key={size}>
      <T x={0} y={10} weight={500} size={33}>{size}M</T>
      <T x={330} y={10} anchor="end" size={31}>{n.toFixed(5)}</T>
      <T x={540} y={10} anchor="end" size={31} fill={teal} weight={500}>{s.toFixed(5)}</T>
      <rect x={566} y={-15} width={(n-s)*8000} height={25} fill={teal}/>
      <T x={800} y={10} size={29} anchor="end">{fmt(n-s)}</T>
    </g>)}
    <Reveal show={step>0}>
      <Line x={0} x2={800} y={436}/>
      <T x={0} y={490} size={33} weight={500}>1B</T>
      <T x={330} y={490} size={31} anchor="end">0.9896</T>
      <T x={540} y={490} size={31} anchor="end">—</T>
      <T x={800} y={490} size={27} anchor="end" fill={teal}>Target ≤ 1.0 BPB</T>
    </Reveal>
    <T x={0} y={556} size={25}>BPB reduction = Natural − Final at the same size</T>
    <g transform="translate(880 0)">
      <ColumnLabel x={0} y={40} fill={teal}>12 sources · token share (%)</ColumnLabel>
      <T x={0} y={78} size={23}>Natural ∝ source size · Final = optimized</T>
      {['Source','Natural','Final'].map((n,i)=>
        <ColumnLabel key={n} x={[0,390,520][i]} y={124} anchor={i?'end':'start'}>{n}</ColumnLabel>)}
      <Line x={0} x2={520} y={140}/>
      {sourceShares.map(([name,natural,final],i)=><g key={name} transform={`translate(0 ${172+i*31.5})`}>
        <T x={0} y={0} size={23}>{name}</T>
        <T x={390} y={0} size={23}  anchor="end">{natural.toFixed(1)}</T>
        <T x={520} y={0} size={23} anchor="end" fill={teal} weight={500}>{final.toFixed(1)}</T>
      </g>)}
      <T x={0} y={570} size={22}>* Final samples 57 code languages evenly</T>
    </g>
  </Plot>;
}

export function Shortlist({step}:SceneProps) {
  const best = Math.min(...finalists.map(row => row.final));
  return <Plot label="Separate eight-source search on a 150M model. One reference, the two best eligible sampled mixtures and a regression proposal were evaluated at 3B tokens.">
    <T x={0} y={46} size={31} weight={500}>150M model · 32 trials at 1.5B tokens</T>
    <T x={1395} y={46} anchor="end" size={29}>Paloma validation BPB ↓ · Fold A</T>
    <T x={0} y={118} size={32}>1 reference + 31 Dirichlet samples</T>
    <Path d="M560 108H700" color={teal}/>
    <T x={747} y={118} size={32}>28 for fitting + 4 held out</T>
    <Line x={0} x2={1400} y={173}/>
    <Reveal show={step>=1}>
      <ColumnLabel x={0} y={232}>Data supply ≥ 8B tokens</ColumnLabel>
      <ColumnLabel x={725} y={232} anchor="end">1.5B tokens</ColumnLabel>
      <Reveal show={step>=2}>
        <ColumnLabel x={1130} y={232} anchor="end">3B tokens</ColumnLabel>
        <ColumnLabel x={1395} y={232} anchor="end">Rank</ColumnLabel>
      </Reveal>
      {finalists.map((row,i) => {
        const rank = 1 + finalists.filter(d => d.final < row.final).length;
        const color = row.final === best ? teal : row.proxy === null ? rust : ink;
        return <g key={row.id} transform={`translate(0 ${304+79*i})`}>
          <T x={0} y={0} size={35} weight={500}>{row.label}</T>
          <T x={725} y={0} size={34} anchor="end">{row.proxy?.toFixed(5) ?? 'New mixture'}</T>
          <Reveal show={step>=2}>
            <Path d="M775 -12H893" color={color} width={2}/>
            <T x={1130} y={0} size={38} weight={500} fill={color} anchor="end">{row.final.toFixed(5)}</T>
            <T x={1395} y={0} size={38} weight={600} fill={color} anchor="end">{rank}</T>
          </Reveal>
        </g>;
      })}
    </Reveal>
  </Plot>;
}

export function BatchTiming({step}:SceneProps) {
  return <Figure title="Full step  ·  8 × H200  ·  random tokens  ·  10 timed steps  ·  slowest rank">
    {timings.map((b,i)=><Reveal key={i} show={!i||step>0}>
      <g transform={`translate(0 ${104+205*i})`}>
        <T x={0} y={63} size={37} weight={500}>Batch {b.batch}</T>
        {[b.before,b.after].map((v,j)=><g key={j} transform={`translate(0 ${62*j})`}>
          <T x={394} y={30} size={23} anchor="end">{j?'Distributed':'Original'}</T>
          <rect x={415} width={v*.91} height={40} fill={j?teal:'#7f9eb2'}/>
          <T x={430+v*.91} y={31} size={26}>{v.toFixed(1)} ms</T>
        </g>)}
        <T x={1390} y={70} size={50} weight={500} anchor="end" fill={teal}>−{savings(b)}%</T>
      </g>
    </Reveal>)}
  </Figure>;
}

export function CompileCost({step}:SceneProps) {
  const budget = 30;
  const extra = extraStartup - secondsSaved(budget);
  const seconds = (s: number) => s.toLocaleString('en-US', {maximumFractionDigits: 0}) + ' s';
  // Net seconds max-autotune saves after paying its extra startup, under constant throughput.
  const net = (billions: number) => secondsSaved(billions) - extraStartup;
  const x = (billions: number) => 190 + billions * 11.5;
  const y = (s: number) => 466 - s * 0.24;
  return <Plot label="Both rows use torch.compile. Max-autotune saves 178 seconds of training at 30B tokens but costs 278 extra seconds to start, so it only pays off beyond about 46.7B tokens.">
    <T x={0} y={46} size={30} weight={500}>150M model · 8 GPUs · both rows use torch.compile</T>
    <T x={1395} y={46} size={28} anchor="end">Total = compile + warmup + training</T>
    <ColumnLabel x={0} y={118}>torch.compile mode</ColumnLabel>
    <ColumnLabel x={560} y={118} anchor="end">Tokens/s</ColumnLabel>
    <ColumnLabel x={1100} y={118} anchor="end">Training</ColumnLabel>
    <Reveal show={step>=1}>
      <ColumnLabel x={850} y={118} anchor="end">Compile + warmup</ColumnLabel>
      <ColumnLabel x={1395} y={118} anchor="end">Total (est.)</ColumnLabel>
    </Reveal>
    <Line x={0} x2={1400} y={142}/>
    {compileModes.map((mode,i)=>{
      const runtime = trainingSeconds(mode,budget);
      return <g key={mode.name} transform={`translate(0 ${196+i*70})`}>
        <T x={0} y={0} size={34} weight={500}>{mode.name}</T>
        <T x={560} y={0} size={33} anchor="end">{(mode.throughput / 1e6).toFixed(3)}M</T>
        <T x={1100} y={0} size={34} anchor="end" fill={i?teal:ink}>{seconds(runtime)}</T>
        <Reveal show={step>=1}>
          <T x={850} y={0} size={34} anchor="end" fill={i?rust:ink}>{mode.startup} s</T>
          <T x={1395} y={0} size={37} weight={600} anchor="end" fill={i?ink:teal}>{seconds(runtime+mode.startup)}</T>
        </Reveal>
      </g>;
    })}
    <Reveal show={step>=1}>
      <Line x={0} x2={1400} y={300}/>
      <T x={0} y={350} size={32} weight={600} fill={teal}>At 30B tokens · Default faster by {seconds(extra)}</T>
    </Reveal>
    <Reveal show={step>=2}>
      <T x={0} y={440} size={25} weight={500}>Max-autotune</T>
      <T x={0} y={472} size={25} weight={500}>net saving</T>
      <Line x={x(0)} x2={x(100)} y={y(0)}/>
      <T x={x(100)+8} y={y(0)+8} size={22}>0 s</T>
      {[0, 50, 100].map(v => <T key={v} x={x(v)} y={572} size={22} anchor="middle">{v}B</T>)}
      <line x1={x(0)} y1={y(net(0))} x2={x(100)} y2={y(net(100))} stroke={teal} strokeWidth={4}/>
      <circle cx={x(budget)} cy={y(net(budget))} r={9} fill={rust}/>
      <T x={x(budget)+18} y={y(net(budget))+30} size={24} fill={rust}>Our run · 30B · −{seconds(extra)}</T>
      <circle cx={x(breakEvenBillions)} cy={y(0)} r={9} fill={teal}/>
      <T x={x(breakEvenBillions)-14} y={y(0)-22} size={28} weight={500} anchor="end" fill={teal}>Break-even · {breakEvenBillions.toFixed(1)}B tokens</T>
      <T x={x(100)} y={y(net(100))-16} size={24} anchor="end" fill={teal}>+{seconds(net(100))} at 100B</T>
    </Reveal>
  </Plot>;
}
