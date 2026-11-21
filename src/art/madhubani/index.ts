import { ArtStyle, baseInk } from '../types';

/**
 * Madhubani / Mithila painting — Bihar. Natural pigments on handmade paper (once on mud walls): turmeric
 * yellow, vermilion, lamp-black, indigo, leaf green, a soft pink. Every form is drawn with a double line and
 * the gap between the two lines is filled either with fine parallel hatching (kachni) or with flat bright
 * colour (bharni); no surface is left empty. Fish, lotus, sun and bamboo are the pattern vocabulary, and
 * forms are divided into bands by double rules.
 *   helices — double-ruled panels in bharni colours (yellow with fish-scale arcs, vermilion with a rayed
 *             sun, pink with lotus petals, indigo with rice-paste dots), kachni-hatched border between the lines;
 *   strands — leaf-green bamboo with double node rules and leaf strokes, kachni border; arrowheads vermilion;
 *   loops   — pure kachni: cream filled with fine black hatching;
 *   backs   — pink bharni with a hatched border.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const madhubaniStyle: ArtStyle = {
  id: 'madhubani',
  label: 'Madhubani',
  technique: 'Mithila double-line drawing on handmade paper: every form outlined twice, the gap filled with kachni hatching or flat bharni colour — turmeric, vermilion, indigo, leaf green — with fish-scale, sun, lotus and bamboo motifs and no empty space.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.28, strandWidth: 3.0, strandThickness: 0.3, arrowWidth: 4.4, coilWidth: 1.4, coilThickness: 0.3, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.93, 0.87, 0.72], grain: 0.6, fibre: 0.55, through: 0.15 },
  art: {
    note: 'the Mithila fish and bamboo: every helix swells into a fish-bodied almond full of scales, every strand is a lobed bamboo leaf, and loops ripple like the water lines drawn around them.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.0, wave: { amp: 0.9, period: 6 }, outline: { helix: { kind: 'petal', amount: 0.85 }, strand: { kind: 'scallop', lobes: 5, amount: 0.3 }, coil: { kind: 'brush', amount: 0.4, min: 0.7 } }, helixWidth: 6.2, strandWidth: 4.0, coilWidth: 1.6 },
  },
  surfaceGLSL: /* glsl */ `
// kachni: fine parallel pen lines (period p Å) at a slant
float kachni(float X, float Y, float p){
  float u = (X + Y * 0.8) / p;
  return sstep(0.30, 0.38, abs(fract(u) - 0.5));
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 paper  = vec3(0.95, 0.89, 0.74);
  vec3 black  = vec3(0.07, 0.06, 0.05);
  vec3 yellow = vec3(0.97, 0.76, 0.12);
  vec3 red    = vec3(0.86, 0.17, 0.10);
  vec3 indigo = vec3(0.14, 0.22, 0.55);
  vec3 green  = vec3(0.20, 0.56, 0.24);
  vec3 pink   = vec3(0.93, 0.45, 0.50);
  if (abs(s.faceY) < 0.45) return lin(black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // the second line of the double outline and the kachni between the two lines
  float inner = 1.0 - sstep(0.035, 0.075, abs(a - 0.70));
  float border = sstep(0.73, 0.76, a);
  float kb = kachni(X, Y, 0.75);
  vec3 c;
  if (s.ss < 0.5 || (s.ss < 1.5 && isHelix < 0.5)) {
    // loops: line work only, cream hatched across with black
    c = mix(paper, black, kachni(X * 1.0, -Y * 2.0, 0.8));
    return lin(c);
  }
  if (isHelix > 0.5) {
    float P = 8.0;
    float off = hash11(s.chain * 3.7 + s.seed);
    float k = X / P + off;
    float id = floor(k), f = fract(k);
    float h = hash11(id * 1.37 + s.chain * 5.1);
    vec2 q = vec2((f - 0.5) * P, Y);              // local panel coordinate, Å
    if (back) {
      c = pink;
      c = mix(c, black, kachni(X, -Y, 0.7) * 0.85 * (1.0 - sstep(0.62, 0.66, a)));
    } else if (h < 0.34) {
      // yellow bharni with vermilion fish scales
      c = yellow;
      vec2 g = vec2(q.x / 1.05, Y / 0.75);
      g.x += 0.5 * mod(floor(g.y), 2.0);
      float d = length(vec2(fract(g.x) - 0.5, fract(g.y)));
      c = mix(c, red, 1.0 - sstep(0.07, 0.13, abs(d - 0.48)));
    } else if (h < 0.62) {
      // vermilion with a rayed sun
      c = red;
      float r = length(q);
      float ang = atan(q.y, q.x);
      float rays = step(0.5, fract(ang * 12.0 / 6.2832)) * sstep(1.05, 1.0, r) * step(0.75, r);
      c = mix(c, yellow, 1.0 - sstep(0.55, 0.62, r));
      c = mix(c, black, 1.0 - sstep(0.04, 0.08, abs(r - 0.6)));
      c = mix(c, yellow, rays);
      c = mix(c, black, (1.0 - sstep(0.10, 0.16, r)));
    } else if (h < 0.84) {
      // pink with lotus petals: pointed arcs opening along the ribbon
      c = pink;
      vec2 g = vec2(fract(q.x / 1.6) - 0.5, Y);
      float pet = abs(g.x) * 1.6 + abs(g.y) * 0.55;
      c = mix(c, red, 1.0 - sstep(0.42, 0.48, pet));
      c = mix(c, black, 1.0 - sstep(0.03, 0.07, abs(pet - 0.45)));
    } else {
      // indigo with rows of rice-paste dots
      c = indigo;
      vec2 g = vec2(fract(X / 0.9) - 0.5, fract(Y / 0.7) - 0.5);
      c = mix(c, paper, 1.0 - sstep(0.16, 0.24, length(g)));
    }
    // panels divided by double rules across the band
    float rule = (1.0 - sstep(0.06, 0.11, abs(abs(q.x) - P * 0.5 + 0.25))) + (1.0 - sstep(0.06, 0.11, abs(abs(q.x) - P * 0.5 + 0.6)));
    float gapK = (1.0 - sstep(0.12, 0.17, abs(abs(q.x) - P * 0.5 + 0.42)));
    c = mix(c, paper, step(abs(q.x), P * 0.5) * (1.0 - sstep(0.30, 0.35, abs(abs(q.x) - P * 0.5 + 0.42))) * (1.0 - border));
    c = mix(c, black, min(rule, 1.0) * (1.0 - border));
    c = mix(c, black, gapK * kachni(X, -Y, 0.3) * 0.0);
  } else {
    // strands: green bamboo with double node rules and leaf strokes
    c = back ? mix(green, black, 0.25) : green;
    float n = fract(X / 2.6 + hash11(s.seed));
    float node = (1.0 - sstep(0.025, 0.05, abs(n - 0.46))) + (1.0 - sstep(0.025, 0.05, abs(n - 0.54)));
    c = mix(c, black, min(node, 1.0));
    float leaf = (1.0 - sstep(0.05, 0.10, abs(fract((X - Y * 1.2) / 2.6) - 0.25))) * step(0.08, abs(n - 0.5)) * step(abs(s.across), 0.6);
    c = mix(c, yellow, leaf * 0.9);
    if (s.arrow > 0.5) { c = red; c = mix(c, yellow, 1.0 - sstep(0.04, 0.09, abs(fract(X / 0.7) - 0.5) - 0.2)); }
  }
  // the double line and the hatched gap between the two outlines
  c = mix(c, mix(paper, black, kb), border);
  c = mix(c, black, inner);
  // pigment on handmade paper: slightly uneven coverage
  c *= 0.94 + 0.10 * fbm2(vec2(X * 0.7, Y * 3.0) + s.seed * 2.0);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.06, 0.05, 0.04], color2: [0.10, 0.06, 0.04], width: 2.4, widthVar: 0.15, wobble: 0.35, crease: 1.2, softness: 0.5, frequency: 0.7, double: 1.0 },
};