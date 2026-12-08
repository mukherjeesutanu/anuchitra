import { ArtStyle, baseInk } from '../types';

/**
 * Harappan painted pottery (Indus Valley civilisation, c. 2600–1900 BCE). Wheel-thrown jars were covered in
 * a red slip, burnished, and painted in black (iron-manganese) with a small set of geometric motifs that
 * recur from site to site: intersecting circles, pipal leaves, fish scales, chequerboards, wavy lines and
 * broad horizontal bands that ring the pot.
 *   helices — red slip ringed by black bands and filled with an intersecting-circle net;
 *   strands — black pipal leaves (a fine red midrib left in reserve), arrowheads solid black;
 *   loops   — black bands with a wavy line;  ground — the burnished red-orange of the slip.
 * Drawn from our own reading of the tradition; no vessel is reproduced.
 */
export const harappaStyle: ArtStyle = {
  id: 'harappa',
  label: 'Harappan pottery',
  technique: 'Indus Valley painted ware: black geometric decoration on burnished red slip; helices ringed with bands and filled with the intersecting-circle net, strands as black pipal leaves with a reserved red midrib, loops as bands and wavy lines.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.6, strandWidth: 2.8, strandThickness: 0.5, arrowWidth: 4.2, coilWidth: 1.0, coilThickness: 0.6, flatness: 4 },
  paper: { color: [0.72, 0.30, 0.16], grain: 0.35, fibre: 0.0, through: 0.0 },
  art: {
    note: 'the painted jar: helices swell into the broad decorated registers of a pot, strands into pipal leaves, loops into the wavy lines between bands.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 4 }, face: 'all', gap: 1.0, outline: { helix: { kind: 'disc', max: 12 }, strand: { kind: 'petal', amount: 1.2 }, coil: { kind: 'brush', amount: 0.3, min: 0.7 } }, helixWidth: 5.2, strandWidth: 3.4, coilWidth: 1.2 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec2 W = s.canvas;
  vec3 slip = vec3(0.74, 0.31, 0.16), slipD = vec3(0.56, 0.21, 0.10);
  vec3 black = vec3(0.09, 0.06, 0.05);
  float L = halfLambert(s.n);
  vec3 base = mix(slipD, slip, sstep(0.2, 0.8, L));
  float ink = 0.0;
  bool back = s.faceY < 0.0;
  if (s.ss > 1.5) {
    if (s.arrow > 0.5) ink = 1.0;
    else {
      // a pipal leaf: black, with the midrib and a few veins left in red
      float mid = 1.0 - sstep(0.04, 0.08, abs(Y));
      float vein = (1.0 - sstep(0.03, 0.06, abs(fract((X - abs(Y) * 0.8) * 0.8) - 0.5))) * sstep(0.1, 0.2, abs(Y)) * (1.0 - sstep(0.7, 0.8, a));
      ink = 1.0 - max(mid, vein) * (back ? 0.0 : 1.0);
    }
  } else if (s.ss > 0.5) {
    // bands at both edges, intersecting circles between
    float band = sstep(0.80, 0.84, a);
    float thin = (1.0 - sstep(0.025, 0.05, abs(a - 0.72)));
    float R = 0.85, P = 1.1;
    vec2 q = vec2(X, Y);
    vec2 g1 = (fract(q / P) - 0.5) * P;
    vec2 g2 = (fract(q / P + 0.5) - 0.5) * P;
    float circ = 1.0 - sstep(0.03, 0.06, min(abs(length(g1) - R * 0.5), abs(length(g2) - R * 0.5)));
    ink = max(band, max(thin, circ * (1.0 - sstep(0.66, 0.7, a))));
    if (back) ink = max(band, 0.0);
  } else {
    float wave = 1.0 - sstep(0.06, 0.11, abs(s.across - 0.45 * sin(X * 2.2)));
    ink = max(sstep(0.75, 0.8, a), wave);
  }
  if (abs(s.faceY) < 0.45) ink = 1.0;
  // painted by hand: the black is not quite even, and wears thin on the burnished high points
  float wear = vnoise2(W * 4.0 + s.seed) * 0.6 + vnoise2(W * 13.0) * 0.4;
  ink *= 0.88 + 0.12 * wear;
  vec3 c = mix(base, black, clamp(ink, 0.0, 1.0));
  // burnish: a soft sheen across the slip
  c += vec3(0.10, 0.06, 0.04) * pow(max(dot(s.n, normalize(normalize(KEY) + s.v)), 0.0), 18.0) * (1.0 - ink * 0.6);
  // chips and pits in the surface of the pot
  // small chips in the paint where the slip shows through
  float chip = sstep(0.86, 0.89, vnoise2(W * 2.2 + s.seed * 7.0));
  c = mix(c, slipD, chip * 0.8 * ink);
  return lin(clamp(c, 0.0, 1.0));
}`,
  ink: { ...baseInk, color: [0.10, 0.06, 0.05], color2: [0.10, 0.06, 0.05], width: 2.0, widthVar: 0.2, wobble: 0.2, softness: 0.6, opacity: 0.95, frequency: 0.7 },
};
