import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import causeway from './assets/causeway.jpg';
import fogCoast from './assets/fog-coast.jpg';
import basaltPools from './assets/basalt-pools.jpg';
import surf from './assets/surf.jpg';
import cliffs from './assets/cliffs.jpg';
import headland from './assets/headland.jpg';
import causewayFrost from './assets/frost/causeway.jpg';
import fogCoastFrost from './assets/frost/fog-coast.jpg';
import basaltPoolsFrost from './assets/frost/basalt-pools.jpg';
import surfFrost from './assets/frost/surf.jpg';
import cliffsFrost from './assets/frost/cliffs.jpg';
import headlandFrost from './assets/frost/headland.jpg';
import { d } from './Primitives';

/* 每一節一張照片：開頭頁全幅、內容頁用同一張的霧化版當底色（Hoops and Loops 的做法）。
   全部來自 Unsplash（Unsplash License），assets/ 為 2400×1350 裁切，assets/frost/ 為 96px 小圖。 */
type Photo = { src: string; frost: string; title: string; credit: string; url: string; position?: string };
const unsplash = (src: string, frost: string, title: string, author: string, slug: string, position?: string): Photo =>
  ({ src, frost, title, credit: `${author} / Unsplash`, url: `https://unsplash.com/photos/${slug}`, position });

export const photographs = {
  causeway: unsplash(causeway, causewayFrost, 'Basalt columns by the sea', 'Jerry Wei', 'hexagonal-basalt-columns-by-the-ocean-under-a-blue-sky-BULapwQLvTk'),
  fog: unsplash(fogCoast, fogCoastFrost, 'Rocky coastline in fog', 'Brandon Griggs', 'rocky-coastline-meets-the-foggy-ocean-b1AJ-azoRk0'),
  pools: unsplash(basaltPools, basaltPoolsFrost, 'Basalt columns with water pools', 'Adrien Olichon', 'hexagonal-basalt-columns-with-water-pools-IuXpGuPErns'),
  surf: unsplash(surf, surfFrost, 'Waves meeting a sandy beach', 'Mario Gogh', 'aerial-view-of-ocean-waves-meeting-a-sandy-beach-ubUyDjJ5208'),
  cliffs: unsplash(cliffs, cliffsFrost, 'Misty cliffs and sea stacks', 'paws_and_prints', 'misty-cliffs-overlooking-a-rough-ocean-with-sea-stacks-Ung6koUxq8k'),
  headland: unsplash(headland, headlandFrost, 'Headland from above', 'Pat Whelen', 'aerial-view-of-ocean-waves-gWfpmH0H2bM'),
} satisfies Record<string, Photo>;
export type PhotoId = keyof typeof photographs;

// 第一頁出現前先把所有照片與 KaTeX 字型解碼，之後換頁不會跳。圖庫預覽不會掛這個 provider。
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
  const faces = ['20px KaTeX_Main', 'italic 20px KaTeX_Math', '20px KaTeX_Size1']
    .map(font => document.fonts.load(font, 'xmΣ').catch(() => undefined));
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
  return ready ? children : <div className="ac-loading" role="status" aria-label="載入中"/>;
}

export function PhotoBackground({ id }: { id: PhotoId }) {
  const photo: Photo = photographs[id];
  return <div className="ac-bg ac-bg-photo" data-bg={`photo-${id}`} aria-hidden="true">
    <img src={photo.src} alt="" decoding="sync" style={{ objectPosition: photo.position ?? '50% 50%' }}/>
  </div>;
}
export function FrostBackground({ id }: { id: PhotoId }) {
  return <div className="ac-bg ac-bg-frost" data-bg={`frost-${id}`} aria-hidden="true">
    <img src={photographs[id].frost} alt="" decoding="sync"/>
  </div>;
}

export function Cover() {
  return <div className="ac-cover-copy">
    <p className="ac-cover-kicker ac-in" style={d(150)}>讀書會 · 進度報告</p>
    <h1 className="ac-cover-title ac-wipe" style={d(250)}>Attention on<br/>a CPU cluster</h1>
    <p className="ac-cover-sub ac-in" style={d(900)}>用 OpenMP 與 MPI 平行化 attention，加速會停在哪裡？</p>
    <p className="ac-cover-author ac-in" style={d(1100)}>Benson Tu</p>
  </div>;
}

export type SectionInfo = { id: string; label: string; question: string; photo: PhotoId; accent: string };
export function Opener({ section }: { section: SectionInfo }) {
  return <div className="ac-opener-copy">
    <h1 className="ac-opener-title ac-track" data-morph={`section-${section.id}`} style={d(120)}>{section.label}</h1>
    {section.question && <p className="ac-opener-question ac-in" style={d(700)}>{section.question}</p>}
  </div>;
}

export function Agenda({ sections, results }: { sections: SectionInfo[]; results: Record<string, string> }) {
  return <div className="ac-agenda">
    <h1 className="ac-agenda-title ac-rise" style={d(100)}>這次想回答的問題</h1>
    <ol>{sections.filter(s => results[s.id]).map((s, i) => <li key={s.id} className="ac-from-right" style={d(260 + i * 110, { '--accent': s.accent } as CSSProperties)}>
      <div><b data-morph={`section-${s.id}`}>{s.label}</b><p>{s.question}</p></div>
      <em>{results[s.id]}</em>
    </li>)}</ol>
  </div>;
}

export function Closing() {
  return <div className="ac-cover-copy">
    <h1 className="ac-cover-title ac-closing-title ac-wipe" style={d(250)}>謝謝</h1>
    <p className="ac-cover-sub ac-in" style={d(600)}>問題與討論</p>
  </div>;
}

export function PhotoCredits() {
  return <div className="ac-photo-refs">
    {Object.values(photographs).map((p: Photo, i) => <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className="ac-scale" style={d(120 + i * 70)}>
      <img src={p.src} alt=""/>
      <b>{p.title}</b><span>{p.credit}</span>
    </a>)}
    <p className="ac-photo-license">照片皆依 Unsplash License 使用。</p>
  </div>;
}
