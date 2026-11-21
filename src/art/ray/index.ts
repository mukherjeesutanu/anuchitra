import { ArtStyle, baseInk } from '../types';

/**
 * Satyajit Ray (1921–1992) — the graphic artist: Signet Press jackets, Sandesh illustrations, his own
 * film posters. Black brush and pen on white, a calligraphic line that swells and thins with the
 * pressure of the brush, tone made only by hatching (parallel, then crossed), and at most one flat
 * accent colour — here a printer's vermilion.
 *   helices — a flat vermilion block on the outer face, hatched in black where the face turns away;
 *   strands — white paper, hatched and cross-hatched by depth of shade;
 *   loops   — solid black brush strokes;
 *   backs   — dense cross-hatching.
 * Drawn from our own reading of the style; no artwork, lettering or typeface is reproduced.
 */
export const rayStyle: ArtStyle = {
  id: 'ray',
  label: 'Satyajit Ray',
  technique: 'Brush-and-pen book-jacket graphics: swelling calligraphic black line on white, tone by hatching and cross-hatching, one flat vermilion accent on the helices, solid black loops.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.0, helixThickness: 0.24, strandWidth: 2.7, strandThickness: 0.26, arrowWidth: 4.1, coilWidth: 1.0, coilThickness: 0.3, coilFlatness: 5, flatness: 12 },
  paper: { color: [0.985, 0.975, 0.95], grain: 0.12, fibre: 0, through: 0 },
  art: {
    note: 'the jacket design: helices become single loaded brush strokes, strands taper like the tail of a Bengali letter, loops are drawn in one calligraphic pull of the brush.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 3, coil: 4 }, face: 'all', gap: 1.4, outline: { helix: { kind: 'brush', amount: 0.45 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 1.0, min: 0.3 } }, helixWidth: 3.8, strandWidth: 3.4, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
float hatch(float u, float dark){
  // a pen line whose width grows with darkness; dark = 0 leaves the paper bare
  return 1.0 - sstep(dark * 0.5 - 0.06, dark * 0.5 + 0.06, abs(fract(u) - 0.5));
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  vec3 paper = vec3(0.985, 0.975, 0.95);
  vec3 ink   = vec3(0.06, 0.05, 0.05);
  vec3 red   = vec3(0.82, 0.16, 0.10);
  float L = lambert(s.n) * 0.85 + 0.15 * halfLambert(s.n);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  if (abs(s.faceY) < 0.45) return lin(ink);
  // hatching laid across the ribbon (the pen follows the form), wobbled like a hand-drawn line
  float w = 0.06 * sin(X * 1.7 + Y * 2.0 + s.seed);
  float h1 = hatch(X * 1.15 + Y * 0.45 + w, sstep(0.48, 0.12, L) * 0.7);
  float h2 = hatch(X * 1.15 - Y * 0.8 - w, sstep(0.26, 0.04, L) * 0.6);
  float tone = max(h1, h2);
  vec3 c;
  if (isHelix > 0.5) {
    if (s.faceY >= 0.0) {
      c = red;                                            // the one flat spot colour
      c = mix(c, ink, hatch(X * 1.15 + Y * 0.45 + w, sstep(0.30, 0.05, L) * 0.6));
    } else {
      c = mix(paper, ink, max(tone, hatch(X * 1.15 + Y * 0.45 + w, 0.45)));   // the inside of the coil is in shade
    }
  } else if (s.ss > 1.5) {
    c = mix(paper, ink, tone);
    if (s.faceY < 0.0) c = mix(paper, ink, max(hatch(X * 1.15 + Y * 0.45 + w, 0.55), hatch(X * 1.15 - Y * 0.8, 0.45)));
  } else {
    // loops: one solid brush stroke, with a little dry-brush where the brush lifts
    float dry = sstep(0.70, 0.86, vnoise2(vec2(X * 0.9, Y * 9.0) + s.seed)) * sstep(0.45, 0.95, abs(s.across));
    c = mix(ink, paper, dry * 0.9);
  }
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.05, 0.04, 0.04], color2: [0.05, 0.04, 0.04], width: 3.0, widthVar: 0.75, wobble: 0.2, crease: 1.0, softness: 0.3, frequency: 1.6, breaks: 0.04 },
};
