import { ArtStyle, baseInk } from '../types';

/**
 * Pichwai (pichhvai), the painted temple hangings of Nathdwara, Rajasthan (17th c. onwards). Large cloths
 * hung behind the shrine and changed with the season and the festival: opaque mineral colour on starched
 * cotton, often on a deep indigo or black night ground, crowded with repeating motifs — lotus ponds of
 * pink petals and round green pads, kadamba and banana foliage, herds of cows, garlands of white jasmine —
 * set in rows and registers. Forms are flat and decorative, closed by a fine dark outline and lit by
 * touches of white and burnished gold.
 *   helices — rows of overlapping lotus petals, white at the heart and flushed pink to the tip, each with a
 *             fine crimson outline and a hair of gold, edged by a gold rule;
 *   strands — lotus pads floating on dark pond water: round green leaves with a notch and pale radial
 *             veins, white ripple lines between them; arrowheads are pink lotus buds;
 *   loops   — garlands of white jasmine buds and gold beads on a vermilion cord;
 *   backs   — the reverse of the petal (deep rose, crimson-scored) or of the pond (deep water), sown with
 *             gold dots; thin side edges are gold.
 * The ground is the indigo of a moonlit night.
 * Drawn from our own reading of the style; no artwork, deity or iconography is reproduced.
 */
export const pichwaiStyle: ArtStyle = {
  id: 'pichwai',
  label: 'Pichwai',
  technique: 'Nathdwara temple cloth on a deep indigo night ground: helices as rows of white-to-pink lotus petals with crimson outlines, strands as lotus pads floating on dark pond water, loops as jasmine garlands on vermilion cord; flat decorative colour, gold rules, white highlights and a fine dark outline.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.5, helixThickness: 0.28, strandWidth: 3.0, strandThickness: 0.28, arrowWidth: 4.4, coilWidth: 1.3, coilThickness: 0.32, coilFlatness: 4, flatness: 10 },
  paper: { color: [0.05, 0.07, 0.22], grain: 0.3, fibre: 0.4, through: 0.0 },
  art: {
    note: 'the lotus pond: helices open into broad lotus flowers of stacked petals, strands into banana and kadamba leaves, and loops into the long garlands and lotus stems that wind through the hanging.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 4 }, face: 'all', gap: 0.9, wave: { amp: 0.6, period: 12 }, outline: { helix: { kind: 'petal', amount: 0.8 }, strand: { kind: 'petal', amount: 0.6 }, coil: { kind: 'brush', amount: 0.2, min: 0.8 } }, helixWidth: 6.0, strandWidth: 3.8, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 night  = vec3(0.05, 0.07, 0.22);
  vec3 white  = vec3(0.98, 0.96, 0.90);
  vec3 pink   = vec3(0.93, 0.42, 0.58), pinkD = vec3(0.78, 0.20, 0.40);
  vec3 crim   = vec3(0.50, 0.06, 0.16);
  vec3 gold   = vec3(0.92, 0.72, 0.28), goldD = vec3(0.70, 0.50, 0.16);
  vec3 leaf   = vec3(0.20, 0.58, 0.30), leafL = vec3(0.55, 0.80, 0.45);
  vec3 water  = vec3(0.04, 0.22, 0.26);
  vec3 verm   = vec3(0.78, 0.14, 0.08);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  float L = halfLambert(s.n);
  // burnished gold: a soft sheen with the view
  vec3 G = mix(goldD, gold, sstep(0.2, 0.8, L)) + vec3(0.25, 0.2, 0.1) * blinn(s.n, s.v, 30.0);
  if (abs(s.faceY) < 0.45) return lin(G * 0.85);
  vec3 c;
  if (back && s.ss > 0.5) {
    if (isHelix > 0.5) {
      // the reverse of the petals: a deeper rose, scored with crimson petal lines, sown with gold dots
      c = mix(pinkD, crim, 0.35) * (0.75 + 0.3 * L);
      c = mix(c, crim, (1.0 - sstep(0.02, 0.05, abs(fract(X / 0.82 + s.across * 0.4) - 0.5) * 0.82)) * 0.8);
    } else {
      // the underside of the pond band: deep water
      c = mix(water, vec3(0.10, 0.34, 0.40), 0.4) * (0.75 + 0.3 * L);
    }
    vec2 g = vec2(X / 0.7, Y / 0.7);
    g.x += 0.5 * mod(floor(g.y), 2.0);
    c = mix(c, G, (1.0 - sstep(0.09, 0.15, length(fract(g) - 0.5))) * 0.9);
    c = mix(c, G, sstep(0.88, 0.91, a));
    return lin(c);
  }
  if (isHelix > 0.5) {
    // rows of overlapping lotus petals across the band, alternate rows offset by half a petal
    float rows = 3.0;
    float rv = (s.across * 0.5 + 0.5) * rows;
    float ri = floor(rv);
    float v = fract(rv);                                   // 0 at the petal base .. 1 at the tip
    float P = 0.82;
    float x = (fract(X / P + 0.5 * mod(ri, 2.0) + hash11(s.chain + s.seed)) - 0.5);   // -0.5..0.5
    // the petal from the row above overlaps this one's base: tip of the neighbour row (offset) shows first
    float w = 0.5 * pow(max(sin(3.14159 * min(v * 0.62 + 0.38, 1.0)), 0.0), 0.8);       // pointed tip, full base
    float d = abs(x) - w;
    float inside = 1.0 - sstep(-0.02, 0.0, d);
    vec3 petal = mix(white, pink, sstep(0.15, 0.95, v));
    petal = mix(petal, pinkD, sstep(0.80, 1.0, v) * 0.6);
    // a gold hair down the middle of each petal and a crimson outline
    petal = mix(petal, G, (1.0 - sstep(0.012, 0.03, abs(x))) * sstep(0.2, 0.4, v) * (1.0 - sstep(0.75, 0.85, v)) * 0.9);
    float outline = 1.0 - sstep(0.015, 0.045, abs(d));
    c = mix(night, petal, inside);
    c = mix(c, crim, outline * 0.95);
    // gold rules at both edges of the band
    c = mix(c, G, sstep(0.90, 0.92, a));
    c *= 0.86 + 0.18 * L;
  } else if (s.ss > 1.5) {
    if (s.arrow > 0.5) {
      // a pink lotus bud: white base flushing pink, crimson petal lines
      c = mix(white, pink, sstep(0.0, 0.9, a));
      c = mix(c, crim, (1.0 - sstep(0.02, 0.05, abs(fract(s.across * 2.0 + 0.5) - 0.5))) * 0.8);
    } else {
      c = water;
      // white ripple lines on the pond
      float rip = 1.0 - sstep(0.015, 0.04, abs(fract(Y / 0.5 + 0.12 * sin(X * 4.0)) - 0.5) * 0.5);
      c = mix(c, vec3(0.55, 0.75, 0.85), rip * 0.55);
      // round lotus pads with a notch and radial veins
      float P = 1.7;
      float k = floor(X / P);
      vec2 q = vec2((fract(X / P) - 0.5) * P, Y);
      float r = length(q);
      float th = atan(q.y, q.x) + hash11(k + s.chain + s.seed) * 6.2831853;
      float R = 0.70;
      float notch = 1.0 - sstep(0.12, 0.22, abs(mod(th, 6.2831853) - 3.14159) * 1.0) * 1.0;
      float pad = (1.0 - sstep(R - 0.03, R, r)) * (1.0 - notch * step(0.08, r));
      vec3 pc = mix(leaf, leafL, 0.25 + 0.35 * (1.0 - r / R));
      float vein = (1.0 - sstep(0.02, 0.05, abs(sin(th * 5.0)) * r)) * step(0.08, r);
      pc = mix(pc, leafL, vein * 0.8);
      c = mix(c, pc, pad);
      c = mix(c, vec3(0.03, 0.14, 0.08), (1.0 - sstep(0.015, 0.04, abs(r - R))) * (1.0 - notch) * 0.9);
      c = mix(c, white, (1.0 - sstep(0.04, 0.07, length(q - vec2(-0.25, 0.25)))) * pad * 0.9);
    }
    c = mix(c, G, sstep(0.88, 0.91, a));
    c *= 0.88 + 0.16 * L;
  } else {
    // a garland: white jasmine buds and gold beads on a vermilion cord
    c = mix(verm * 0.7, verm, sstep(0.2, 0.9, L));
    float thread = 1.0 - sstep(0.06, 0.12, abs(Y));
    c = mix(c, G, thread);
    float P = 0.6;
    float k = floor(X / P);
    vec2 q = vec2((fract(X / P) - 0.5) * P, Y);
    bool red = mod(k, 3.0) < 0.5;
    float bud = 1.0 - sstep(red ? 0.13 : 0.22, red ? 0.17 : 0.27, length(vec2(q.x * (red ? 1.0 : 1.4), q.y)));
    vec3 bc = red ? G : mix(white, vec3(0.85, 0.85, 0.80), sstep(0.0, 0.25, length(q)));
    c = mix(c, bc, bud);
    c = mix(c, white, (1.0 - sstep(0.03, 0.05, length(q - vec2(-0.05, 0.08)))) * bud);
    c *= 0.85 + 0.2 * L;
  }
  // opaque colour on starched cotton: a faint weave
  c *= 0.96 + 0.05 * sin(X * 38.0) * sin(Y * 38.0);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.03, 0.02, 0.05], color2: [0.20, 0.04, 0.08], width: 1.4, widthVar: 0.08, wobble: 0.04, crease: 0.9, softness: 0.35, frequency: 1.0, breaks: 0 },
};
