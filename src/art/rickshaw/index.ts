import { ArtStyle, baseInk } from '../types';

/**
 * Bangladeshi rickshaw art — the hand-painted backboards, hoods and panels of the cycle rickshaws of
 * Dhaka and the towns of Bangladesh. Glossy enamel brushed onto tin sheet and plastic: candy pink,
 * rose, parrot green, lemon yellow and sky blue, laid flat but softened with quick painted gradients
 * (a deeper tone blended into a paler one), with a wet white gloss streak on every rounded form.
 * The vocabulary is flowers, leaves, vines and the peacock with its fanned eye-feathers; fewer
 * reflective pieces than the lorry, more paint and more pink.
 *   helices — pink enamel shading from rose at the edges to pale pink at the centre, with a row of
 *             painted five-petalled flowers (white petals, yellow eye);
 *   strands — parrot green blended to lemon at the edges, a vine with paired leaves along it, a
 *             peacock eye-feather at the arrowhead;
 *   loops   — lemon yellow with a painted orange stripe;
 *   backs   — sky blue.
 * In art mode each helix is drawn as a peacock feather with its eye.
 * Drawn from our own reading of the style; no artwork, portrait or film star is reproduced.
 */
export const rickshawStyle: ArtStyle = {
  id: 'rickshaw',
  label: 'Bangladeshi rickshaw art',
  technique: 'Glossy hand-painted enamel on tin: candy-pink helices blended to rose with painted five-petal flowers, parrot-green strands with leaf vines and peacock eye-feathers, lemon loops; soft painted gradients and a wet white gloss streak, navy brush line.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.5, strandWidth: 2.9, strandThickness: 0.5, arrowWidth: 4.3, coilWidth: 1.3, coilThickness: 0.6, coilFlatness: 3, flatness: 5 },
  paper: { color: [0.80, 0.93, 0.90], grain: 0.15, fibre: 0.0, through: 0.0 },
  art: {
    note: 'the backboard painter\'s peacock: every helix opens into a long eye-feather, strands become leaves and loops the curling vine tendrils that join them.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.0, outline: { helix: { kind: 'petal', amount: 1.0 }, strand: { kind: 'petal', amount: 0.8 }, coil: { kind: 'brush', amount: 0.5, min: 0.6 } }, helixWidth: 5.6, strandWidth: 3.6, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 pink = vec3(1.0, 0.62, 0.78), rose = vec3(0.90, 0.16, 0.45), white = vec3(1.0, 0.98, 0.96);
  vec3 green = vec3(0.10, 0.70, 0.30), lemon = vec3(0.98, 0.92, 0.30), leafD = vec3(0.04, 0.42, 0.20);
  vec3 sky = vec3(0.45, 0.72, 0.96), navy = vec3(0.10, 0.12, 0.35), orange = vec3(1.0, 0.50, 0.10);
  vec3 teal = vec3(0.0, 0.55, 0.60), blue = vec3(0.10, 0.25, 0.75), gold = vec3(0.98, 0.78, 0.18);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  bool side = abs(s.faceY) < 0.45;
  bool art = s.run.y > 0.5;
  vec3 c;
  if (back || side) {
    c = mix(sky, blue, sstep(0.2, 1.0, a) * 0.5);
  } else if (isHelix > 0.5 && art) {
    // peacock eye-feather: a fan of green barbs with the eye near the tip end
    float u = s.run.x;
    vec2 q = vec2((u - 0.62) * 2.6, s.across);
    float r = length(q);
    c = mix(green, teal, sstep(0.0, 1.0, a));
    float barbs = 0.5 + 0.5 * sin(atan(s.across, (u - 0.62)) * 26.0);
    c = mix(c, leafD, barbs * 0.35 * sstep(0.5, 0.9, r));
    c = mix(c, gold, 1.0 - sstep(0.62, 0.68, r));
    c = mix(c, teal, 1.0 - sstep(0.46, 0.52, r));
    c = mix(c, blue, 1.0 - sstep(0.30, 0.36, r));
    c = mix(c, navy, 1.0 - sstep(0.14, 0.20, r));
    c = mix(c, rose, sstep(0.86, 0.95, a));
  } else if (isHelix > 0.5) {
    // painted gradient: rose at the edges blended into pale pink at the middle
    c = mix(pink, rose, sstep(0.25, 1.0, a));
    float P = 2.6;
    vec2 q = vec2((fract(X / P + hash11(s.chain + s.seed)) - 0.5) * P, Y);
    float r = length(q), th = atan(q.y, q.x);
    float petal = 0.72 * (0.62 + 0.38 * abs(cos(th * 2.5)));
    float inP = 1.0 - sstep(petal - 0.05, petal + 0.02, r);
    vec3 pc = mix(white, pink, sstep(0.1, petal, r) * 0.6);     // petals blended white to pink
    c = mix(c, pc, inP);
    c = mix(c, gold, 1.0 - sstep(0.16, 0.22, r));
    c = mix(c, orange, 1.0 - sstep(0.05, 0.10, r));
    // small green leaves between flowers
    vec2 lq = vec2((fract(X / P + hash11(s.chain + s.seed) + 0.5) - 0.5) * P * 1.6, abs(Y) - 0.55);
    float leaf = 1.0 - sstep(0.18, 0.24, length(vec2(lq.x * 0.55, lq.y * 1.4)));
    c = mix(c, green, leaf * (1.0 - inP));
  } else if (s.ss > 1.5) {
    c = mix(green, lemon, sstep(0.45, 1.0, a) * 0.7);
    // vine with paired leaves
    float stem = 1.0 - sstep(0.04, 0.09, abs(Y - 0.18 * sin(X * 2.0)));
    c = mix(c, leafD, stem);
    float P = 1.4;
    float u = (fract(X / P) - 0.5) * P;
    float side2 = sign(sin(floor(X / P) * 3.14159 + 0.5));
    vec2 lq = vec2(u, Y - side2 * 0.45);
    float leaf = 1.0 - sstep(0.22, 0.28, length(vec2(lq.x * 0.9, lq.y * 1.8)));
    c = mix(c, leafD, leaf);
    if (s.arrow > 0.5) {
      float r = length(vec2(s.across * 1.2, (fract(X / 2.5) - 0.5) * 1.8));
      c = mix(c, gold, 1.0 - sstep(0.62, 0.68, r));
      c = mix(c, teal, 1.0 - sstep(0.46, 0.52, r));
      c = mix(c, blue, 1.0 - sstep(0.30, 0.36, r));
      c = mix(c, navy, 1.0 - sstep(0.14, 0.20, r));
    }
  } else {
    c = mix(lemon, vec3(1.0, 0.80, 0.25), a);
    c = mix(c, orange, 1.0 - sstep(0.12, 0.25, a));
  }
  // glossy enamel: soft body light and a wet white streak along each rounded form
  float L = halfLambert(s.n);
  c *= 0.82 + 0.25 * L;
  float sp = blinn(s.n, s.v, 30.0);
  c = mix(c, white, sstep(0.35, 0.7, sp) * 0.85);
  c += vec3(0.10) * pow(1.0 - max(dot(s.n, s.v), 0.0), 3.0);
  return lin(min(c, vec3(1.0)));
}`,
  ink: { ...baseInk, color: [0.10, 0.10, 0.30], color2: [0.45, 0.06, 0.25], width: 2.4, widthVar: 0.3, wobble: 0.25, crease: 0.9, softness: 0.5, frequency: 0.8 },
};
