import { ArtStyle, baseInk } from '../types';

/**
 * Rabindranath Tagore (1861–1941) — the paintings and drawings of his last thirteen years (1928–41).
 * They began in the margins of his manuscripts, where crossed-out words were joined up into running
 * scribbles that turned into beaks, masks and dream-creatures. He painted with coloured inks and
 * whatever came to hand (a rag, a fingertip, the back of a pen), on dark, nearly black grounds or
 * murky background washes, in a few deep inks: red-brown, black, indigo, raw yellow, viridian.
 * The line is dark, rhythmic and scribbled over itself; the forms are loose and expressionist, held
 * as strong silhouettes against the dark.
 *   helices — a deep red-brown ink rubbed on with a rag, glowing raw yellow where it catches the light,
 *             scored by rhythmic black pen scribble, here and there a pair of mask eyes;
 *   strands — viridian smeared with the fingertip, the arrow head in raw yellow;
 *   loops   — raw yellow pen line, scribbled through with black;
 *   behind  — indigo, nearly lost in the inky ground.
 * Drawn from our own reading of the technique; no artwork is reproduced.
 */
export const rabindranathStyle: ArtStyle = {
  id: 'rabindranath',
  label: 'Rabindranath Tagore',
  technique: 'Late Tagore ink painting: red-brown, raw yellow, viridian and indigo inks rubbed on with rag and fingertip, glowing as strong silhouettes on an inky, nearly black ground, scored by a dark, rhythmic, scribbled pen line grown from manuscript crossings-out, with mask eyes in the helices.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.5, helixThickness: 0.32, strandWidth: 3.0, strandThickness: 0.32, arrowWidth: 4.5, coilWidth: 1.5, coilThickness: 0.35, coilFlatness: 5, flatness: 9 },
  paper: { color: [0.14, 0.11, 0.09], grain: 0.9, fibre: 0.3, through: 0.0 },
  art: {
    note: 'the manuscript creatures: helices swell into masks and beaked heads, strands into flicking tongues and claws, loops into the running scribble that joins them — the crossings-out that became figures.',
    fit: 0.3,
    ribbon: { smooth: { helix: 7, strand: 3, coil: 2 }, exaggerate: 0.5, face: 'all', gap: 1.0, outline: { helix: { kind: 'disc', amount: 0.85 }, strand: { kind: 'flame', amount: 0.9 }, coil: { kind: 'brush', amount: 0.8, min: 0.4 } }, helixWidth: 6.0, strandWidth: 3.8, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
// one family of rhythmic scribbled pen strokes: a zig-zag of lines that loops back on itself
float scribble(vec2 p, float ang, float freq, float w, float sd){
  float ca = cos(ang), sa = sin(ang);
  vec2 q = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
  float u = q.y * freq + 0.5 * sin(q.x * 1.1 + sd) + 0.2 * sin(q.x * 2.9 + sd * 2.0) + 2.2 * (fbm2(vec2(q.x * 0.22, q.y * 0.3) + sd * 5.0) - 0.5);
  float lineW = w * (0.5 + 1.0 * vnoise1(q.x * 0.9 + floor(u) * 3.1 + sd));
  // the pen lifts and comes down again: each line is broken into runs
  float on = step(0.35, vnoise1(q.x * 0.6 + floor(u) * 7.3 + sd * 3.0));
  return on * (1.0 - sstep(lineW, lineW + 0.08, abs(fract(u) - 0.5)));
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 redb   = vec3(0.52, 0.20, 0.11);
  vec3 yellow = vec3(0.86, 0.66, 0.20);
  vec3 virid  = vec3(0.10, 0.38, 0.30);
  vec3 indigo = vec3(0.13, 0.15, 0.30);
  vec3 black  = vec3(0.05, 0.04, 0.04);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  float L = halfLambert(s.n);
  float lit = sstep(0.45, 0.95, L);
  bool back = s.faceY < 0.0;
  // rag: the ink is rubbed on unevenly, streaked along the stroke and patchy where the cloth ran dry
  float rag = fbm2(vec2(X * 0.25, Y * 2.2) + s.seed * 1.3 + s.chain);
  float rub = sstep(0.35, 0.75, fbm2(vec2(X * 0.08, Y * 0.5) + s.seed * 3.7));
  vec3 c;
  float scrib = 0.0;
  vec2 p = vec2(X, Y * 1.6);
  if (isHelix > 0.5) {
    c = mix(redb, yellow, lit * (0.35 + 0.6 * rub));
    c = mix(c, redb * 0.55, sstep(0.55, 0.95, a) * 0.8);
    scrib = scribble(p, 0.9, 0.8, 0.10, s.chain + s.seed) * (1.0 - lit * 0.6);
    // mask eyes: some turns of a helix look out of the picture with a pair of ringed eyes
    float P = 9.0;
    float k = floor(X / P + hash11(s.chain * 3.3 + s.seed));
    float u = (fract(X / P + hash11(s.chain * 3.3 + s.seed)) - 0.5) * P;
    float has = step(0.55, hash11(k * 1.7 + s.chain + s.seed)) * step(0.0, s.faceY);
    vec2 e1 = vec2(u - 1.0, Y), e2 = vec2(u + 1.0, Y);
    float r = min(length(e1 * vec2(0.6, 0.9)), length(e2 * vec2(0.6, 0.9)));
    float ring = 1.0 - sstep(0.07, 0.13, abs(r - 0.42));
    float white = 1.0 - sstep(0.30, 0.36, r);
    float pupil = 1.0 - sstep(0.12, 0.17, r);
    c = mix(c, yellow * 1.08, white * has);
    scrib *= 1.0 - white * has;
    c = mix(c, black, max(ring, pupil) * has);
  } else if (s.ss > 1.5) {
    // viridian pushed on with the fingertip: oval smears with faint whorls of the fingerprint
    c = mix(virid * 0.7, virid * 1.15 + vec3(0.04, 0.03, 0.0), lit);
    vec2 g = vec2(X / 1.6, Y / 0.9);
    vec2 cell = floor(g), f = fract(g) - 0.5;
    float h = hash12(cell + s.seed);
    float r = length(f + (vec2(hash12(cell + 3.0), h) - 0.5) * 0.3);
    float print = sstep(0.48, 0.20, r);
    float whorl = 0.5 + 0.5 * sin(r * 55.0 + h * 6.0);
    c = mix(c, c * (0.82 + 0.25 * whorl), print * 0.6);
    c = mix(c, virid * 0.5, sstep(0.7, 1.0, a) * 0.7);
    if (s.arrow > 0.5) c = mix(yellow * 0.9, redb, sstep(0.3, 1.0, a));
    scrib = scribble(p, -0.6, 0.7, 0.09, s.chain * 2.0 + s.seed) * (1.0 - lit * 0.7) * 0.9;
  } else {
    // loops: raw yellow pen line, crossed through with black scribble
    c = mix(yellow * 0.75, yellow, lit);
    scrib = scribble(vec2(X, Y * 3.0), 0.35, 1.0, 0.11, s.chain * 5.0 + s.seed) * 0.85;
  }
  if (back) { c = mix(c * 0.38, indigo * 0.8, 0.45); scrib = max(scrib, scribble(p, 2.2, 0.9, 0.10, s.seed + 9.0) * 0.7); }
  if (abs(s.faceY) < 0.45) return lin(black);
  c *= 0.78 + 0.36 * rag;
  c = mix(c, c * 0.55, (1.0 - rub) * 0.35);
  // a second, crossing family of strokes over the first: the crossings-out written over again
  scrib = max(scrib, scribble(p * 0.8, 2.4, 0.6, 0.08, s.chain * 11.0 + s.seed + 3.0) * 0.8 * (1.0 - lit) * step(0.5, vnoise1(X * 0.12 + s.chain)));
  c = mix(c, black, scrib);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.03, 0.025, 0.02], color2: [0.20, 0.07, 0.04], width: 3.6, widthVar: 0.7, double: 0.6, wobble: 1.4, crease: 1.2, softness: 0.45, frequency: 1.4, breaks: 0.03, dissolve: 0.2, dissolveWidth: 1.5 },
};
