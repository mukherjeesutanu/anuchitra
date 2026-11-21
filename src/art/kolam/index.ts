import { ArtStyle, baseInk } from '../types';

/**
 * Kolam — the threshold drawing of Tamil Nadu (and its kin across India: muggu, rangavalli, rangoli).
 * Every morning the ground before the door is swept and washed with water (once with cow-dung water), and
 * while it is still dark and damp a woman lays out a grid of dots (pulli) with rice flour trickled between
 * thumb and finger, then draws a line — ideally one unbroken line (sikku / kambi kolam) — that loops and
 * weaves around every dot without touching it, turning back on itself at the edge of the grid. The white
 * flour is the whole picture; on festival days a few fields are filled with coloured powder.
 *   helices — a three-row dot grid with the woven line running diagonally between the dots, crossing over
 *             and under, a few diamonds filled with vermilion, turmeric or green powder, a flour border;
 *   strands — a single row of dots, each ringed by a loop that interlocks with its neighbours; arrow heads
 *             filled with red powder inside a flour line;
 *   loops   — a single flour line with dots set alternately either side;
 *   backs   — the same, the flour lying thinner.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const kolamStyle: ArtStyle = {
  id: 'kolam',
  label: 'Kolam',
  technique: 'Rice-flour threshold drawing on dark, damp swept earth: dot grids (pulli) with a white line woven diagonally around every dot, crossing over and under, turning at the edges; interlocking loops on the strands, a few fields of coloured rangoli powder.',
  mesh: 'smooth',
  ribbon: { helixWidth: 4.0, helixThickness: 0.26, strandWidth: 3.0, strandThickness: 0.28, arrowWidth: 4.4, coilWidth: 1.4, coilThickness: 0.3, coilFlatness: 7, flatness: 12 },
  paper: { color: [0.17, 0.16, 0.15], grain: 0.7, fibre: 0.1, through: 0.0 },
  art: {
    note: 'the festival threshold: every helix opens into a lotus-shaped kolam of woven loops on a dot grid, every strand into a pointed chain of ringed dots, every loop into one wandering flour line.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'petal', amount: 0.55 }, strand: { kind: 'taper', amount: 0.8 }, coil: { kind: 'brush', amount: 0.2, min: 0.9 } }, helixWidth: 6.6, strandWidth: 3.6, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
float kL(float d, float w, float aa){ return 1.0 - sstep(w - aa, w + aa, abs(d)); }
// the sikku line: diagonals running between the dots of a unit grid, woven over and under at each crossing
float kSikku(float u, float v, float w, float aa){
  float p = u + v, m = u - v;
  float dp = abs(fract(p) - 0.5) * 0.7071;
  float dm = abs(fract(m) - 0.5) * 0.7071;
  float lp = kL(dp, w, aa), lm = kL(dm, w, aa);
  // which line lies on top at this crossing alternates like a woven mat
  float top = mod(floor(p) + floor(m), 2.0);
  float gapP = 1.0 - sstep(w + 0.03, w + 0.10, dm);   // near the m-line
  float gapM = 1.0 - sstep(w + 0.03, w + 0.10, dp);
  if (top < 0.5) lm *= 1.0 - gapM * lp; else lp *= 1.0 - gapP * lm;
  return max(lp, lm);
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 earth = vec3(0.24, 0.22, 0.18);
  vec3 flour = vec3(0.96, 0.95, 0.91);
  vec3 red   = vec3(0.86, 0.16, 0.12);
  vec3 turm  = vec3(0.98, 0.74, 0.10);
  vec3 green = vec3(0.16, 0.58, 0.30);
  vec3 mag   = vec3(0.86, 0.14, 0.50);
  float L = halfLambert(s.n);
  if (abs(s.faceY) < 0.45) return lin(earth * 0.6);
  float aa = max(0.7 * fwidth(X), 0.015);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.run.y < 0.5 && s.faceY < 0.0;
  // the swept, damp ground: dark and a little uneven
  vec3 c = earth * (0.82 + 0.22 * fbm2(vec2(X * 0.6, Y * 1.8) + s.seed * 2.0)) * (0.82 + 0.25 * L);
  float line = 0.0, dots = 0.0;
  vec3 powder = vec3(0.0); float pw = 0.0;
  if (isHelix > 0.5) {
    // two rows of dots (pulli) on a grid of cell g; the line runs diagonally between them
    float g = 1.3;
    float u = X / g + hash11(s.chain + s.seed) * 7.0, v = Y / g + 0.5;
    float inside = 1.0 - sstep(0.82, 0.86, a);
    vec2 dq = vec2(fract(u + 0.5) - 0.5, fract(v + 0.5) - 0.5) * g;
    float onRow = s.run.y > 0.5 ? 1.0 : step(abs(Y), 0.5 * g + 0.2);
    dots = (1.0 - sstep(0.12 - aa, 0.12 + aa, length(dq))) * inside * onRow;
    line = kSikku(u, v, 0.13 / g, aa / g) * inside * (back ? 0.7 : 1.0);
    // the line turns back along the edge of the grid
    line = max(line, kL(a - 0.91, 0.04, aa / 2.0));
    if (!back) {
      // a few diamonds (the fields round the dots) filled with coloured powder
      vec2 cell = vec2(floor(u + v + 0.5), floor(u - v + 0.5));
      float h = hash12(cell + s.chain * 3.0 + s.seed);
      vec2 cq = vec2(fract(u + v + 0.5) - 0.5, fract(u - v + 0.5) - 0.5);
      float diamond = 1.0 - sstep(0.30, 0.36, max(abs(cq.x), abs(cq.y)));
      float pick = step(0.86, h) * inside;
      float hk = fract(h * 13.7);
      powder = hk < 0.4 ? red : (hk < 0.7 ? turm : (hk < 0.85 ? green : mag));
      pw = pick * diamond * (1.0 - dots);
    }
  } else if (s.ss > 1.5) {
    float g = 1.0;
    float u = X / g + hash11(s.chain * 1.9 + s.seed) * 5.0;
    float id = floor(u + 0.5);
    vec2 q = vec2((u - id) * g, Y);
    dots = 1.0 - sstep(0.11 - aa, 0.11 + aa, length(q));
    {
      // interlocking rings: each dot's loop crosses into its neighbours'
      vec2 q1 = vec2((u - id - 1.0) * g, Y);
      vec2 q0 = vec2((u - id + 1.0) * g, Y);
      float r = 0.68;
      line = max(kL(length(q) - r, 0.11, aa), max(kL(length(q1) - r, 0.11, aa), kL(length(q0) - r, 0.11, aa))) * (back ? 0.7 : 1.0);
      line = max(line, kL(a - 0.92, 0.04, aa / 2.0) * step(0.5, s.arrow));
      if (s.arrow > 0.5) {
        pw = 1.0 - sstep(0.76, 0.80, a);
        powder = red;
      }
    }
  } else {
    line = kL(Y, 0.12, aa);
    float x = X / 1.1 + hash11(s.chain + s.seed);
    float id = floor(x + 0.5);
    float side = mod(id, 2.0) < 1.0 ? 1.0 : -1.0;
    vec2 q = vec2((x - id) * 1.1, Y - side * 0.42);
    dots = 1.0 - sstep(0.09 - aa, 0.09 + aa, length(q));
  }
  // coloured powder: grainy, laid thin
  float pg = 0.75 + 0.25 * vnoise2(vec2(X * 14.0, Y * 14.0) + s.seed);
  c = mix(c, powder * pg, pw * 0.9);
  // rice flour trickled from the fingers: powdery, thinning here and there
  float grit = sstep(0.18, 0.55, vnoise2(vec2(X * 16.0, Y * 16.0) + s.seed * 5.0));
  float thin = 1.0 - 0.35 * sstep(0.6, 0.85, fbm2(vec2(X * 0.9, Y * 3.0) - s.seed));
  float cover = max(line, dots) * (0.55 + 0.45 * grit) * thin;
  c = mix(c, flour, cover);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.93, 0.92, 0.88], color2: [0.86, 0.85, 0.80], width: 1.5, widthVar: 0.2, wobble: 0.3, crease: 0.0, softness: 0.7, frequency: 1.5, breaks: 0.12, dissolve: 0.1, dissolveWidth: 0.6 },
};
