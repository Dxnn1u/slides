import { type ComponentType, type CSSProperties, useEffect, useState } from 'react';
import { defineDeck, type SlideRenderProps } from '../../src/presentation';
import type { SceneProps } from './Art';
import { Motivation } from './Motivation';
import { optimizerSteps, Optimizers, Schedules, LossSpikes, NextStep, WeightDecay, JointSweep, Scaling, Transfer } from './Optimization';
import { Mixtures, DataDecide } from './Data';
import { Experts, SharedExpert, Ple } from './Architecture';
import { Parallel, Kernels, Distributed } from './Systems';
import { SmallModelTuning, OptimizerComparison, ManualMix, MixSearch, Extrapolation, MixWaterfall, TransferTest,
  Shortlist, ArchitectureTrials, DataVsPle, Suites, BatchTiming, CompileCost } from './Experiments';
import { refs as r, transferRates, finalists, resultSource, optimizerSource, soapSource, mixSource, moeSources, type Source } from './evidence';
import duPortrait from './assets/du.png';
import portrait from './assets/presenter.jpg';
import clouds from './assets/clouds.jpg';
import snow from './assets/snow.jpg';
import reflection from './assets/reflection.jpg';
import horizon from './assets/horizon.jpg';
import surf from './assets/surf.jpg';
import flock from './assets/flock.jpg';
import wake from './assets/wake.jpg';
import notes from './SPEAKER_NOTES.md?url';
import './styles.css';

export const chapters = [
  { title: 'Optimization', id: 'optimizer', takeaway: 'Small-model sweep → LR scaling → Validation', src: snow, focus: '50% 0%', color: '#296b73' },
  { title: 'Data mixture', id: 'data', takeaway: 'Flatter prior · 74% of the BPB reduction', src: surf, focus: '50% 21%', color: '#00756e' },
  { title: 'Architecture', id: 'architecture', takeaway: 'Filtered data +2.738 pp · PLE +0.532 pp', src: flock, focus: '50% var(--flock-y, 32%)', color: '#006b79' },
  { title: 'Systems', id: 'acceleration', takeaway: 'Step time · −95.8 ms and −100.8 ms', src: wake, focus: '50%', color: '#00746d' },
];

type Page = {
  id: string;
  title: string;
  chapter: number;
  seconds: number;
  steps: number;
  kind?: 'takeaways' | 'presenters' | 'motivation' | 'cover' | 'photo' | 'qa';
  scene?: ComponentType<SceneProps>;
  sources?: Source[];
};
const divider = (chapter: number): Page => ({
  id: chapters[chapter-1].id, title: chapters[chapter-1].title, chapter, seconds: 5, steps: 1, kind: 'photo',
});
const title = 'Semester Report';
const talk = (chapter: number, id: string, title: string, seconds: number, steps: number,
  scene: ComponentType<SceneProps>, sources: Source[]): Page => ({ chapter, id, title, seconds, steps, scene, sources });
const mixRefs = [r.lab7, r.olmix, r.paloma, mixSource('o878618-s020'), mixSource('o887560-OC-P050-d42')];

export const pages: Page[] = [
  { id: 'cover', title, chapter: 0, seconds: 6, steps: 1, kind: 'cover' },
  { id: 'presenters', title: 'About Us', chapter: 0, seconds: 14, steps: 1, kind: 'presenters' },
  { id: 'training-question', title: 'Where should we spend our compute?', chapter: 0, seconds: 6, steps: 1, kind: 'motivation' },
  { id: 'training-step', title: 'Training time per run', chapter: 0, seconds: 8, steps: 1, kind: 'motivation' },
  { id: 'training-map', title: 'Four decisions in the training loop', chapter: 0, seconds: 8, steps: 1, kind: 'motivation' },
  divider(1),
  talk(1, 'optimizer-comparison', 'AdamW, Muon + AdamW and SOAP', 75, 4, OptimizerComparison,
    [r.adam, r.muon, r.soap, r.wsd, r.cosine, optimizerSource, soapSource]),
  talk(1, 'loss-spikes', 'Training stability at 30B tokens', 57, 2, LossSpikes,
    [r.muon, r.adam, r.wsd, r.shortSweep, r.spike16, r.spike15, r.halfRate]),
  talk(1, 'small-model-tuning', 'Small-model tuning and LR scaling', 32, 2, SmallModelTuning,
    [r.mup, r.muon, r.adam, ...transferRates.map(d => resultSource('lab6-predictable-scaling', d.run))]),
  divider(2),
  talk(2, 'manual', 'Manual data mixtures on Paloma (BPB ↓)', 39, 2, ManualMix, [r.paloma, r.dolma, r.pile, r.lab7, mixSource('o887560-OC-E-d42')]),
  talk(2, 'search', 'Olmix search with 30M proxies', 43, 3, MixSearch, [...mixRefs, r.reg, r.dynamic, r.dclm]),
  talk(2, 'penalty', 'Predicted vs. measured BPB', 43, 3, Extrapolation, mixRefs),
  talk(2, 'waterfall', 'BPB reduction by mixture change', 67, 3, MixWaterfall, [...mixRefs, r.star, mixSource('o882225-SCP1-d42')]),
  talk(2, 'transfer-test', '12-source mixtures at 5.90B tokens', 43, 2, TransferTest,
    [r.paloma, r.olmix, ...['d888410','d888425','d887185','d888344','d887556','d887184','d887181','d888285','d887180'].map(mixSource)]),
  talk(2, 'shortlist', 'Four finalists from an 8-source search', 52, 3, Shortlist,
    [r.paloma, r.olmix, ...finalists.flatMap(({ id, proxy }) =>
      (proxy === null ? ['refine'] : ['proxy', 'refine']).map(stage => mixSource(`paloma-flock-${id}-${stage}-20261130`)))]),
  divider(3),
  talk(3, 'trials', 'MobileMoE-S accuracy vs. baseline', 52, 2, ArchitectureTrials, [r.moe, r.gemma, r.stem, r.gate, r.dclm, r.experiments]),
  talk(3, 'data-ple', 'Data filtering and per-layer embeddings', 75, 2, DataVsPle, [r.moe, r.gemma, r.decide, r.dclm, r.fineweb, r.mmlu, r.experiments, ...moeSources]),
  talk(3, 'suites', 'Accuracy by task with and without PLE', 48, 2, Suites, [r.gemma, r.mmlu, r.decide, r.experiments, ...moeSources]),
  divider(4),
  talk(4, 'distributed', 'Distributed Muon', 50, 3, Distributed, [r.muon, r.sweep, r.bench]),
  talk(4, 'batch-time', 'Step time by batch size', 42, 2, BatchTiming, [r.muon, r.bench]),
  talk(4, 'compile-cost', 'Compile time vs. training time at 30B tokens', 41, 3, CompileCost, [r.torch, r.lab6,
    ['150M timing study', 'https://github.com/Aubadia/Upwash/blob/experiment/experiments/speed150m/RESULTS.md']]),
  { id: 'takeaways', title: 'Sum Up', chapter: 0, seconds: 35, steps: chapters.length + 2, kind: 'takeaways', sources: [r.gemma, r.decide] },
  talk(0, 'next-step', 'Next Step', 25, 2, NextStep, [r.lab6]),
  { id: 'questions', title: 'Q&A', chapter: 0, seconds: 5, steps: 1, kind: 'qa' },
];

export const appendix: Page[] = [
  talk(1,'geometry','Optimizer updates',0,optimizerSteps,Optimizers,[r.adam,r.moments,r.muon,r.shampoo,r.soap]),
  talk(1,'schedules','Learning rate schedules',0,3,Schedules,[r.wsd,r.cosine,r.poly]),
  talk(1,'joint-sweep','Batch size and learning rate',0,3,JointSweep,[r.sweep,r.config]),
  talk(1,'weight-decay','Tuning weight decay',0,1,WeightDecay,[r.adam]),
  talk(1,'forecast','Loss forecast for a 750M model',0,3,Scaling,[r.forecast,r.chinchilla]),
  talk(1,'width','Learning rate transfer',0,3,Transfer,[r.lab6,r.mup,r.complete]),
  talk(2,'mixtures','Data mixture strategies',0,3,Mixtures,[r.reg,r.dynamic,r.olmix]),
  talk(2,'screen','Faster data selection with DataDecide',0,4,DataDecide,[r.experiments,r.decide,r.mmlu]),
  talk(3,'experts','Dense models vs. mixture of experts',0,1,Experts,[r.switch,r.moe]),
  talk(3,'shared','Shared experts in DeepSeekMoE',0,1,SharedExpert,[r.deepseek]),
  talk(3,'ple','Per-layer embeddings (PLE)',0,3,Ple,[r.experiments,r.gemma,r.ple,r.dclm,r.mmlu]),
  talk(4,'parallel','Data and expert parallelism',0,3,Parallel,[r.ddp,r.ep]),
  talk(4,'kernels','GPU scheduling and kernel fusion',0,3,Kernels,[r.lab6,r.fa3,r.torch,r.compile]),
];
const num = (i: number) => String(i).padStart(2, '0');

function PageNumber({ page }: { page: Page }) {
  const index = pages.indexOf(page);
  const number = index >= 0 ? num(index + 1) : 'A' + num(appendix.indexOf(page) + 1);
  return <div className="sr-page">{number}</div>;
}

// The audience sees published sources only. Run links stay in the speaker notes.
function References({ page, active }: { page: Page; active: boolean }) {
  const references = page.sources?.filter(([, , citation]) => citation);
  if (!references?.length) return null;
  return (
    <div className="sr-references" role="group" aria-label="References">
      {references.map(([name, url, author]) => {
        const label = `${name} (${author})`;
        return active ? (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
        ) : <span key={url}>{label}</span>;
      })}
    </div>
  );
}

// Keep the normal player stopped on Q&A. Backup navigation is local to this page.
function Questions({ active, slide }: { active: boolean; slide: Page }) {
  const [index, setIndex] = useState(-1);
  const [step, setStep] = useState(0);
  const page = appendix[index];
  const Scene = page?.scene;
  const select = (next: number) => { setIndex(next); setStep(0); };
  useEffect(() => {
    if (!active) return;
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
      const k = event.key;
      if (k.toLowerCase() === 'b') select(page ? -1 : 0);
      else if (!page) return;
      else if (k === 'Escape') select(-1);
      else if ((event.target as HTMLElement)?.closest('select')) return;
      else if (k === 'ArrowRight') setStep(s => Math.min(s + 1, page.steps - 1));
      else if (k === 'ArrowLeft') setStep(s => Math.max(0, s - 1));
      else if (k === 'PageDown') select(Math.min(index + 1, appendix.length - 1));
      else if (k === 'PageUp') select(Math.max(0, index - 1));
      else return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [active, index, page]);
  if (!Scene) return <>
    <div className="sr-cover">
      <h1>Q&amp;A</h1>
      {active && <button className="sr-open-backup" onClick={() => select(0)}>Appendix · B</button>}
    </div>
    <PageNumber page={slide} />
  </>;
  return <div className="sr-backup" style={{ '--sr-accent': chapters[page.chapter-1].color } as CSSProperties}>
    <nav aria-label="Appendix">
      <select aria-label="Backup slide" value={index} onChange={e=>{ select(Number(e.target.value)); e.target.blur(); }}>
        {appendix.map((p,i)=><option key={p.id} value={i}>A{num(i+1)} · {p.title}</option>)}
      </select>
      <button onClick={()=>setStep(step-1)} disabled={!step} aria-label="Previous build">←</button>
      <span>{step+1} / {page.steps}</span>
      <button onClick={()=>setStep(step+1)} disabled={step===page.steps-1} aria-label="Next build">→</button>
      <button onClick={()=>select(-1)}>Back to Q&amp;A</button>
    </nav>
    <header><h1>{page.title}</h1></header>
    <main><Scene step={step}/></main>
    <References page={page} active={active} />
    <PageNumber page={page} />
  </div>;
}

function Slide({ slide, step, still, active, reducedMotion, mode }: SlideRenderProps) {
  const list = pages.some(p => p.id === slide.id) ? pages : appendix;
  const index = list.findIndex(p => p.id === slide.id),
    page = list[index],
    section = page.chapter === 0
      ? { id: 'motivation', src: clouds, focus: '50%', color: '#296b73' }
      : chapters[page.chapter - 1];
  const Scene = page.scene,
    end = page.kind === 'qa';
  useEffect(() => {
    if (!active || mode !== 'playback' || index !== 0) return;
    const images = [{ src: portrait }, { src: duPortrait }, { src: clouds }, ...chapters].map(({ src }) => {
      const img = new Image();
      img.src = src;
      void img.decode().catch(() => {});
      return img;
    });
    return () => {
      images.length = 0;
    };
  }, [index, active, mode]);
  return (
    <section
      className="sr"
      data-kind={page.kind ?? 'content'}
      data-scene={page.id}
      data-step={step}
      data-still={still || reducedMotion}
      data-section={section.id}
      aria-label={page.title}
      style={{ '--sr-accent': section.color } as CSSProperties}
    >
      <div className="sr-scenery" aria-hidden>
        <img
          src={page.kind === 'cover' ? reflection : end ? horizon : section.src}
          alt=""
          decoding="sync"
          style={{ objectPosition: page.kind === 'cover' ? '50% 14%' : section.focus }}
        />
      </div>
      {page.kind === 'cover' && (
        <div className="sr-cover">
          <h1>{title}</h1>
          <div className="sr-authors" lang="zh-Hant">
            羅晨恩 &amp; 杜晟甫
          </div>
        </div>
      )}
      {page.kind === 'presenters' && (
        <div className="sr-presenters">
          <h1>{page.title}</h1>
          <article>
            <img className="sr-portrait" src={portrait} alt="" />
            <h2 lang="zh-Hant">羅晨恩</h2>
            <p>NYCU CS · Sophomore</p>
            <p>Ongoing Paper on DL Library Fuzzing (Mirage)</p>
            <p>
              RA,{' '}
              {active ? (
                <a href="https://esciedu.lab.nycu.edu.tw/hcshe/?lang=en" target="_blank" rel="noopener noreferrer">
                  Cognition and Science Learning Laboratory
                </a>
              ) : 'Cognition and Science Learning Laboratory'}
            </p>
            <p>Research Interests: MLSys, Inference Acceleration (SD)</p>
          </article>
          <article>
            <div className="sr-portrait">
              <img src={duPortrait} alt="" />
            </div>
            <h2 lang="zh-Hant">杜晟甫</h2>
            <p>NYCU CS · Sophomore</p>
            <p>HPC Team · APAC Runner-Up</p>
            <p>Ongoing Paper on DL Library Fuzzing (Mirage)</p>
            <p>Research Interests: AI Infra, Inference Acceleration, HPC</p>
          </article>
        </div>
      )}
      {(page.kind === 'motivation' || page.kind === 'takeaways') && (
        <Motivation title={page.title} id={page.id} chapters={chapters} step={step} />
      )}
      {page.kind === 'takeaways' && (step === 1 || step === 3) && (
        <References page={step === 1 ? { ...page, sources: [r.mup] } : page} active={active} />
      )}
      {page.kind === 'photo' && (
        <div className="sr-chapter">
          <span className="sr-chapter-no">{num(page.chapter)}</span>
          <h1>{page.title}</h1>
        </div>
      )}
      {Scene && (
        <>
          <header>
            <h1>{page.title}</h1>
          </header>
          <main>
            <Scene step={step} />
          </main>
          <References page={page} active={active} />
        </>
      )}
      {end
        ? <Questions slide={page} active={active && mode === 'playback'} />
        : <PageNumber page={page} />}
    </section>
  );
}
export const semesterReport = defineDeck({
  id: 'semester-report',
  title,
  language: 'en',
  version: 2,
  description: 'Where should we spend our compute?',
  size: { width: 1600, height: 900 },
  slides: pages.map(({ id, title, steps }) => ({ id, title, steps })),
  RenderSlide: Slide,
  transition: {
    name: 'semester-dissolve',
    retainOutgoing: true,
    animate: ({ outgoing, incoming }) => {
      // The two expert slides share geometry. Crossfade once, without replaying entrances.
      const experts = '.sr:is([data-scene="experts"], [data-scene="shared"])';
      if (incoming.querySelector(experts) && outgoing.querySelector(experts)) {
        return outgoing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'both' });
      }
      const focus = outgoing.querySelector('.sr[data-scene="training-map"]');
      if (focus && incoming.querySelector('.sr[data-kind="photo"][data-section="optimizer"]')) {
        focus.querySelectorAll('.sr-map-context').forEach((element) =>
          element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'both' }),
        );
        return outgoing.animate([{ opacity: 1, offset: 0.36 }, { opacity: 0 }], {
          duration: 720,
          fill: 'both',
        });
      }
      const photo =
        incoming.querySelector('.sr[data-kind="photo"]') || outgoing.querySelector('.sr[data-kind="photo"]');
      return outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: photo ? 510 : 340,
        easing: 'cubic-bezier(.4,0,.2,1)',
        fill: 'both',
      });
    },
  },
  chapters: [
    { id: 'intro', title: 'Opening', slideId: 'cover' },
    { id: 'motivation', title: 'Motivation', slideId: 'training-question' },
    ...chapters.map(({ id, title }) => ({ id, title, slideId: id })),
    { id: 'takeaways', title: 'Sum Up', slideId: 'takeaways' },
    { id: 'next-step', title: 'Next Step', slideId: 'next-step' },
    { id: 'qa', title: 'Q&A', slideId: 'questions' },
  ],
  previews: [
    'cover',
    'training-map',
    'optimizer',
    'optimizer-comparison',
    'loss-spikes',
    'waterfall',
    'data',
    'architecture',
    'data-ple',
    'distributed',
    'questions',
  ].map((slideId) => ({ slideId })),
  handout: { title: 'Speaker notes and sources', href: notes },
});
