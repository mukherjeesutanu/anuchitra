import { ArtStyle, baseInk } from '../types';

/**
 * Kerala mural painting (temple and palace walls, 15th–19th c.; Mattancherry, Ettumanoor, Padmanabhapuram).
 * Mineral and vegetable colour bound in tender-coconut water and neem gum on fine lime plaster. The palette
 * is panchavarna, the five colours: red ochre, yellow ochre, green (the dominant colour), white and lamp
 * black. Figures are densely ornamented; contours are fine, crisp black lines; shading is done with a
 * darker tone of the same colour laid toward the edges, so forms swell and round off without highlights.
 *   helices — green, deepening to a dark green at the edges, encircled at intervals by yellow ornament
 *             bands (red-ochre core, white bead rows, black rules) and edged with a yellow border;
 *   strands — yellow ochre deepening to orange-ochre at the edges, a red-ochre border of black-ruled
 *             triangles (a crown / necklace motif) and a white bead spine;
 *   loops   — red ochre with yellow beads;
 *   backs   — a darker tone of the same colour; thin side edges are black.
 * Drawn from our own reading of the style; no artwork, deity or iconography is reproduced.
 */
export const keralaMuralStyle: ArtStyle = {
  id: 'keralamural',
  label: 'Kerala mural',
  technique: 'Panchavarna temple mural on lime plaster: green helices shaded darker toward their edges and ringed with yellow ornament bands, yellow-ochre strands with red-ochre triangle borders, red-ochre loops; crisp fine black outline.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.3, helixThickness: 0.34, strandWidth: 2.9, strandThickness: 0.34, arrowWidth: 4.3, coilWidth: 1.2, coilThickness: 0.34, coilFlatness: 4, flatness: 7 },
  paper: { color: [0.90, 0.84, 0.68], grain: 0.45, fibre: 0.05, through: 0.08 },
  art: {
    note: 'temple ornament: helices swell into lobed, necklace-like bands, strands taper like crown points, and loops rise as the flame tongues of the prabhavali aureole that frames every Kerala figure.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 5 }, face: 'all', gap: 0.9, outline: { helix: { kind: 'scallop', amount: 0.45, lobes: 5 }, strand: { kind: 'taper', amount: 0.7 }, coil: { kind: 'flame', amount: 0.8 } }, helixWidth: 5.2, strandWidth: 3.6, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 green  = vec3(0.24, 0.47, 0.20), greenD = vec3(0.08, 0.22, 0.10);
  vec3 yellow = vec3(0.92, 0.70, 0.17), yellowD = vec3(0.70, 0.38, 0.08);
  vec3 red    = vec3(0.70, 0.20, 0.09), redD = vec3(0.40, 0.09, 0.05);
  vec3 white  = vec3(0.96, 0.93, 0.84);
  vec3 black  = vec3(0.05, 0.04, 0.03);
  if (abs(s.faceY) < 0.45) return lin(black);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // shading by a darker tone of the same colour: toward the edges and where the form turns from the light
  float L = halfLambert(s.n);
  float sh = clamp(sstep(0.35, 1.0, a) * 0.75 + (1.0 - L) * 0.45 + (back ? 0.35 : 0.0), 0.0, 1.0);
  vec3 c;
  if (isHelix > 0.5) {
    c = mix(green, greenD, sh);
    if (!back) {
      // yellow ornament bands at intervals: red-ochre core with white beads, black rules
      float P = 5.0;
      float u = fract(X / P + hash11(s.chain * 2.1 + s.seed)) * P;   // Å into the panel
      float bw = 1.1;
      if (u < bw) {
        float v = abs(u - bw * 0.5);
        c = mix(yellow, yellowD, sstep(0.3, 1.0, a) * 0.7);
        c = mix(c, red, 1.0 - sstep(0.17, 0.19, v));
        float bead = 1.0 - sstep(0.07, 0.10, length(vec2(v, (fract(Y / 0.42) - 0.5) * 0.42)));
        c = mix(c, white, bead * (1.0 - sstep(0.17, 0.19, v)));
        c = mix(c, black, (1.0 - sstep(0.02, 0.035, abs(v - 0.2))) + (1.0 - sstep(0.02, 0.035, abs(v - 0.5))));
        // pendant points hanging from the band
      } else if (u < bw + 0.7) {
        float px = (fract(Y / 0.6) - 0.5) * 0.6;
        float tri = step(u - bw, 0.7 - abs(px) * 2.0);
        c = mix(c, mix(yellow, yellowD, 0.4), tri * (1.0 - sstep(0.7, 0.78, a)));
        c = mix(c, black, tri * (1.0 - step(u - bw, 0.7 - abs(px) * 2.0 - 0.06)) * (1.0 - sstep(0.7, 0.78, a)));
      }
    }
    // yellow border along each edge between black rules
    float bd = sstep(0.76, 0.78, a);
    c = mix(c, mix(yellow, yellowD, 0.35), bd);
    c = mix(c, black, (1.0 - sstep(0.012, 0.03, abs(a - 0.77))) + sstep(0.93, 0.95, a));
  } else if (s.ss > 1.5) {
    c = mix(yellow, yellowD, sh);
    if (!back) {
      // red-ochre border of black-ruled triangles along each edge
      float px = fract(X / 0.8) - 0.5;
      float e = (a - 0.62) / 0.3;
      if (e > 0.0) {
        c = mix(red, redD, sh * 0.6);
        float tri = step(e, 1.0 - abs(px) * 2.0);
        c = mix(c, mix(yellow, yellowD, 0.3), tri);
        c = mix(c, black, (1.0 - sstep(0.03, 0.08, abs(e - (1.0 - abs(px) * 2.0)))) * 0.9);
        c = mix(c, black, 1.0 - sstep(0.015, 0.04, abs(a - 0.62)));
      }
      // white bead spine between black hairlines
      float bead = 1.0 - sstep(0.09, 0.13, length(vec2((fract(X / 0.55) - 0.5) * 0.55, Y)));
      c = mix(c, white, bead);
      c = mix(c, black, (1.0 - sstep(0.012, 0.03, abs(abs(Y) - 0.2))) * (1.0 - bead));
    }
    if (s.arrow > 0.5) { c = mix(green, greenD, sh); c = mix(c, black, 1.0 - sstep(0.03, 0.06, a)); }
  } else {
    c = mix(red, redD, sh);
    float g = fract(X / 1.2 + hash11(s.chain + s.seed));
    c = mix(c, yellow, 1.0 - sstep(0.13, 0.18, length(vec2((g - 0.5) * 1.2, Y))));
    c = mix(c, black, 1.0 - sstep(0.03, 0.06, length(vec2((g - 0.5) * 1.2, Y))));
  }
  // mineral colour on lime: a dry, matt, slightly powdery surface
  float chalk = fbm2(vec2(X, Y) * 1.3 + s.seed * 5.0);
  c *= 0.94 + 0.10 * chalk;
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.04, 0.03, 0.02], color2: [0.04, 0.03, 0.02], width: 1.7, widthVar: 0.12, wobble: 0.05, crease: 1.1, softness: 0.35, frequency: 0.8, breaks: 0 },
};
