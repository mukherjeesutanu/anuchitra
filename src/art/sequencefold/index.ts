import { ArtStyle, baseInk } from '../types';

/**
 * Sequence Fold — the ASCII Fold idea written in the protein's own sequence. The final text pass lays a
 * character grid over the picture and fills each cell with the one-letter code of the residue the picture
 * shows there (A, C, D … Y for amino acids; A, C, G, T, U for nucleotides; X for anything else), coloured
 * by secondary structure. The letters are tied to the residues, so they follow the chain as it turns.
 */
export const sequenceFoldStyle: ArtStyle = {
  id: 'sequencefold',
  label: 'Sequence Fold',
  technique: 'The protein written in its own sequence: each character cell shows the one-letter code of the residue beneath it (red helices, blue strands, gold loops), dissolving left to right into a flat-shaded cartoon. After molart\'s ASCII Fold.',
  mesh: 'smooth',
  ribbon: { coilRadius: 0.7 },
  ascii: { rows: 56, blend: [0.225, 0.775], glyphs: 'sequence' },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  vec3 helix  = lin(vec3(0.80, 0.20, 0.20));
  vec3 strand = lin(vec3(0.14, 0.36, 0.70));
  vec3 coil   = lin(vec3(0.78, 0.56, 0.08));
  vec3 base = s.ss > 1.5 ? strand : (s.ss > 0.5 ? helix : coil);
  float d = abs(dot(s.n, normalize(vec3(-0.35, 0.55, 0.75))));
  float lit = 0.25 + 0.75 * d;
  return base * (0.5 + 0.5 * lit) + (vec3(1.0) - base) * 0.28 * d * d * d;
}`,
  ink: { ...baseInk, width: 0.7, color: [0.25, 0.16, 0.12], color2: [0.25, 0.16, 0.12], opacity: 0.45 },
};
