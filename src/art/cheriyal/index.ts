import { ArtStyle, baseInk } from '../types';

/**
 * Cheriyal scroll painting — Cheriyal, Telangana (the Nakashi painters). Long vertical scrolls of khadi
 * cloth sized with rice starch, white clay and gum, painted in bright flat colours and carried by
 * storytellers; the story runs in stacked panels separated by horizontal floral border bands. A bright red
 * ground dominates; figures are flat yellow, cobalt blue, white and green with a bold black outline and no
 * modelling.
 *   helices — scroll registers: big flat panels (yellow, blue, white) divided by green border bands
 *             carrying white-and-yellow flowers;
 *   strands — cobalt blue with a bold yellow stripe border;
 *   loops   — flat yellow;
 *   backs   — green.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const cheriyalStyle: ArtStyle = {
  id: 'cheriyal',
  label: 'Cheriyal scroll',
  technique: 'Telangana storyteller scroll: bright red khadi ground, helices divided into flat yellow, blue and white registers by green flower-border bands, blue strands, yellow loops, bold black outline, matte and unmodelled.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.6, helixThickness: 0.3, strandWidth: 3.1, strandThickness: 0.3, arrowWidth: 4.5, coilWidth: 1.5, coilThickness: 0.3, coilFlatness: 8, flatness: 14 },
  paper: { color: [0.84, 0.13, 0.09], grain: 0.3, fibre: 0.45, through: 0.03 },
  art: {
    note: 'the scroll: helices are squared off into upright story panels, strands and loops run only across and down the cloth, as the registers of a scroll unrolled by the storyteller.',
    fit: 0.3,
    stretch: 1.15,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 3 }, path: 'manhattan', sharp: true, face: 'all', blockEnds: true, gap: 0.8, helixWidth: 6.4, helixThickness: 0.4, strandWidth: 3.4, coilWidth: 1.3, flatness: 24, coilFlatness: 24 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 yellow = vec3(0.98, 0.80, 0.10);
  vec3 blue   = vec3(0.10, 0.30, 0.74);
  vec3 white  = vec3(0.97, 0.95, 0.88);
  vec3 green  = vec3(0.10, 0.56, 0.30);
  vec3 black  = vec3(0.05, 0.04, 0.04);
  vec3 red    = vec3(0.84, 0.13, 0.09);
  if (abs(s.faceY) < 0.45) return lin(black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  vec3 c;
  if (back) {
    c = green;
  } else if (isHelix > 0.5) {
    float P = 9.0, B = 1.8;
    float off = hash11(s.chain * 2.3 + s.seed);
    float k = X / P + off;
    float id = floor(k);
    float x = fract(k) * P;                  // 0..P within the register
    float h = hash11(id * 3.17 + s.chain);
    c = h < 0.4 ? yellow : (h < 0.72 ? blue : white);
    // a row of big red dots along the middle of some white and yellow registers
    vec2 dp = vec2(fract(x / 1.6) - 0.5, Y / 1.6);
    if (h > 0.72 || h < 0.18) c = mix(c, red, (1.0 - sstep(0.17, 0.22, length(dp))) * step(B + 0.5, x) * step(a, 0.55));
    // floral border band between registers: green with white flowers and yellow centres, bold black rules
    float inB = step(x, B);
    vec2 fp = vec2(x - B * 0.5, (fract(Y / 1.5 + 0.5) - 0.5) * 1.5);
    float ang = atan(fp.y, fp.x);
    float r = length(fp);
    float fl = 1.0 - sstep(0.0, 0.05, r - (0.34 + 0.16 * cos(ang * 5.0)));
    vec3 bc = mix(green, white, fl);
    bc = mix(bc, yellow, 1.0 - sstep(0.12, 0.16, r));
    c = mix(c, bc, inB);
    float rule = (1.0 - sstep(0.08, 0.14, abs(x - B))) + (1.0 - sstep(0.08, 0.14, x)) + (1.0 - sstep(0.08, 0.14, P - x));
    c = mix(c, black, min(rule, 1.0));
  } else if (s.ss > 1.5) {
    c = blue;
    c = mix(c, yellow, sstep(0.60, 0.64, a) * (1.0 - sstep(0.84, 0.88, a)));
    if (s.arrow > 0.5) c = yellow;
  } else {
    c = yellow;
  }
  // starch-and-clay sized khadi: matte, slightly uneven
  c *= 0.95 + 0.08 * fbm2(vec2(X * 0.4, Y * 2.0) + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.04, 0.03, 0.03], color2: [0.04, 0.03, 0.03], width: 4.4, widthVar: 0.15, wobble: 0.3, crease: 2.2, softness: 0.5, frequency: 0.6 },
};