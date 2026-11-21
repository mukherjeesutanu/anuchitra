import { ArtStyle, baseInk } from '../types';

/**
 * Ajanta cave murals (Maharashtra, chiefly the 5th c. Vakataka-period caves). Not true fresco but tempera:
 * earth and mineral colours bound in glue, laid on a mud-and-straw render finished with a thin coat of
 * lime. The palette is warm and earthy — red ochre, yellow ochre, terre verte (green earth), kaolin white,
 * lamp black and the precious lapis lazuli blue. The drawing starts as a red-brown underdrawing that stays
 * as the final contour: confident, even, a little thick, closing full and rounded forms. Volume comes from
 * soft tonal modelling — a deeper tone toward the edges and pale highlights laid along the ridge of a form
 * (the brow, the nose, the shoulder). Fifteen centuries have flaked the paint away in patches down to the
 * plaster and crazed the rest with fine cracks.
 *   helices — warm ochre flesh, modelled down to red ochre at the edges with a pale ridge highlight and,
 *             now and then, a string of white pearls (the jewellery of the figures) across the form;
 *   strands — terre verte green, modelled darker at the edges; arrowheads lapis blue;
 *   loops   — deep red ochre (the colour of the grounds and garments);
 *   backs   — a deeper, browner tone of the same colour;
 *   losses  — patches of lost paint showing the buff plaster (and the red underdrawing at their edges),
 *             crazed with craquelure — anchored to the protein so they do not crawl.
 * Drawn from our own reading of the style; no artwork, figure or iconography is reproduced.
 */
export const ajantaStyle: ArtStyle = {
  id: 'ajanta',
  label: 'Ajanta mural',
  technique: 'Ancient tempera on lime plaster: ochre helices softly modelled down to red ochre with pale ridge highlights and pearl strings, terre-verte strands with lapis arrowheads, red-ochre loops; a confident red-brown contour, the paint crazed and flaked away to the plaster in patches.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.55, strandWidth: 2.8, strandThickness: 0.5, arrowWidth: 4.2, coilWidth: 1.3, coilThickness: 0.6, coilFlatness: 2.5, flatness: 4 },
  paper: { color: [0.80, 0.68, 0.50], grain: 0.75, fibre: 0.12, through: 0.12 },
  art: {
    note: 'the cave wall: helices swell into the full, rounded, gently tapering limbs and lotus buds of the Ajanta figures, strands into long lanceolate leaves, loops into the soft looping sashes and stems that tie a crowded wall together.',
    fit: 0.3,
    stretch: 1.05,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 5 }, face: 'all', gap: 0.9, wave: { amp: 0.8, period: 22 }, outline: { helix: { kind: 'petal', amount: 0.35 }, strand: { kind: 'petal', amount: 1.1 }, coil: { kind: 'brush', amount: 0.3, min: 0.7 } }, helixWidth: 5.4, strandWidth: 3.4, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
// craquelure: distance to the nearest cell border of a jittered cell pattern (F2 - F1)
float crackle(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = hash22(i + g);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return d2 - d1;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 ochre  = vec3(0.86, 0.65, 0.36), ochreL = vec3(0.96, 0.82, 0.56);
  vec3 redO   = vec3(0.64, 0.25, 0.11), redOD  = vec3(0.38, 0.12, 0.06);
  vec3 verte  = vec3(0.40, 0.52, 0.34), verteD = vec3(0.20, 0.30, 0.19), verteL = vec3(0.64, 0.72, 0.52);
  vec3 lapis  = vec3(0.27, 0.38, 0.56), lapisD = vec3(0.14, 0.20, 0.34);
  vec3 kaolin = vec3(0.95, 0.91, 0.82);
  vec3 plaster = vec3(0.83, 0.73, 0.57);
  vec3 under  = vec3(0.62, 0.30, 0.16);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  float L = halfLambert(s.n);
  // soft modelling: deeper toward the edges and where the form turns away; a pale ridge highlight
  float edge = sstep(0.30, 1.0, a);
  float turn = 1.0 - sstep(0.25, 0.95, L);
  float sh = clamp(edge * 0.75 + turn * 0.55 + (back ? 0.30 : 0.0), 0.0, 1.0);
  float ridge = (1.0 - sstep(0.05, 0.45, a)) * sstep(0.55, 0.95, L) * (back ? 0.0 : 1.0);
  vec3 c;
  if (abs(s.faceY) < 0.45) {
    c = redOD;
  } else if (isHelix > 0.5) {
    c = mix(ochre, redO, sh);
    c = mix(c, redOD, sstep(0.75, 1.0, sh) * 0.6);
    c = mix(c, ochreL, ridge * 0.85);
    if (!back) {
      // a string of pearls slung across the form now and then
      float P = 6.5;
      float k = floor(X / P + hash11(s.chain * 1.9 + s.seed));
      float u = (fract(X / P + hash11(s.chain * 1.9 + s.seed)) - 0.5) * P;
      if (hash11(k * 3.1 + s.chain + s.seed) > 0.4) {
        float sag = u - 0.25 * (1.0 - s.across * s.across);
        float cord = 1.0 - sstep(0.03, 0.06, abs(sag));
        float pearl = 1.0 - sstep(0.09, 0.13, length(vec2(sag, (fract(Y / 0.32) - 0.5) * 0.32)));
        c = mix(c, redOD, cord * 0.8 * (1.0 - sstep(0.85, 0.9, a)));
        c = mix(c, kaolin, pearl * (1.0 - sstep(0.85, 0.9, a)));
        c = mix(c, redOD, (1.0 - sstep(0.012, 0.03, abs(length(vec2(sag, (fract(Y / 0.32) - 0.5) * 0.32)) - 0.12))) * 0.5 * (1.0 - sstep(0.85, 0.9, a)));
      }
    }
  } else if (s.ss > 1.5) {
    vec3 b = verte, d = verteD;
    if (s.arrow > 0.5) { b = lapis; d = lapisD; }
    c = mix(b, d, sh);
    c = mix(c, s.arrow > 0.5 ? mix(lapis, kaolin, 0.4) : verteL, ridge * 0.7);
    // a fine pale vein down the middle of the leaf-like strand
    if (!back) c = mix(c, verteL, (1.0 - sstep(0.03, 0.07, abs(Y))) * 0.6 * (1.0 - s.arrow));
  } else {
    c = mix(redO, redOD, sh * 0.9);
    c = mix(c, mix(redO, ochre, 0.45), ridge * 0.6);
  }
  // age: the pigment has faded and dulled unevenly
  vec2 W = s.canvas;
  float fade = fbm2(W * 0.08 + s.seed * 2.3);
  c = mix(c, mix(c, plaster, 0.45), 0.35 * sstep(0.45, 0.85, fade));
  // grainy tempera on lime: powdery mottling
  c *= 0.90 + 0.16 * fbm2(vec2(X, Y) * 2.2 + s.seed * 5.0);
  // craquelure, anchored to the protein
  float cr = crackle(W * 0.55 + s.seed * 7.0);
  float crack = (1.0 - sstep(0.02, 0.07, cr)) * (0.55 + 0.45 * sstep(0.35, 0.65, vnoise2(W * 0.3)));
  c = mix(c, c * 0.55, crack * 0.7);
  // losses: patches where the paint has flaked to the plaster, the red underdrawing showing at their rims
  float loss = fbm2(W * 0.16 + vec2(X, Y) * 0.04 + s.seed * 11.0) + 0.18 * (vnoise2(W * 1.6 + s.seed) - 0.5);
  loss -= 0.10 * (1.0 - sstep(0.35, 0.6, fbm2(W * 0.05 + s.seed * 4.0)));
  float lo = 0.70;
  if (loss > lo - 0.035) {
    float inner = sstep(lo - 0.005, lo + 0.005, loss);
    vec3 pl = plaster * (0.94 + 0.08 * vnoise2(W * 2.0 + s.seed));
    c = mix(mix(c, under, 0.75), pl, inner);
    c = mix(c, redOD * 0.8, (1.0 - sstep(0.004, 0.012, abs(loss - lo))) * 0.7);
  }
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.44, 0.15, 0.07], color2: [0.32, 0.11, 0.06], width: 2.4, widthVar: 0.25, wobble: 0.12, crease: 1.1, softness: 0.5, frequency: 0.6, breaks: 0.05, opacity: 0.95, dissolve: 0.12, dissolveWidth: 0.9 },
};
