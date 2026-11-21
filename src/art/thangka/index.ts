import { ArtStyle, baseInk } from '../types';

/**
 * Thangka / Paubha — the scroll painting of Tibet, Nepal (the Newar paubha) and the Himalaya.
 * Ground mineral pigments bound in hide glue on primed cotton: malachite green, azurite blue, cinnabar
 * red, orpiment yellow, lead white, with lines and highlights in shell gold. Every form is closed by a
 * fine gold line; haloes and aureoles are laid as concentric bands of rainbow colour, each band shaded
 * softly from its edge (the painter's blended "shading by dots and washes"); clouds are stylised scrolls
 * curling into spirals. Here on a deep malachite-green ground, as used for protective-deity scrolls.
 *   helices — rainbow bands running along the ribbon (azurite, malachite, orpiment, vermilion, cinnabar,
 *             white at the heart), each edged by a gold line; in art mode each helix is a round halo of
 *             concentric rainbow rings;
 *   strands — malachite green, softly shaded to the edge, with pale-green cloud scrolls and a gold rim;
 *   loops   — cinnabar red with a gold centre line; in art mode they curl into cloud scrolls;
 *   backs   — azurite blue, deepened.
 * Drawn from our own reading of the style; no artwork, deity or iconographic figure is reproduced.
 */
export const thangkaStyle: ArtStyle = {
  id: 'thangka',
  label: 'Thangka / Paubha',
  technique: 'Mineral pigments on a deep malachite ground: helices as rainbow halo bands (azurite to cinnabar, white heart), malachite strands with pale cloud scrolls, cinnabar loops; soft edge-shading inside each band and a fine shell-gold line closing every form.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.26, strandWidth: 2.9, strandThickness: 0.28, arrowWidth: 4.3, coilWidth: 1.2, coilThickness: 0.3, coilFlatness: 6, flatness: 12 },
  paper: { color: [0.07, 0.25, 0.21], grain: 0.35, fibre: 0.2, through: 0.0 },
  art: {
    note: 'the aureole and the cloud: every helix becomes a round halo of concentric rainbow rings, every strand a flame-shaped leaf of the lotus throne, every loop a cloud scroll curling into its spiral.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 0.9, curl: { radius: 1.8, turns: 1.2 }, outline: { helix: { kind: 'disc', amount: 1.0, max: 14 }, strand: { kind: 'flame', amount: 0.8 }, coil: { kind: 'brush', amount: 0.4, min: 0.6 } }, helixWidth: 6.0, strandWidth: 3.6, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 rainbow(float k){
  // halo bands from the rim to the heart
  vec3 c0 = vec3(0.12, 0.25, 0.62);   // azurite
  vec3 c1 = vec3(0.16, 0.55, 0.42);   // malachite
  vec3 c2 = vec3(0.95, 0.78, 0.22);   // orpiment
  vec3 c3 = vec3(0.92, 0.45, 0.16);   // vermilion orange
  vec3 c4 = vec3(0.78, 0.13, 0.12);   // cinnabar
  vec3 c5 = vec3(0.96, 0.93, 0.86);   // lead white heart
  if (k < 1.0) return c0; if (k < 2.0) return c1; if (k < 3.0) return c2; if (k < 4.0) return c3; if (k < 5.0) return c4; return c5;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 gold   = vec3(0.93, 0.72, 0.28);
  vec3 azur   = vec3(0.12, 0.25, 0.62), azurD = vec3(0.06, 0.12, 0.36);
  vec3 mal    = vec3(0.18, 0.56, 0.42), malD = vec3(0.07, 0.30, 0.24), malL = vec3(0.62, 0.85, 0.70);
  vec3 cinn   = vec3(0.78, 0.14, 0.12), cinnD = vec3(0.45, 0.06, 0.07);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  if (abs(s.faceY) < 0.45) return lin(gold * 0.8);
  bool back = s.faceY < 0.0;
  bool art = s.run.y > 0.5;
  float L = halfLambert(s.n);
  vec3 c;
  if (isHelix > 0.5) {
    // concentric bands: across the ribbon (science) or round the halo centre (art mode disc)
    float r = a;
    if (art) { float u = s.run.x * 2.0 - 1.0; r = sqrt(u * u + s.across * s.across * max(1.0 - u * u, 0.0)); }
    float k = (1.0 - r) * 6.0;           // 0 at the rim .. 6 at the heart
    float b = floor(k);
    float f = fract(k);
    c = rainbow(b);
    // each band shaded softly from its outer edge inwards (paler towards the heart side)
    c = mix(c * 0.62, mix(c, vec3(1.0), 0.18), sstep(0.0, 0.85, f));
    // a fine gold line between bands
    float line = 1.0 - sstep(0.035, 0.09, min(f, 1.0 - f) * (b < 0.5 ? 9.0 : 1.0));
    c = mix(c, gold, line * step(0.02, 1.0 - r) );
    if (back) c = mix(azurD, azur, 0.4 + 0.4 * f);
  } else if (s.ss > 1.5) {
    c = back ? azurD : mix(mal, malD, sstep(0.35, 1.0, a));
    if (!back) {
      // cloud scrolls: a row of spirals in pale malachite along the band
      float P = 3.2;
      vec2 q = vec2((fract(X / P) - 0.5) * P, Y);
      float rr = length(q);
      float ang = atan(q.y, q.x);
      float spiral = abs(fract((rr * 2.4 - ang / 6.2831853) + 0.5) - 0.5);
      float cloud = (1.0 - sstep(0.09, 0.16, spiral)) * (1.0 - sstep(1.0, 1.25, rr));
      c = mix(c, malL, cloud * 0.9);
      c = mix(c, vec3(0.95, 0.97, 0.92), (1.0 - sstep(0.10, 0.20, rr)));
    }
    if (s.arrow > 0.5 && !back) c = mix(c, vec3(0.95, 0.78, 0.22), 0.35 * (1.0 - a));
    c = mix(c, gold, sstep(0.84, 0.90, a));
  } else {
    c = back ? cinnD : mix(cinn, cinnD, sstep(0.3, 1.0, a));
    c = mix(c, gold, 1.0 - sstep(0.10, 0.20, a));
  }
  // soft modelling by the painter's washes, never cast light
  c *= 0.80 + 0.30 * L;
  // ground mineral pigment: fine grain
  c *= 0.94 + 0.10 * vnoise2(vec2(X * 6.0, Y * 9.0) + s.seed);
  // shell-gold glints a little where the gold faces the light
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.90, 0.70, 0.26], color2: [0.80, 0.58, 0.18], width: 2.0, widthVar: 0.1, wobble: 0.05, crease: 1.0, softness: 0.4, frequency: 0.6 },
};
