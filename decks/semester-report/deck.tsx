import { type ComponentType, type CSSProperties, useEffect } from 'react';
import { defineDeck, type SlideRenderProps } from '../../src/presentation';
import type { SceneProps } from './Art';
import { Motivation } from './Motivation';
import { Optimizers, Soap, Heatmap, TwoRates, Scaling, Transfer } from './Optimization';
import { Mixtures, DataDecide } from './Data';
import { Experts, Ple, Routing } from './Architecture';
import { Parallel, Kernels, Distributed } from './Systems';
import { Takeaway, SweepDetail, RankDetail, Interaction, Bench } from './Results';
import { refs as r, type Source } from './evidence';
import clouds from './assets/clouds.jpg';
import snow from './assets/snow.jpg';
import forest from './assets/forest.jpg';
import lake from './assets/lake.jpg';
import reflection from './assets/reflection.jpg';
import horizon from './assets/horizon.jpg';
import surf from './assets/surf.jpg';
import flock from './assets/flock.jpg';
import wake from './assets/wake.jpg';
import notes from './SPEAKER_NOTES.md?url';
import './styles.css';

export const chapters = [
  {
    title: 'Optimizer Design',
    id: 'optimizer',
    src: snow,
    focus: '50% 0%',
    color: '#296b73',
  },
  {
    title: 'HP Tuning',
    id: 'tuning',
    src: forest,
    focus: '50%',
    color: '#196043',
  },
  {
    title: 'HP Transfer',
    id: 'transfer',
    src: lake,
    focus: '50%',
    color: '#24598a',
  },
  {
    title: 'Data',
    id: 'data',
    src: surf,
    focus: '50% 21%',
    color: '#00756e',
  },
  {
    title: 'Architecture',
    id: 'architecture',
    src: flock,
    focus: '50% var(--flock-y, 32%)',
    color: '#006b79',
  },
  {
    title: 'Acceleration',
    id: 'acceleration',
    src: wake,
    focus: '50%',
    color: '#00746d',
  },
];

type Page = {
  id: string;
  title: string;
  chapter: number;
  seconds: number;
  steps: number;
  kind?: 'motivation' | 'cover' | 'photo' | 'end' | 'appendix';
  scene?: ComponentType<SceneProps>;
  lab?: 6 | 7 | 8;
  sources?: Source[];
};
const divider = (n: number): Page => ({
  id: chapters[n - 1].id,
  title: chapters[n - 1].title,
  chapter: n,
  seconds: 10,
  steps: 1,
  kind: 'photo',
});
const title = 'Semester Report';
export const pages: Page[] = [
  { id: 'cover', title, chapter: 3, seconds: 10, steps: 1, kind: 'cover' },
  { id: 'motivation', title: 'Training Efficiency', chapter: 0, seconds: 2, steps: 1, kind: 'motivation' },
  { id: 'training-question', title: 'How to train a good model in fewer steps?', chapter: 0, seconds: 4, steps: 1, kind: 'motivation' },
  { id: 'training-step', title: 'One training step', chapter: 0, seconds: 12, steps: 1, kind: 'motivation' },
  { id: 'training-map', title: 'Six ways to improve training efficiency', chapter: 0, seconds: 12, steps: 1, kind: 'motivation' },
  divider(1),
  {
    id: 'geometry',
    title: 'Weight updates',
    chapter: 1,
    seconds: 50,
    steps: 3,
    scene: Optimizers,
    sources: [r.adam, r.muon, r.shampoo],
  },
  { id: 'soap', title: 'Adam + Shampoo = SOAP', chapter: 1, seconds: 55, steps: 3, scene: Soap, sources: [r.soap] },
  divider(2),
  {
    id: 'heatmap',
    lab: 8,
    title: 'Batch size and learning rate',
    chapter: 2,
    seconds: 55,
    steps: 3,
    scene: Heatmap,
    sources: [r.sweep, r.config],
  },
  {
    id: 'rates',
    lab: 8,
    title: 'Tuning AdamW alongside Muon',
    chapter: 2,
    seconds: 45,
    steps: 3,
    scene: TwoRates,
    sources: [r.sweep, r.config],
  },
  divider(3),
  {
    id: 'forecast',
    lab: 6,
    title: 'Loss forecast for a 750M model',
    chapter: 3,
    seconds: 40,
    steps: 3,
    scene: Scaling,
    sources: [r.forecast, r.chinchilla],
  },
  {
    id: 'width',
    lab: 6,
    title: 'Learning rate transfer',
    chapter: 3,
    seconds: 55,
    steps: 3,
    scene: Transfer,
    sources: [r.lab6, r.mup, r.complete],
  },
  divider(4),
  {
    id: 'mixtures',
    lab: 7,
    title: 'Data mixture strategies',
    chapter: 4,
    seconds: 65,
    steps: 3,
    scene: Mixtures,
    sources: [r.lab7, r.reg, r.dynamic, r.olmix],
  },
  {
    id: 'screen',
    lab: 8,
    title: 'Screening recipes with DataDecide',
    chapter: 4,
    seconds: 65,
    steps: 3,
    scene: DataDecide,
    sources: [r.experiments, r.decide],
  },
  divider(5),
  {
    id: 'experts',
    lab: 8,
    title: 'Expert routing in MobileMoE-S',
    chapter: 5,
    seconds: 45,
    steps: 2,
    scene: Experts,
    sources: [r.moe, r.config],
  },
  {
    id: 'ple',
    lab: 8,
    title: 'Per-layer embeddings (PLE)',
    chapter: 5,
    seconds: 50,
    steps: 3,
    scene: Ple,
    sources: [r.experiments, r.ple],
  },
  {
    id: 'router',
    lab: 8,
    title: 'Router balance and stability',
    chapter: 5,
    seconds: 50,
    steps: 3,
    scene: Routing,
    sources: [r.config, r.st],
  },
  divider(6),
  {
    id: 'parallel',
    title: 'Data and expert parallelism',
    chapter: 6,
    seconds: 45,
    steps: 3,
    scene: Parallel,
    sources: [r.ddp, r.ep],
  },
  {
    id: 'kernels',
    lab: 6,
    title: 'GPU scheduling and kernel fusion',
    chapter: 6,
    seconds: 45,
    steps: 3,
    scene: Kernels,
    sources: [r.lab6, r.fa3, r.compile],
  },
  {
    id: 'distributed',
    lab: 8,
    title: 'Distributed Muon',
    chapter: 6,
    seconds: 55,
    steps: 3,
    scene: Distributed,
    sources: [r.sweep, r.bench],
  },
  {
    id: 'takeaways',
    lab: 8,
    title: 'MobileMoE-S at 5B tokens',
    chapter: 3,
    seconds: 40,
    steps: 3,
    kind: 'end',
    scene: Takeaway,
    sources: [r.lab8],
  },
  {
    id: 'grid',
    lab: 8,
    title: 'Hyperparameter sweep',
    chapter: 2,
    seconds: 0,
    steps: 1,
    kind: 'appendix',
    scene: SweepDetail,
    sources: [r.sweep, r.config],
  },
  {
    id: 'ranking',
    lab: 8,
    title: 'Recipe rankings by evaluation',
    chapter: 4,
    seconds: 0,
    steps: 2,
    kind: 'appendix',
    scene: RankDetail,
    sources: [r.experiments],
  },
  {
    id: 'interaction',
    lab: 8,
    title: 'PLE gains by dataset',
    chapter: 5,
    seconds: 0,
    steps: 1,
    kind: 'appendix',
    scene: Interaction,
    sources: [r.lab8],
  },
  {
    id: 'benchmark',
    lab: 8,
    title: 'Step time by batch size',
    chapter: 6,
    seconds: 0,
    steps: 2,
    kind: 'appendix',
    scene: Bench,
    sources: [r.bench],
  },
];
const appendixStart = pages.findIndex((page) => page.kind === 'appendix');
const num = (i: number) => String(i).padStart(2, '0');

function Sources({ active, items }: { active: boolean; items: Source[] }) {
  return (
    <div className="sr-sources">
      {items.map(([label, url]) =>
        active ? (
          <a key={label} href={url} rel="noreferrer" target="_blank">
            {label}
          </a>
        ) : (
          <span key={label}>{label}</span>
        ),
      )}
    </div>
  );
}

function Slide({ slide, step, still, active, reducedMotion, mode }: SlideRenderProps) {
  const index = pages.findIndex((p) => p.id === slide.id),
    page = pages[index],
    section = page.kind === 'motivation'
      ? { id: 'motivation', src: clouds, focus: '50%', color: '#296b73' }
      : chapters[page.chapter - 1];
  const Scene = page.scene,
    appendix = page.kind === 'appendix',
    end = page.kind === 'end';
  useEffect(() => {
    if (!active || mode !== 'playback' || index !== 0) return;
    const images = [{ src: clouds }, ...chapters].map(({ src }) => {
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
            晨恩 &amp; 晟甫
          </div>
        </div>
      )}
      {page.kind === 'motivation' && <Motivation title={page.title} id={page.id} chapters={chapters} />}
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
            {page.lab && <span className="sr-lab">Lab {page.lab}</span>}
          </header>
          <main>
            <Scene step={step} />
          </main>
          <footer>
            <Sources active={active} items={page.sources ?? []} />
            {end && (
              <span className="sr-questions" style={{ opacity: step === 2 ? 1 : 0 }}>
                Q&amp;A
              </span>
            )}
            <div className="sr-page">{appendix ? String.fromCharCode(65 + index - appendixStart) : num(index + 1)}</div>
          </footer>
        </>
      )}
    </section>
  );
}
export const semesterReport = defineDeck({
  id: 'semester-report',
  title,
  language: 'en',
  version: 1,
  description: 'MobileMoE-S pretraining experiments',
  size: { width: 1600, height: 900 },
  slides: pages.map(({ id, title, steps }) => ({ id, title, steps })),
  RenderSlide: Slide,
  transition: {
    name: 'semester-dissolve',
    retainOutgoing: true,
    animate: ({ outgoing, incoming }) => {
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
    { id: 'motivation', title: 'Motivation', slideId: 'motivation' },
    ...chapters.map(({ id, title }) => ({ id, title, slideId: id })),
    { id: 'results', title: 'Results', slideId: 'takeaways' },
    { id: 'qa', title: 'Q&A', slideId: 'grid' },
  ],
  previews: [
    'cover',
    'training-map',
    'optimizer',
    'heatmap',
    'forecast',
    'data',
    'architecture',
    'experts',
    'distributed',
    'takeaways',
  ].map((slideId) => ({ slideId })),
  handout: { title: 'Speaker notes and sources', href: notes },
});
