import { ArtStyle, baseInk } from '../types';

/**
 * Western Indian manuscript painting (Gujarat and Rajasthan, 12th–16th c.), best known from the illustrated
 * Jain Kalpasūtra and Kālakācāryakathā on paper. Flat, brilliant colour with no modelling: a red ground,
 * ultramarine (lapis) blue, gold and yellow, white, a little green; a wiry black line that is angular and
 * crisp; textiles patterned with tiny repeated dots, rosettes and stripes.
 *   helices — gold, patterned with rows of small red rosettes;
 *   strands — lapis blue with a white dotted border, arrowheads white;
 *   loops   — white;  ground — the vermilion red of the page.
 * Drawn from our own reading of the tradition; no folio, figure or iconography is reproduced.
 */
export const jainManuscriptStyle: ArtStyle = {
  id: 'jainmanuscript',
  label: 'Jain manuscript',
  technique: 'Western Indian (Jain Kalpasūtra) manuscript painting: flat brilliant colour on a vermilion page — gold helices sown with tiny red rosettes, lapis strands with white dotted borders, white loops — no modelling, a wiry angular black line.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.0, helixThickness: 0.5, strandWidth: 2.6, strandThickness: 0.5, arrowWidth: 4.0, coilWidth: 1.0, coilThickness: 0.6, flatness: 4 },
  paper: { color: [0.74, 0.12, 0.08], grain: 0.25, fibre: 0.2, through: 0.0 },
  art: {
    note: 'the page: helices become the gold, angular, patterned robes of the figures, strands sharp lapis pennants, loops the white lines of the architecture.',
    fit: 0.3,
    ribbon: { smooth: { helix: 6, strand: 3, coil: 3 }, face: 'all', gap: 1.0, outline: { helix: { kind: 'disc', max: 12 }, strand: { kind: 'taper', amount: 1 }, coil: { kind: 'brush', amount: 0.2, min: 0.8 } }, helixWidth: 5.0, strandWidth: 3.6, coilWidth: 1.0 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec2 W = s.canvas;
  vec3 gold = vec3(0.88, 0.68, 0.20), red = vec3(0.74, 0.12, 0.08);
  vec3 lapis = vec3(0.12, 0.20, 0.62), white = vec3(0.96, 0.94, 0.88), green = vec3(0.22, 0.48, 0.30);
  bool back = s.faceY < 0.0;
  vec3 c;
  if (abs(s.faceY) < 0.45) c = vec3(0.10, 0.08, 0.07);
  else if (s.ss > 1.5) {
    if (s.arrow > 0.5) c = white;
    else {
      c = back ? green : lapis;
      float border = sstep(0.68, 0.74, a);
      float dots = 1.0 - sstep(0.06, 0.10, length(vec2(fract(X / 0.55) - 0.5, (a - 0.84) / 0.55)));
      c = mix(c, white, border * dots);
      c = mix(c, red, sstep(0.88, 0.92, a));
    }
  } else if (s.ss > 0.5) {
    c = back ? mix(gold, red, 0.35) : gold;
    if (!back) {
      // rows of tiny four-petal rosettes
      vec2 q = vec2(X, Y) / 0.75;
      vec2 g = fract(q + vec2(0.5 * mod(floor(q.y), 2.0), 0.0)) - 0.5;
      float petal = min(length(g - vec2(0.12, 0.0)), min(length(g + vec2(0.12, 0.0)), min(length(g - vec2(0.0, 0.12)), length(g + vec2(0.0, 0.12)))));
      float ros = 1.0 - sstep(0.07, 0.10, petal);
      c = mix(c, red, ros * (1.0 - sstep(0.75, 0.8, a)));
      c = mix(c, red, (1.0 - sstep(0.02, 0.05, abs(a - 0.82))));
    }
  } else {
    c = white;
  }
  // flat colour, only the paper's own unevenness
  c *= 0.95 + 0.07 * vnoise2(W * 7.0 + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.06, 0.05, 0.05], color2: [0.06, 0.05, 0.05], width: 1.3, widthVar: 0.1, crease: 0.9, softness: 0.4, opacity: 1.0, frequency: 1.0 },
};
