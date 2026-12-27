import { createRoot } from 'react-dom/client';
import { notAllEqualDeck as deck } from './deck';
import './review.css';

/** Every slide at 1600×900 in order. ?slide=<id>&step=<n> shows one state; ?steps shows every state. Default is the last state, except the overview diagram, shown whole. Print → PDF. */
const inert = { next() {}, previous() {}, nextSlide() {}, previousSlide() {}, jump() {}, restart() {} };
const params = new URLSearchParams(location.search);
function Review() {
  return <main className="me-review" data-deck={deck.id}>{deck.slides.filter(s => !params.get('slide') || s.id === params.get('slide')).flatMap(slide => {
    const steps = params.has('steps') ? Array.from({ length: slide.steps }, (_, i) => i)
      : [params.has('step') ? Math.min(Number(params.get('step')), slide.steps - 1) : slide.id === 'overview' ? 0 : slide.steps - 1];
    return steps.map(step => <div className="me-review-page" key={`${slide.id}-${step}`} id={`${slide.id}-${step}`}>
      <deck.RenderSlide slide={slide} step={step} mode="playback" active={false} still reducedMotion actions={inert}/>
    </div>);
  })}</main>;
}
createRoot(document.getElementById('root')!).render(<Review/>);
