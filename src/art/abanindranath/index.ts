import { ArtStyle, baseInk } from '../types';

/**
 * Abanindranath Tagore (1871–1951) — the Bengal School wash, as he worked it out after Okakura and the
 * visits of Taikan and Hishida to Calcutta (1902–05). Thin tempera and transparent watercolour laid on
 * in layers; between layers the sheet is soaked and washed under water, so every colour loses its edge
 * and its strength and the picture settles into a mist of muted tones: soft sepia, dusty green, pale
 * ochre, smoky blue-grey. Hardly any outline: a fine, faint sepia line where a form needs holding, and
 * otherwise edges that melt into the toned paper. Forms that recede sink into an atmospheric haze.
 *   helices — a warm sepia-rose wash, deepened where the form turns, blooming at the edges;
 *   strands — a dusty sage-green wash with a paler, washed-out centre;
 *   loops   — pale ochre, almost lost in the paper;
 *   behind  — whatever lies deep in the picture fades to a smoky blue-grey haze.
 * Drawn from our own reading of the technique; no artwork is reproduced.
 */
export const abanindranathStyle: ArtStyle = {
  id: 'abanindranath',
  label: 'Abanindranath Tagore',
  technique: 'Bengal School wash: layered tempera and watercolour washed out under water into misty, muted sepia, dusty green and pale ochre on warm toned paper, soft melting edges, a faint sepia line, and a blue-grey haze where forms recede.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.3, strandWidth: 2.9, strandThickness: 0.3, arrowWidth: 4.1, coilWidth: 1.2, coilThickness: 0.35, coilFlatness: 4, flatness: 8 },
  paper: { color: [0.86, 0.80, 0.67], grain: 0.6, fibre: 0.25, through: 0.55 },
  translucency: 0.3,
  art: {
    note: 'the washed sheet: helices soften into long tapering veils of colour, strands into willow leaves, loops into a thin drifting line — forms suggested in mist rather than drawn.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'petal', amount: 0.75 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 0.6, min: 0.35 } }, helixWidth: 5.2, strandWidth: 3.6, coilWidth: 0.9 },
  },
  surfaceGLSL: /* glsl */ `
// depth towards the viewer (Å from the protein centre), along the default view axis, anchored to the protein
float towardEye(){
  vec3 zc = normalize(cross(uFrameX, uFrameY));
  vec3 zk = uObjKey - uFrameX * uKey.x - uFrameY * uKey.y;      // = az * key.z: tells which way the camera sits
  float sg = sign(dot(zc, zk) * uKey.z + 1e-6);
  return dot(vObjPos - uFrameC, zc) * sg;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 paper  = vec3(0.86, 0.80, 0.67);
  vec3 sepia  = vec3(0.64, 0.50, 0.44), sepiaD = vec3(0.46, 0.36, 0.33);
  vec3 sage   = vec3(0.58, 0.65, 0.52), sageD  = vec3(0.40, 0.48, 0.42);
  vec3 ochre  = vec3(0.84, 0.72, 0.50), ochreD = vec3(0.68, 0.56, 0.40);
  vec3 smoke  = vec3(0.60, 0.64, 0.68);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  // very soft modelling: the wash settles deeper where the form turns from the light, no hard terminator
  float L = halfLambert(s.n);
  float shade = sstep(0.85, 0.25, L);
  if (s.faceY < 0.0) shade = max(shade, 0.65);
  vec3 c, cd;
  // the wash drifts in hue along a form: sepia-rose to a smoky lilac-grey, sage to a bluish green
  float drift = vnoise1(X * 0.045 + s.chain * 5.3 + s.seed);
  if (isHelix > 0.5) { c = mix(sepia, vec3(0.66, 0.54, 0.52), 0.6 * drift); cd = mix(sepiaD, vec3(0.42, 0.42, 0.48), 0.5 * drift); }
  else if (s.ss > 1.5) { c = mix(sage, vec3(0.52, 0.62, 0.62), 0.5 * drift); cd = mix(sageD, vec3(0.36, 0.45, 0.48), 0.5 * drift); c = mix(c, paper, 0.25 * (1.0 - sstep(0.0, 0.6, a))); }
  else { c = ochre; cd = ochreD; }
  c = mix(c, cd, shade);
  if (abs(s.faceY) < 0.45) c = mix(cd, smoke, 0.3);
  // layered washes: broad, uneven blooms of pigment and back-runs where wet met damp
  float bloom = fbm2(vec2(X * 0.09, Y * 0.35) + s.seed * 1.7 + s.chain * 3.0);
  float runs  = fbm2(vec2(X * 0.22, Y * 0.9) + s.seed * 4.1);
  c *= 0.86 + 0.26 * bloom;
  float backrun = sstep(0.60, 0.66, runs) * (1.0 - sstep(0.66, 0.74, runs));   // the pale-cored, dark-rimmed cauliflower
  c = mix(c, c * 0.88, backrun * 0.7);
  c = mix(c, paper, 0.18 * sstep(0.68, 0.85, runs));
  // pigment gathers a little where the wash dried at the edge of the form
  // ...but the soaking has lifted the edges: the wash thins out into the paper across the form
  float lift = sstep(0.45, 1.0, a) * (0.6 + 0.4 * vnoise2(vec2(X * 0.5, s.across * 2.0) + s.seed));
  c = mix(c, paper, 0.38 * lift);
  // the sheet soaked and washed: colour lifted, muted towards the paper, a smoky blue-grey left in the hollows
  float lum = dot(c, vec3(0.3, 0.55, 0.15));
  c = mix(c, vec3(lum), 0.24);
  c = mix(c, paper, 0.22 + 0.12 * vnoise2(vec2(X * 0.4, Y * 1.3) + s.seed));
  c = mix(c, smoke * 0.95, 0.18 * shade);
  // atmospheric haze: what lies further back dissolves into a misty blue-grey on the paper
  float d = towardEye();
  float haze = sstep(8.0, -16.0, d);
  vec3 mist = mix(paper, smoke, 0.45);
  c = mix(c, mist, 0.7 * haze);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.42, 0.28, 0.18], color2: [0.50, 0.38, 0.28], width: 0.9, widthVar: 0.6, wobble: 0.3, crease: 0, softness: 1.4, frequency: 0.8, breaks: 0.45, opacity: 0.42, pooling: 0.12, misregister: [1.2, -0.8], dissolve: 0.8, dissolveWidth: 4.0 },
};
