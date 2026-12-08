import { ArtStyle, baseInk } from '../types';

/**
 * Binary Fold — the ASCII Fold idea (molart's homage to ascii-fold by Maxim Tsenkov) told in binary digits.
 * The same final text pass lays a character grid over the picture, but every cell holds a 0 or a 1: darker
 * cells hold more ones, lighter cells more zeros, drawn once per cell so the digits stay still. The ribbon
 * underneath is a cool printout palette, and the text dissolves into it left to right.
 */
export const binaryFoldStyle: ArtStyle = {
  id: 'binaryfold',
  label: 'Binary Fold',
  technique: 'The protein as a field of 0s and 1s: each character cell holds a digit, more 1s where the ribbon is dark, more 0s where it is light, dissolving left to right into a flat-shaded cartoon. After molart\'s ASCII Fold.',
  mesh: 'smooth',
  ribbon: { coilRadius: 0.5 },
  ascii: { rows: 70, blend: [0.225, 0.775], glyphs: 'binary' },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  vec3 helix  = lin(vec3(0.05, 0.55, 0.42));   // phosphor green
  vec3 strand = lin(vec3(0.16, 0.30, 0.72));   // terminal blue
  vec3 coil   = lin(vec3(0.42, 0.42, 0.50));   // slate
  vec3 base = s.ss > 1.5 ? strand : (s.ss > 0.5 ? helix : coil);
  float d = abs(dot(s.n, normalize(vec3(-0.35, 0.55, 0.75))));
  float lit = 0.25 + 0.75 * d;
  return base * (0.5 + 0.5 * lit) + (vec3(1.0) - base) * 0.28 * d * d * d;
}`,
  ink: { ...baseInk, width: 0.7, color: [0.10, 0.18, 0.20], color2: [0.10, 0.18, 0.20], opacity: 0.45 },
};
