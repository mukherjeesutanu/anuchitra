import { ArtStyle, baseInk } from '../types';

/**
 * Rabindranath Tagore — the manuscript doodles (from the 1920s: the Purabi and Raktakarabi drafts).
 * Before the paintings came the page: on cream manuscript paper, in iron-gall black-brown ink, the
 * words he struck out were not left as blots but joined up — heavy crossed-out blocks linked by
 * flowing ornamental strokes into chains, interlocking rings and running borders, and the chains
 * grew beaks, eyes and tails and became creatures crawling over the lines of verse. Black masses
 * with white counter shapes inside them, a confident, rhythmic pen line, the odd stroke in red ink.
 *   helices — a solid crossed-out block of ink cut through by a chain of interlocking white rings,
 *             its edges frayed into a scribbled border;
 *   strands — stacks of strike-through pen lines, rocked into a running zig-zag; the arrow head is the
 *             creature's head, a solid black beak with one white eye;
 *   loops   — the single joining pen stroke;
 *   accent  — now and then a crossed-out block in red ink.
 * Drawn from our own reading of the technique; no manuscript, artwork or script is reproduced.
 */
export const rabindranathDoodleStyle: ArtStyle = {
  id: 'rabindranathdoodle',
  label: 'Rabindranath Tagore (doodles)',
  technique: 'Manuscript doodles: iron-gall ink on cream manuscript paper — helices as crossed-out ink blocks cut by chains of interlocking white rings, strands as stacked strike-through lines ending in a beaked creature head, loops as single joining pen strokes, the odd block in red ink.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.26, strandWidth: 2.8, strandThickness: 0.28, arrowWidth: 4.2, coilWidth: 0.9, coilThickness: 0.3, coilFlatness: 5, flatness: 12 },
  paper: { color: [0.95, 0.915, 0.83], grain: 0.35, fibre: 0.25, through: 0.1 },
  art: {
    note: 'the crossings-out that turned into creatures: helices bulge into lobed ornamental masses, strands into beaks and flicking tails, loops into the one pen stroke that joins them all.',
    fit: 0.3,
    ribbon: { smooth: { helix: 7, strand: 3, coil: 3 }, exaggerate: 0.4, face: 'all', gap: 1.1, outline: { helix: { kind: 'scallop', amount: 0.6, lobes: 4 }, strand: { kind: 'flame', amount: 0.9, lobes: 2 }, coil: { kind: 'brush', amount: 0.7, min: 0.4 } }, helixWidth: 5.6, strandWidth: 3.6, coilWidth: 1.0 },
  },
  surfaceGLSL: /* glsl */ `
// a pen line of half-width w (in units of the pattern) at distance d, with the pressure of the hand
float penLine(float d, float w){ return 1.0 - sstep(w, w + 0.06, abs(d)); }
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 paper = vec3(0.95, 0.915, 0.83);
  vec3 ink   = vec3(0.10, 0.07, 0.05);   // iron-gall black-brown
  vec3 red   = vec3(0.66, 0.14, 0.10);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool art = s.run.y > 0.5;
  bool back = !art && s.faceY < 0.0;
  if (abs(s.faceY) < 0.45 && !art) return lin(ink);
  // the hand: a slow wobble in every line
  float wob = 0.12 * (vnoise1(X * 0.7 + s.chain * 3.0 + s.seed) - 0.5);
  float pen = 0.0;          // 1 = ink
  vec3 inkCol = ink;
  if (isHelix > 0.5) {
    // the crossed-out block: solid ink, its edge frayed into a scribble
    float blk = floor(X / 22.0);
    if (hash11(blk * 3.7 + s.chain * 1.9 + s.seed) > 0.86) inkCol = red;
    pen = 1.0;
    // a chain of interlocking white rings down the middle: two staggered sets of rings, overlapping
    float P = 3.4;
    float y = s.across;
    vec2 q1 = vec2((fract(X / P) - 0.5) * P / 1.25, y * 1.05 + wob);
    vec2 q2 = vec2((fract(X / P + 0.5) - 0.5) * P / 1.25, y * 1.05 - wob);
    float r1 = length(q1), r2 = length(q2);
    float ring = max(penLine(r1 - 0.62, 0.10), penLine(r2 - 0.62, 0.10));
    // counters: the eye of each ring stays ink, the ring itself is the white paper left by the pen
    pen = 1.0 - ring;
    // frayed edge: strike-through strokes running past the block's border into the paper
    float edge = sstep(0.80, 0.86, a);
    float strokes = penLine(fract(X * 1.7 + 0.3 * sin(X * 0.4 + s.seed)) - 0.5, 0.18);
    pen = mix(pen, strokes, edge);
  } else if (s.ss > 1.5) {
    // stacked strike-through lines, rocked into a running zig-zag
    float zig = abs(fract(X / 3.2 + hash11(s.chain + s.seed)) - 0.5) * 2.0 - 0.5;
    float u = (s.across + 0.22 * zig + wob) * 2.6;
    pen = penLine(fract(u) - 0.5, 0.17);
    // the outer rule of each strand is drawn twice, harder
    pen = max(pen, sstep(0.84, 0.90, a));
    if (s.arrow > 0.5) {
      // the creature's head: a solid black beak with one white eye and a dark pupil
      pen = 1.0;
      vec2 e = vec2(fract(X / 6.0) - 0.35, s.across * 0.32);
      float r = length(e * vec2(1.0, 1.6)) * 6.0;
      pen = 1.0 - (1.0 - sstep(0.55, 0.65, r));
      pen = max(pen, 1.0 - sstep(0.20, 0.28, r));
    }
  } else {
    // the single joining stroke
    pen = 1.0;
  }
  if (art && isHelix > 0.5) {
    // lobed ornamental masses: the rings follow the lobe, a ring of white dots runs inside the edge
    float dots = penLine(length(vec2(fract(s.run.x * 14.0) - 0.5, (a - 0.72) * 3.0)) - 0.0, 0.22);
    pen = min(pen, 1.0 - dots * sstep(0.6, 0.7, a) * (1.0 - sstep(0.82, 0.86, a)));
  }
  if (back) {
    // the turned-away side: loose single-direction hatching by hand, wavering, the pen lifting now and then
    float u = (X + 0.8 * s.across) * 0.9 + 0.35 * sin(s.across * 3.0 + X * 0.3 + s.seed);
    float lift = step(0.3, vnoise1(floor(u) * 5.1 + s.across * 1.5 + s.chain));
    pen = penLine(fract(u) - 0.5, 0.09 + 0.05 * vnoise1(u * 2.3)) * lift;
    pen = max(pen, sstep(0.86, 0.92, a));
  }
  // iron-gall ink pools darker at the end of each stroke and goes thin and brown where the pen ran dry
  float dry = sstep(0.62, 0.85, fbm2(vec2(X * 0.5, Y * 2.0) + s.seed * 2.3 + s.chain));
  vec3 inkHere = mix(inkCol, mix(inkCol, vec3(0.42, 0.28, 0.16), 0.55), dry);
  vec3 c = mix(paper, inkHere, pen);
  c *= 0.97 + 0.05 * vnoise2(vec2(X * 3.0, Y * 8.0) + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.10, 0.07, 0.05], color2: [0.26, 0.15, 0.08], width: 2.8, widthVar: 0.45, double: 0.25, wobble: 0.8, crease: 1.0, softness: 0.4, frequency: 1.1, breaks: 0.02, dissolve: 0.0, dissolveWidth: 0.8 },
};
