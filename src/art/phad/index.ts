import { ArtStyle, baseInk } from '../types';

/**
 * Phad painting — Shahpura and Bhilwara, Rajasthan (the Joshi painters). Long cloth scrolls (phad) of the
 * Pabuji and Devnarayan epics, unrolled at night for the bhopa's recital. Coarse cotton sized with wheat or
 * rice starch, burnished, painted in bright vegetable and mineral colours applied one at a time — yellow
 * first, then orange, green, brown, red, blue — and finished with a bold black outline. No shading; the
 * surface is densely crowded and spaces are filled with floral and vine motifs.
 *   helices — vermilion bands carrying a winding green vine with leaves and small white flowers;
 *   strands — leaf green set with yellow five-dot flowers, blue-edged;
 *   loops   — flat blue;
 *   backs   — orange.
 * The orange-yellow ground is the first colour laid.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const phadStyle: ArtStyle = {
  id: 'phad',
  label: 'Phad',
  technique: 'Rajasthani epic scroll: orange-yellow starched cloth, flat vermilion, green and blue forms crowded with winding vines and five-dot flowers, bold even black outline, no shading.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.5, helixThickness: 0.3, strandWidth: 3.1, strandThickness: 0.3, arrowWidth: 4.5, coilWidth: 1.5, coilThickness: 0.3, coilFlatness: 8, flatness: 12 },
  paper: { color: [0.96, 0.74, 0.28], grain: 0.4, fibre: 0.5, through: 0.06 },
  art: {
    note: 'the crowded scroll: helices become squat flat figures, strands pointed banners and loops leafy vines that fill every gap between them, as the painter fills the phad.',
    fit: 0.25,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 0.6, outline: { helix: { kind: 'petal', amount: 0.45 }, strand: { kind: 'taper', amount: 0.7 }, coil: { kind: 'scallop', lobes: 6, amount: 0.6 } }, helixWidth: 7.0, strandWidth: 4.6, coilWidth: 2.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  float hw = max(s.phys.y / max(s.across, 1e-3), 0.0);
  vec3 red    = vec3(0.86, 0.16, 0.09);
  vec3 orange = vec3(0.95, 0.46, 0.08);
  vec3 green  = vec3(0.12, 0.50, 0.20);
  vec3 blue   = vec3(0.12, 0.26, 0.66);
  vec3 yellow = vec3(0.99, 0.80, 0.18);
  vec3 white  = vec3(0.98, 0.96, 0.90);
  vec3 black  = vec3(0.05, 0.04, 0.03);
  if (abs(s.faceY) < 0.45) return lin(black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  vec3 c;
  if (back) {
    c = orange;
    vec2 g = vec2(fract(X / 1.4) - 0.5, Y / 1.4);
    c = mix(c, red, 1.0 - sstep(0.14, 0.19, length(g)));
  } else if (isHelix > 0.5) {
    c = red;
    // a winding vine: green stem, leaves on alternate sides, small white flowers in the bends
    float ph = X * 1.05 + s.chain;
    float yv = 0.55 * s.across / max(a, 1e-3) * 0.0 + 0.42 * sin(ph);
    float stem = 1.0 - sstep(0.05, 0.10, abs(s.across - yv));
    float side = sign(cos(ph));
    vec2 lp = vec2(fract(ph / 3.14159) - 0.5, (s.across - yv + side * 0.3) * 2.2);
    float leaf = 1.0 - sstep(0.24, 0.30, length(vec2(lp.x * 1.9, lp.y)));
    vec2 fp = vec2(fract(ph / 3.14159 + 0.5) - 0.5, (s.across + side * 0.55) * 2.2);
    float fr = length(fp * vec2(1.6, 1.0));
    float flower = 1.0 - sstep(0.18, 0.23, fr);
    c = mix(c, green, max(stem, leaf));
    c = mix(c, black, (1.0 - sstep(0.025, 0.06, abs(length(vec2(lp.x * 1.9, lp.y)) - 0.27))) * 0.9);
    c = mix(c, white, flower * step(0.6, a) * 0.0 + flower);
    c = mix(c, yellow, 1.0 - sstep(0.06, 0.09, fr));
    // black edge rules
    c = mix(c, black, 1.0 - sstep(0.02, 0.05, abs(a - 0.86)));
  } else if (s.ss > 1.5) {
    c = green;
    vec2 g = vec2(fract(X / 1.6) - 0.5, Y / 1.6);
    float ang = atan(g.y, g.x);
    float r = length(g);
    float petals = 1.0 - sstep(0.06, 0.09, length(g - 0.2 * vec2(cos(floor(ang / 1.2566 + 0.5) * 1.2566), sin(floor(ang / 1.2566 + 0.5) * 1.2566))));
    c = mix(c, yellow, petals * step(a, 0.7));
    c = mix(c, red, (1.0 - sstep(0.06, 0.09, r)) * step(a, 0.7));
    c = mix(c, blue, sstep(0.76, 0.80, a));
    if (s.arrow > 0.5) { c = yellow; c = mix(c, red, 1.0 - sstep(0.1, 0.14, a)); }
  } else {
    c = blue;
  }
  // vegetable colour on starched cloth: flat, faintly uneven
  c *= 0.95 + 0.08 * fbm2(vec2(X * 0.5, Y * 2.5) + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.04, 0.03, 0.02], color2: [0.04, 0.03, 0.02], width: 3.4, widthVar: 0.08, wobble: 0.15, crease: 1.6, softness: 0.45, frequency: 0.8 },
};