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
  const main = pages.filter((page) => page.kind !== 'appendix');
  expect(main).toHaveLength(26);
  expect(main.slice(1, 5).map((p) => p.id)).toEqual(['motivation', 'training-question', 'training-step', 'training-map']);
  expect(main[5].id).toBe('optimizer');
  expect(pages.length - main.length).toBe(4);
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
  expect(start).toBe(14 * 60 + 20);
});

it('keeps the cover and chapter photographs free of credits and retains the technical references', () => {
  const noop = () => {};
  const actions = { next: noop, previous: noop, nextSlide: noop, previousSlide: noop, jump: noop, restart: noop };
  for (const slide of semesterReport.slides) {
    const page = pages.find((p) => p.id === slide.id)!;
    const render = (active: boolean) =>
      renderToStaticMarkup(
        createElement(semesterReport.RenderSlide, {
          slide,
          step: slide.steps - 1,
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
    const lab = ['forecast', 'width', 'kernels'].includes(page.id)
      ? 6
      : page.id === 'mixtures'
        ? 7
        : page.scene && !['geometry', 'soap', 'parallel'].includes(page.id)
          ? 8
          : undefined;
    if (lab) expect(html).toContain(`<span class="sr-lab">Lab ${lab}</span>`);
    else expect(html).not.toContain('class="sr-lab"');
    if (page.scene) {
      expect(page.sources?.length, slide.id).toBeGreaterThan(0);
      for (const [, url] of page.sources!) expect(html).toContain(url);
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
        expect(html).toContain('Time per step');
        expect(html).not.toContain('Optimizer Design');
      }
      if (slide.id === 'training-map') {
        expect(html).toContain('Scaling law');
        chapters.forEach(({ title }, index) => {
          expect(html).toContain(`0${index + 1}</tspan><tspan dx="12">${title}</tspan>`);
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
