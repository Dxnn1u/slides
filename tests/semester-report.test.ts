import { initialState, reduce } from '../src/presentation/state';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { appendix, chapters, pages, semesterReport } from '../decks/semester-report/deck';
import notes from '../decks/semester-report/SPEAKER_NOTES.md?raw';
import {
  transferRates, finalists, compileModes, trainingSeconds, extraStartup, secondsSaved, breakEvenBillions,
  architectures,
  mixes, mixSteps, optimizerRuns, soapObservations, soapSource, evalSteps, optimizerSource, scalePairs,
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

it('keeps the spoken script, click cues and timing in sync with the 28 main slides', () => {
  const main = pages;
  expect(main).toHaveLength(28);
  expect(main.slice(-3).map(page => page.title)).toEqual(['Sum Up', 'Next Step', 'Q&A']);
  expect(semesterReport.chapters?.slice(-3).map(c => c.slideId)).toEqual(['takeaways', 'next-step', 'questions']);
  expect(main.slice(1, 5).map(p => p.id)).toEqual(['presenters', 'training-question', 'training-step', 'training-map']);
  expect(chapters.map(c => c.id)).toEqual(['optimizer', 'data', 'architecture', 'acceleration']);
  expect(main.slice(6, 9).map(p => p.id)).toEqual(['optimizer-comparison', 'loss-spikes', 'small-model-tuning']);
  expect(main.slice(10, 17).map(p => p.id)).toEqual(['manual', 'mixtures', 'search', 'penalty', 'waterfall', 'transfer-test', 'screen']);
  expect(main.slice(17, 22).map(p => p.id)).toEqual(['architecture', 'gated-attention', 'ple', 'acceleration', 'parallel']);
  expect(main.reduce((sum,p) => sum + p.steps, 0)).toBe(62);
  expect(appendix).toHaveLength(8);
  expect(new Set([...main,...appendix].map(p=>p.id)).size).toBe(main.length+appendix.length);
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
  expect(start).toBe(16 * 60 + 4);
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
  for (const slide of [...semesterReport.slides, ...appendix]) {
    const page = [...pages,...appendix].find((p) => p.id === slide.id)!;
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
    const inMain = pages.includes(page);
    const position = (inMain ? pages : appendix).indexOf(page) + 1;
    const pageNumber = (inMain ? '' : 'A') + String(position).padStart(2, '0');
    for (let step = 0; step < slide.steps; step++) {
      const frame = render(true, step);
      expect(frame.match(/class="sr-page">[^<]+/g), page.id).toEqual(['class="sr-page">' + pageNumber]);
      expect(frame, page.id).not.toMatch(/<text[^>]*fill="#(?:466578|496373)"|sr-loss-context|<small>/);
    }
    const html = render(true);
    expect(html).toContain('data-still="true"');
    expect(html).not.toContain('NaN');
    const visible = html.replace(/<div class="sr-page">[^<]+<\/div>/, '').replace(/<[^>]+>/g, '');
    expect(visible).not.toMatch(/Lab \d/);
    if (page.id === 'joint-sweep' || page.id === 'screen') expect(visible).not.toMatch(/%|\d+\.\d+|\d+ pp/);
    if (page.id === 'screen') {
      for (let step = 0; step < slide.steps; step++) {
        expect(render(true, step).split('</main>')[0]).not.toMatch(/qa_rc|basic_skills|MMLU|MobileMoE-S/);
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
      expect(adam).toContain('First and second moments');
      expect(render(true, 8)).toContain('Axis alignment');
      expect(render(true, 9)).toContain('Per-axis scaling');
      expect(render(true, 10)).toContain('Original coordinates');
      for (let step = 0; step < slide.steps; step++) {
        const frame = render(true, step);
        expect(frame).not.toContain('sr-formula');
        const focused = Array.from(frame.matchAll(/data-focused="(true|false)"/g), m => m[1] === 'true');
        expect(focused).toEqual([step === 1, step === 3, step === 5, step >= 7 && step <= 10]);
      }
    }
    if (['joint-sweep', 'schedules', 'ple'].includes(page.id)) expect(slide.steps).toBe(3);
    expect(html).not.toContain('sr-loss-insight');
    expect(visible).not.toMatch(/We spent|We carried|We flattened|We usually keep|Both spikes occurred/);
    if (page.id === 'optimizer-comparison') {
      expect(slide.steps).toBe(4);
      expect(notes).toContain(soapSource[1]);
      expect(visible).toContain('SOAP · 1 run');
      expect(html.match(/data-soap-step="\d+"/g)).toEqual(['data-soap-step="400"', 'data-soap-step="763"']);
      for (const {step, tokens, ppl} of soapObservations) {
        expect(step * 131072).toBe(tokens);
        expect(visible).toContain('Step ' + step);
        expect(visible).toContain(String(ppl));
      }
      expect(html.match(/<polyline /g)).toHaveLength(18);
      for (const v of ['140.9', '55.45', '191.5', '83.59', 'log scale']) expect(visible).toContain(v);
      expect(visible).not.toContain('os-2026');
    }
    if (page.id === 'small-model-tuning') {
      for (const key of ['Small-model sweep','LR scaling law','Target-model check','0.001299','0.001061']) expect(visible).toContain(key);
      transferRates.forEach(({run}) => expect(notes).toContain(run));
    }
    if (page.id === 'search') {
      for (const key of ['12 sources', 'DCLM', 'Reddit', 'StarCoder*', '57 code languages', 'One mixture']) expect(visible).toContain(key);
    }
    if (page.id === 'transfer-test') {
      expect(visible).toContain('BPB reduction = Natural − Final');
      expect(visible).toContain('5.90B tokens');
      expect(visible).not.toContain('BPB saved');
      expect(visible).not.toContain('12 sources');
    }
    if (page.id === 'shortlist') {
      for (const key of ['8-source search','31 Dirichlet samples','4 held out','Data supply ≥ 8B tokens','3B tokens']) expect(visible).toContain(key);
      for (const row of finalists) expect(visible).toContain(row.final.toFixed(5));
    }
    if (page.id === 'gated-attention') {
      expect(visible).not.toContain('10B');
      expect(slide.steps).toBe(3);
      for (const value of ['SDPA', 'Sigmoid', '39.564%', '38.707%', '38.605%', '−0.857', '−0.959', '5B tokens'])
        expect(visible).toContain(value);
    }
    if (page.id === 'parallel') {
      for (const key of ['GPU 0','GPU 3','All-to-all: return to GPU 0','42 of 141 GiB']) expect(visible).toContain(key);
      expect(render(true, 0)).toContain('All-reduce gradients');
    }
    if (page.id === 'distributed') {
      for (const key of ['GPU 7','router','gate_up','150 per GPU','17.6 ms','31.1 ms','569.1 ms','−14.4%']) expect(visible).toContain(key);
    }
    if (page.id === 'compile-cost') {
      for (const key of ['103 s','114 s','161 s','1.44%','0.13%','15B','34.9 h']) expect(visible).toContain(key);
      expect(visible).not.toContain('Max-autotune');
    }
    if (page.id === 'loss-spikes') {
      expect(slide.steps).toBe(2);
      const first = render(true, 0);
      expect(first).toContain('2.8669');
      expect(first).not.toContain('Spike at');
      expect(html.match(/<img [^>]*alt="Flock training loss/g)).toHaveLength(3);
      expect(visible).toContain('Spike at 15.57B');
      expect(visible).toContain('Spike at 20.77B');
      expect(visible).toContain('Finished 30B');
    }
    if (page.id === 'next-step') {
      expect(slide.steps).toBe(2);
      const first = render(true, 0);
      expect(first).toContain('Low LR');
      expect(first).not.toContain('Three learning rates, illustrated');
      expect(first + html).not.toMatch(/<image|<img [^>]*alt="Flock|15.57B|spike/i);
      expect(first).not.toContain('Warm start');
      expect(first).toContain('Validation loss curves');
      expect(visible).toContain('Random initialization');
      expect(visible).toContain('GPU-hours to target validation loss');
    }
    if (page.id === 'waterfall') {
      for (const key of ['74%', '18%', '8%', '1.4188', '1.3963', '1.4003']) expect(visible).toContain(key);
    }
    if (page.id === 'ple') {
      expect(render(true, 0)).toContain('Split by layer');
      expect(render(true, 1)).toContain('Gated token information');
      expect(visible).toMatch(/qa_rc.*basic_skills.*MMLU/);
      for (const score of [combine.dclm.avg, architectures[0].avg, combine.data.avg, combine.ple.avg]) {
        expect(visible).toContain(pct(score));
      }
    }
    if (page.id === 'questions') expect(visible).toBe('Q&amp;A');
    if (page.scene) {
      expect(page.sources?.length, slide.id).toBeGreaterThan(0);
      expect(visible).not.toMatch(/\b(KD R5|C2|N12|T03|SCP1|P000|P050|P16|P00|P22|FW2)\b/);
      const citations = page.sources!.filter(([, , author]) => author);
      expect(html.match(/<a /g) ?? []).toHaveLength(citations.length);
      for (const [name, url, author] of page.sources!) {
        if (url.includes('arxiv.org')) expect(author, name).toBeTruthy();
        if (!author) {
          expect(html).not.toContain('href="' + url + '"');
          continue;
        }
        expect(html).toContain('href="' + url + '"');
        expect(visible.replaceAll('&amp;', '&')).toContain(name + ' (' + author + ')');
        expect(notes).toContain(url);
      }

    } else {
      expect(html).not.toContain('<footer');
      if (slide.id === 'presenters') {
        expect(visible).toContain('羅晨恩');
        expect(visible).toContain('RA, Cognition and Science Learning Laboratory');
        expect(visible).toContain('Research Interests: MLSys, Inference Acceleration (SD)');
        expect(visible).toContain('杜晟甫');
        expect(visible).toContain('HPC Team · APAC Runner-Up');
        expect(visible).toContain('Research Interests: AI Infra, Inference Acceleration, HPC');
        const profiles = html.match(/<article>.*?<\/article>/gs) ?? [];
        expect(profiles).toHaveLength(2);
        const paper = 'Ongoing Paper on DL Library Fuzzing (Mirage)';
        const rows = profiles.map(profile =>
          Array.from(profile.matchAll(/<p>(.*?)<\/p>/gs), match => match[1].replace(/<[^>]+>/g, '')),
        );
        expect(rows[0]).toEqual([
          'NYCU CS · Sophomore', paper,
          'RA, Cognition and Science Learning Laboratory', 'Research Interests: MLSys, Inference Acceleration (SD)',
        ]);
        expect(rows[1]).toEqual([
          'NYCU CS · Sophomore', 'HPC Team · APAC Runner-Up', paper,
          'Research Interests: AI Infra, Inference Acceleration, HPC',
        ]);
        expect(visible.match(/NYCU CS · Sophomore/g)).toHaveLength(2);
        expect(html).toContain('href="https://esciedu.lab.nycu.edu.tw/hcshe/?lang=en"');
      } else {
        expect(html).not.toContain('<a ');
      }
      expect(html).not.toMatch(/Unsplash/i);
      if (slide.id === 'motivation') {
        expect(html).not.toContain('How to train');
      }
      if (slide.id === 'training-question') {
        expect(visible).toBe('Where should we spend our compute?');
      }
      if (slide.id === 'training-step') {
        expect(html).toContain('Dataset');
        expect(html).toContain('Time per step');
        expect(html).not.toContain('Optimizer Design');
      }
      if (slide.id === 'takeaways') {
        expect(slide.steps).toBe(chapters.length + 2);
        for (const step of [0, slide.steps - 1]) {
          expect(render(true, step)).not.toContain('data-focus=');
        }
        chapters.forEach(({ takeaway, points }, i) => {
          const frame = render(true, i + 1);
          expect(frame).toContain(takeaway);
          for (const point of points) expect(frame.replaceAll('&amp;', '&')).toContain(point);
          expect(frame.match(/data-focus="true"/g)).toHaveLength(1);
        });
      }
      if (slide.id === 'training-map') {
        expect(visible).toContain('Four decisions in the training loop');
        chapters.forEach(({ title }, index) => {
          expect(visible.replaceAll('&amp;', '&')).toContain(`0${index + 1}${title}`);
        });
      }
      if (slide.id === 'cover') {
        expect(semesterReport.title).toBe('Semester Report');
        expect(html).toContain('<h1>Semester Report</h1>');
        expect(html).toContain('羅晨恩 &amp; 杜晟甫');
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


it('keeps the handcrafted comparator separate and checks the measured sweep and ablations', () => {
  expect(mixSteps.map(s => s.share)).toEqual([74,18,8]);
  expect(mixSteps.reduce((sum,s) => sum+s.gain,0)).toBeCloseTo(mixes.N12-mixes.SCP1, 10);
  expect(mixes.E-mixes.P050).toBeCloseTo(0.0021,4);
  expect(scalePairs.map(([,n,s]) => (n-s).toFixed(4))).toEqual(['0.0146','0.0120','0.0127','0.0107']);
});

it('compares all 18 Lab 5 configurations at the same evaluation steps', () => {
  expect(notes).toContain(optimizerSource[1]);
  expect(new Set(optimizerRuns.map(r => r.id)).size).toBe(18);
  expect(evalSteps).toEqual(Array.from({length: 10}, (_,i) => 80*(i+1)));
  for (const run of optimizerRuns) {
    expect(run.ppl).toHaveLength(evalSteps.length);
    expect(run.ppl.every(v => v > 0)).toBe(true);
  }
  for (const family of ['AdamW', 'Muon + AdamW']) {
    const runs = optimizerRuns.filter(r => r.family === family);
    expect(new Set(runs.map(r => [r.lr, r.schedule].join('/'))).size).toBe(9);
    const scores = runs.map(r => r.ppl.at(-1)!).sort((a,b) => a-b);
    expect([scores[0], scores[4]]).toEqual(family === 'AdamW' ? [140.9, 191.5] : [55.45, 83.59]);
    if (family === 'Muon + AdamW') expect(scores.filter(v => v < 140.9)).toHaveLength(6);
  }
});

it('checks the shortlist ranking and the startup cost against the measured throughput', () => {
  expect(finalists.filter(r => r.proxy === null).map(r => r.label)).toEqual(['Regression pick']);
  const order = [...finalists].sort((a,b) => a.final - b.final);
  expect(order[0].proxy?.toFixed(5)).toBe('1.28207');
  expect(order.at(-1)?.label).toBe('Regression pick');
  expect(extraStartup).toBeCloseTo(277.8);
  expect(secondsSaved(30)).toBeCloseTo(178.43);
  expect(breakEvenBillions).toBeCloseTo(46.71);
  const times = compileModes.map(mode => mode.startup + trainingSeconds(mode, breakEvenBillions));
  expect(times[0]).toBeCloseTo(times[1]);
});
