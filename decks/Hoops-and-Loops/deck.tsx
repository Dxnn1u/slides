import type { ComponentType, CSSProperties } from 'react';
import { defineDeck, type SlideRenderProps } from '../../src/presentation';
import { Heading } from './Primitives';
import { Agenda, Closing, Cover, FrostBackground, Opener, PhotoBackground, PhotographsReady, photographs, type PhotoId, type SectionInfo } from './Photo';
import { ArchResults, Baseline, DistributedExpertMuon, DistributedMuon, GatedAttention, GatedScale, Heatmap, Law, Ple, Refine, Stem, SweepDesign, Winner, type SceneProps } from './Scenes';
import { Combine, OpenQuestions, RankShift, Ranking, References, Seeds, Strips, Takeaways } from './DataScenes';
import { hoopsTransition } from './motion';
import { springVars } from './springs';
import notesUrl from './SPEAKER_NOTES.md?url';
import './styles.css';

// Each section takes its tone from one photograph: full-bleed on its opener, frosted behind its pages.
export const sections: Record<string, SectionInfo> = {
  intro: { id: 'intro', label: 'Overview', question: '', photo: 'dawn', accent: '#6b5bb5' },
  hyper: { id: 'hyper', label: 'Hyperparameters', question: 'LR, batch, AdamW multiplier, decay', photo: 'canopy', accent: '#2668ac' },
  infra: { id: 'infra', label: 'Parallelism', question: 'Splitting Newton–Schulz across GPUs', photo: 'ranges', accent: '#13808a' },
  arch: { id: 'arch', label: 'Architecture', question: 'PLE, STEM, gated attention', photo: 'branches', accent: '#a65a1f' },
  data: { id: 'data', label: 'Data', question: '25 DataDecide recipes', photo: 'water', accent: '#1f8a52' },
  results: { id: 'results', label: 'Results', question: 'What happens when we combine the best data and architecture?', photo: 'sunlit', accent: '#a8741a' },
  refs: { id: 'refs', label: 'References', question: '', photo: 'dawn', accent: '#6b5bb5' },
};
const agendaResults = { hyper: '39.564%', infra: 'Distributed Muon', arch: 'PLE +0.250', data: '+2.738' };

type Source = { label: string; url?: string };
type Page = {
  id: string; title: string; steps: number; section: keyof typeof sections;
  kind: 'cover' | 'agenda' | 'opener' | 'content' | 'closing' | 'references';
  scene?: ComponentType<SceneProps>; source?: Source;
};
const log: Source = { label: 'Source: experiment log' };
const arxiv = (label: string, id: string): Source => ({ label, url: `https://arxiv.org/abs/${id}` });
const credit = (id: PhotoId): Source => ({ label: `${photographs[id].title} · ${photographs[id].credit}`, url: photographs[id].url });
const opener = (section: keyof typeof sections): Page => ({ id: `section-${section}`, title: sections[section].label, steps: 1, section, kind: 'opener', source: credit(sections[section].photo) });

export const hoopsPages: Page[] = [
  { id: 'cover', title: 'Hoops and Loops', steps: 1, section: 'intro', kind: 'cover', source: credit('deer') },
  { id: 'agenda', title: 'Four experimental questions', steps: 1, section: 'intro', kind: 'agenda', source: credit('dawn') },

  opener('hyper'),
  { id: 'baseline', title: 'The MobileMoE baseline', steps: 2, section: 'hyper', kind: 'content', scene: Baseline, source: arxiv('MobileMoE · arXiv 2605.27358 · Figure 2', '2605.27358') },
  { id: 'law', title: 'How sparsity affects MoE hyperparameters', steps: 2, section: 'hyper', kind: 'content', scene: Law, source: arxiv('Hyperparameter Scaling Laws Across MoE Sparsity · arXiv 2609.08690', '2609.08690') },
  { id: 'design', title: 'Three stages narrow the sweep', steps: 3, section: 'hyper', kind: 'content', scene: SweepDesign, source: log },
  { id: 'heatmap', title: 'Stage 1: learning rate × batch size', steps: 2, section: 'hyper', kind: 'content', scene: Heatmap, source: log },
  { id: 'refine', title: 'Stages 2 and 3: AdamW multiplier and decay', steps: 2, section: 'hyper', kind: 'content', scene: Refine, source: log },
  { id: 'winner', title: 'The best settings across 19 runs', steps: 1, section: 'hyper', kind: 'content', scene: Winner, source: log },

  opener('infra'),
  { id: 'distributed-muon', title: 'Distributed Muon: one owner per matrix', steps: 1, section: 'infra', kind: 'content', scene: DistributedMuon, source: { label: 'Source: Upwash DistributedMuon · roadmap 038 benchmark' } },
  { id: 'distributed-expert-muon', title: 'Distributed Expert Muon: batch same-shape experts', steps: 1, section: 'infra', kind: 'content', scene: DistributedExpertMuon, source: { label: 'Source: Upwash DistributedExpertMuon · roadmap 038 benchmark' } },

  opener('arch'),
  { id: 'ple', title: 'PLE gives each layer a token-specific vector', steps: 1, section: 'arch', kind: 'content', scene: Ple, source: { label: 'Raschka · LLM Architecture Gallery · Per-Layer Embeddings', url: 'https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/' } },
  { id: 'stem', title: 'STEM replaces the up-projection with a lookup', steps: 2, section: 'arch', kind: 'content', scene: Stem, source: arxiv('STEM · arXiv 2601.10639 · Figure 2', '2601.10639') },
  { id: 'gated-attention', title: 'Gated attention adds a gate after SDPA', steps: 2, section: 'arch', kind: 'content', scene: GatedAttention, source: arxiv('Gated Attention for LLMs · arXiv 2505.06708 · Figure 1', '2505.06708') },
  { id: 'arch-results', title: 'Only PLE improves the mean at 5B tokens', steps: 2, section: 'arch', kind: 'content', scene: ArchResults, source: log },
  { id: 'gated-scale', title: 'Gated attention at 10B tokens', steps: 2, section: 'arch', kind: 'content', scene: GatedScale, source: log },

  opener('data'),
  { id: 'ranking', title: 'Quality-filtered DCLM leads on Lab 8', steps: 2, section: 'data', kind: 'content', scene: Ranking, source: arxiv('DataDecide · arXiv 2504.11393 · MobileMoE-S architecture', '2504.11393') },
  { id: 'seeds', title: 'Across three seeds, the leaders are tied', steps: 2, section: 'data', kind: 'content', scene: Seeds, source: log },
  { id: 'strips', title: 'basic_skills and MMLU account for the lead', steps: 2, section: 'data', kind: 'content', scene: Strips, source: log },
  { id: 'shift', title: 'Rankings depend on the evaluation', steps: 2, section: 'data', kind: 'content', scene: RankShift, source: log },

  opener('results'),
  { id: 'combine', title: 'New data + PLE', steps: 3, section: 'results', kind: 'content', scene: Combine, source: log },
  { id: 'takeaways', title: 'Takeaways', steps: 1, section: 'results', kind: 'content', scene: Takeaways, source: log },
  { id: 'questions', title: 'Open questions', steps: 1, section: 'results', kind: 'content', scene: OpenQuestions },

  { id: 'closing', title: 'Thank you', steps: 1, section: 'intro', kind: 'closing', source: credit('deer') },
  { id: 'references', title: 'References', steps: 2, section: 'refs', kind: 'references' },
];

function Footer({ page, index, active }: { page: Page; index: number; active: boolean }) {
  const source = page.source;
  return <footer className="hl-footer">
    <span className="hl-source" data-morph="source">{source?.url && active ? <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a> : <span>{source?.label ?? ''}</span>}</span>
    <span className="hl-page" data-morph="page">{index + 1}</span>
  </footer>;
}

function Slide({ slide, step, still, active, reducedMotion }: SlideRenderProps) {
  const index = hoopsPages.findIndex(page => page.id === slide.id), page = hoopsPages[index];
  const section = sections[page.section], Scene = page.scene, quiet = still || reducedMotion;
  const photo = page.kind === 'cover' || page.kind === 'closing' ? 'deer' : section.photo;
  const sharp = page.kind === 'cover' || page.kind === 'closing' || page.kind === 'opener' || page.kind === 'agenda';
  return <section className={`hl-slide hl-kind-${page.kind}`} data-kind={page.kind} data-section={page.section} data-still={quiet} data-slide={page.id} data-step={step} aria-label={page.title}
    style={{ ...springVars, '--accent': section.accent } as CSSProperties}>
    {sharp ? <PhotoBackground id={photo}/> : <FrostBackground id={photo}/>}
    {page.kind === 'cover' && <Cover/>}
    {page.kind === 'agenda' && <Agenda sections={Object.values(sections)} results={agendaResults}/>}
    {page.kind === 'opener' && <Opener section={section}/>}
    {page.kind === 'closing' && <Closing/>}
    {Scene && <>
      <Heading section={section.id} label={section.label} title={page.title}/>
      <main className="hl-scene"><Scene step={step} still={quiet}/></main>
    </>}
    {page.kind === 'references' && <>
      <Heading section={section.id} label={section.label} title={step === 0 ? 'Papers and data' : 'Photography'}/>
      <main className="hl-scene"><References key={step} step={step} still={quiet} active={active}/></main>
    </>}
    {page.kind !== 'cover' && <Footer page={page} index={index} active={active}/>}
  </section>;
}

export const hoopsAndLoops = defineDeck({
  id: 'hoops-and-loops', language: 'en', title: 'Hoops and Loops', version: 3,
  description: 'MobileMoE pretraining experiments on hyperparameters, parallelism, architecture and data.',
  size: { width: 1600, height: 900 },
  slides: hoopsPages.map(({ id, title, steps }) => ({ id, title, steps })),
  RenderSlide: Slide,
  transition: hoopsTransition,
  Provider: PhotographsReady,
  handout: { title: 'Speaker notes (Markdown)', href: notesUrl },
  previews: [{ slideId: 'cover' }, { slideId: 'section-hyper' }, { slideId: 'heatmap' }, { slideId: 'gated-attention' }, { slideId: 'ranking' }, { slideId: 'combine' }],
  chapters: [
    { id: 'intro', title: 'Overview', slideId: 'cover' },
    { id: 'hyper', title: 'Hyperparameters', slideId: 'section-hyper' },
    { id: 'infra', title: 'Parallelism', slideId: 'section-infra' },
    { id: 'arch', title: 'Architecture', slideId: 'section-arch' },
    { id: 'data', title: 'Data', slideId: 'section-data' },
    { id: 'results', title: 'Results', slideId: 'section-results' },
    { id: 'refs', title: 'References', slideId: 'references' },
  ],
});
