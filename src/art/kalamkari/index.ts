import { ArtStyle, baseInk } from '../types';

/**
 * Kalamkari (Srikalahasti style) — Andhra Pradesh. Cotton cloth bleached and treated with myrobalan and
 * buffalo milk, then drawn freehand with a kalam — a bamboo pen with a felt-wrapped tip — dipped in iron
 * black (jaggery and rusted iron), and filled with natural dyes: madder / chay red on an alum mordant,
 * indigo, myrobalan-and-alum mustard yellow, and a muted green from indigo over yellow. The fine dark pen
 * line carries dense floral, tree-of-life and paisley (buta) fills; the dyes bleed slightly past their lines.
 *   helices — madder red fields packed with paisley butas (mustard fill, black pen outline, dotted core)
 *             with small black flowerets between, edged by a pen rule and a row of mustard dots;
 *   strands — mustard yellow with a tree-of-life vine: a black stem down the middle, alternate green
 *             leaves outlined with the pen;
 *   loops   — indigo with a fine row of off-white resist dots;
 *   backs   — pale madder pink with fine pen hatching.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const kalamkariStyle: ArtStyle = {
  id: 'kalamkari',
  label: 'Kalamkari',
  technique: 'Srikalahasti pen-and-dye cotton: off-white ground, madder-red paisley fields, mustard tree-of-life strands with green leaves, indigo loops, a fine wavering iron-black kalam line and slightly bled dyes.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.26, strandWidth: 3.0, strandThickness: 0.28, arrowWidth: 4.3, coilWidth: 1.2, coilThickness: 0.28, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.93, 0.89, 0.79], grain: 0.45, fibre: 0.8, through: 0.3 },
  art: {
    note: 'the tree of life: helices become flame-tipped buta (paisley) forms, strands become leaves on lobed edges, and loops curl into tendrils, as the kalam draws a flowering tree.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 0.9, curl: { radius: 2.4, turns: 1.2 }, outline: { helix: { kind: 'flame', lobes: 3, amount: 0.6 }, strand: { kind: 'scallop', lobes: 6, amount: 0.35 }, coil: { kind: 'brush', amount: 0.4, min: 0.5 } }, helixWidth: 6.0, strandWidth: 4.0, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
// a paisley (buta) in local coordinates (Å): a round body with a tip curling to one side; returns a signed distance
float buta(vec2 p){
  float body = length(p - vec2(-0.15, 0.0)) - 0.5;
  vec2 q = p - vec2(0.35, 0.18);
  float tip = length(vec2(q.x * 0.8, q.y + 0.35 * q.x * q.x * 0.0)) - 0.32 + 0.35 * max(q.x, 0.0);
  return min(body, max(tip, -body - 0.2));
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 madder = vec3(0.66, 0.18, 0.12);
  vec3 pink   = vec3(0.88, 0.64, 0.54);
  vec3 indigo = vec3(0.17, 0.23, 0.42);
  vec3 mustard= vec3(0.86, 0.66, 0.22);
  vec3 green  = vec3(0.42, 0.50, 0.32);
  vec3 iron   = vec3(0.12, 0.09, 0.07);
  vec3 cotton = vec3(0.93, 0.89, 0.79);
  if (abs(s.faceY) < 0.45) return lin(iron);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // the kalam line wavers, and dye bleeds a little across it
  float wv = 0.04 * (vnoise2(vec2(X * 1.7, Y * 2.3) + s.seed) - 0.5);
  float bleed = 0.05 * (fbm2(vec2(X * 2.2, Y * 3.1) + s.seed * 4.0) - 0.5);
  vec3 c;
  if (back) {
    c = pink;
    c = mix(c, iron, (1.0 - sstep(0.04, 0.09, abs(fract((X - Y) / 0.9 + wv * 4.0) - 0.5) - 0.38)) * 0.5);
  } else if (isHelix > 0.5) {
    c = madder;
    float P = 2.2;
    float k = X / P;
    float id = floor(k);
    float flip = mod(id, 2.0) * 2.0 - 1.0;
    vec2 p = vec2((fract(k) - 0.5) * P, Y * flip * 1.2 - 0.0);
    float d = buta(p * 1.15) + wv;
    c = mix(c, mustard, 1.0 - sstep(-0.02 + bleed, 0.03 + bleed, d));
    c = mix(c, iron, 1.0 - sstep(0.015, 0.045, abs(d)));
    c = mix(c, iron, 1.0 - sstep(0.07, 0.11, length(p - vec2(-0.15, 0.0))));
    c = mix(c, iron, (1.0 - sstep(0.015, 0.04, abs(length(p - vec2(-0.15, 0.0)) - 0.26))) * 0.9);
    // black flowerets between the butas
    vec2 f = vec2((fract(k + 0.5) - 0.5) * P, (a - 0.62) * 1.7);
    c = mix(c, iron, (1.0 - sstep(0.07, 0.11, length(f))) * step(0.5, a));
    // edge: a pen rule and a row of mustard dots
    c = mix(c, iron, 1.0 - sstep(0.015, 0.04, abs(a - 0.80 + wv)));
    vec2 dd = vec2(fract(X / 0.55) - 0.5, (a - 0.89) * 3.6);
    c = mix(c, mustard, (1.0 - sstep(0.18, 0.26, length(dd))) * step(0.83, a));
  } else if (s.ss > 1.5) {
    c = mustard;
    // tree-of-life vine: stem along the middle, alternate leaves
    float stem = 1.0 - sstep(0.025, 0.06, abs(s.across - 0.08 * sin(X * 1.3) + wv));
    float side = mod(floor(X / 1.1), 2.0) * 2.0 - 1.0;
    vec2 lp = vec2(fract(X / 1.1) - 0.5, (s.across * side) - 0.38);
    lp = vec2(lp.x * 0.8 - lp.y * 0.6, lp.x * 0.6 + lp.y * 0.8);
    float ld = length(vec2(lp.x * 1.0, lp.y * 2.4)) - 0.3 + wv;
    c = mix(c, green, 1.0 - sstep(-0.02 + bleed, 0.03 + bleed, ld));
    c = mix(c, iron, max(stem, 1.0 - sstep(0.02, 0.05, abs(ld))));
    c = mix(c, iron, 1.0 - sstep(0.02, 0.05, abs(a - 0.86 + wv)));
    if (s.arrow > 0.5) { c = green; c = mix(c, iron, 1.0 - sstep(0.03, 0.06, a)); }
  } else {
    c = indigo;
    vec2 g = vec2(fract(X / 0.7) - 0.5, Y * 1.6);
    c = mix(c, cotton, 1.0 - sstep(0.10, 0.17, length(g)));
  }
  // natural dye: uneven depth of colour, never quite flat
  float dye = fbm2(vec2(X * 0.6, Y * 2.4) + s.seed * 2.3);
  c = mix(c, cotton, 0.10 * sstep(0.5, 0.85, dye));
  c *= 0.94 + 0.09 * dye;
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.12, 0.09, 0.07], color2: [0.22, 0.10, 0.07], width: 1.7, widthVar: 0.35, wobble: 0.45, crease: 0.7, softness: 0.65, frequency: 1.3, misregister: [0.7, -0.4], dissolve: 0.1, dissolveWidth: 0.8 },
};