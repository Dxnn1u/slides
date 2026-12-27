import { initialState, reduce } from '../src/presentation/state';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { chapters, pages, semesterReport } from '../decks/semester-report/deck';
import notes from '../decks/semester-report/SPEAKER_NOTES.md?raw';
import {
  architectures,
  combine,
  dense,
  pct,
  pp,
  predict,
  recipes,
  savings,
  seeds,
  stageOne,
  stageThree,
  stageTwo,
  sweepBatches,
  sweepLrs,
  timings,
  winner,
} from '../decks/semester-report/evidence';

it('keeps the spoken script, click cues and timing in sync with the 26 main slides', () => {
  const main = pages;
  expect(main).toHaveLength(26);
  expect(main.slice(-2).map(page => page.id)).toEqual(['distributed', 'questions']);
  expect(main.slice(1, 5).map((p) => p.id)).toEqual(['motivation', 'training-question', 'training-step', 'training-map']);
  expect(chapters.map(c => c.id)).toEqual(['optimizer', 'schedulers', 'tuning', 'data', 'architecture', 'acceleration']);
  expect(main.slice(7, 14).map(p => p.id)).toEqual(['schedulers', 'schedules', 'tuning', 'joint-sweep', 'weight-decay', 'forecast', 'width']);
  expect(main.slice(18, 21).map(p => p.id)).toEqual(['experts', 'shared', 'ple']);
  expect(main[5].id).toBe('optimizer');

  expect(main.filter((p) => p.kind === 'photo').map((p) => p.id)).toEqual(chapters.map((c) => c.id));
  const sections = notes.split(/^## /m).slice(1, -1);
  const two = (i: number) => String(i).padStart(2, '0');
  const clock = (t: number) => two(Math.floor(t / 60)) + ':' + two(t % 60);
  expect(sections).toHaveLength(main.length);
  let start = 0;
  for (const [index, page] of main.entries()) {
    const section = sections[index];
    expect(section.split('\n')[0]).toBe(
      `${two(index + 1)}　${clock(start)}–${clock(start + page.seconds)}　${page.title}`,
    );
    expect(section.split('**推進**').length, page.id).toBe(page.steps);
    start += page.seconds;
  }
  expect(start).toBe(14 * 60 + 40);
});

it('stops both step and page navigation at Q&A', () => {
  const qa = reduce(semesterReport, initialState(semesterReport), { type: 'jump', id: 'questions' });
  expect(qa.slideId).toBe('questions');
  expect(reduce(semesterReport, qa, { type: 'next' })).toEqual(qa);
  expect(reduce(semesterReport, qa, { type: 'nextSlide' })).toEqual(qa);
});

it('keeps the cover and chapter photographs free of credits and retains the technical references', () => {
  const noop = () => {};
  const actions = { next: noop, previous: noop, nextSlide: noop, previousSlide: noop, jump: noop, restart: noop };
  for (const slide of semesterReport.slides) {
    const page = pages.find((p) => p.id === slide.id)!;
    const render = (active: boolean, step = slide.steps - 1) =>
      renderToStaticMarkup(
        createElement(semesterReport.RenderSlide, {
          slide,
          step,
          actions,
          mode: 'preview',
          active,
          still: true,
          reducedMotion: true,
        }),
      );
    const html = render(true);
    expect(html).toContain('data-still="true"');
    expect(html).not.toContain('NaN');
    const visible = html.replace(/<[^>]+>/g, '');
    expect(visible).not.toMatch(/Lab \d/);
    if (page.id === 'joint-sweep' || page.id === 'screen') expect(visible).not.toMatch(/%|\d+\.\d+|\d+ pp/);
    if (page.id === 'screen') {
      for (let step = 0; step < slide.steps; step++) {
        expect(render(true, step)).not.toMatch(/qa_rc|basic_skills|MMLU|MobileMoE-S/);
      }
    }
    if (page.id === 'parallel') {
      for (let step = 0; step < slide.steps; step++) {
        expect(render(true, step).match(/class="sr-transfer-dot"/g)).toHaveLength(16);
      }
    }
    if (page.id === 'geometry') {
      expect(slide.steps).toBe(12);
      expect(visible).toContain('SOAP');
      const adam = render(true, 1).replace(/<[^>]+>/g, ' ');
      expect(adam).toMatch(/exponential moving\s+averages \(EMAs\)/);
      expect(adam).toContain('gradient EMA builds momentum');
      expect(adam).toContain('EMA of squared gradients');
      expect(render(true, 8)).toContain('Align the axes');
      expect(render(true, 9)).toContain('Scale each direction');
      expect(render(true, 10)).toContain('Return to the original axes');
      for (let step = 0; step < slide.steps; step++) {
        const frame = render(true, step);
        expect(frame).not.toContain('sr-formula');
        const focused = Array.from(frame.matchAll(/data-focused="(true|false)"/g), m => m[1] === 'true');
        expect(focused).toEqual([step === 1, step === 3, step === 5, step >= 7 && step <= 10]);
      }
    }
    if (page.id === 'experts') {
      for (const label of ['× N layers', 'Self-attention', 'LM head']) {
        expect(visible.split(label)).toHaveLength(3);
      }
    }
    if (['joint-sweep', 'schedules', 'ple'].includes(page.id)) expect(slide.steps).toBe(3);
    if (page.id === 'ple') {
      expect(render(true, 0)).toContain('Split by layer');
      expect(render(true, 1)).toContain('Gated token information');
      expect(visible).toMatch(/qa_rc.*basic_skills.*MMLU/);
      for (const score of [combine.dclm.avg, architectures[0].avg, combine.data.avg, combine.ple.avg]) {
        expect(visible).toContain(pct(score));
      }
    }
    if (page.id === 'questions') expect(visible).toBe('Q&amp;AThank you for listening.');
    if (page.scene) {
      expect(page.sources?.length, slide.id).toBeGreaterThan(0);
      expect(html).not.toMatch(/sr-sources|<a /);
      expect(html).toContain('class="sr-page"');
      if (page.id === 'experts' || page.id === 'shared') {
        expect(slide.steps).toBe(1);
        expect(html).toContain('expert 3');
        expect(visible).toContain('Token B');
      }
    } else {
      expect(html).not.toContain('<footer');
      expect(html).not.toContain('<a ');
      expect(html).not.toMatch(/Unsplash/i);
      if (slide.id === 'motivation') {
        expect(html).not.toContain('How to train');
      }
      if (slide.id === 'training-question') {
        expect(html.replace(/<[^>]+>/g, '')).toBe('How to train a good model in fewer steps?');
      }
      if (slide.id === 'training-step') {
        expect(html).toContain('Dataset');
        expect(html).toContain('Time per step');
        expect(html).not.toContain('Optimizer Design');
      }
      if (slide.id === 'training-map') {
        expect(html).toContain('Scaling law');
        chapters.forEach(({ title }, index) => {
          expect(visible.replaceAll('&amp;', '&')).toContain(`0${index + 1}${title}`);
        });
      }
      if (slide.id === 'cover') {
        expect(semesterReport.title).toBe('Semester Report');
        expect(html).toContain('<h1>Semester Report</h1>');
        expect(html).toContain('晨恩 &amp; 晟甫');
      }
    }
    expect(render(false)).not.toContain('<a ');
  }
});

it('counts reused sweep entries once and compares the two 5B training runs separately from DataDecide', () => {
  const freshRuns = [...stageTwo, ...stageThree].filter((point) => !point.reused).length;
  expect(stageOne.flat().length + freshRuns).toBe(winner.runs);
  const bestBatch = (lr: number) => {
    const row = stageOne[sweepLrs.findIndex((n) => n === lr)];
    return sweepBatches[row.indexOf(Math.max(...row))];
  };
  expect(bestBatch(0.002)).toBe(32);
  expect(bestBatch(0.003)).toBe(128);
  expect(pp(stageTwo[1].avg, winner.score.avg)).toBe('+0.428 pp');
  expect(recipes).toHaveLength(25);
  expect(seeds.map((r) => r.first)).toEqual(recipes.slice(0, 5).map((r) => r.lab8));
  expect(seeds[0].mean - seeds[1].mean).toBeCloseTo(0.08, 4);
  expect(pct(combine.ple.avg)).toBe('42.8345%');
  expect(pp(combine.dclm.avg, combine.data.avg)).toBe('+2.738 pp');
  expect(pp(combine.dclm.avg, architectures[0].avg)).toBe('+0.250 pp');
  expect(pp(combine.data.avg, combine.ple.avg)).toBe('+0.532 pp');
});

it('recreates the Lab 6 extrapolation and computes step-time reductions from raw milliseconds', () => {
  expect(dense).toHaveLength(3);
  for (const point of dense) expect(predict(point.parameters)).toBeCloseTo(point.loss, 4);
  expect(predict(750).toFixed(4)).toBe('2.2575');
  expect(timings.map(savings)).toEqual(['14.4', '33.4']);
});
