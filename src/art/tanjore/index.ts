import { ArtStyle, baseInk } from '../types';

/**
 * Tanjore (Thanjavur) painting, Tamil Nadu (Maratha court, 18th–19th c. onwards). On a board covered with
 * cloth, ornament is built up in raised gesso (chalk and glue), then covered in 22-carat gold foil and set
 * with glass stones — ruby red, emerald green, diamond white — held in gold bezels. Everything else is
 * flat, rich colour (crimson, emerald, ultramarine) inside thick dark outlines.
 * Gold here is embossed relief, not mosaic: rows of round gesso beads, raised scroll ridges and domed
 * stones, lit as solid bumps (the relief is shaded from its own height field).
 *   helices — gold-foil relief: beaded edges, a raised fillet, a chain of glass cabochons in beaded
 *             bezels alternating with raised gesso scrolls;
 *   strands — flat emerald paint between two raised bead borders; arrowheads are gold set with a stone;
 *   loops   — beaded gold cords;
 *   backs   — flat ultramarine; thin side edges are dark gold.
 * The ground is the flat crimson of a Tanjore background.
 * Drawn from our own reading of the style; no artwork, deity or iconography is reproduced.
 */
export const tanjoreStyle: ArtStyle = {
  id: 'tanjore',
  label: 'Tanjore',
  technique: 'Thanjavur gesso-and-gold-foil: embossed 22-carat gold helices with beaded edges, raised scrolls and red, green and white glass stones in beaded bezels; flat emerald strands, beaded gold-cord loops, on crimson, inside thick dark outlines.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.6, helixThickness: 0.4, strandWidth: 3.0, strandThickness: 0.4, arrowWidth: 4.4, coilWidth: 1.2, coilThickness: 0.6, coilFlatness: 3, flatness: 10 },
  paper: { color: [0.60, 0.07, 0.07], grain: 0.12, fibre: 0.08, through: 0.0 },
  art: {
    note: 'the shrine frame: helices are laid flat as broad gold panels cut square at the ends like the gilded pillars and arches of a Tanjore frame, strands become straight painted bands, loops gold cords.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 6, coil: 3 }, face: 'all', blockEnds: true, gap: 0.6, helixWidth: 6.5, strandWidth: 3.8, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
float dome(vec2 q, float r){ float d = dot(q, q); return d < r * r ? sqrt(r * r - d) / r : 0.0; }
// gesso relief height (0 = foil level) of a helix at arc X, across Y (Å), half width hw
float helixRelief(float X, float Y, float hw, float seed){
  float a = abs(Y) / hw;
  float h = 0.0;
  // rows of beads along both edges
  float P = 0.62;
  float br = min(0.24, hw * 0.13);
  h = max(h, dome(vec2((fract(X / P) - 0.5) * P, abs(Y) - (hw - br * 1.25)), br));
  // a raised fillet inside the beads
  float fy = hw - br * 2.6;
  h = max(h, 0.55 * (1.0 - sstep(0.0, 0.07, abs(abs(Y) - fy))));
  // stone panels with beaded bezels, alternating with raised scroll panels
  float C = 3.0;
  float pid = floor(X / C);
  vec2 q = vec2((fract(X / C) - 0.5) * C, Y);
  float rs = min(0.62, fy - 0.35);
  if (hash11(pid * 1.31 + seed) < 0.72) {
    float e = length(q) / rs;
    float ang = atan(q.y, q.x);
    float k = floor(ang / 0.5236 + 0.5) * 0.5236;   // 12 bezel beads
    vec2 bc = (rs + 0.17) * vec2(cos(k), sin(k));
    h = max(h, dome(q - bc, 0.13));
    h = max(h, 0.35 * (1.0 - sstep(1.0, 1.08, e)));   // bezel collar under the stone
  } else {
    // a pair of raised S-scrolls
    float u = q.x / (C * 0.5);
    float ridge = abs(abs(Y) - fy * 0.5 * (1.0 + sin(u * 3.14159 * 1.5 + (Y > 0.0 ? 0.0 : 3.14159))) * 0.85);
    h = max(h, 0.6 * (1.0 - sstep(0.0, 0.09, ridge)) * step(abs(Y), fy - 0.12));
    float r = length(vec2(q.x, Y));
    h = max(h, dome(vec2(q.x, Y), 0.22));
  }
  return h;
}
vec3 gold22(Surface s, vec3 n, float h){
  float lam = lambert(n);
  vec3 r = reflect(-s.v, n);
  float env = 0.5 + 0.5 * r.y;
  vec3 deep = vec3(0.42, 0.27, 0.05), mid = vec3(0.86, 0.66, 0.18), hi = vec3(1.0, 0.93, 0.60);
  vec3 g = mix(deep, mid, sstep(0.05, 0.6, lam * 0.75 + env * 0.25));
  g = mix(g, hi, sstep(0.75, 1.0, lam * 0.7 + env * 0.3));
  g += vec3(1.0, 0.95, 0.75) * blinn(n, s.v, 50.0) * 0.6;
  // foil crumple: tiny facets in the leaf
  g *= 0.9 + 0.14 * vnoise2(s.phys.xy * vec2(9.0, 11.0));
  // the foot of each bump sits in shadow
  g *= 0.78 + 0.22 * sstep(0.0, 0.25, h) + 0.0;
  return g;
}
vec3 bumped(Surface s, float hx, float hy, float k){
  return normalize(s.n - k * (hx * s.tangent + hy * s.bin));
}
vec3 stone(Surface s, vec2 q, float r, float pick){
  vec3 col = pick < 0.4 ? vec3(0.72, 0.03, 0.08) : (pick < 0.72 ? vec3(0.03, 0.50, 0.22) : vec3(0.86, 0.90, 0.97));
  vec2 nq = q / r;
  vec3 n = normalize(s.n - 1.4 * (nq.x * s.tangent + nq.y * s.bin));
  float lam = lambert(n);
  vec3 c = col * (0.30 + 0.85 * lam);
  c = mix(c, col * 0.35, sstep(0.75, 1.0, length(nq)));               // dark refracted rim
  c += col * 0.6 * (1.0 - sstep(0.0, 0.45, length(nq + vec2(0.25, 0.25)))) * 0.6;   // light gathered on the far side
  c += vec3(1.0) * pow(max(dot(n, normalize(normalize(KEY) + s.v)), 0.0), 90.0) * 1.2;
  return c;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  float hw = clamp(fwidth(Y) / max(fwidth(s.across), 1e-5), 0.3, 6.0);
  vec3 emerald = vec3(0.04, 0.40, 0.20), ultra = vec3(0.10, 0.15, 0.55);
  if (abs(s.faceY) < 0.45) return lin(vec3(0.40, 0.27, 0.06));
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  float e = 0.03;
  vec3 c;
  if (isHelix > 0.5) {
    if (back) return lin(ultra * (0.75 + 0.3 * halfLambert(s.n)));
    float h0 = helixRelief(X, Y, hw, s.seed + s.chain);
    float hx = (helixRelief(X + e, Y, hw, s.seed + s.chain) - h0) / e;
    float hy = (helixRelief(X, Y + e, hw, s.seed + s.chain) - h0) / e;
    c = gold22(s, bumped(s, hx, hy, 0.09), h0);
    // the glass stone itself
    float C = 3.0;
    float pid = floor(X / C);
    vec2 q = vec2((fract(X / C) - 0.5) * C, Y);
    float fy = hw - min(0.24, hw * 0.13) * 2.6;
    float rs = min(0.62, fy - 0.35);
    if (hash11(pid * 1.31 + s.seed + s.chain) < 0.72 && length(q) < rs) c = stone(s, q, rs, hash11(pid * 7.7 + s.chain * 3.0 + s.seed));
  } else if (s.ss > 1.5) {
    // flat emerald paint between raised bead borders (ultramarine behind)
    c = back ? ultra : emerald;
    c *= 0.88 + 0.16 * halfLambert(s.n);
    float P = 0.6, br = min(0.22, hw * 0.14);
    vec2 bq = vec2((fract(X / P) - 0.5) * P, abs(Y) - (hw - br * 1.2));
    float h0 = dome(bq, br);
    if (s.arrow > 0.5 && !back) {
      // the arrowhead is a gold plaque set with one stone
      vec2 q = vec2(0.0, Y);
      float hb = 0.25;
      c = gold22(s, s.n, hb);
      float st = length(vec2((fract(X / 2.4) - 0.5) * 2.4, Y));
      if (st < 0.5) c = stone(s, vec2((fract(X / 2.4) - 0.5) * 2.4, Y), 0.5, hash11(floor(X / 2.4) + s.seed));
    }
    if (h0 > 0.0 || abs(Y) > hw - br * 0.2) {
      float hx = (dome(bq + vec2(e, 0.0), br) - h0) / e;
      float hy = (dome(bq + vec2(0.0, e), br) - h0) / e * sign(Y);
      c = gold22(s, bumped(s, hx, hy, 0.09), h0);
    }
  } else {
    // beaded gold cord
    float P = 0.5;
    vec2 q = vec2((fract(X / P) - 0.5) * P, Y);
    float r = max(hw, 0.2);
    float h0 = dome(q * vec2(1.6, 1.0), r);
    float hx = (dome((q + vec2(e, 0.0)) * vec2(1.6, 1.0), r) - h0) / e;
    float hy = (dome((q + vec2(0.0, e)) * vec2(1.6, 1.0), r) - h0) / e;
    c = gold22(s, bumped(s, hx, hy, 0.05), h0);
  }
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.07, 0.04, 0.03], color2: [0.16, 0.06, 0.04], width: 3.4, widthVar: 0.08, wobble: 0.05, crease: 1.4, softness: 0.4, frequency: 0.6, breaks: 0 },
};
