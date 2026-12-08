import { ArtStyle, baseInk } from '../types';

/**
 * Wax crayon on cartridge paper. Crayon is laid in quick back-and-forth scribbles; the wax catches only the
 * tops of the paper's tooth, so white flecks show through everywhere, fewer where the hand pressed harder.
 * Shadows are built by a second scribble in a darker crayon at another angle, on top of the first.
 *   helices — red over orange;  strands — blue over sky blue, arrowheads violet;  loops — green;
 *   contour — a waxy dark outline that skips and doubles where the crayon wobbled.
 * Each scribble keeps one direction over a few residues, then turns, as a child colouring in would.
 */
export const crayonStyle: ArtStyle = {
  id: 'crayon',
  label: 'Wax crayon',
  technique: 'Wax crayon on toothy paper: back-and-forth scribbles that change direction every few residues, paper tooth flecking through the wax, a darker cross-scribble in the shadows; red-orange helices, blue strands with violet arrowheads, green loops, a waxy skipping outline.',
  mesh: 'smooth',
  ribbon: { helixWidth: 2.6, strandWidth: 2.4, arrowWidth: 3.8, coilWidth: 0.9, coilThickness: 0.7 },
  paper: { color: [0.985, 0.975, 0.95], grain: 0.35, fibre: 0.05, through: 0.0 },
  art: {
    note: 'a child’s drawing: helices become fat rounded sausages, strands broad tapering arrows, loops loose wobbly lines.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 1.0, wave: { amp: 0.5, period: 18 }, outline: { helix: { kind: 'petal', amount: 0.25 }, strand: { kind: 'taper', amount: 0.8 }, coil: { kind: 'brush', amount: 0.3, min: 0.7 } }, helixWidth: 5.0, strandWidth: 3.8, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
// one scribble layer in direction 'ang': strokes 'gap' Å apart; inside a stroke the wax catches the paper
// tooth in streaks that run along the stroke. Returns wax coverage 0..1 for the given hand pressure.
float scribble(vec2 W, float ang, float gap, float press, float seed){
  vec2 d = vec2(cos(ang), sin(ang));
  float u = dot(W, vec2(-d.y, d.x)) / gap;
  float v = dot(W, d);
  float k = floor(u);
  float f = abs(fract(u) - 0.5 + 0.15 * (vnoise1(v * 0.9 + k * 7.1 + seed) - 0.5)) * 2.0;
  float band = 1.0 - sstep(0.55 + 0.25 * hash11(k + seed), 0.95, f);
  float tooth = 0.65 * vnoise2(vec2(v * 1.6, u * gap * 9.0) + seed) + 0.35 * vnoise2(vec2(v * 5.0, u * gap * 25.0) - seed);
  return band * sstep(tooth - 0.06, tooth + 0.06, press);
}
vec3 shadeSurface(Surface s){
  vec2 W = s.canvas;
  float L = halfLambert(s.n);
  bool back = s.faceY < 0.0;
  vec3 c1, c2;
  if (s.ss > 1.5) {
    c1 = s.arrow > 0.5 ? vec3(0.56, 0.36, 0.78) : vec3(0.36, 0.62, 0.92);
    c2 = s.arrow > 0.5 ? vec3(0.34, 0.16, 0.56) : vec3(0.12, 0.26, 0.70);
  } else if (s.ss > 0.5) {
    c1 = vec3(0.98, 0.56, 0.16); c2 = vec3(0.84, 0.14, 0.12);
  } else {
    c1 = vec3(0.42, 0.76, 0.30); c2 = vec3(0.16, 0.50, 0.20);
  }
  if (abs(s.faceY) < 0.45) { c1 = c2; c2 = c2 * 0.7; }
  // the scribble turns every few residues, as a hand colouring in would
  float seg = floor(s.t / 5.0);
  float ang1 = hash11(seg * 1.7 + s.chain * 3.3 + s.seed) * 3.1416;
  float ang2 = ang1 + 1.1 + 0.5 * hash11(seg * 2.9 + s.seed);
  float shade = clamp(1.0 - sstep(0.35, 0.95, L) + (back ? 0.35 : 0.0), 0.0, 1.0);
  float cov1 = scribble(W, ang1, 0.42, 0.62 + 0.25 * shade, s.seed + seg);
  // a lighter, even pass underneath so the gaps between strokes are not bare
  float under = sstep(0.5, 0.6, 0.45 + 0.35 * shade + 0.25 * (vnoise2(W * 3.0 + s.seed) - 0.5));
  float cov2 = scribble(W, ang2, 0.36, 0.15 + 0.8 * clamp(shade - 0.2, 0.0, 1.0), s.seed * 1.3 + seg + 5.0);
  vec3 paper = vec3(0.985, 0.975, 0.95);
  vec3 c = mix(paper, mix(paper, c1, 0.55), under);
  c = mix(c, c1, cov1);
  c = mix(c, c2, cov2 * 0.9);
  // waxy sheen on the most lit strokes
  c += vec3(0.05) * cov1 * sstep(0.85, 1.0, L);
  return lin(clamp(c, 0.0, 1.0));
}`,
  ink: { ...baseInk, color: [0.14, 0.12, 0.22], color2: [0.20, 0.10, 0.10], width: 2.6, widthVar: 0.45, breaks: 0.18, double: 0, wobble: 0.6, softness: 0.9, frequency: 1.4, opacity: 0.85, dissolve: 0.35, dissolveWidth: 0.6 },
};
