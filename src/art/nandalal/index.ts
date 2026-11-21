import { ArtStyle, baseInk } from '../types';

/**
 * Nandalal Bose (1882–1966) — the Haripura posters (1938) and the Santiniketan mural tradition.
 * Tempera in Indian red, yellow ochre, green earth and a dull indigo on coarse handmade paper whose
 * fibres show through the paint; colour laid in two flat layers (a body tone and a deeper tone where
 * the form turns), never blended. A free, quick brown-black brush contour that thickens, thins and
 * skips, with dry-brush edges.
 *   helices — Indian red, the turned-away face in a deeper burnt sienna;
 *   strands — green earth (terre verte), deepened along the edge;
 *   loops   — yellow ochre with a brown inner line.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const nandalalStyle: ArtStyle = {
  id: 'nandalal',
  label: 'Nandalal Bose',
  technique: 'Haripura-poster tempera on fibrous handmade paper: Indian-red helices, green-earth strands, ochre loops, two flat tones per form, quick brown-black brush contour with dry, skipping edges.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.3, strandWidth: 2.9, strandThickness: 0.32, arrowWidth: 4.2, coilWidth: 1.3, coilThickness: 0.35, coilFlatness: 5, flatness: 9 },
  paper: { color: [0.90, 0.84, 0.70], grain: 0.85, fibre: 0.9, through: 0.4 },
  art: {
    note: 'the poster brush: each helix is a single broad stroke, each strand a stroke laid down and lifted, each loop a short quick line — form stated in as few strokes as the brush allows.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.0, outline: { helix: { kind: 'brush', amount: 0.35 }, strand: { kind: 'brush', amount: 0.8 }, coil: { kind: 'brush', amount: 0.7, min: 0.35 } }, helixWidth: 4.6, strandWidth: 3.8, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  vec3 red    = vec3(0.70, 0.27, 0.17), redD   = vec3(0.46, 0.17, 0.11);
  vec3 green  = vec3(0.45, 0.55, 0.38), greenD = vec3(0.28, 0.36, 0.26);
  vec3 ochre  = vec3(0.82, 0.62, 0.28), ochreD = vec3(0.60, 0.42, 0.18);
  vec3 brown  = vec3(0.24, 0.15, 0.09);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  float L = halfLambert(s.n);
  // two flat tempera layers: the body tone and a deeper one where the form turns away; the boundary is
  // a brushed edge, not a gradient
  float edge = 0.48 + 0.08 * (fbm2(vec2(X * 0.5, Y * 2.0) + s.seed) - 0.5);
  float shade = 1.0 - step(edge, L);
  if (s.faceY < -0.45) shade = 1.0;
  vec3 c;
  if (isHelix > 0.5) {
    c = mix(red, redD, shade);
  } else if (s.ss > 1.5) {
    c = mix(green, greenD, max(shade, 0.7 * sstep(0.70, 0.85, abs(s.across))));
  } else {
    c = mix(ochre, ochreD, shade);
    c = mix(c, brown, (1.0 - sstep(0.10, 0.18, abs(s.across))) * 0.55);
  }
  if (abs(s.faceY) < 0.45) c = brown;
  // tempera: the brush leaves streaks along its direction and lets the paper tooth through on the lit side
  float brush = fbm2(vec2(X * 0.35 + s.seed, Y * 4.5));
  c *= 0.90 + 0.18 * brush;
  float tooth = sstep(0.72, 0.92, vnoise2(vec2(X * 0.8, Y * 6.0) + s.seed * 3.0)) * (1.0 - shade);
  c = mix(c, vec3(0.90, 0.84, 0.70), tooth * 0.18);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.20, 0.12, 0.07], color2: [0.10, 0.07, 0.05], width: 2.6, widthVar: 0.55, wobble: 0.7, crease: 0.8, softness: 0.5, frequency: 1.1, breaks: 0.10, dissolve: 0.25, dissolveWidth: 1.6 },
};
