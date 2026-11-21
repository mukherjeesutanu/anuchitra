import { ArtStyle, baseInk } from '../types';

/**
 * Mughal miniature (16th–18th c., the imperial ateliers of Agra, Fatehpur Sikri, Lahore and Delhi).
 * Opaque watercolour (gouache) laid in thin layers on paper burnished smooth with an agate; mineral
 * jewel tones — lapis lazuli blue, malachite green, vermilion — and shell gold. A hair-fine, even
 * contour; modelling by pardakht, a stipple of tiny dots in a deeper tone of the same pigment; the
 * margins ruled with jadwal (thin parallel rules of colour and gold) and illuminated with gold
 * floral scrolls.
 *   helices — lapis blue, edged with jadwal rules (ivory, vermilion, gold) and, on some turns, a gold
 *             arabesque scroll with small leaves running down the middle;
 *   strands — malachite green sown with small gold four-petal flowers, gold-ruled edges;
 *   loops   — vermilion threads beaded with gold;
 *   backs   — the same pigment one tone deeper, more densely stippled; thin side edges are shell gold.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const mughalStyle: ArtStyle = {
  id: 'mughal',
  label: 'Mughal miniature',
  technique: 'Opaque watercolour on burnished paper: lapis helices with jadwal rules and gold arabesque scrolls, malachite strands sown with gold flowers, vermilion loops beaded with gold; hair-fine contour, pardakht stipple shading.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.24, strandWidth: 2.8, strandThickness: 0.26, arrowWidth: 4.2, coilWidth: 1.1, coilThickness: 0.26, coilFlatness: 6, flatness: 12 },
  paper: { color: [0.95, 0.91, 0.81], grain: 0.18, fibre: 0.05, through: 0.0 },
  art: {
    note: 'the illuminated page: helices are laid flat as ruled cartouche panels of the album margin, strands taper like cypress sprays, and every loop winds into the small spiral of a gold arabesque.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 4 }, face: 'all', gap: 0.8, curl: { radius: 2.4, turns: 1.2 }, outline: { strand: { kind: 'taper', amount: 0.6 } }, helixWidth: 5.0, strandWidth: 3.6, coilWidth: 0.9 },
  },
  surfaceGLSL: /* glsl */ `
// shell gold: burnished, a soft sheen rather than a mirror
vec3 shellGold(Surface s, float L){
  vec3 d = vec3(0.60, 0.43, 0.15), m = vec3(0.86, 0.69, 0.32), h = vec3(0.99, 0.90, 0.62);
  vec3 g = mix(d, m, sstep(0.15, 0.75, L));
  g = mix(g, h, blinn(s.n, s.v, 24.0) * 0.7);
  return g;
}
// pardakht: a stipple of fine dots in the deeper tone; density follows the shade
float stipple(vec2 p, float dens, float seed){
  vec2 q = p * 4.2;
  vec2 ci = floor(q), cf = fract(q) - 0.5;
  vec2 j = (hash22(ci + seed) - 0.5) * 0.5;
  float d = 1.0 - sstep(0.16, 0.30, length(cf - j));
  return d * step(hash12(ci * 1.37 + seed * 3.1), dens);
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 lapis = vec3(0.12, 0.23, 0.58), lapisD = vec3(0.06, 0.11, 0.33);
  vec3 malac = vec3(0.09, 0.50, 0.38), malacD = vec3(0.04, 0.27, 0.21);
  vec3 verm  = vec3(0.86, 0.22, 0.10), vermD  = vec3(0.54, 0.10, 0.06);
  vec3 ivory = vec3(0.97, 0.94, 0.85);
  float L = halfLambert(s.n);
  vec3 G = shellGold(s, L);
  if (abs(s.faceY) < 0.45) return lin(G * 0.9);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  float shade = clamp(1.0 - L + (back ? 0.35 : 0.0) + 0.25 * a * a, 0.0, 1.0);
  float dens = sstep(0.25, 0.95, shade) * 0.85;
  vec3 c;
  if (isHelix > 0.5) {
    vec3 base = back ? mix(lapis, lapisD, 0.5) : lapis;
    c = mix(base, lapisD, 0.35 * shade);
    c = mix(c, lapisD, stipple(vec2(X, Y), dens, s.seed));
    if (!back) {
      // gold arabesque scroll down the middle of some turns
      float panel = floor(X / 9.0 + hash11(s.chain * 3.3 + s.seed));
      if (hash11(panel * 1.9 + s.chain + s.seed) > 0.35) {
        float vy = 0.42 * sin(X * 1.25 + panel);
        float vine = 1.0 - sstep(0.035, 0.07, abs(Y - vy));
        float side = (Y > vy) ? 1.0 : -1.0;
        float cell = 2.5;
        float id = floor((X + side * 0.6) / cell);
        vec2 q = vec2(fract((X + side * 0.6) / cell) - 0.5, 0.0) * cell;
        q.y = Y - vy - side * 0.42;
        // a curling tendril ending in a small leaf, alternating sides
        float r = length(q);
        float ang = atan(q.y, q.x) / 6.2831853;
        float tendril = (1.0 - sstep(0.04, 0.08, abs(fract(r * 3.4 - ang * side) - 0.5) * 0.35)) * step(r, 0.42) * step(0.12, r);
        vec2 lq = vec2(q.x * 0.7 - q.y * 0.7 * side, q.x * 0.7 * side + q.y * 0.7);
        float leaf = step((lq.x * lq.x) / 0.07 + (lq.y * lq.y) / 0.012, 1.0) * step(0.5, hash11(id * 2.7 + side));
        float bud = 1.0 - sstep(0.07, 0.10, length(q));
        float orn = max(vine, max(tendril * 0.95, max(leaf, bud))) * (1.0 - sstep(0.55, 0.6, a));
        c = mix(c, G, orn);
      }
    }
    // jadwal: thin ruled lines of ivory, vermilion and gold along each edge
    c = mix(c, ivory, sstep(0.66, 0.68, a) * (1.0 - sstep(0.72, 0.74, a)));
    c = mix(c, verm,  sstep(0.74, 0.76, a) * (1.0 - sstep(0.79, 0.81, a)));
    c = mix(c, G,     sstep(0.81, 0.83, a));
    c = mix(c, vec3(0.20, 0.13, 0.08), sstep(0.93, 0.95, a));
  } else if (s.ss > 1.5) {
    vec3 base = back ? mix(malac, malacD, 0.5) : malac;
    c = mix(base, malacD, 0.35 * shade);
    c = mix(c, malacD, stipple(vec2(X, Y), dens, s.seed + 5.0));
    if (!back) {
      // diaper of small gold four-petal flowers in offset rows
      vec2 g = vec2(X / 1.5, Y / 0.75);
      g.x += 0.5 * mod(floor(g.y), 2.0);
      vec2 f = fract(g) - 0.5;
      vec2 q = f * vec2(1.5, 0.75);
      float ang = atan(q.y, q.x);
      float r = length(q) / 0.24;
      float fl = step(r, 0.55 + 0.45 * abs(cos(2.0 * ang)));
      c = mix(c, G, fl * (1.0 - sstep(0.62, 0.68, a)));
      c = mix(c, verm, (1.0 - sstep(0.18, 0.26, r)) * (1.0 - sstep(0.62, 0.68, a)));
    }
    if (s.arrow > 0.5) c = mix(c, G, 0.25);
    c = mix(c, ivory, sstep(0.72, 0.74, a) * (1.0 - sstep(0.78, 0.80, a)));
    c = mix(c, G, sstep(0.80, 0.82, a));
  } else {
    c = mix(verm, vermD, 0.45 * shade);
    c = mix(c, vermD, stipple(vec2(X, Y), dens, s.seed + 9.0));
    float g = fract(X / 1.3 + hash11(s.chain + s.seed));
    float bead = 1.0 - sstep(0.14, 0.20, length(vec2((g - 0.5) * 1.3, Y)));
    c = mix(c, G, bead);
  }
  // burnished paper sheen: the gouache surface is smooth and very slightly glossy
  c += vec3(0.05) * blinn(s.n, s.v, 40.0);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.17, 0.10, 0.07], color2: [0.30, 0.12, 0.08], width: 1.25, widthVar: 0.08, wobble: 0.0, crease: 0.8, softness: 0.4, frequency: 1.0, breaks: 0, opacity: 0.95 },
};
