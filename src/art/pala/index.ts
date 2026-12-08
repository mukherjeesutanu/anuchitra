import { ArtStyle, baseInk } from '../types';

/**
 * Pala manuscript painting (Bengal and Bihar, 10th–12th c.). Small panels painted among the lines of text on
 * palm-leaf folios of Buddhist sutras such as the Prajñāpāramitā, and on their wooden covers. The palette is
 * small and pure — red (vermilion and red lead), yellow orpiment, indigo, malachite green, white and lamp
 * black — laid flat inside a fine dark line, with gentle shading at the edges and red frames around each
 * panel. The leaf itself is a warm straw colour, with long fibres running along it.
 *   helices — vermilion, shaded deeper at the edges, with a yellow ridge;
 *   strands — malachite green, arrowheads indigo;  loops — yellow orpiment;
 *   ground  — palm leaf, fibres running across the picture.
 * Drawn from our own reading of the tradition; no folio or figure is reproduced.
 */
export const palaStyle: ArtStyle = {
  id: 'pala',
  label: 'Pala palm-leaf',
  technique: 'Pala-period palm-leaf manuscript painting: flat vermilion helices with a yellow ridge, malachite strands with indigo arrowheads, orpiment-yellow loops, edges gently shaded, a fine dark line; on a straw-coloured leaf with long fibres.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.0, helixThickness: 0.55, strandWidth: 2.6, strandThickness: 0.5, arrowWidth: 4.0, coilWidth: 1.0, coilThickness: 0.6, flatness: 4 },
  paper: { color: [0.84, 0.72, 0.48], grain: 0.4, fibre: 0.9, through: 0.15 },
  art: {
    note: 'a folio panel: helices become the rounded, gently swaying bodies of the seated figures, strands the long leaves and flames of the surrounding foliage, loops the thin scrolls between them.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 5 }, face: 'all', gap: 1.0, outline: { helix: { kind: 'petal', amount: 0.35 }, strand: { kind: 'flame', amount: 0.8 }, coil: { kind: 'brush', amount: 0.3, min: 0.7 } }, helixWidth: 5.0, strandWidth: 3.2, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec2 W = s.canvas;
  vec3 verm = vec3(0.82, 0.24, 0.12), vermD = vec3(0.58, 0.12, 0.08);
  vec3 orp  = vec3(0.92, 0.74, 0.22), orpD = vec3(0.74, 0.52, 0.14);
  vec3 mal  = vec3(0.30, 0.56, 0.40), malD = vec3(0.16, 0.36, 0.26);
  vec3 ind  = vec3(0.18, 0.24, 0.46), indD = vec3(0.10, 0.13, 0.28);
  float L = halfLambert(s.n);
  bool back = s.faceY < 0.0;
  float sh = clamp(sstep(0.55, 1.0, a) * 0.7 + (1.0 - sstep(0.3, 0.9, L)) * 0.45 + (back ? 0.35 : 0.0), 0.0, 1.0);
  float ridge = (1.0 - sstep(0.06, 0.3, a)) * sstep(0.6, 0.95, L) * (back ? 0.0 : 1.0);
  vec3 c;
  if (abs(s.faceY) < 0.45) c = vermD * 0.8;
  else if (s.ss > 1.5) {
    c = s.arrow > 0.5 ? mix(ind, indD, sh) : mix(mal, malD, sh);
    // fine white dots along the leaf
    if (!back && s.arrow < 0.5) c = mix(c, vec3(0.94, 0.92, 0.84), (1.0 - sstep(0.07, 0.11, length(vec2(fract(X / 0.9) - 0.5, Y / 0.9)))));
  } else if (s.ss > 0.5) {
    c = mix(verm, vermD, sh);
    c = mix(c, orp, ridge * 0.8);
  } else {
    c = mix(orp, orpD, sh);
  }
  // mineral pigment: slightly powdery, flaking where the leaf bends
  c *= 0.93 + 0.1 * vnoise2(W * 9.0 + s.seed);
  float flake = sstep(0.80, 0.84, fbm2(vec2(W.x * 0.25, W.y * 1.2) + s.seed * 6.0));
  c = mix(c, vec3(0.84, 0.72, 0.48), flake * 0.8);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.12, 0.08, 0.06], color2: [0.40, 0.10, 0.06], width: 1.2, widthVar: 0.15, wobble: 0.1, softness: 0.5, opacity: 0.95, frequency: 0.8 },
};
