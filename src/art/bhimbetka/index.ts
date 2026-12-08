import { ArtStyle, baseInk } from '../types';

/**
 * Bhimbetka rock shelters (Madhya Pradesh; paintings from the Mesolithic into historic times). Pigment —
 * red and brown haematite ochre, white kaolin, a little green — was ground, mixed with water or fat and laid
 * with a fibre brush or a finger on the sandstone walls and ceilings. Animals and people are drawn in
 * outline and filled with "x-ray" geometric infill: parallel lines, cross-hatching, chevrons, dots; the
 * oldest layers are solid silhouettes. Millennia of seepage and lichen have faded the paint into the rock.
 *   helices — red ochre outline filled with cross-hatched x-ray infill;
 *   strands — solid red-brown silhouettes, arrowheads white kaolin;
 *   loops   — a thin finger-drawn ochre line;  ground — buff sandstone, the paint sinking into its grain.
 * Drawn from our own reading of the tradition; no painting or figure is reproduced.
 */
export const bhimbetkaStyle: ArtStyle = {
  id: 'bhimbetka',
  label: 'Bhimbetka rock art',
  technique: 'Prehistoric rock painting on sandstone: red-ochre helices outlined and filled with x-ray cross-hatching, solid haematite strands with kaolin-white arrowheads, finger-drawn ochre loops; the paint thin, faded and sunk into the grain of the rock.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.0, helixThickness: 0.5, strandWidth: 2.6, strandThickness: 0.5, arrowWidth: 4.0, coilWidth: 0.7, coilThickness: 0.5, flatness: 4 },
  paper: { color: [0.74, 0.62, 0.48], grain: 0.95, fibre: 0.05, through: 0.35 },
  art: {
    note: 'the shelter wall: helices become the swollen bodies of hunted animals filled with x-ray hatching, strands the lean silhouettes of running figures and spears, loops the single lines of bows and paths.',
    fit: 0.35,
    stretch: 0.95,
    ribbon: { smooth: { helix: 9, strand: 4, coil: 4 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'petal', amount: 0.45 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 0.3, min: 0.5 } }, helixWidth: 5.6, strandWidth: 2.4, coilWidth: 0.6 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec2 W = s.canvas;
  vec3 rock  = vec3(0.74, 0.62, 0.48);
  vec3 ochre = vec3(0.62, 0.20, 0.10), haem = vec3(0.46, 0.15, 0.09), kaolin = vec3(0.93, 0.89, 0.80);
  vec3 c = rock;
  float paint = 0.0;
  vec3 pig = ochre;
  if (s.ss > 1.5) {
    pig = s.arrow > 0.5 ? kaolin : haem;
    paint = 1.0;
  } else if (s.ss > 0.5) {
    // outline band, then x-ray infill: two families of hatching across the body
    float rim = sstep(0.70, 0.80, a);
    float h1 = 1.0 - sstep(0.10, 0.16, abs(fract((X * 0.9 + Y * 0.9) * 0.9) - 0.5));
    float h2 = 1.0 - sstep(0.10, 0.16, abs(fract((X * 0.9 - Y * 0.9) * 0.9) - 0.5));
    float spine = 1.0 - sstep(0.05, 0.10, abs(Y) / 3.0);
    paint = max(rim, max(max(h1, h2) * 0.95, spine));
    if (s.faceY < 0.0) paint = max(rim, 0.55);
  } else {
    paint = 1.0;
  }
  if (abs(s.faceY) < 0.45) { paint = 1.0; pig = haem; }
  // the paint sinks into the rock: grainy, uneven, faded in patches
  float grain = vnoise2(W * 6.0 + s.seed) * 0.6 + vnoise2(W * 19.0 - s.seed) * 0.4;
  float fade = fbm2(W * 0.09 + s.seed * 5.0);
  float keep = paint * (0.55 + 0.45 * sstep(0.25, 0.7, grain)) * (1.0 - 0.6 * sstep(0.5, 0.85, fade));
  c = mix(rock, pig, clamp(keep, 0.0, 1.0) * 0.92);
  // weathering: darker streaks of seepage and pale lichen spots over everything
  float seep = vnoise2(vec2(W.x * 0.8, W.y * 0.05) + s.seed * 2.0);
  c *= 0.88 + 0.16 * seep;
  float lichen = sstep(0.78, 0.86, vnoise2(W * 0.9 + s.seed * 13.0));
  c = mix(c, vec3(0.80, 0.78, 0.70), lichen * 0.35);
  c *= 0.92 + 0.10 * halfLambert(s.n);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.50, 0.17, 0.09], color2: [0.40, 0.14, 0.08], width: 1.8, widthVar: 0.5, breaks: 0.25, wobble: 0.5, softness: 1.0, frequency: 0.8, opacity: 0.75, dissolve: 0.5, dissolveWidth: 1.2 },
};
