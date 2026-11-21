import { ArtStyle, baseInk } from '../types';

/**
 * Jamini Roy (1887–1972) — Bengal folk modernism after the Kalighat pat and the village patua scrolls.
 * Tempera in a few earth pigments (vermilion / brick red, yellow ochre, indigo, lamp-black, chalk white)
 * laid flat on a cream lime-washed ground, no modelling at all. Forms are held by a heavy, fluid
 * brush outline of even weight. Decoration is rhythmic and sparse: rows of white dots along borders,
 * bands of parallel stripes like a sari border, small leaf and fish-eye roundels.
 *   helices — vermilion with a cream border band set with a row of dots, and black stripe bands;
 *   strands — yellow ochre with parallel black stripes along the length and a dotted spine;
 *   loops   — indigo, broken by ochre beads.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const jaminiRoyStyle: ArtStyle = {
  id: 'jaminiroy',
  label: 'Jamini Roy',
  technique: 'Flat earth tempera on a cream lime-wash ground: vermilion helices with dotted cream borders, ochre strands with black stripes, indigo loops with ochre beads; heavy even brush outline, no shading.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.28, strandWidth: 3.0, strandThickness: 0.3, arrowWidth: 4.4, coilWidth: 1.5, coilThickness: 0.3, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.93, 0.86, 0.71], grain: 0.55, fibre: 0.35, through: 0.12 },
  art: {
    note: 'the patua line: every helix closes into an almond — the long eye of his faces — every strand is a tapering leaf, every loop one round, unhurried brush curve.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'petal', amount: 1.0 }, strand: { kind: 'taper', amount: 0.8 }, coil: { kind: 'brush', amount: 0.6, min: 0.5 } }, helixWidth: 6.0, strandWidth: 3.8, coilWidth: 1.4 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 vermilion = vec3(0.78, 0.22, 0.12);
  vec3 brick     = vec3(0.58, 0.18, 0.10);
  vec3 ochre     = vec3(0.86, 0.62, 0.20);
  vec3 indigo    = vec3(0.16, 0.20, 0.36);
  vec3 black     = vec3(0.09, 0.07, 0.06);
  vec3 cream     = vec3(0.95, 0.90, 0.78);
  vec3 leaf      = vec3(0.30, 0.42, 0.24);
  // the thin side of a ribbon is the brick undertone of the same pigment
  if (abs(s.faceY) < 0.45) return lin(s.ss > 0.5 && s.ss < 1.5 ? brick : black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  vec3 c;
  if (isHelix > 0.5) {
    // vermilion body; a cream border band on each edge carrying a row of black dots
    c = back ? brick : vermilion;
    float band = sstep(0.62, 0.66, a);
    vec2 d = vec2(fract(X / 1.1) - 0.5, (a - 0.80) * 2.4);
    float dot_ = 1.0 - sstep(0.16, 0.22, length(d));
    c = mix(c, cream, band);
    c = mix(c, black, band * dot_);
    // every few turns a block of three black stripes across the ribbon, like the border of a sari
    float k = fract(X / 7.5 + hash11(s.chain + s.seed));
    float stripes = step(k, 0.16) * step(0.55, hash11(floor(X / 7.5 + hash11(s.chain + s.seed)) * 2.3 + s.chain)) * (1.0 - sstep(0.18, 0.26, abs(fract(k * 18.75) - 0.5)));
    c = mix(c, black, stripes * (1.0 - band));
    // a single white dot rosette in the middle of some panels
    vec2 r = vec2((fract(X / 7.5 + hash11(s.chain + s.seed)) - 0.58) * 7.5, Y);
    float ring = length(r);
    float ros = (1.0 - sstep(0.30, 0.36, ring)) * step(0.7, hash11(floor(X / 7.5) + s.chain * 3.1));
    c = mix(c, cream, ros * (1.0 - band));
    c = mix(c, black, (1.0 - sstep(0.09, 0.13, ring)) * ros);
  } else if (s.ss > 1.5) {
    // ochre strands with parallel black stripes along their length and a dotted spine
    c = back ? mix(ochre, brick, 0.45) : ochre;
    float st = 1.0 - sstep(0.0, 0.05, abs(a - 0.62) - 0.06);
    c = mix(c, black, st);
    vec2 d = vec2(fract(X / 1.2) - 0.5, Y * 1.6);
    c = mix(c, cream, (1.0 - sstep(0.18, 0.24, length(d))));
    // the arrow head is a leaf: green with a black midrib
    if (s.arrow > 0.5) { c = leaf; c = mix(c, black, 1.0 - sstep(0.05, 0.10, a)); }
    c = mix(c, black, sstep(0.90, 0.94, a));
  } else {
    // indigo loops broken by ochre beads
    c = indigo;
    float g = fract(X / 1.6 + hash11(s.chain * 7.0 + s.seed));
    float bead = (1.0 - sstep(0.12, 0.18, abs(g - 0.5))) * step(0.5, hash11(floor(X / 1.6) * 1.3 + s.seed));
    c = mix(c, ochre, bead);
  }
  // tempera on lime: slightly uneven, chalky coverage; no light, no shade
  float chalk = fbm2(vec2(X * 0.6, Y * 3.0) + s.seed * 2.0);
  c *= 0.93 + 0.12 * chalk;
  c = mix(c, cream, 0.08 * sstep(0.62, 0.85, vnoise2(vec2(X * 2.3, Y * 6.0) + s.seed)));
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.10, 0.07, 0.06], color2: [0.32, 0.12, 0.07], width: 4.2, widthVar: 0.18, wobble: 0.3, crease: 1.4, softness: 0.55, frequency: 0.5, breaks: 0, dissolve: 0.05, dissolveWidth: 0.8 },
};
