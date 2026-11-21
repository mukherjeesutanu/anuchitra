import { ArtStyle, baseInk } from '../types';

/**
 * Kalighat pat — Kolkata, 19th century; the patuas who sold paintings to pilgrims at the Kalighat temple.
 * Transparent watercolour on cheap machine-made mill paper, painted fast. A single, large, sweeping brush
 * outline, and volume suggested by a dark tonal band that hugs the inside of the outline and fades towards
 * the middle of the form — the distinctive Kalighat modelling, a kind of rounded shading without a light
 * source. A small palette: indigo, yellow ochre, vermilion, lamp-black, with tin-foil / silver highlights
 * on jewellery.
 *   helices — pale indigo wash deepening into dark indigo along both edges;
 *   strands — pale ochre deepening to burnt ochre at the edges, a pale highlight down the middle;
 *   loops   — vermilion strokes darkening at their sides;
 *   backs   — the same washes, one tone deeper;
 *   occasional rows of tin highlights on the helices.
 * Unlike the flat Jamini Roy style, every form here is modelled by the outline shading.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const kalighatStyle: ArtStyle = {
  id: 'kalighat',
  label: 'Kalighat pat',
  technique: 'Bazaar watercolour on mill paper: one large sweeping black outline, indigo, ochre and vermilion washes darkened in a tonal band that hugs the outline and fades inward, a few tin highlights.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.3, strandWidth: 3.0, strandThickness: 0.3, arrowWidth: 4.3, coilWidth: 1.4, coilThickness: 0.5, coilFlatness: 3, flatness: 8 },
  paper: { color: [0.95, 0.93, 0.87], grain: 0.22, fibre: 0.08, through: 0.4 },
  art: {
    note: 'the patua\u2019s sweep: each helix is one full, rounded volume pulled in a single stroke and shaded from its outline inward, strands swell and taper like a limb, loops are long unbroken curves.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 5 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'brush', amount: 0.25 }, strand: { kind: 'brush', amount: 0.55 }, coil: { kind: 'taper', amount: 0.6, min: 0.5 } }, helixWidth: 5.4, strandWidth: 4.2, coilWidth: 1.6 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 indL = vec3(0.62, 0.70, 0.84), indD = vec3(0.10, 0.14, 0.36);
  vec3 ochL = vec3(0.96, 0.84, 0.60), ochD = vec3(0.52, 0.30, 0.12);
  vec3 verL = vec3(0.92, 0.44, 0.30), verD = vec3(0.50, 0.10, 0.06);
  vec3 black = vec3(0.06, 0.05, 0.05);
  vec3 paper = vec3(0.95, 0.93, 0.87);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // the outline shading: dark next to the contour, fading into the middle of the form. On flat bands the
  // contour is the band edge (|across| -> 1); where a band or tube turns away it is the silhouette
  float fr = 1.0 - abs(dot(normalize(s.n), normalize(s.v)));
  float wob = 0.08 * (fbm2(vec2(X * 0.35, s.seed * 3.0)) - 0.5);
  float edge = sstep(0.25 + wob, 1.0, a);
  edge = edge * edge * (0.6 + 0.4 * edge);
  float sh = max(edge, sstep(0.35, 0.95, fr) * 0.9);
  if (abs(s.faceY) < 0.45) sh = 1.0;
  if (back) sh = mix(sh, 1.0, 0.35);
  vec3 L, D;
  if (isHelix > 0.5) { L = indL; D = indD; }
  else if (s.ss > 1.5) { L = ochL; D = ochD; }
  else { L = verL; D = verD; }
  vec3 c = mix(L, D, clamp(sh, 0.0, 1.0));
  // watercolour: the brush leaves the wash a little uneven, lighter in the middle
  float wash = fbm2(vec2(X * 0.25, Y * 1.2) + s.seed * 1.7);
  c = mix(c, paper, 0.12 * (1.0 - sh) * sstep(0.45, 0.8, wash));
  c *= 0.94 + 0.10 * wash;
  // tin highlights: on some helix turns a row of small silver beads down the middle
  vec3 col = lin(c);
  if (isHelix > 0.5 && !back) {
    float k = X / 6.0 + hash11(s.chain + s.seed);
    float on = step(0.62, hash11(floor(k) * 2.1 + s.chain));
    vec2 g = vec2((fract(X / 0.9) - 0.5) * 0.9, Y);
    float bead = (1.0 - sstep(0.16, 0.22, length(g))) * on * step(abs(fract(k) - 0.5), 0.3);
    vec3 tin = mix(vec3(0.55, 0.57, 0.60), vec3(0.95, 0.96, 0.98), sstep(0.3, 0.9, halfLambert(s.n)));
    col = mix(col, lin(tin) + 0.4 * blinn(s.n, s.v, 40.0), bead);
    col = mix(col, lin(black), (1.0 - sstep(0.015, 0.05, abs(length(g) - 0.21))) * on * step(abs(fract(k) - 0.5), 0.3));
  }
  return col;
}`,
  ink: { ...baseInk, color: [0.05, 0.04, 0.04], color2: [0.12, 0.08, 0.10], width: 3.4, widthVar: 0.6, wobble: 0.25, crease: 1.2, softness: 0.55, frequency: 0.35, breaks: 0.02, pooling: 0.25 },
};