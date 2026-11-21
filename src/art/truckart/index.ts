import { ArtStyle, baseInk } from '../types';

/**
 * Pakistani truck art — the painted and mirrored lorries of Karachi, Rawalpindi, Peshawar and Quetta.
 * Gloss enamel and signwriter's paint in the most saturated colours to hand (signal red, chrome yellow,
 * parrot green, cobalt, hot pink, orange), divided into dense panels of flowers, rosettes and geometric
 * borders, every shape held by a crisp black line; and chamak patti — reflective foil tape cut into
 * triangles, diamonds and petals, laid as a glittering mosaic that flashes in the headlights. Borders are
 * scalloped. Nothing is left plain; the effect is joyous and very busy.
 *   helices — a row of panels, each its own enamel colour with a painted rosette, between yellow
 *             scalloped borders and black-and-white dash rules;
 *   strands — chamak patti: a mosaic of foil triangles in silver, gold, red, green and blue that
 *             flash with the view, framed by a red rule;
 *   loops   — candy-striped bands of alternating enamel colours;
 *   backs   — cobalt with small white dots.
 * Drawn from our own reading of the style; no artwork, lettering, verse or portrait is reproduced.
 */
export const truckArtStyle: ArtStyle = {
  id: 'truckart',
  label: 'Pakistani truck art',
  technique: 'Saturated gloss enamel in dense panels: helices as rows of coloured rosette panels between scalloped yellow borders, strands as glittering chamak-patti foil mosaics that flash with the view, candy-striped loops, crisp black line around everything.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.5, helixThickness: 0.28, strandWidth: 3.0, strandThickness: 0.3, arrowWidth: 4.5, coilWidth: 1.4, coilThickness: 0.32, coilFlatness: 7, flatness: 14 },
  paper: { color: [0.98, 0.96, 0.90], grain: 0.1, fibre: 0.0, through: 0.0 },
  art: {
    note: 'the lorry body: helices become scalloped panels like the carved wooden crown over the cab, strands become foil-mosaic pennants, loops swing like the chains and bells hung along the bumper.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 5, coil: 2 }, face: 'all', gap: 0.8, wave: { amp: 0.8, period: 3 }, outline: { helix: { kind: 'scallop', amount: 0.5, lobes: 7 }, strand: { kind: 'taper', amount: 0.6 }, coil: { kind: 'brush', amount: 0.2, min: 0.9 } }, helixWidth: 6.2, strandWidth: 4.0, coilWidth: 1.4 },
  },
  surfaceGLSL: /* glsl */ `
vec3 enamel(float k){
  k = mod(k, 6.0);
  if (k < 1.0) return vec3(0.90, 0.08, 0.10);   // signal red
  if (k < 2.0) return vec3(0.05, 0.62, 0.22);   // parrot green
  if (k < 3.0) return vec3(0.98, 0.38, 0.05);   // orange
  if (k < 4.0) return vec3(0.06, 0.28, 0.80);   // cobalt
  if (k < 5.0) return vec3(0.95, 0.12, 0.55);   // hot pink
  return vec3(0.40, 0.08, 0.62);                 // violet
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 black = vec3(0.03, 0.03, 0.03), white = vec3(0.98, 0.97, 0.94), yellow = vec3(1.0, 0.82, 0.02);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  if (abs(s.faceY) < 0.45) return lin(black);
  bool back = s.faceY < 0.0;
  vec3 c;
  float gloss = 1.0;
  if (back) {
    c = vec3(0.06, 0.20, 0.70);
    vec2 d = vec2(fract(X / 0.9) - 0.5, fract(Y / 0.9) - 0.5);
    c = mix(c, white, 1.0 - sstep(0.12, 0.18, length(d)));
  } else if (isHelix > 0.5) {
    float P = 3.6;
    float id = floor(X / P);
    float u = (fract(X / P) - 0.5) * P;
    c = enamel(id + floor(hash11(s.chain * 3.7 + s.seed) * 6.0));
    // rosette: eight petals in a contrasting enamel with a yellow eye, black-lined
    vec2 q = vec2(u, Y);
    float r = length(q), th = atan(q.y, q.x);
    float petal = 0.55 + 0.42 * abs(cos(th * 4.0));
    float inP = 1.0 - sstep(petal * 0.95, petal * 0.95 + 0.06, r);
    vec3 pc = enamel(id + 3.0);
    c = mix(c, pc, inP);
    c = mix(c, black, (1.0 - sstep(0.03, 0.08, abs(r - petal * 0.95))) * step(r, 1.2));
    c = mix(c, yellow, 1.0 - sstep(0.20, 0.25, r));
    c = mix(c, black, 1.0 - sstep(0.025, 0.06, abs(r - 0.22)));
    // panel dividers: black-white-black rule
    float ed = abs(u) - P * 0.5;
    c = mix(c, white, 1.0 - sstep(0.12, 0.16, abs(ed)));
    c = mix(c, black, 1.0 - sstep(0.03, 0.06, abs(abs(ed) - 0.16)));
    // scalloped yellow borders on both edges, black edged
    float sc = 0.70 - 0.10 * abs(sin(X * 3.14159 / 0.9));
    float bord = sstep(sc, sc + 0.03, a);
    c = mix(c, yellow, bord);
    c = mix(c, black, 1.0 - sstep(0.015, 0.04, abs(a - sc)));
    // dots in the border
    vec2 dd = vec2(fract(X / 0.9) - 0.5, (a - 0.86) * 3.0);
    c = mix(c, vec3(0.90, 0.08, 0.10), bord * (1.0 - sstep(0.15, 0.22, length(dd))));
  } else if (s.ss > 1.5) {
    // chamak patti: triangles of foil, each with its own colour and its own tilt so it flashes
    vec2 g = vec2(X / 0.8, (Y + 4.0) / 0.8);
    vec2 cell = floor(g); vec2 f = fract(g);
    float tri = step(f.x, f.y);
    vec2 id = cell * 2.0 + tri;
    float h = hash12(id + s.seed);
    vec3 foil = h < 0.30 ? vec3(0.80, 0.82, 0.86) : h < 0.50 ? vec3(0.95, 0.72, 0.15) : h < 0.65 ? vec3(0.95, 0.10, 0.15) : h < 0.82 ? vec3(0.10, 0.80, 0.30) : vec3(0.15, 0.40, 0.95);
    vec2 tilt = (hash22(id * 1.3 + s.seed) - 0.5) * 0.9;
    vec3 nn = normalize(s.n + s.tangent * tilt.x + s.bin * tilt.y);
    float spec = pow(max(dot(nn, normalize(normalize(KEY) + s.v)), 0.0), 24.0);
    float env = 0.5 + 0.5 * reflect(-s.v, nn).y;
    c = foil * (0.35 + 0.55 * env) + vec3(1.0) * spec * 1.4;
    // thin black cuts between the foil pieces
    float edge = min(min(f.x, 1.0 - f.y), abs(f.x - f.y) * 0.7);
    c = mix(c, black, 1.0 - sstep(0.03, 0.08, edge));
    gloss = 0.0;
    // red enamel rule along the edges
    c = mix(c, vec3(0.90, 0.08, 0.10), sstep(0.80, 0.84, a));
    c = mix(c, black, 1.0 - sstep(0.015, 0.04, abs(a - 0.82)));
    if (s.arrow > 0.5) c = mix(c, yellow, sstep(0.80, 0.84, a));
  } else {
    // candy stripes across the loop
    float k = floor(X / 0.9 + Y * 0.6);
    c = mod(k, 2.0) < 1.0 ? enamel(floor(k * 0.5) + s.chain * 2.0) : white;
    float fr = fract(X / 0.9 + Y * 0.6);
    c = mix(c, black, 1.0 - sstep(0.04, 0.09, min(fr, 1.0 - fr)));
  }
  // wet gloss enamel: flat colour, a sharp white highlight
  float L = halfLambert(s.n);
  c *= 0.86 + 0.18 * L;
  c += vec3(1.0) * gloss * sstep(0.55, 0.8, blinn(s.n, s.v, 50.0)) * 0.55;
  return lin(min(c, vec3(1.0)));
}`,
  ink: { ...baseInk, color: [0.02, 0.02, 0.02], color2: [0.02, 0.02, 0.02], width: 3.2, widthVar: 0.05, wobble: 0.0, crease: 1.3, softness: 0.3, frequency: 1.0 },
};
