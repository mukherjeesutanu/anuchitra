import { ArtStyle, baseInk } from '../types';

/**
 * Pahari painting, Kangra school (Himachal hills, later 18th – 19th c.). Luminous opaque-and-transparent
 * watercolour over a white priming on smooth burnished paper; a cool, lyrical but clear palette — fresh
 * leaf greens, cornflower and lapis blues, rose madder pinks and touches of white — with gentle modelling
 * that only breathes on the forms. The line is
 * the soul of it: a delicate, flowing, warm red-brown contour that swells a little and tapers.
 * Very little gold; the light, airy ground is left open.
 *   helices — rose madder, lifting toward white where they face the light, with sprigs of tiny white
 *             blossoms with yellow hearts, like a flowering tree;
 *   strands — fresh leaf green with fine darker veins (a willow / plantain leaf);
 *   loops   — cornflower blue, like a stream or a sash;
 *   backs   — a cooler, greyer tone of the same wash; thin side edges a deeper tone.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const pahariStyle: ArtStyle = {
  id: 'pahari',
  label: 'Pahari (Kangra)',
  technique: 'Kangra hill-painting: clear lyrical colour on white-primed paper: rose-madder helices with white blossom sprigs, fresh leaf-green strands with fine veins, cornflower-blue loops; gentle modelling, a fine flowing red-brown line.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.0, helixThickness: 0.3, strandWidth: 2.7, strandThickness: 0.3, arrowWidth: 4.0, coilWidth: 1.0, coilThickness: 0.3, coilFlatness: 4, flatness: 6 },
  paper: { color: [0.965, 0.95, 0.90], grain: 0.22, fibre: 0.1, through: 0.08 },
  art: {
    note: 'the Kangra line: every form becomes a long, tapering leaf or a flowing sash, and the whole drawing sways gently like the trees and streams of a Gita Govinda page.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 6 }, face: 'all', gap: 1.0, wave: { amp: 1.3, period: 16 }, outline: { helix: { kind: 'petal', amount: 0.55 }, strand: { kind: 'brush', amount: 0.6 }, coil: { kind: 'brush', amount: 0.5, min: 0.4 } }, helixWidth: 4.6, strandWidth: 3.2, coilWidth: 0.9 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  // clear, singing hill colour: rose madder, fresh leaf green, a cool lapis-cornflower blue
  vec3 rose  = vec3(0.92, 0.46, 0.55), roseD = vec3(0.70, 0.22, 0.38);
  vec3 leaf  = vec3(0.46, 0.70, 0.34), leafD = vec3(0.20, 0.44, 0.26);
  vec3 sky   = vec3(0.36, 0.56, 0.86), skyD  = vec3(0.18, 0.32, 0.64);
  vec3 white = vec3(0.99, 0.985, 0.97);
  float L = halfLambert(s.n);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  vec3 base, deep;
  if (isHelix > 0.5) { base = rose; deep = roseD; }
  else if (s.ss > 1.5) { base = leaf; deep = leafD; }
  else { base = sky; deep = skyD; }
  if (abs(s.faceY) < 0.45) return lin(deep);
  // gentle modelling: a breath of the deeper, cooler tone where the form turns away, white where it meets the light
  float m = sstep(0.20, 0.90, L) * (1.0 - 0.45 * sstep(0.55, 1.0, a));
  vec3 c = mix(deep, base, m);
  c = mix(c, white, 0.22 * sstep(0.75, 1.0, L) * (1.0 - a));
  if (back) c = mix(c, mix(deep, vec3(0.52, 0.54, 0.66), 0.2), 0.6);
  if (isHelix > 0.5 && !back) {
    // sprigs of tiny white blossoms, five dots round a pink heart, sparse
    float cell = 2.2;
    vec2 g = vec2(X / cell, Y / 1.1 + 0.5);
    vec2 gi = floor(g);
    vec2 jit = hash22(gi + s.seed) - 0.5;
    vec2 q = (fract(g) - 0.5 - jit * 0.35) * vec2(cell, 1.1);
    float on = step(0.55, hash12(gi * 1.3 + s.chain + s.seed));
    float r = length(q);
    float ang = atan(q.y, q.x);
    float petals = (1.0 - sstep(0.07, 0.10, length(q - 0.17 * vec2(cos(floor(ang / 1.2566 + 0.5) * 1.2566), sin(floor(ang / 1.2566 + 0.5) * 1.2566)))));
    c = mix(c, white, on * petals * (1.0 - sstep(0.7, 0.8, a)));
    c = mix(c, vec3(0.92, 0.70, 0.20), on * (1.0 - sstep(0.05, 0.08, r)));
    // a white hairline just inside each edge
    c = mix(c, white, 0.8 * sstep(0.80, 0.82, a) * (1.0 - sstep(0.86, 0.88, a)));
  } else if (s.ss > 1.5 && !back) {
    // fine leaf veins: a midrib and slanting side veins
    float rib = 1.0 - sstep(0.03, 0.06, abs(Y));
    float side = 1.0 - sstep(0.03, 0.06, abs(fract(X / 0.9 - abs(Y) * 0.6) - 0.5) * 0.9);
    c = mix(c, leafD * 0.75, max(rib, side * 0.6 * sstep(0.1, 0.25, a) * (1.0 - sstep(0.75, 0.85, a))));
    if (s.arrow > 0.5) c = mix(c, vec3(0.62, 0.78, 0.36), 0.4);
  } else if (!back) {
    // a stream: faint white ripples on the blue
    float rip = 1.0 - sstep(0.02, 0.05, abs(fract(X / 1.4 + 0.25 * sin(Y * 3.0)) - 0.5) * 1.4);
    c = mix(c, white, rip * 0.45);
  }
  // thin wash: soft granulation and blooms
  float g = fbm2(vec2(X, Y) * 0.8 + s.seed * 3.0);
  c = mix(c, white, 0.06 * sstep(0.55, 0.85, g));
  c *= 0.97 + 0.05 * vnoise2(vec2(X * 3.0, Y * 5.0));
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.40, 0.13, 0.08], color2: [0.30, 0.10, 0.14], width: 1.9, widthVar: 0.4, wobble: 0.12, crease: 0.9, softness: 0.4, frequency: 0.55, breaks: 0.02, opacity: 1.0, pooling: 0.12 },
};
