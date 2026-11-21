import { ArtStyle, baseInk } from '../types';

/**
 * Lippan kaam — the mud-and-mirror relief work of Kutch (Gujarat), made by the Rabari, Mutwa, Meghwal and
 * other communities on the walls of the round bhunga houses. Clay mixed with camel or donkey dung is
 * rolled into thin coils and pressed on the wall in geometric patterns — zigzags, triangles, diamonds,
 * concentric rings and rosettes, borders of chevrons — and small round mirrors (abhla) are set into the
 * clay in the centres of the figures. The relief is washed white with clay or lime, so it stands pale and
 * raised against the earthen wall, and the mirrors flash in lamplight.
 *   helices — panels between raised double borders: a row of mirrors in clay rims down the centre, a
 *             zigzag ridge on each side with small mirrors set in its triangles;
 *   strands — a full-width zigzag ridge with a mirror in each triangle; arrow heads clay filled, one mirror;
 *   loops   — a raised twisted clay coil;
 *   backs   — bare wall inside a single raised border, a row of clay dots down the middle.
 * The clay is lit like relief (raised ridges with a cast shadow); each mirror is tilted a little in its
 * bed and reflects the room, catching the key light.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const lippanStyle: ArtStyle = {
  id: 'lippan',
  label: 'Lippan',
  technique: 'Kutch mud-and-mirror relief: raised white clay coils in zigzags, borders and rosettes on an earthen wall, small round mirrors set in clay rims that reflect the room and flash with the light.',
  mesh: 'smooth',
  ribbon: { helixWidth: 4.0, helixThickness: 0.35, strandWidth: 3.4, strandThickness: 0.35, arrowWidth: 4.8, coilWidth: 1.2, coilThickness: 0.5, coilFlatness: 3, flatness: 10 },
  paper: { color: [0.25, 0.16, 0.11], grain: 0.6, fibre: 0.15, through: 0.0 },
  art: {
    note: 'the bhunga wall: every helix becomes a round clay rosette with a mirror at its heart and a ring of mirrors about it, every strand a mirror-studded triangle, every loop a raised clay coil.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 3, coil: 3 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'disc', max: 13 }, strand: { kind: 'taper', amount: 1 }, coil: { kind: 'brush', amount: 0.2, min: 0.8 } }, helixWidth: 5.0, strandWidth: 4.4, coilWidth: 1.0 },
  },
  surfaceGLSL: /* glsl */ `
float lR(float d, float w, float aa){ return 1.0 - sstep(w - aa, w + aa, abs(d)); }
float lDisc(vec2 q, float r, float aa){ return 1.0 - sstep(r - aa, r + aa, length(q)); }
// a small mirror: tilted a little in its clay bed, reflecting the dim room, a window and the lamp
vec3 lMirror(Surface s, float id){
  vec3 n = normalize(s.n + (hash11(id) - 0.5) * 0.7 * s.tangent + (hash11(id + 7.3) - 0.5) * 0.7 * s.bin);
  vec3 r = reflect(-s.v, n);
  vec3 c = mix(vec3(0.30, 0.31, 0.34), vec3(0.78, 0.86, 0.95), sstep(-0.5, 0.6, r.y));
  c = mix(c, vec3(0.86, 0.60, 0.34), 0.40 * sstep(0.1, 0.8, -r.x));
  float glint = pow(max(dot(r, normalize(KEY)), 0.0), 12.0);
  return c + vec3(1.3, 1.25, 1.1) * glint;
}
// helix panel clay (relief coverage) in (X along Å, b = signed across 0..1); m = mirror coverage, mid = mirror id
float lHelixClay(float X, float b, float aa, float ab, out float m, out float mid){
  float a = abs(b);
  float clay = 0.0;
  clay = max(clay, lR(a - 0.93, 0.045, ab));                  // outer border
  clay = max(clay, lR(a - 0.80, 0.035, ab));                  // inner border
  // centre row of mirrors in clay rims
  float Pm = 2.1;
  float k = X / Pm;
  float id = floor(k + 0.5);
  vec2 q = vec2((k - id) * Pm, b * 2.0);
  clay = max(clay, lR(length(q) - 0.62, 0.08, aa));
  m = lDisc(q, 0.50, aa);
  mid = id;
  // zigzag ridges either side, tips touching the rims and the inner border
  float z = abs(fract(k) - 0.5) * 2.0;                         // 1 at the mirrors, 0 between
  float az = 0.36 + 0.40 * (1.0 - z);
  clay = max(clay, lR(a - az, 0.035, ab * 1.5));
  // a small mirror in each outer triangle, a clay dot in each inner one
  vec2 q2 = vec2((fract(k) - 0.5) * Pm, (a - 0.64) * 2.0);
  float m2 = lDisc(q2, 0.20, aa);
  clay = max(clay, lR(length(q2) - 0.27, 0.05, aa));
  if (m2 > m) { m = m2; mid = id + 31.0 + sign(b) * 0.5; }
  vec2 q3 = vec2((k - id) * Pm, (a - 0.48) * 2.0);
  clay = max(clay, lDisc(q3, 0.11, aa));
  return clay;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float b = s.across, a = abs(b);
  vec3 wall  = vec3(0.40, 0.25, 0.16);
  vec3 clayC = vec3(0.95, 0.92, 0.85);
  float L = halfLambert(s.n);
  if (abs(s.faceY) < 0.45) return lin(clayC * (0.55 + 0.3 * L));
  float aa = max(0.7 * fwidth(X), 0.015);
  float ab = max(0.7 * fwidth(b), 0.01);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool art = s.run.y > 0.5;
  bool back = !art && s.faceY < 0.0;
  float clay = 0.0, sh = 0.0, m = 0.0, mid = 0.0;
  float dm = 0.0, dmid = 0.0;
  if (back) {
    clay = lR(a - 0.88, 0.05, ab);
    vec2 qb = vec2((fract(X / 1.4) - 0.5) * 1.4, b * 1.8);
    clay = max(clay, lDisc(qb, 0.16, aa));
  } else if (isHelix > 0.5 && art) {
    // rosette medallion: a mirror at the heart, petals of clay, a ring of mirrors, concentric borders
    float qu = (s.run.x - 0.5) * 2.0;
    vec2 q = vec2(qu, b * sqrt(max(0.0, 1.0 - qu * qu)));
    float r = length(q);
    float ang = atan(q.y, q.x);
    float ra = clamp(fwidth(r), 0.002, 0.05);
    m = 1.0 - sstep(0.15 - ra, 0.15 + ra, r); mid = 1.0;
    clay = max(clay, lR(r - 0.19, 0.025, ra));
    float pet = 0.24 + 0.17 * abs(cos(ang * 4.0));
    clay = max(clay, lR(r - pet, 0.018, ra) * step(r, 0.42));
    float N = 8.0;
    float sa = (fract(ang / 6.2831853 * N + 0.5) - 0.5) / N * 6.2831853;
    vec2 qm = vec2(r * cos(sa) - 0.56, r * sin(sa));
    float m2 = 1.0 - sstep(0.075 - ra, 0.075 + ra, length(qm));
    clay = max(clay, lR(length(qm) - 0.098, 0.016, ra));
    if (m2 > m) { m = m2; mid = 2.0 + floor(ang / 6.2831853 * N + 0.5); }
    clay = max(clay, lR(r - 0.44, 0.018, ra));
    clay = max(clay, lR(r - 0.69, 0.018, ra));
    // chevron band between the outer rings
    float tri = abs(fract(ang / 6.2831853 * 28.0) - 0.5) * 2.0;
    clay = max(clay, lR(r - (0.745 + 0.11 * tri), 0.016, ra) * step(0.72, r) * step(r, 0.88));
    clay = max(clay, lR(r - 0.90, 0.02, ra));
    float M = 22.0;
    float sb = (fract(ang / 6.2831853 * M + 0.5) - 0.5) / M * 6.2831853;
    float m3 = 1.0 - sstep(0.035 - ra, 0.035 + ra, length(vec2(r * cos(sb) - 0.955, r * sin(sb))));
    if (m3 > m) { m = m3; mid = 40.0 + floor(ang / 6.2831853 * M + 0.5); }
    // the shadow: the same rings sampled a step towards the lamp
    float r2 = length(q + vec2(0.012, -0.012));
    sh = max(lR(r2 - 0.44, 0.018, ra), max(lR(r2 - 0.69, 0.018, ra), lR(r2 - 0.90, 0.02, ra)));
  } else if (isHelix > 0.5) {
    clay = lHelixClay(X, b, aa, ab, m, mid);
    sh = lHelixClay(X + 0.06, b - 0.035, aa, ab, dm, dmid);
  } else if (s.ss > 1.5) {
    float P = 1.9;
    float k = X / P;
    float z = abs(fract(k) - 0.5) * 2.0;
    // one zigzag across the full width, a mirror in each triangle
    float zz = -0.78 + 1.56 * z;
    clay = max(clay, lR(b - zz, 0.05, ab * 1.5));
    clay = max(clay, lR(a - 0.92, 0.05, ab));
    float id = floor(k);
    vec2 q = vec2((fract(k) - 0.5) * P, (b + 0.42) * 1.7);
    vec2 q2 = vec2((fract(k + 0.5) - 0.5) * P, (b - 0.42) * 1.7);
    m = max(lDisc(q, 0.24, aa), lDisc(q2, 0.24, aa)); mid = id * 2.0 + step(0.5, lDisc(q2, 0.24, aa));
    clay = max(clay, max(lR(length(q) - 0.31, 0.05, aa), lR(length(q2) - 0.31, 0.05, aa)));
    sh = max(lR(b + 0.03 - zz, 0.05, ab * 1.5), lR(a - 0.95, 0.05, ab));
    if (s.arrow > 0.5) {
      clay = 1.0 - lR(a - 0.6, 0.04, ab) * 0.6;
      vec2 qa = vec2((fract(X / 2.4) - 0.5) * 2.4, b * 1.6);
      m = lDisc(qa, 0.36, aa); mid = floor(X / 2.4) + 77.0;
      sh = 0.0;
    }
  } else {
    // a twisted clay coil, raised and white
    float groove = lR(fract((X + Y * 1.6) / 0.45) - 0.5, 0.10, aa / 0.45);
    vec3 c = clayC * (0.62 + 0.42 * L) * (1.0 - 0.28 * groove);
    return lin(c);
  }
  // the wall: earthen, mottled, lit softly; ridges stand pale and lit with a cast shadow below them
  vec3 c = wall * (0.85 + 0.25 * fbm2(vec2(X * 0.7, Y * 2.0) + s.seed * 2.0)) * (0.75 + 0.3 * L);
  c = mix(c, c * 0.55, sh * (1.0 - clay));
  vec3 lit = clayC * (0.80 + 0.25 * L) * (0.93 + 0.08 * vnoise2(vec2(X * 8.0, Y * 8.0) + s.seed));
  c = mix(c, lit, clay);
  c = mix(c, lMirror(s, mid + s.chain * 13.0), m);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.93, 0.90, 0.82], color2: [0.85, 0.80, 0.72], width: 1.7, widthVar: 0.2, wobble: 0.25, crease: 0.8, softness: 0.6, frequency: 1.0, breaks: 0.0 },
};
