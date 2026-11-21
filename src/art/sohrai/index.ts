import { ArtStyle, baseInk } from '../types';

/**
 * Sohrai and Khovar — the mud-wall painting of the Kurmi, Santhal, Munda, Oraon and other communities of
 * Hazaribagh (Jharkhand). Sohrai is painted after the harvest with the earth itself: red ochre (geru),
 * black manganese earth, white kaolin (dudhi mati) and yellow ochre, laid with fingers, twigs and rags on
 * the mud wall. Khovar, the marriage painting, is sgraffito: the wall is plastered with pale kaolin, a coat
 * of dark earth is laid over it while wet, and a broken comb (or the fingers) is dragged through the dark
 * coat so that bundles of thick parallel lines of the pale layer appear — waves, arcs, chevrons, lotus and
 * animal forms all built of combed lines.
 *   helices — black earth combed through to the kaolin in bundles of parallel lines: waves, rainbow arcs
 *             springing from one edge, chevrons, sections parted by a row of finger dots;
 *   strands — red-ochre coat combed in chevrons; arrow heads black earth;
 *   loops   — a yellow-ochre finger stroke edged with black;
 *   backs   — the kaolin layer with the dark earth left in the combed lines.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const sohraiStyle: ArtStyle = {
  id: 'sohrai',
  label: 'Sohrai Khovar',
  technique: 'Hazaribagh mud-wall sgraffito: black and red-ochre earth coats combed through to pale kaolin in bundles of thick parallel lines — waves, arcs, chevrons — with finger dots, yellow-ochre finger-stroke loops, on a mud-plastered wall.',
  mesh: 'smooth',
  ribbon: { helixWidth: 4.2, helixThickness: 0.3, strandWidth: 3.4, strandThickness: 0.3, arrowWidth: 4.8, coilWidth: 1.4, coilThickness: 0.3, coilFlatness: 7, flatness: 12 },
  paper: { color: [0.80, 0.71, 0.56], grain: 0.8, fibre: 0.25, through: 0.0 },
  art: {
    note: 'the Khovar wall: every helix opens into a broad combed body like the animals and lotus forms on a marriage room wall, every strand a combed leaf, every loop a single ochre finger stroke.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, face: 'all', gap: 1.2, wave: { amp: 0.5, period: 8 }, outline: { helix: { kind: 'petal', amount: 0.9 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 0.5, min: 0.6 } }, helixWidth: 6.8, strandWidth: 4.4, coilWidth: 1.6 },
  },
  surfaceGLSL: /* glsl */ `
// a comb of four teeth dragged along the level lines of phi; returns (cut, shadow of the cut wall)
vec2 kComb(float phi, float aa, float jag){
  float P = 1.75;                  // one pass of the comb and the space before the next
  float t = fract(phi / P) * P;
  float sp = 0.36, w = 0.12;
  float k = clamp(floor((t - 0.2) / sp + 0.5), 0.0, 3.0);
  float d = t - 0.2 - k * sp;
  float cut = 1.0 - sstep(w - aa, w + aa, abs(d) + jag);
  float shadow = (1.0 - sstep(w + 0.06, w + 0.10, d)) * sstep(w - 0.02, w + 0.02, d);
  return vec2(cut, shadow);
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 kaolin = vec3(0.92, 0.88, 0.78);
  vec3 black  = vec3(0.12, 0.10, 0.09);
  vec3 geru   = vec3(0.62, 0.22, 0.12);
  vec3 ochre  = vec3(0.82, 0.58, 0.20);
  if (abs(s.faceY) < 0.45) return lin(black * 1.3);
  float aa = max(0.7 * fwidth(X), 0.015);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.run.y < 0.5 && s.faceY < 0.0;
  // the comb snags on grit: ragged cut edges
  float jag = 0.05 * (vnoise2(vec2(X * 7.0, Y * 7.0) + s.seed) - 0.5) + 0.04 * (vnoise2(vec2(X * 1.5, Y * 1.5) - s.seed) - 0.5);
  vec3 coat, cutCol = kaolin;
  float phi;
  float dots = 0.0;
  if (isHelix > 0.5) {
    coat = black;
    float P = 6.5;
    float k = X / P + hash11(s.chain * 2.9 + s.seed);
    float id = floor(k);
    float xl = (fract(k) - 0.5) * P;
    float kind = floor(hash11(id * 1.37 + s.chain * 3.3 + s.seed) * 3.0);
    if (kind < 1.0) phi = Y + 0.65 * sin(X * 0.95 + id);                         // waves along the body
    else if (kind < 2.0) phi = length(vec2(xl * 0.9, Y + (mod(id, 2.0) < 1.0 ? 2.4 : -2.4)));  // rainbow arcs from one edge
    else phi = xl * 1.0 + abs(Y) * 1.1;                                           // chevrons
    // a row of kaolin finger dots across the body between one combing and the next
    float seam = abs(abs(xl) - P * 0.5);
    vec2 g = vec2(seam, (fract(Y / 0.75) - 0.5) * 0.75);
    dots = (1.0 - sstep(0.24 - aa, 0.24 + aa, length(g))) ;
    phi = seam < 0.45 ? 1e3 : phi;   // the dot row is left uncombed
  } else if (s.ss > 1.5) {
    coat = s.arrow > 0.5 ? black : geru;
    phi = s.arrow > 0.5 ? Y * 1.0 : X * 0.8 + abs(Y) * 1.2;
  } else {
    // a yellow-ochre finger stroke edged with black
    vec3 c = mix(ochre, black, sstep(0.66, 0.74, a));
    c *= 0.9 + 0.15 * fbm2(vec2(X * 1.2, Y * 4.0) + s.seed);
    return lin(c);
  }
  vec2 cut = phi > 900.0 ? vec2(0.0) : kComb(phi, aa, jag);
  // the coat stops short of the edge: a frame of uncombed earth
  cut *= 1.0 - sstep(0.80, 0.86, a);
  if (back) { vec3 t = coat; coat = cutCol; cutCol = t * 0.9; }
  vec3 c = coat;
  c = mix(c, coat * 0.6, cut.y);
  c = mix(c, cutCol, cut.x);
  c = mix(c, kaolin, dots);
  // earth on a mud wall: mottled coat, the kaolin showing a little through thin places
  float mott = fbm2(vec2(X * 0.6, Y * 2.0) + s.seed * 3.0);
  c *= 0.88 + 0.2 * mott;
  c = mix(c, kaolin * 0.8, 0.12 * sstep(0.65, 0.9, vnoise2(vec2(X * 2.5, Y * 5.0) + s.seed)) * (1.0 - cut.x));
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.12, 0.09, 0.07], color2: [0.30, 0.12, 0.07], width: 2.6, widthVar: 0.35, wobble: 0.6, crease: 1.0, softness: 0.7, frequency: 1.2, breaks: 0.04, dissolve: 0.15, dissolveWidth: 1.0 },
};
