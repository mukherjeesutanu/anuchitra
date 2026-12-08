import { ArtStyle, baseInk } from '../types';

/**
 * Tholu Bommalata, the leather shadow-puppet theatre of Andhra Pradesh, whose great repertoire is the
 * Ramayana. Puppets are cut from goat or deer hide scraped thin until it is translucent, painted on both sides
 * with vegetable and mineral dyes — red, green, yellow, black — and pierced all over with punched holes in
 * rows, rosettes and borders. Held against a cloth screen lit from behind by an oil lamp (now a bulb), the
 * leather glows like stained glass: the colours deep and warm, the punched holes bright points of light, the
 * painted black lines and the thicker parts of the hide dark.
 *   helices — red leather, banded in black, pierced with rows of rosettes;
 *   strands — green leather with a pierced dotted border, arrowheads saffron yellow;
 *   loops   — dark brown hide, like the jointed limbs and the bamboo control sticks;
 *   ground  — the warm cloth screen, brightest at the centre where the lamp stands.
 * Drawn from the materials and craft of the tradition; no puppet, figure or deity is reproduced.
 */
export const tholuBommalataStyle: ArtStyle = {
  id: 'tholubommalata',
  label: 'Tholu Bommalata',
  technique: 'Andhra leather shadow puppets (the Ramayana theatre) lit from behind: translucent hide dyed red, green and saffron, glowing like stained glass, pierced with rows of punched holes that shine as points of lamplight, banded with black painted lines, against a warm lamp-lit cloth screen.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.5, strandWidth: 2.8, strandThickness: 0.45, arrowWidth: 4.2, coilWidth: 1.0, coilThickness: 0.55, flatness: 5 },
  paper: { color: [0.98, 0.84, 0.55], grain: 0.3, fibre: 0.45, through: 0.0 },
  translucency: 0.2,
  art: {
    note: 'the puppet: helices become the broad, jointed, ornamented bodies and crowns of the leather figures, strands their long pointed garments and weapons, loops the thin limbs and control sticks.',
    fit: 0.3,
    ribbon: { smooth: { helix: 7, strand: 4, coil: 3 }, face: 'all', gap: 1.1, outline: { helix: { kind: 'scallop', amount: 0.3, lobes: 5 }, strand: { kind: 'taper', amount: 1 }, coil: { kind: 'brush', amount: 0.2, min: 0.8 } }, helixWidth: 5.4, strandWidth: 3.6, coilWidth: 0.9 },
  },
  surfaceGLSL: /* glsl */ `
// distance to the nearest punched hole on a row of holes spaced P along X at height y0 (Å)
float holeRow(float X, float Y, float y0, float P, float r){
  return length(vec2((fract(X / P) - 0.5) * P, Y - y0)) - r;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec2 W = s.canvas;
  bool back = s.faceY < 0.0;
  vec3 lamp = vec3(1.0, 0.93, 0.72);
  vec3 dye, dyeD;
  float hole = 1.0;   // > 0 outside holes
  float black = 0.0;
  if (s.ss > 1.5) {
    if (s.arrow > 0.5) { dye = vec3(0.98, 0.64, 0.10); dyeD = vec3(0.72, 0.36, 0.04); }
    else { dye = vec3(0.30, 0.80, 0.40); dyeD = vec3(0.10, 0.44, 0.20); }
    // pierced dotted border just inside the edge, and a black painted rim
    hole = min(hole, length(vec2((fract(X / 0.55) - 0.5) * 0.55, (a - 0.70) * 1.3)) - 0.085);
    black = max(black, sstep(0.84, 0.88, a));
    if (s.arrow < 0.5) black = max(black, 1.0 - sstep(0.03, 0.06, abs(Y)));
  } else if (s.ss > 0.5) {
    // each chain is cut from its own dyed hide: vermilion, saffron, rose, or red again
    float pick = floor(hash11(s.chain * 7.3 + 1.0) * 3.0);
    if (mod(s.chain, 2.0) < 0.5) pick = 0.0;
    if (pick < 0.5)      { dye = vec3(1.0, 0.30, 0.16); dyeD = vec3(0.66, 0.10, 0.06); }
    else if (pick < 1.5) { dye = vec3(1.0, 0.70, 0.18); dyeD = vec3(0.76, 0.40, 0.06); }
    else                 { dye = vec3(1.0, 0.42, 0.46); dyeD = vec3(0.70, 0.16, 0.22); }
    // black painted bands across the body every few Å
    float bp = fract(X / 3.2);
    black = max(black, 1.0 - sstep(0.04, 0.07, abs(bp - 0.5)));
    black = max(black, sstep(0.86, 0.9, a));
    // between bands: a rosette of punched holes (centre + six petals) and a row of small holes at each edge
    vec2 q = vec2((bp - 0.25) * 3.2, Y);
    vec2 q2 = vec2((bp - 0.75) * 3.2, Y);
    float ros = 9.0;
    for (int k = 0; k < 6; k++) {
      float ang = float(k) * 1.0472;
      vec2 o = 0.32 * vec2(cos(ang), sin(ang));
      ros = min(ros, min(length(q - o), length(q2 - o)) - 0.07);
    }
    ros = min(ros, min(length(q), length(q2)) - 0.10);
    hole = min(hole, ros);
    hole = min(hole, length(vec2((fract(X / 0.5) - 0.5) * 0.5, (a - 0.76) * 1.2)) - 0.06);
  } else {
    dye = vec3(0.40, 0.22, 0.10); dyeD = vec3(0.22, 0.11, 0.05);
    black = max(black, sstep(0.80, 0.86, a));
  }
  if (abs(s.faceY) < 0.45) { dye = dyeD; black = 0.6; hole = 1.0; }
  // light through the hide: thicker, uneven parts of the leather pass less of it
  float thick = 0.55 * fbm2(W * 0.7 + s.seed * 3.0) + 0.45 * vnoise2(vec2(X, Y) * 3.0 + s.seed);
  float trans = 0.95 - 0.35 * thick - (back ? 0.25 : 0.0);
  trans *= 0.85 + 0.15 * sstep(0.9, 0.4, a);   // a little darker toward the cut edge
  vec3 c = lamp * mix(dyeD, dye, clamp(trans, 0.0, 1.0));
  c *= 0.95 + 0.3 * clamp(trans, 0.0, 1.0);
  // the lamp behind: the leather glows brightest where the hide is thinnest
  c += lamp * dye * 0.18 * sstep(0.5, 0.95, trans);
  // painted black lines: opaque, only a faint warm glow through
  c = mix(c, vec3(0.07, 0.04, 0.03), clamp(black, 0.0, 1.0) * 0.92);
  // punched holes: the lamp shines straight through, with a soft halo
  float h = 1.0 - sstep(-0.012, 0.012, hole);
  float halo = (1.0 - sstep(0.0, 0.08, hole)) * (1.0 - h);
  c = mix(c, c + lamp * 0.35, halo * (1.0 - black));
  c = mix(c, lamp * 1.02, h * (back ? 0.6 : 1.0));
  return lin(clamp(c, 0.0, 1.0));
}`,
  ink: { ...baseInk, color: [0.10, 0.05, 0.03], color2: [0.10, 0.05, 0.03], width: 1.6, widthVar: 0.15, wobble: 0.15, softness: 0.9, opacity: 0.9, frequency: 0.8, dissolve: 0.1, dissolveWidth: 0.6 },
};
