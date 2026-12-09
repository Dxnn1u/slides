import type { ComponentType, CSSProperties } from 'react';
import { defineDeck, type SlideRenderProps } from '../../src/presentation';
import { Heading } from './Primitives';
import { Agenda, Closing, Cover, FrostBackground, Opener, PhotoBackground, PhotographsReady, photographs, type PhotoId, type SectionInfo } from './Photo';
import {
  Causal, Goal, Merge, MpiModes, OmpCode, Overlap, Progress, RBusy, RCausal, RMpi, ROmp, RRing, References, Setting, Strategy, Tiled,
  type SceneProps,
} from './Scenes';
import { acTransition } from './motion';
import { springVars } from './springs';
import './styles.css';

/* 版面與動畫參照 Hoops and Loops（ilsao/slides）：每一節的色調取自一張照片，開頭頁全幅、內容頁霧化。 */
export const sections: Record<string, SectionInfo> = {
  intro: { id: 'intro', label: '概要', question: '', photo: 'fog', accent: '#4f6a86' },
  problem: { id: 'problem', label: '問題', question: '一層 attention 要算多少？在什麼機器上算？', photo: 'fog', accent: '#4f6a86' },
  algo: { id: 'algo', label: '演算法', question: 'Attention 要怎麼切，才能放進 cache、又能平行？', photo: 'pools', accent: '#a8741a' },
  omp: { id: 'omp', label: 'OpenMP', question: '一個節點 112 核，能快多少？', photo: 'surf', accent: '#13808a' },
  mpi: { id: 'mpi', label: 'MPI', question: '跨節點時，K / V 要怎麼送？', photo: 'cliffs', accent: '#2668ac' },
  results: { id: 'results', label: '結果', question: '實測與預測對得上嗎？', photo: 'headland', accent: '#b5532a' },
  refs: { id: 'refs', label: '參考資料', question: '', photo: 'fog', accent: '#4f6a86' },
};
const agendaResults = { algo: '64 × 64 tile', omp: '112 核 97×', mpi: 'Phase 2', results: 'causal 59× → 103×' };

type Source = { label: string; url?: string };
type Page = {
  id: string; title: string; steps: number; section: keyof typeof sections;
  kind: 'cover' | 'agenda' | 'opener' | 'content' | 'closing' | 'references';
  scene?: ComponentType<SceneProps>; source?: Source;
};
const arxiv = (label: string, id: string): Source => ({ label: `${label} · arXiv ${id}`, url: `https://arxiv.org/abs/${id}` });
const credit = (id: PhotoId): Source => ({ label: `${photographs[id].title} · ${photographs[id].credit}`, url: photographs[id].url });
const opener = (section: keyof typeof sections): Page => ({ id: `section-${section}`, title: sections[section].label, steps: 1, section, kind: 'opener', source: credit(sections[section].photo) });
const job: Source = { label: '來源：job 2119367（F1 development，2026-12-09）· attn-cpu/results/phase1_2119367' };
const code: Source = { label: '來源：attn-cpu/kernels/tiled.cpp' };

export const acPages: Page[] = [
  { id: 'cover', title: 'Attention on a CPU cluster', steps: 1, section: 'intro', kind: 'cover', source: credit('causeway') },
  { id: 'agenda', title: '這次想回答的問題', steps: 1, section: 'intro', kind: 'agenda', source: credit('fog') },

  opener('problem'),
  { id: 'goal', title: '一層 attention 就要 3.3 TFLOP', steps: 1, section: 'problem', kind: 'content', scene: Goal, source: { label: '來源：attn-cpu 實驗設計' } },
  { id: 'setting', title: '問題設定與 F1 平台', steps: 1, section: 'problem', kind: 'content', scene: Setting, source: { label: '來源：NCHC 創進一號 F1，2026-12-09 於計算節點確認' } },

  opener('algo'),
  { id: 'tiled', title: 'Tiled attention：一次只算一塊', steps: 3, section: 'algo', kind: 'content', scene: Tiled, source: arxiv('FlashAttention-2', '2307.08691') },
  { id: 'merge', title: 'Online softmax：分塊結果可以任意順序合併', steps: 1, section: 'algo', kind: 'content', scene: Merge, source: arxiv('Online normalizer calculation for softmax', '1805.02867') },

  opener('omp'),
  { id: 'strategy', title: '只平行化輸出的維度', steps: 1, section: 'omp', kind: 'content', scene: Strategy, source: code },
  { id: 'omp-code', title: 'OpenMP：一個 collapse(2) 迴圈', steps: 1, section: 'omp', kind: 'content', scene: OmpCode, source: code },
  { id: 'causal', title: 'Causal mask 讓 static 排程負載不均', steps: 2, section: 'omp', kind: 'content', scene: Causal, source: arxiv('Striped Attention', '2311.09431') },

  opener('mpi'),
  { id: 'mpi-modes', title: 'All-gather 一次收齊，ring 邊算邊傳', steps: 2, section: 'mpi', kind: 'content', scene: MpiModes, source: arxiv('Ring Attention', '2310.01889') },
  { id: 'overlap', title: '每個 rank 的 query 夠多，ring 才藏得住通訊', steps: 1, section: 'mpi', kind: 'content', scene: Overlap, source: arxiv('Ring Attention', '2310.01889') },

  opener('results'),
  { id: 'r-omp', title: '圖 1 · 112 核快了 97 倍', steps: 1, section: 'results', kind: 'content', scene: ROmp, source: job },
  { id: 'r-causal', title: '圖 2 · static 只有 60×，dynamic 拿回 103×', steps: 1, section: 'results', kind: 'content', scene: RCausal, source: job },
  { id: 'r-busy', title: 'static 的忙碌時間是 12 段鋸齒', steps: 1, section: 'results', kind: 'content', scene: RBusy, source: job },
  { id: 'r-mpi', title: '圖 3 · MPI strong scaling（Phase 2）', steps: 1, section: 'results', kind: 'content', scene: RMpi, source: { label: '預測：attn-cpu/CLAUDE.md 模型；單節點 rank 配置來自 job 2119367' } },
  { id: 'r-ring', title: '圖 4 · Ring vs All-gather（Phase 2）', steps: 1, section: 'results', kind: 'content', scene: RRing, source: { label: '預測：attn-cpu/CLAUDE.md 模型' } },
  { id: 'progress', title: '目前進度與下一步', steps: 1, section: 'results', kind: 'content', scene: Progress },

  { id: 'closing', title: '謝謝', steps: 1, section: 'intro', kind: 'closing', source: credit('causeway') },
  { id: 'references', title: '參考資料', steps: 2, section: 'refs', kind: 'references' },
];

function Footer({ page, index, active }: { page: Page; index: number; active: boolean }) {
  const source = page.source;
  return <footer className="ac-footer">
    <span className="ac-source" data-morph="source">{source?.url && active ? <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a> : <span>{source?.label ?? ''}</span>}</span>
    <span className="ac-page" data-morph="page">{index + 1}</span>
  </footer>;
}

function Slide({ slide, step, still, active, reducedMotion }: SlideRenderProps) {
  const index = acPages.findIndex(page => page.id === slide.id), page = acPages[index];
  const section = sections[page.section], Scene = page.scene, quiet = still || reducedMotion;
  const photo: PhotoId = page.kind === 'cover' || page.kind === 'closing' ? 'causeway' : section.photo;
  const sharp = page.kind === 'cover' || page.kind === 'closing' || page.kind === 'opener' || page.kind === 'agenda';
  return <section className={`ac-slide ac-kind-${page.kind}`} data-kind={page.kind} data-section={page.section} data-still={quiet} data-slide={page.id} data-step={step} aria-label={page.title}
    style={{ ...springVars, '--accent': section.accent } as CSSProperties}>
    {sharp ? <PhotoBackground id={photo}/> : <FrostBackground id={photo}/>}
    {page.kind === 'cover' && <Cover/>}
    {page.kind === 'agenda' && <Agenda sections={Object.values(sections)} results={agendaResults}/>}
    {page.kind === 'opener' && <Opener section={section}/>}
    {page.kind === 'closing' && <Closing/>}
    {Scene && <>
      <Heading section={section.id} label={section.label} title={page.title}/>
      <main className="ac-scene"><Scene step={step} still={quiet} active={active}/></main>
    </>}
    {page.kind === 'references' && <>
      <Heading section={section.id} label={section.label} title={step === 0 ? '論文' : '照片'}/>
      <main className="ac-scene"><References key={step} step={step} still={quiet} active={active}/></main>
    </>}
    {page.kind !== 'cover' && <Footer page={page} index={index} active={active}/>}
  </section>;
}

export const attnCpuDeck = defineDeck({
  id: 'attn-cpu', language: 'zh-Hant', title: 'Attention on a CPU cluster', version: 2,
  description: '用 OpenMP 與 MPI 在 NCHC 創進一號上平行化 attention（進度報告）。',
  size: { width: 1600, height: 900 },
  slides: acPages.map(({ id, title, steps }) => ({ id, title, steps })),
  RenderSlide: Slide,
  transition: acTransition,
  Provider: PhotographsReady,
  previews: [{ slideId: 'cover' }, { slideId: 'section-algo' }, { slideId: 'r-omp' }, { slideId: 'causal', step: 1 }, { slideId: 'r-busy' }, { slideId: 'section-mpi' }],
  chapters: [
    { id: 'intro', title: '概要', slideId: 'cover' },
    { id: 'problem', title: '問題', slideId: 'section-problem' },
    { id: 'algo', title: '演算法', slideId: 'section-algo' },
    { id: 'omp', title: 'OpenMP', slideId: 'section-omp' },
    { id: 'mpi', title: 'MPI', slideId: 'section-mpi' },
    { id: 'results', title: '結果', slideId: 'section-results' },
    { id: 'refs', title: '參考資料', slideId: 'references' },
  ],
});
