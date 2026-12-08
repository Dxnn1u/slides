import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import deer from './assets/roe-deer-snow.jpg';
import dawn from './assets/dawn-forest.jpg';
import canopy from './assets/snow-canopy-aerial.jpg';
import ranges from './assets/snow-ranges.jpg';
import branches from './assets/winter-branches.jpg';
import water from './assets/still-water.jpg';
import sunlit from './assets/sunlit-forest.jpg';
import deerFrost from './assets/frost/roe-deer-snow.jpg';
import dawnFrost from './assets/frost/dawn-forest.jpg';
import canopyFrost from './assets/frost/snow-canopy-aerial.jpg';
import rangesFrost from './assets/frost/snow-ranges.jpg';
import branchesFrost from './assets/frost/winter-branches.jpg';
import waterFrost from './assets/frost/still-water.jpg';
import sunlitFrost from './assets/frost/sunlit-forest.jpg';
import { d } from './Primitives';

type Photo = { src: string; frost: string; title: string; credit: string; url: string; position: string; zoom?: number; origin?: string };
const unsplash = (src: string, frost: string, title: string, author: string, slug: string, position = '50% 50%', zoom?: number, origin?: string): Photo =>
  ({ src, frost, title, credit: `${author} / Unsplash`, url: `https://unsplash.com/photos/${slug}`, position, zoom, origin });

export const photographs = {
  deer: unsplash(deer, deerFrost, 'Roe deer in snow', 'Sara Habermacher', 'a-deer-standing-in-the-snow-next-to-a-tree-HjHMB0hMd28', '0% 50%', 1.24, '0% 38%'),
  dawn: unsplash(dawn, dawnFrost, 'Frosted pines at dawn', 'Atle Mo', 'snow-covered-trees-during-daytime-X4PM7DlhaUo', '50% 60%'),
  canopy: unsplash(canopy, canopyFrost, 'Snow forest from above', 'Tomas Eidsvold', 'an-overhead-view-of-a-snow-covered-field-6BcqEpApG3Y'),
  ranges: unsplash(ranges, rangesFrost, 'Snow-covered ranges', 'Jerad Hill', 'a-mountain-range-covered-in-snow-under-a-blue-sky-2XArPdJmFQg', '50% 62%'),
  branches: unsplash(branches, branchesFrost, 'Pines from below', 'Annie Spratt', 'a-group-of-tall-trees-standing-next-to-each-other-6h0qRbvdkv4', '50% 40%'),
  water: unsplash(water, waterFrost, 'Still water, bare trees', 'Roma Kaiuk', 'a-body-of-water-with-trees-around-it-628CViqoclo', '50% 55%'),
  sunlit: unsplash(sunlit, sunlitFrost, 'Low sun in a snow forest', 'green ant', 'brown-trees-surrounded-by-snow-HuEkQxWdoVA', '50% 60%'),
} satisfies Record<string, Photo>;
export type PhotoId = keyof typeof photographs;

// Decode every photograph (and the LaTeX faces) before the first slide, so nothing pops in later.
// Gallery previews never mount this provider.
let preparation: Promise<void> | undefined;
let prepared = false;
const kept: HTMLImageElement[] = [];
function prepare() {
  if (preparation) return preparation;
  const images = Object.values(photographs).flatMap(photo => [photo.src, photo.frost]).map(src => {
    const image = new Image();
    kept.push(image);
    image.src = src;
    return image.decode().catch(() => undefined);
  });
  const faces = ['20px KaTeX_Main', 'italic 20px KaTeX_Math', '20px KaTeX_Size1', '20px KaTeX_Size2', '20px KaTeX_AMS']
    .map(font => document.fonts.load(font, 'ηθσΣ∑x').catch(() => undefined));
  // A background tab may defer decoding; never hold the first slide longer than this.
  const patience = new Promise(resolve => setTimeout(resolve, 2500));
  return preparation = Promise.race([Promise.all([...images, ...faces]), patience]).then(() => { prepared = true; });
}
export function PhotographsReady({ children }: { children: ReactNode; fresh: boolean }) {
  const [ready, setReady] = useState(prepared);
  useEffect(() => {
    let mounted = true;
    void prepare().then(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);
  return ready ? children : <div className="hl-loading" role="status" aria-label="Loading"/>;
}

/** Full-bleed photograph: covers, section openers, closing. */
export function PhotoBackground({ id }: { id: PhotoId }) {
  const photo = photographs[id];
  return <div className="hl-bg hl-bg-photo" data-bg={`photo-${id}`} aria-hidden="true">
    <img src={photo.src} alt="" decoding="sync" style={{ objectPosition: photo.position, transformOrigin: photo.origin, '--zoom': photo.zoom ?? 1 } as CSSProperties}/>
  </div>;
}
/** The same photograph, frosted: the tone of every content page in a section. */
export function FrostBackground({ id }: { id: PhotoId }) {
  return <div className="hl-bg hl-bg-frost" data-bg={`frost-${id}`} aria-hidden="true">
    <img src={photographs[id].frost} alt="" decoding="sync"/>
  </div>;
}

export function Cover() {
  return <div className="hl-cover-copy">
    <h1 className="hl-cover-title hl-wipe" style={d(250)}>Hoops and Loops</h1>
    <p className="hl-cover-sub hl-in" style={d(900)}>MobileMoE-S pretraining experiments</p>
  </div>;
}

export type SectionInfo = { id: string; label: string; question: string; photo: PhotoId; accent: string };
export function Opener({ section }: { section: SectionInfo }) {
  return <div className="hl-opener-copy">
    <h1 className="hl-opener-title hl-track" data-morph={`section-${section.id}`} style={d(120)}>{section.label}</h1>
  </div>;
}

export function Agenda({ sections, results }: { sections: SectionInfo[]; results: Record<string, string> }) {
  return <div className="hl-agenda">
    <h1 className="hl-agenda-title hl-rise" style={d(100)}>Four experimental questions</h1>
    <ol>{sections.filter(s => results[s.id]).map((s, i) => <li key={s.id} className="hl-from-right" style={d(260 + i * 110, { '--accent': s.accent } as CSSProperties)}>
      <div><b data-morph={`section-${s.id}`}>{s.label}</b><p>{s.question}</p></div>
      <em>{results[s.id]}</em>
    </li>)}</ol>
  </div>;
}

export function Closing() {
  return <div className="hl-cover-copy hl-closing-copy">
    <h1 className="hl-cover-title hl-wipe" style={d(250)}>Thank you</h1>
    <p className="hl-cover-sub hl-in" style={d(600)}>Questions &amp; discussion</p>
  </div>;
}
