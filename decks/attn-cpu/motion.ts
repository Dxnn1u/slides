import type { TransitionDefinition } from '../../src/presentation/types';
// 換頁動畫取自 Hoops and Loops（ilsao/slides），只把 class 前綴 hl- 換成 ac-。
import { springs } from './springs';

/*
 * Page changes, chosen by how the two pages relate (WWDC24 "Enhance your UI animations and
 * transitions": the motion should say where you are going). The outgoing layer is the live page
 * (retainOutgoing), so nothing is re-rendered and nothing jumps.
 *
 *   flow     next page in the same section: the frosted background stays put, shared elements
 *            travel, the old figure settles back and fades, the new one rises.
 *   dive     section opener → its first page: the camera pushes into the photograph, which
 *            frosts over; the large title collapses into the eyebrow.
 *   surface  the reverse of dive.
 *   curtain  into a new section: a soft-edged wipe uncovers the next photograph, which drifts in.
 *   recede   cover, agenda, closing and references: the old page falls back into depth.
 */

type Kind = 'cover' | 'agenda' | 'opener' | 'content' | 'closing' | 'references';
type Style = 'flow' | 'dive' | 'surface' | 'curtain' | 'recede';

const info = (layer: HTMLElement) => {
  const slide = layer.querySelector<HTMLElement>('.ac-slide');
  return { kind: (slide?.dataset.kind ?? 'content') as Kind, section: slide?.dataset.section ?? '' };
};

function choose(from: ReturnType<typeof info>, to: ReturnType<typeof info>, direction: number): Style {
  const same = from.section === to.section;
  if (from.kind === 'content' && to.kind === 'content' && same) return 'flow';
  if (from.kind === 'opener' && to.kind === 'content' && same) return 'dive';
  if (from.kind === 'content' && to.kind === 'opener' && same) return 'surface';
  if (to.kind === 'opener' || from.kind === 'opener') return 'curtain';
  if (from.kind === 'content' && to.kind === 'content') return 'curtain';
  return 'recede';
}

const sameInk = (a: Element, b: Element) => {
  const x = getComputedStyle(a), y = getComputedStyle(b);
  return a.textContent === b.textContent && x.fontSize === y.fontSize && x.color === y.color && x.fontWeight === y.fontWeight;
};
const cssEntrances = (element: Element) => element.getAnimations().filter(animation => animation instanceof CSSAnimation);

/** Elements marked with the same data-morph key on both pages travel between them. */
function morphs(incoming: HTMLElement, outgoing: HTMLElement, scale: number, lag: number) {
  const animations: Animation[] = [];
  const travelling = new Set<Element>();
  const { easing, ms } = springs.smooth;
  for (const target of incoming.querySelectorAll<HTMLElement>('[data-morph]')) {
    const source = outgoing.querySelector<HTMLElement>(`[data-morph="${CSS.escape(target.dataset.morph!)}"]`);
    if (!source) continue;
    cssEntrances(target).forEach(animation => animation.cancel());
    travelling.add(source);
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dx = (a.left - b.left) / scale, dy = (a.top - b.top) / scale;
    const k = source.textContent === target.textContent ? a.width / Math.max(b.width, .01) : a.height / Math.max(b.height, .01);
    const still = Math.abs(dx) < .75 && Math.abs(dy) < .75 && Math.abs(k - 1) < .01;
    if (still && sameInk(source, target)) {
      animations.push(source.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms, fill: 'both' }));
      continue;
    }
    if (still) {
      animations.push(source.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'both' }));
      animations.push(target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120, easing: 'ease-out', fill: 'both' }));
      continue;
    }
    // transform-origin 0 0: translate(t) scale(s) maps P to t + s·P, so translations are not scaled.
    const from = `translate(${dx}px, ${dy}px) scale(${k})`, to = `translate(${-dx}px, ${-dy}px) scale(${1 / k})`;
    target.style.transformOrigin = source.style.transformOrigin = '0 0';
    animations.push(source.animate([{ transform: 'none' }, { transform: to }], { duration: ms, easing, fill: 'both' }));
    animations.push(source.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * .5, easing: 'ease-in', fill: 'both' }));
    animations.push(target.animate([{ transform: from }, { transform: 'none' }], { duration: ms, easing, fill: 'both' }));
    animations.push(target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * .45, delay: ms * .1, easing: 'ease-out', fill: 'both' }));
  }
  void lag;
  return { animations, travelling };
}

/** Delay the incoming page's CSS entrances while the old page clears. */
function hold(incoming: HTMLElement, lag: number) {
  for (const animation of incoming.getAnimations({ subtree: true })) {
    if (!(animation instanceof CSSAnimation)) continue;
    animation.currentTime = Number(animation.currentTime ?? 0) - lag;
  }
}

/** Fade everything on the old page except the elements that are travelling. */
function leave(root: Element, travelling: Set<Element>, keyframes: (element: Element) => Keyframe[], options: KeyframeAnimationOptions) {
  const animations: Animation[] = [];
  const visit = (element: Element) => {
    if (travelling.has(element) || element.classList.contains('ac-bg')) return;
    if ([...travelling].some(kept => element.contains(kept))) { for (const child of element.children) visit(child); return; }
    animations.push(element.animate(keyframes(element), options));
  };
  for (const child of root.children) visit(child);
  return animations;
}

export const acTransition: TransitionDefinition = {
  name: 'ac-continuity',
  retainOutgoing: true,
  animate({ incoming, outgoing }, direction) {
    const style = choose(info(outgoing), info(incoming), direction);
    const viewport = incoming.querySelector<HTMLElement>('.stage-viewport')!;
    const scale = viewport.getBoundingClientRect().width / viewport.offsetWidth || 1;
    const page = outgoing.querySelector('.ac-slide')!;
    const outBg = outgoing.querySelector<HTMLElement>('.ac-bg'), inBg = incoming.querySelector<HTMLElement>('.ac-bg');
    const animations: Animation[] = [];
    const lag = { flow: 180, dive: 260, surface: 220, curtain: 460, recede: 280 }[style];
    hold(incoming, lag);

    if (style === 'flow' || style === 'dive' || style === 'surface') {
      const travel = morphs(incoming, outgoing, scale, lag);
      animations.push(...travel.animations);
      // The old figure settles back a little as it goes; headings lift away.
      animations.push(...leave(page, travel.travelling, element => element.matches('.ac-scene')
        ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-14 * direction}px) scale(.985)` }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-8 * direction}px)` }],
      { duration: style === 'flow' ? 260 : 220, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'both' }));
      if (style === 'flow' && outBg) animations.push(outBg.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 300, fill: 'both' }));
      if (style === 'dive' && outBg) {
        // Push into the photograph while it frosts over.
        animations.push(outBg.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.14)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'both' }));
      }
      if (style === 'surface' && outBg && inBg) {
        animations.push(outBg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, easing: 'ease-in-out', fill: 'both' }));
        animations.push(inBg.animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: springs.gentle.ms, easing: springs.gentle.easing, fill: 'both' }));
      }
    }

    if (style === 'curtain') {
      // A soft edge sweeps across in the direction of travel and uncovers the next section.
      const gradient = direction > 0
        ? 'linear-gradient(90deg, transparent 0%, transparent 40%, #000 60%, #000 100%)'
        : 'linear-gradient(270deg, transparent 0%, transparent 40%, #000 60%, #000 100%)';
      const frame = (position: string): Keyframe => ({ maskImage: gradient, maskSize: '250% 100%', maskPosition: position, WebkitMaskImage: gradient, WebkitMaskSize: '250% 100%', WebkitMaskPosition: position } as Keyframe);
      animations.push(outgoing.animate([frame(direction > 0 ? '100% 0' : '0% 0'), frame(direction > 0 ? '0% 0' : '100% 0')],
        { duration: 980, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }));
      if (inBg) animations.push(inBg.animate([{ transform: `translateX(${70 * direction}px) scale(1.06)` }, { transform: 'none' }],
        { duration: 1400, easing: springs.gentle.easing, fill: 'both' }));
    }

    if (style === 'recede') {
      animations.push(outgoing.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: `scale(${direction > 0 ? .93 : 1.06})` }],
        { duration: 700, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' }));
      if (inBg) animations.push(inBg.animate([{ transform: `scale(${direction > 0 ? 1.08 : .96})` }, { transform: 'none' }],
        { duration: springs.gentle.ms, easing: springs.gentle.easing, fill: 'both' }));
    }
    return animations;
  },
};
