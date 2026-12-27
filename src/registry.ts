import type { DeckDefinition } from './presentation';

export type DeckEntry = {
  id: string;
  title: string;
  load: () => Promise<DeckDefinition>;
  /** Eight surrounding slides; the first slide is kept in the center. */
  coverMosaic?: readonly string[];
};

export const deckEntries: DeckEntry[] = [
  {
    id: 'semester-report', title: 'Semester Report',
    load: () => import('../decks/semester-report/deck').then(module => module.semesterReport),
    coverMosaic: ['optimizer', 'joint-sweep', 'architecture', 'forecast', 'experts', 'data', 'distributed', 'ple'],
  },
  {
    id: 'hoops-and-loops', title: 'Hoops and Loops',
    load: () => import('../decks/Hoops-and-Loops/deck').then(module => module.hoopsAndLoops),
    coverMosaic: ['agenda', 'section-hyper', 'heatmap', 'gated-attention', 'ranking', 'stem', 'combine', 'section-data'],
  },
  {
    id: 'system-is-all-you-need', title: 'System Is All You Need',
    load: () => import('../decks/System-Is-All-You-Need/deck').then(module => module.systemIsAllYouNeed),
    coverMosaic: ['continuous', 'gpu', 'flash-title', 'paging', 'roofline', 'standard', 'kv', 'takeaway'],
  },
  {
    id: 'Not-All-Equal-Tensors-Are-Equal', title: 'Not All Equal Tensors Are Equal',
    load: () => import('../decks/Not-All-Equal-Tensors-Are-Equal/deck').then(module => module.notAllEqualDeck),
  },
  {
    id: 'mirage', title: 'Mirage',
    load: () => import('../decks/Mirage/deck').then(module => module.mirageDeck),
  },
  {
    id: 'titanfuzz', title: 'TitanFuzz',
    load: () => import('../decks/titanfuzz/deck').then(module => module.titanFuzzDeck),
  },
  {
    id: 'backend-workshop', title: 'Backend Workshop',
    load: () => import('../decks/backend-workshop/src/definition').then(module => module.backendWorkshop),
  },
  // The player test fixture is exercised in browser tests, not published in the collection.
  ...(import.meta.env.MODE === 'test' ? [{
    id: 'example', title: 'A different perspective',
    load: () => import('../tests/fixtures/example/deck').then(module => module.exampleDeck),
  }] : []),
];
