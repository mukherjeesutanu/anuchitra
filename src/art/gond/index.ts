import { ArtStyle, baseInk } from '../types';

/**
 * Gond — the painting of the Pardhan Gond of Patangarh and the Dindori / Mandla forests (Madhya Pradesh),
 * carried from the digna and bhittichitra patterns of house walls and floors onto paper and canvas. A form
 * is first drawn as a flowing outline, then filled entirely — no flat area is left — with a pattern of
 * its own: rows of short dashes, lines of dots, fine flowing parallel lines, fish scales or seeds. The rows
 * follow the contour of the form, so a tree trunk or a bird's body is read from the direction of its fill.
 * Colours are bright and saturated: magenta, turquoise, marigold, parrot green, orange, cobalt, on a white
 * ground, the pattern laid in black or white over the colour.
 *   helices — bodies divided by curved lines into sections, each its own colour and its own fill (dashes,
 *             dots, flowing lines or scales), with a contrasting edge band set with dots;
 *   strands — leaf-green and marigold leaves filled with herringbone vein dashes off a central spine;
 *   loops   — orange-red bands carrying one row of black dashes;
 *   backs   — the same fills on a deeper shade of each colour.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const gondStyle: ArtStyle = {
  id: 'gond',
  label: 'Gond',
  technique: 'Pardhan Gond painting on white: flowing black outlines filled edge to edge with contour-following rows of dashes, dots, fine lines and fish scales, in saturated magenta, turquoise, marigold, parrot green, orange and cobalt.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.8, helixThickness: 0.28, strandWidth: 3.2, strandThickness: 0.3, arrowWidth: 4.6, coilWidth: 1.5, coilThickness: 0.3, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.97, 0.95, 0.90], grain: 0.35, fibre: 0.3, through: 0.05 },
  art: {
    note: 'the forest of Patangarh: every helix grows into a fat, patterned leaf-body like a Gond bird or fish, every strand into a flame-edged leaf full of veins, every loop into a flowing vine.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.0, wave: { amp: 0.8, period: 7 }, outline: { helix: { kind: 'petal', amount: 0.6 }, strand: { kind: 'flame', lobes: 3 }, coil: { kind: 'brush', amount: 0.3, min: 0.8 } }, helixWidth: 6.4, strandWidth: 4.2, coilWidth: 1.6 },
  },
  surfaceGLSL: /* glsl */ `
vec3 gPal(float k){
  k = mod(k, 6.0);
  if (k < 1.0) return vec3(0.88, 0.10, 0.42);   // magenta
  if (k < 2.0) return vec3(0.02, 0.62, 0.68);   // turquoise
  if (k < 3.0) return vec3(0.99, 0.74, 0.06);   // marigold
  if (k < 4.0) return vec3(0.26, 0.68, 0.18);   // parrot green
  if (k < 5.0) return vec3(0.95, 0.34, 0.06);   // orange
  return vec3(0.16, 0.28, 0.82);                  // cobalt
}
float gLine(float d, float w, float aa){ return 1.0 - sstep(w - aa, w + aa, abs(d)); }
// one Gond fill: rows that follow the form (along X, stacked in Y), each carrying one kind of mark
float gFill(float X, float Y, float kind, float aa){
  float row = 0.62;
  float r = floor(Y / row + 0.5);
  float v = Y - r * row;
  float ph = 0.5 * mod(r, 2.0);
  if (kind < 1.0) {
    // dashes: short strokes end to end, staggered row to row
    float p = fract(X / 0.72 + ph);
    return (1.0 - sstep(0.28, 0.32, abs(p - 0.5))) * gLine(v, 0.085, aa);
  } else if (kind < 2.0) {
    // dots in rows
    vec2 q = vec2((fract(X / 0.62 + ph) - 0.5) * 0.62, v);
    return 1.0 - sstep(0.13 - aa, 0.13 + aa, length(q));
  } else if (kind < 3.0) {
    // fine flowing parallel lines
    float w = Y + 0.16 * sin(X * 1.4);
    return gLine((fract(w / 0.38) - 0.5) * 0.38, 0.065, aa);
  }
  // fish scales / seeds: stacked arcs
  float sy = floor(Y / 0.55);
  vec2 g = vec2(X / 0.8 + 0.5 * mod(sy, 2.0), Y / 0.55);
  vec2 q = vec2((fract(g.x) - 0.5) * 0.8, fract(g.y) * 0.55);
  return gLine(length(q) - 0.36, 0.06, aa);
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 ink   = vec3(0.06, 0.05, 0.05);
  vec3 cream = vec3(0.98, 0.96, 0.90);
  if (abs(s.faceY) < 0.45) return lin(ink);
  float aa = max(0.7 * fwidth(X), 0.012);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.run.y < 0.5 && s.faceY < 0.0;
  float sh = back ? 0.62 : 1.0;
  vec3 c;
  if (isHelix > 0.5) {
    // sections divided by curved lines, each with its own colour and fill
    float P = 5.5;
    float off = floor(hash11(s.chain * 3.1 + s.seed) * 6.0);
    float k = (X + 0.35 * Y * Y) / P + hash11(s.chain + s.seed);
    float id = floor(k);
    vec3 base = gPal(id + off) * sh;
    float kind = floor(hash11(id * 1.73 + s.chain * 4.1 + s.seed) * 4.0);
    vec3 pc = dot(base, vec3(0.3, 0.55, 0.15)) > 0.42 ? ink : cream;
    c = mix(base, pc, gFill(X, Y, kind, aa));
    // edge band in a contrasting colour, set with a row of dots
    float band = sstep(0.76, 0.79, a);
    vec3 bc = gPal(id + off + 2.0) * sh;
    vec2 dq = vec2((fract(X / 0.55) - 0.5) * 0.55, (a - 0.885) * 1.9);
    float bd = 1.0 - sstep(0.09 - aa, 0.09 + aa, length(dq));
    vec3 bpc = dot(bc, vec3(0.3, 0.55, 0.15)) > 0.42 ? ink : cream;
    c = mix(c, mix(bc, bpc, bd), band);
    c = mix(c, ink, gLine(a - 0.775, 0.025, aa * 0.5));
    // the curved dividing lines
    float fk = (fract(k) - 0.5) * P;
    c = mix(c, ink, gLine(abs(fk) - P * 0.5, 0.09, aa) * (1.0 - band));
  } else if (s.ss > 1.5) {
    // leaves: herringbone veins off a central spine
    float leafId = floor(X / 7.0 + hash11(s.chain * 2.3 + s.seed));
    vec3 base = (mod(leafId, 2.0) < 1.0 ? gPal(3.0) : gPal(2.0)) * sh;
    vec3 pc = mod(leafId, 2.0) < 1.0 ? cream : ink;
    float vein = gLine((fract((X - abs(Y) * 0.9) / 0.55) - 0.5) * 0.55, 0.07, aa);
    float dash = step(0.5, fract(abs(Y) / 0.5 + 0.25));
    c = mix(base, pc, vein * mix(1.0, dash, 0.6) * step(0.18, abs(Y)));
    c = mix(c, ink, gLine(Y, 0.08, aa));
    if (s.arrow > 0.5) {
      c = mix(gPal(0.0) * sh, cream, gFill(X, Y, 1.0, aa));
    }
    c = mix(c, ink, gLine(a - 0.86, 0.035, aa * 0.5));
  } else {
    // vine loops: orange-red with one row of black dashes
    c = gPal(4.0) * sh;
    float p = fract(X / 0.6 + hash11(s.chain + s.seed));
    c = mix(c, ink, (1.0 - sstep(0.22, 0.27, abs(p - 0.5))) * gLine(Y, 0.11, aa));
  }
  // poster colour on paper: dense, a touch uneven
  c *= 0.95 + 0.08 * fbm2(vec2(X * 0.8, Y * 3.0) + s.seed * 2.0);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.05, 0.04, 0.04], color2: [0.10, 0.06, 0.08], width: 2.4, widthVar: 0.3, wobble: 0.25, crease: 1.1, softness: 0.5, frequency: 0.6 },
};
