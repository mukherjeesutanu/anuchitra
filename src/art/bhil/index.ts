import { ArtStyle, baseInk } from '../types';

/**
 * Bhil — the painting of the Bhil people of Jhabua, Alirajpur and Dhar (western Madhya Pradesh), carried
 * from the pithora-wall and courtyard traditions onto paper. A form — horse, tree, deer, sun — is painted
 * flat in one bright colour, and then covered with dots: rows of small round or grain-shaped marks (likened
 * to grains of makka, maize) in many colours, white, yellow, red, green, blue, pink. The dots, not lines,
 * carry the form: they follow its body in rows and their rhythm and colour change from part to part. The
 * ground is left plain.
 *   helices — flat brick-red, cobalt or green body sections, each covered with rows of maize-grain dots
 *             whose colour changes row by row;
 *   strands — turmeric-yellow, every dot its own colour; arrow heads red with white dots;
 *   loops   — no body at all: a single row of bright dots on the plain ground;
 *   backs   — darker body with smaller, sparser dots.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const bhilStyle: ArtStyle = {
  id: 'bhil',
  label: 'Bhil',
  technique: 'Bhil dot painting on a plain dark ground: flat bright bodies covered with rows of maize-grain dots in white, yellow, red, green, blue and pink that carry the form; loops are single rows of dots, no line infill.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.8, helixThickness: 0.28, strandWidth: 3.2, strandThickness: 0.3, arrowWidth: 4.6, coilWidth: 1.2, coilThickness: 0.3, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.11, 0.12, 0.21], grain: 0.3, fibre: 0.2, through: 0.0 },
  art: {
    note: 'the dotted animals of Jhabua: every helix swells into a round-bellied dotted body, every strand into a dotted leaf, every loop into a trail of coloured grains across the plain ground.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'petal', amount: 0.5 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 0.2, min: 0.9 } }, helixWidth: 6.4, strandWidth: 4.0, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 bPal(float k){
  k = mod(k, 7.0);
  if (k < 1.0) return vec3(0.98, 0.96, 0.90);   // white
  if (k < 2.0) return vec3(0.99, 0.82, 0.10);   // yellow
  if (k < 3.0) return vec3(0.92, 0.18, 0.14);   // red
  if (k < 4.0) return vec3(0.22, 0.74, 0.28);   // green
  if (k < 5.0) return vec3(0.25, 0.52, 0.96);   // blue
  if (k < 6.0) return vec3(0.98, 0.45, 0.66);   // pink
  return vec3(0.99, 0.55, 0.10);                  // orange
}
// maize-grain dots in staggered rows; returns (coverage, row, column)
vec3 bDots(float X, float Y, float dx, float dy, float rad, float aa){
  float r = floor(Y / dy + 0.5);
  float x = X / dx + 0.5 * mod(r, 2.0);
  float c = floor(x + 0.5);
  vec2 q = vec2((x - c) * dx, Y - r * dy);
  q += (hash22(vec2(r, c) + 3.7) - 0.5) * 0.07;     // set by hand, not machined
  float d = length(q * vec2(0.82, 1.08));            // a grain, a little longer than wide
  return vec3(1.0 - sstep(rad - aa, rad + aa, d), r, c);
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 ground = vec3(0.11, 0.12, 0.21);
  if (abs(s.faceY) < 0.45) return lin(ground * 0.8);
  float aa = max(0.7 * fwidth(X), 0.012);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.run.y < 0.5 && s.faceY < 0.0;
  float sh = back ? 0.72 : 1.0;
  float rad = back ? 0.19 : 0.215;
  vec3 c;
  if (isHelix > 0.5) {
    // body sections, each painted flat in one colour; rows of grains change colour row by row
    float k = X / 8.0 + hash11(s.chain * 1.7 + s.seed);
    float id = floor(k);
    float bk = mod(id + floor(hash11(s.chain + s.seed) * 3.0), 3.0);
    vec3 base = bk < 1.0 ? vec3(0.78, 0.16, 0.12) : (bk < 2.0 ? vec3(0.12, 0.30, 0.74) : vec3(0.10, 0.52, 0.26));
    float baseK = bk < 1.0 ? 2.0 : (bk < 2.0 ? 4.0 : 3.0);
    vec3 d = bDots(X, Y, 0.64, 0.55, rad, aa);
    float ck = mod(d.y + id * 2.0, 7.0);
    if (abs(ck - baseK) < 0.5) ck = mod(ck + 1.0, 7.0);
    c = mix(base * sh, bPal(ck) * sh, d.x);
    // a row of white grains across the body where one section meets the next
    vec2 sq = vec2((fract(k) - 0.5) * 8.0, Y);
    float seam = abs(abs(sq.x) - 4.0);
    vec2 g = vec2(seam, (fract(Y / 0.5) - 0.5) * 0.5);
    c = mix(c, bPal(0.0) * sh, (1.0 - sstep(0.17 - aa, 0.17 + aa, length(g * vec2(1.0, 0.9)))) * step(seam, 0.3));
  } else if (s.ss > 1.5) {
    vec3 base = vec3(0.93, 0.66, 0.08);
    vec3 d = bDots(X, Y, 0.58, 0.52, rad * 0.95, aa);
    float ck = floor(hash12(d.yz + s.seed) * 6.0) + 2.0;   // red, green, blue, pink, orange, (white)
    if (ck > 6.5) ck = 0.0;
    if (s.arrow > 0.5) { base = vec3(0.80, 0.14, 0.12); ck = 0.0; }
    c = mix(base * sh, bPal(ck) * sh, d.x);
  } else {
    // loops: only the grains, one row on the plain ground
    float x = X / 0.62 + hash11(s.chain + s.seed);
    float cI = floor(x + 0.5);
    vec2 q = vec2((x - cI) * 0.62, Y);
    float dot_ = 1.0 - sstep(0.26 - aa, 0.26 + aa, length(q * vec2(0.85, 1.0)));
    c = mix(ground * 1.15, bPal(mod(cI, 7.0)) * sh, dot_);
  }
  // poster colour, laid by hand: slightly uneven
  c *= 0.94 + 0.10 * fbm2(vec2(X * 0.9, Y * 3.0) + s.seed * 2.0);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.05, 0.05, 0.10], color2: [0.07, 0.06, 0.12], width: 1.8, widthVar: 0.15, wobble: 0.3, crease: 0.9, softness: 0.6, frequency: 0.8 },
};
