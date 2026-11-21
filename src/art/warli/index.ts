import { ArtStyle, baseInk } from '../types';

/**
 * Warli — the wall painting of the Warli people of the Sahyadri foothills (Thane / Palghar, Maharashtra).
 * Rice paste mixed with water and gum, laid with a chewed bamboo twig on a wall plastered with mud and
 * cow dung that dries to a red-brown terracotta. One colour only: white on earth. The vocabulary is
 * geometric — the circle (sun, moon), the triangle (mountain, tree, and the two triangles that meet at
 * the waist to make a human body), the line and the dot — and the great theme is the tarpa dance, a
 * spiral of linked figures turning round the musician.
 *   helices — a chain of stick figures holding hands, between two rice-paste border lines;
 *   strands — a row of white triangles (mountains, trees) with the arrow head filled solid;
 *   loops   — a single white paste line, uneven where the twig ran dry;
 *   backs   — the same marks over a darker, dung-washed patch of wall.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const warliStyle: ArtStyle = {
  id: 'warli',
  label: 'Warli',
  technique: 'White rice paste on a red-brown dung-and-mud wall: helices as chains of hand-holding stick figures, strands as rows of white triangles, loops as single twig lines; circles, triangles, lines and dots only.',
  mesh: 'smooth',
  ribbon: { helixWidth: 4.2, helixThickness: 0.26, strandWidth: 3.0, strandThickness: 0.28, arrowWidth: 4.4, coilWidth: 0.9, coilThickness: 0.3, coilFlatness: 6, flatness: 12 },
  paper: { color: [0.55, 0.29, 0.19], grain: 0.75, fibre: 0.12, through: 0 },
  art: {
    note: 'the tarpa dance: every helix becomes a round dance of linked figures spiralling about a central musician, every strand a white mountain-triangle laced like a Warli tree, every loop a single line of paste.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 3, coil: 3 }, face: 'all', gap: 1.2, outline: { helix: { kind: 'disc', max: 13 }, strand: { kind: 'taper', amount: 1 }, coil: { kind: 'brush', amount: 0.4, min: 0.45 } }, helixWidth: 5.0, strandWidth: 4.2, coilWidth: 0.8 },
  },
  surfaceGLSL: /* glsl */ `
float wLine(float d, float w, float aa){ return 1.0 - sstep(w - aa, w + aa, abs(d)); }
// one Warli figure in a cell 1 wide (x -0.5..0.5), head up at y ~ +0.45; two triangles meeting at the waist,
// stick legs and arms; arms reach the cell edges so neighbouring figures hold hands
float figure(float x, float y, float lw, float aa){
  float f = 0.0;
  float head = 1.0 - sstep(0.12 - aa, 0.12 + aa, length(vec2(x, y - 0.47)));
  f = max(f, head);
  float yt = clamp(y / 0.30, 0.0, 1.0);
  float up = step(0.0, y) * step(y, 0.30) * (1.0 - sstep(0.19 * yt - aa, 0.19 * yt + aa, abs(x)));
  float yb = clamp(-y / 0.26, 0.0, 1.0);
  float lo = step(y, 0.0) * step(-0.26, y) * (1.0 - sstep(0.17 * yb - aa, 0.17 * yb + aa, abs(x)));
  f = max(f, max(up, lo));
  // arms: from the shoulders out and up to the neighbour's hand
  float ax = abs(x);
  float arm = step(0.15, ax) * wLine(y - (0.28 + (ax - 0.15) * 0.25), lw, aa);
  f = max(f, arm);
  // legs: from the hips splayed down
  float leg = step(-0.56, y) * step(y, -0.24) * wLine(ax - (0.15 + (-0.24 - y) * 0.35), lw, aa);
  f = max(f, leg);
  return f;
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 mud   = vec3(0.50, 0.25, 0.16);
  vec3 mudD  = vec3(0.40, 0.19, 0.12);
  vec3 white = vec3(0.95, 0.93, 0.86);
  float aa = max(0.7 * fwidth(X), 0.015);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool art = s.run.y > 0.5;
  bool back = !art && s.faceY < -0.45;
  float paint = 0.0;
  vec3 ground = back ? mudD : mud;
  if (abs(s.faceY) < 0.45) return lin(white * 0.92);
  if (isHelix > 0.5) {
    if (art) {
      // tarpa dance: a round of figures spiralling about the musician at the centre
      float qu = (s.run.x - 0.5) * 2.0;
      vec2 q = vec2(qu, s.across * sqrt(max(0.0, 1.0 - qu * qu)));
      float r = length(q);
      float ang = atan(q.y, q.x) / 6.2831853;
      float ring1 = 0.0;
      {
        float N = 11.0;
        float u = ang + r * 0.12;
        float x = (fract(u * N) - 0.5);
        float y = (r - 0.70) / 0.26 * 0.62;
        float fa = clamp(1.2 * max(fwidth(y), fwidth(x)), 0.004, 0.06);
        ring1 = figure(x, y, 0.035, fa) * step(0.40, r) * step(r, 0.99);
      }
      float ring2 = 0.0;
      {
        float N = 6.0;
        float u = ang + r * 0.12 + 0.08;
        float x = (fract(u * N) - 0.5);
        float y = (r - 0.29) / 0.12 * 0.62;
        float fa = clamp(1.2 * max(fwidth(y), fwidth(x)), 0.004, 0.06);
        ring2 = figure(x, y, 0.04, fa) * step(0.15, r) * step(r, 0.42);
      }
      float ra = clamp(fwidth(r), 0.002, 0.05);
      float drum = wLine(r - 0.08, 0.025, ra) + (1.0 - sstep(0.03, 0.04, r));
      paint = max(max(ring1, ring2), clamp(drum, 0.0, 1.0));
      paint = max(paint, wLine(r - 0.975, 0.015, ra));
    } else {
      // a chain of figures holding hands between two border lines
      float P = 2.5;
      float x = fract(X / P + 0.5 * hash11(s.chain)) - 0.5;
      float y = Y / 3.4;
      paint = figure(x, y, 0.04, aa / P);
      paint = max(paint, wLine(a - 0.92, 0.035, aa / 1.8));
    }
  } else if (s.ss > 1.5) {
    if (s.arrow > 0.5) {
      paint = 1.0;
    } else if (art) {
      // a Warli tree: trunk line with branches swept upwards, inside a white triangle outline
      float trunk = wLine(Y, 0.08, aa);
      float br = wLine(fract((X + abs(Y) * 0.9) / 0.75) - 0.5, 0.07, aa / 0.75) * step(0.12, abs(Y)) * step(a, 0.86);
      paint = max(max(trunk, br), wLine(a - 0.93, 0.05, aa));
    } else {
      // mountains: white triangles along the length, apex alternating sides
      float P = 1.9;
      float k = floor(X / P);
      float x = fract(X / P) - 0.5;
      float side = mod(k, 2.0) < 0.5 ? 1.0 : -1.0;
      float y = (s.across * side + 0.85) / 1.7;   // 0 at the base edge, 1 at the far edge
      float tri = step(0.0, y) * (1.0 - sstep(0.46 * (1.0 - y) - aa / P, 0.46 * (1.0 - y) + aa / P, abs(x)));
      paint = tri;
      paint = max(paint, wLine(a - 0.93, 0.045, aa / 1.5));
    }
  } else {
    paint = 1.0;
  }
  // rice paste: the twig runs dry in places and the paste lies thin over the rough wall
  float dry = sstep(0.62, 0.85, fbm2(vec2(X * 1.3, Y * 4.0) + s.seed * 3.0));
  float grit = vnoise2(vec2(X * 9.0, Y * 9.0) + s.seed);
  float cover = paint * (1.0 - 0.55 * dry) * (0.85 + 0.15 * grit);
  vec3 c = mix(ground, white, cover);
  c *= 0.94 + 0.10 * fbm2(vec2(X * 0.5, Y * 1.5) + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.93, 0.90, 0.82], color2: [0.88, 0.84, 0.76], width: 1.5, widthVar: 0.35, wobble: 0.5, crease: 0.9, softness: 0.7, frequency: 1.4, breaks: 0.06, dissolve: 0.1, dissolveWidth: 0.8 },
};
