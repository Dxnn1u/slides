/*
 * Springs as in WWDC23 "Animate with springs": a perceptual duration and a bounce.
 * stiffness = (2π / duration)², damping ratio = 1 − bounce. The step response is sampled
 * into a CSS linear() easing that runs until the motion has settled (within 0.1%).
 */
export type Spring = { easing: string; ms: number };

export function spring(duration: number, bounce = 0, samples = 56): Spring {
  const omega = 2 * Math.PI / duration;
  const zeta = Math.min(1, Math.max(.05, 1 - bounce));
  const at = (t: number) => {
    if (zeta >= 1) return 1 - Math.exp(-omega * t) * (1 + omega * t);
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
  };
  // Time until the envelope stays within 0.1% of the target.
  let settle = duration;
  if (zeta >= 1) while (Math.exp(-omega * settle) * (1 + omega * settle) > 1e-3) settle += duration / 200;
  else settle = Math.log((1 + zeta / Math.sqrt(1 - zeta * zeta)) / 1e-3) / (zeta * omega);
  const points = Array.from({ length: samples + 1 }, (_, i) => i === samples ? 1 : +at(settle * i / samples).toFixed(4));
  return { easing: `linear(${points.join(', ')})`, ms: Math.round(settle * 1000) };
}

/** Smooth: no bounce, for text and shared elements. Gentle: slower, for photographs. Snappy: small UI. */
export const springs = {
  smooth: spring(.5),
  gentle: spring(.9),
  snappy: spring(.36, .12),
};

/** CSS custom properties so stylesheet entrances use the same curves as the transition. */
export const springVars = Object.fromEntries(Object.entries(springs).flatMap(([name, s]) =>
  [[`--${name}`, s.easing], [`--${name}-ms`, `${s.ms}ms`]]));
