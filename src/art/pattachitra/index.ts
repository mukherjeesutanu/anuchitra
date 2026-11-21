import { ArtStyle, baseInk } from '../types';

/**
 * Pattachitra — Odisha (Puri, Raghurajpur). Painted on patta: cotton cloth stiffened with tamarind-seed gum
 * and chalk, burnished, painted with mineral and shell colours, then given a thin lacquer coat that leaves a
 * soft sheen and fine crackle. A deep hingula (cinnabar) red ground, haritala yellow ochre, conch-shell white,
 * lamp-black, a little green and blue; the drawing is done last with a very fine black brush line, and every
 * form is edged with ornamental bands of tiny flowers, leaves and creepers.
 *   helices — yellow ochre bodies with tiny red-and-white rosettes, edged by conch-white creeper bands
 *             (a fine black vine with red leaves) between thin black rules;
 *   strands — lamp-black bands set with small white four-petal flowers, ochre rules at the edges;
 *   loops   — sage green with a fine white dot row;
 *   backs   — a deeper red with a single fine ochre line.
 * The lacquer adds a broad soft highlight and faint crackle over everything.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const pattachitraStyle: ArtStyle = {
  id: 'pattachitra',
  label: 'Pattachitra',
  technique: 'Lacquered Odisha cloth painting: deep cinnabar ground, ochre, conch-white and lamp-black forms edged with fine creeper and flower bands, hair-fine black line, soft varnish sheen and crackle.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.26, strandWidth: 3.0, strandThickness: 0.28, arrowWidth: 4.3, coilWidth: 1.2, coilThickness: 0.28, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.55, 0.11, 0.08], grain: 0.35, fibre: 0.3, through: 0.04 },
  art: {
    note: 'the chitrakara\u2019s ornament: helices open into lobed lotus forms, strands into long leaves, and loops are the fine tendrils that fill the spaces between — everything edged with a band of flowers.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 0.8, outline: { helix: { kind: 'scallop', lobes: 7, amount: 0.22 }, strand: { kind: 'petal', amount: 0.7 }, coil: { kind: 'brush', amount: 0.5, min: 0.45 } }, helixWidth: 6.0, strandWidth: 3.8, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 red    = vec3(0.60, 0.12, 0.08);
  vec3 redD   = vec3(0.40, 0.07, 0.05);
  vec3 ochre  = vec3(0.90, 0.66, 0.22);
  vec3 conch  = vec3(0.96, 0.93, 0.84);
  vec3 black  = vec3(0.05, 0.04, 0.04);
  vec3 green  = vec3(0.36, 0.52, 0.40);
  if (abs(s.faceY) < 0.45) return lin(black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  vec3 c;
  if (back) {
    c = redD;
    c = mix(c, ochre, 1.0 - sstep(0.02, 0.05, abs(a - 0.55)));
  } else if (isHelix > 0.5) {
    c = ochre;
    // tiny rosettes: a ring of red dots round a white centre
    vec2 g = vec2(fract(X / 1.5) - 0.5, Y * 0.62 / 1.0);
    g.x *= 1.5;
    float r = length(g);
    c = mix(c, red, (1.0 - sstep(0.04, 0.07, abs(r - 0.22))) * step(a, 0.6));
    c = mix(c, conch, (1.0 - sstep(0.06, 0.09, r)) * step(a, 0.6));
    // creeper band: conch-white between fine black rules, a thin black vine with small red leaves
    float band = sstep(0.62, 0.64, a) * (1.0 - sstep(0.94, 0.96, a));
    float v = 0.79 + 0.08 * sin(X * 3.4 + s.chain);
    float vine = 1.0 - sstep(0.012, 0.03, abs(a - v));
    vec2 lp = vec2(fract(X * 3.4 / 6.2832 + 0.25) - 0.5, (a - 0.79) * 3.0);
    float leaf = 1.0 - sstep(0.14, 0.2, length(lp * vec2(2.2, 1.0)));
    vec3 bc = conch;
    bc = mix(bc, red, leaf);
    bc = mix(bc, black, max(vine, (1.0 - sstep(0.02, 0.05, abs(length(lp * vec2(2.2, 1.0)) - 0.17)))));
    c = mix(c, bc, band);
    float rules = (1.0 - sstep(0.008, 0.02, abs(a - 0.63))) + (1.0 - sstep(0.008, 0.02, abs(a - 0.95)));
    c = mix(c, black, min(rules, 1.0));
  } else if (s.ss > 1.5) {
    c = black;
    vec2 g = vec2(fract(X / 1.3) - 0.5, Y / 1.3);
    float ang = atan(g.y, g.x);
    float r = length(g);
    float petal = 1.0 - sstep(0.0, 0.04, r - (0.12 + 0.12 * abs(cos(ang * 2.0))));
    c = mix(c, conch, petal * step(a, 0.68));
    c = mix(c, red, (1.0 - sstep(0.04, 0.06, r)) * step(a, 0.68));
    c = mix(c, ochre, (1.0 - sstep(0.02, 0.04, abs(a - 0.82))));
    if (s.arrow > 0.5) { c = ochre; c = mix(c, black, 1.0 - sstep(0.02, 0.05, abs(a - 0.6))); }
  } else {
    c = green;
    vec2 g = vec2(fract(X / 0.8) - 0.5, Y * 1.4);
    c = mix(c, conch, 1.0 - sstep(0.12, 0.18, length(g)));
  }
  // chalk-gum ground under the paint and the lacquer coat: faint crackle, warm varnish, a broad soft sheen
  float cr = abs(vnoise2(vec2(X, Y * 2.0) * 1.3 + s.seed * 5.0) - 0.5);
  c = mix(c, c * 0.55, (1.0 - sstep(0.006, 0.02, cr)) * 0.5);
  c *= vec3(1.0, 0.97, 0.88);
  c *= 0.95 + 0.08 * fbm2(vec2(X * 0.5, Y * 2.0) + s.seed);
  vec3 col = lin(c);
  col += lin(vec3(1.0, 0.92, 0.75)) * (0.10 * blinn(s.n, s.v, 18.0) + 0.06 * blinn(s.n, s.v, 4.0));
  return col;
}`,
  ink: { ...baseInk, color: [0.04, 0.03, 0.03], color2: [0.10, 0.04, 0.03], width: 1.3, widthVar: 0.12, wobble: 0.12, crease: 0.6, softness: 0.35, frequency: 1.0 },
};