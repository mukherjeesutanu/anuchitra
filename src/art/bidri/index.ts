import { ArtStyle, baseInk } from '../types';

/**
 * Bidri — the inlaid metalwork of Bidar, Karnataka (and Hyderabad), from the Bahmani sultanate onwards.
 * A cast alloy of zinc with a little copper is engraved, inlaid with pure silver wire and sheet
 * (tarkashi wire, taihnishan sheet), polished, then blackened with a paste of soil from the Bidar fort
 * and sal ammoniac: the body turns a deep, velvety matte black that the silver does not take, so the
 * inlay stands out brilliant and glinting. Patterns: the poppy plant, flowering vines, chevrons,
 * lattices and borders.
 *   helices — matte black with silver sheet chevron bands at the edges and poppy roundels (petals in
 *             sheet, stem lines in wire) along the middle;
 *   strands — black with a silver wire vine scroll and leaves, silver border wires;
 *   loops   — black with twin silver wires;
 *   backs   — plain black body with a single wire and a row of silver dots.
 * The silver is polished metal (view-dependent reflection and glints); the body is matte with only a broad satin
 * sheen. The piece is shown against a pale stone ground, as on a museum plinth, so the black body reads.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const bidriStyle: ArtStyle = {
  id: 'bidri',
  label: 'Bidri',
  technique: 'Matte blackened zinc alloy inlaid with polished silver: chevron borders and poppy roundels on the helices, a wire vine scroll on the strands, twin wires along the loops; the body velvety and dull, the silver glinting with the view.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.3, helixThickness: 0.5, strandWidth: 2.9, strandThickness: 0.5, arrowWidth: 4.2, coilWidth: 1.2, coilThickness: 0.6, coilFlatness: 3, flatness: 6 },
  paper: { color: [0.84, 0.80, 0.72], grain: 0.25, fibre: 0.0, through: 0.0 },
  art: {
    note: 'the hookah base and the box lid: helices become rounded cartouches of inlay, strands taper like vine leaves, loops are the plain wire lines that tie the panels together.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.1, outline: { helix: { kind: 'petal', amount: 0.6 }, strand: { kind: 'taper', amount: 0.7 }, coil: { kind: 'brush', amount: 0.2, min: 0.8 } }, helixWidth: 5.4, strandWidth: 3.6, coilWidth: 1.0 },
  },
  surfaceGLSL: /* glsl */ `
vec3 silver(Surface s, float tilt){
  vec3 n = normalize(s.n + s.bin * tilt);
  vec3 r = reflect(-s.v, n);
  float env = 0.5 + 0.5 * r.y;
  vec3 c = mix(vec3(0.66, 0.67, 0.70), vec3(0.97, 0.97, 0.99), sstep(0.10, 0.75, env));
  c += vec3(1.0) * pow(max(dot(n, normalize(normalize(KEY) + s.v)), 0.0), 40.0) * 0.8;
  return c;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // the body: deep matte black, a very soft broad sheen only
  float L = halfLambert(s.n);
  vec3 body = mix(vec3(0.035, 0.034, 0.038), vec3(0.15, 0.15, 0.16), sstep(0.35, 1.0, L));
  // a soft, broad satin sheen from the oiled finish (velvety, never mirror-like) gives the black its form
  body += vec3(0.10, 0.10, 0.11) * pow(max(dot(s.n, normalize(normalize(KEY) + s.v)), 0.0), 6.0);
  body *= 0.9 + 0.2 * vnoise2(vec2(X * 3.0, Y * 7.0) + s.seed);
  float inlay = 0.0;
  float tilt = 0.0;
  if (abs(s.faceY) < 0.45) {
    inlay = 0.0;
  } else if (back) {
    inlay = max(1.0 - sstep(0.06, 0.11, abs(a - 0.7)), (1.0 - sstep(0.08, 0.14, length(vec2((fract(X / 1.2) - 0.5) * 1.2, Y)))));
  } else if (isHelix > 0.5) {
    // chevron bands of silver sheet at both edges
    float ch = fract(X / 0.9 + (a - 0.82) * 1.6 * sign(s.across));
    float chev = (1.0 - sstep(0.18, 0.24, abs(ch - 0.5))) * step(0.70, a) * step(a, 0.92);
    float rule = (1.0 - sstep(0.04, 0.07, abs(a - 0.66))) + (1.0 - sstep(0.04, 0.07, abs(a - 0.95)));
    // poppy roundels on a wire stem along the middle
    float P = 3.0;
    vec2 q = vec2((fract(X / P) - 0.5) * P, Y);
    float r = length(q), th = atan(q.y, q.x);
    float petal = 0.82 * (0.70 + 0.30 * cos(th * 4.0));
    float poppy = (1.0 - sstep(petal - 0.04, petal, r)) * (1.0 - (1.0 - sstep(0.25, 0.30, r)) * sstep(0.12, 0.17, r));
    float vein = (1.0 - sstep(0.02, 0.05, abs(sin(th * 4.0)) * r)) * step(0.3, r) * step(r, petal - 0.1);
    poppy *= 1.0 - vein;
    float stem = (1.0 - sstep(0.05, 0.09, abs(Y))) * step(0.85, r);
    inlay = max(max(chev, rule), max(poppy, stem));
    tilt = (poppy > 0.5 ? 0.25 * cos(th * 4.0) : 0.0);
  } else if (s.ss > 1.5) {
    // vine scroll: a sine stem with leaves alternating either side
    float st = Y - 0.38 * sin(X * 1.9);
    float stem = 1.0 - sstep(0.06, 0.10, abs(st));
    float P = 3.3069;
    float k = floor(X / (P * 0.5));
    float u = fract(X / (P * 0.5)) - 0.5;
    float sd = mod(k, 2.0) < 1.0 ? 1.0 : -1.0;
    vec2 lq = vec2(u * P * 0.5 * 0.9, (Y - 0.38 * sin(X * 1.9)) * sd - 0.42);
    float leaf = 1.0 - sstep(0.27, 0.31, length(vec2(lq.x * 0.7, lq.y * 1.55)));
    float rule = 1.0 - sstep(0.04, 0.07, abs(a - 0.88));
    inlay = max(max(stem, leaf), rule);
    if (s.arrow > 0.5) inlay = max(inlay, (1.0 - sstep(0.03, 0.06, abs(fract(X / 0.7 + a) - 0.5) - 0.0)) * 0.0 + rule);
  } else {
    inlay = (1.0 - sstep(0.07, 0.12, abs(a - 0.45)));
  }
  vec3 c = mix(body, silver(s, tilt), inlay);
  return lin(min(c, vec3(1.3)));
}`,
  ink: { ...baseInk, color: [0.02, 0.02, 0.02], color2: [0.02, 0.02, 0.02], width: 2.0, widthVar: 0.0, wobble: 0.0, crease: 0.8, softness: 0.4, frequency: 1.0 },
};
