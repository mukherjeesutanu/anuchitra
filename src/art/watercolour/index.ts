import { ArtStyle, baseInk } from '../types';

/**
 * Transparent watercolour on cold-pressed paper. The paper is the white: every colour is a thin wash that
 * lets it glow through. Pigment flows to the wet edge of a wash and dries there as a darker rim; inside, it
 * settles unevenly into soft blooms and, in the granulating pigments, into a fine speckle in the paper's
 * hollows. Shadows are glazed in a cool complementary over the dry first wash. Highlights are paper left bare.
 *   helices — alizarin crimson to rose madder;  strands — ultramarine and cerulean;  loops — sap green
 *   into yellow ochre;  no hard outline, only the wash edges and a faint pencil line.
 */
export const watercolourStyle: ArtStyle = {
  id: 'watercolour',
  label: 'Watercolour',
  technique: 'Transparent washes on cold-pressed paper: crimson helices, ultramarine strands, sap-green loops; pigment pooling into dark wet edges, soft blooms and granulation, cool violet glazes in the shadows, highlights left as bare paper, only a faint pencil line.',
  mesh: 'smooth',
  ribbon: { helixWidth: 2.8, strandWidth: 2.6, arrowWidth: 4.0, coilWidth: 1.0, coilThickness: 0.7 },
  paper: { color: [0.975, 0.965, 0.94], grain: 0.45, fibre: 0.08, through: 0.65 },
  art: {
    note: 'a loose sketch: helices melt into soft rounded pools of colour, strands into broad tapering strokes of the flat brush, loops into a single fluid line.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 5 }, face: 'all', gap: 1.1, outline: { helix: { kind: 'petal', amount: 0.3 }, strand: { kind: 'brush', amount: 0.6 }, coil: { kind: 'taper', amount: 0.5, min: 0.5 } }, helixWidth: 5.2, strandWidth: 3.8, coilWidth: 1.3 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  vec2 W = s.canvas;
  float a = abs(s.across);
  float L = halfLambert(s.n);
  bool back = s.faceY < 0.0;
  vec3 p1, p2;
  if (s.ss > 1.5) { p1 = vec3(0.30, 0.42, 0.80); p2 = vec3(0.40, 0.66, 0.86); }
  else if (s.ss > 0.5) { p1 = vec3(0.78, 0.16, 0.30); p2 = vec3(0.92, 0.46, 0.52); }
  else { p1 = vec3(0.36, 0.56, 0.20); p2 = vec3(0.86, 0.66, 0.30); }
  // wet-in-wet: the two pigments of a form mingle in slow blobs
  float mingle = fbm2(W * 0.22 + s.seed * 3.0);
  vec3 pig = mix(p1, p2, sstep(0.3, 0.75, mingle));
  // pigment density: thin in the middle of a lit form, collecting at the wet edge
  float dens = 0.45 + 0.25 * (1.0 - L);
  dens += 0.35 * sstep(0.72, 0.98, a);                         // dark dried rim
  float bloom = fbm2(W * 0.5 + s.seed * 9.0);
  dens *= 0.75 + 0.5 * bloom;                                   // uneven settling
  dens -= 0.35 * sstep(0.2, 0.9, fbm2(W * 0.9 + s.seed * 4.0)) * sstep(0.8, 1.0, L);   // a back-run of clear water
  // granulation: pigment grains in the hollows of the paper
  float gran = vnoise2(W * 22.0 + s.seed) * vnoise2(W * 9.0 - s.seed);
  dens += 0.22 * sstep(0.25, 0.6, gran) * (s.ss > 1.5 ? 1.0 : 0.5);
  dens = clamp(dens, 0.0, 1.0);
  // highlights: paper left white on the brightest ridge
  float hi = sstep(0.9, 0.99, L) * (1.0 - sstep(0.0, 0.5, a)) * (back ? 0.0 : 1.0);
  dens *= 1.0 - 0.85 * hi;
  vec3 paper = vec3(0.975, 0.965, 0.94);
  // transparent wash: subtractive, like light through a coloured film
  vec3 c = paper * pow(pig, vec3(dens * 1.6));
  // a cool glaze over the shadow side
  float sh = (1.0 - sstep(0.25, 0.7, L)) + (back ? 0.5 : 0.0);
  c *= mix(vec3(1.0), vec3(0.70, 0.66, 0.86), clamp(sh, 0.0, 1.0) * 0.7);
  if (abs(s.faceY) < 0.45) c *= vec3(0.78, 0.74, 0.86);
  return lin(clamp(c, 0.0, 1.0));
}`,
  ink: { ...baseInk, color: [0.42, 0.40, 0.42], color2: [0.42, 0.40, 0.42], width: 0.7, widthVar: 0.4, breaks: 0.45, wobble: 0.25, softness: 0.8, opacity: 0.35, pooling: 0.75, misregister: [1.2, -0.8], dissolve: 0.55, dissolveWidth: 1.4, frequency: 0.7 },
};
