import { ArtStyle, baseInk } from '../types';

/**
 * S. H. Raza (1922–2016) — the Bindu paintings, from the early 1980s on. Acrylic on canvas in a cosmic
 * geometry: the black bindu, the seed point of creation, sits at the centre of concentric rings and
 * radiating bands; paired triangles (prakriti and purusha, female and male) meet point to point; the
 * field is ordered into horizontal registers. The palette is that of the five elements — black, a deep
 * red, ochre and saffron, ultramarine, green, and white — laid flat inside hard geometric divisions, the
 * acrylic often scumbled so that the colour beneath breaks through a dry top layer.
 *   helices — the fire colours (deep red, saffron, ochre) in flat registers running along the band, a
 *             black border register, and here and there a black bindu ringed by all the elements;
 *   strands — the cool elements: ultramarine or green triangles against white, meeting point to point;
 *             the arrowhead a single saffron triangle with a black bindu;
 *   loops   — ochre, cut into short segments by black bars;
 *   ground  — a dark, scumbled black, as in the late canvases.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const razaStyle: ArtStyle = {
  id: 'raza',
  label: 'S. H. Raza',
  technique: 'Bindu-period acrylic on a dark ground: fire-coloured helices in flat horizontal registers with black bindus ringed by the five element colours, ultramarine and green strands of paired triangles (prakriti / purusha), ochre loops cut by black bars; hard geometric divisions, scumbled dry-brush surface.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.6, helixThickness: 0.26, strandWidth: 3.2, strandThickness: 0.28, arrowWidth: 4.6, coilWidth: 1.2, coilThickness: 0.28, coilFlatness: 8, flatness: 14 },
  paper: { color: [0.075, 0.062, 0.055], grain: 0.6, fibre: 0.25, through: 0.0 },
  art: {
    note: 'the bindu: every helix closes into a black seed point ringed by the elements, every strand is a triangle (prakriti and purusha), and the loops are straight lines that hold them in one geometry.',
    fit: 0.33,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 2 }, path: 'polyline', sharp: true, face: 'all', gap: 1.0, outline: { helix: { kind: 'disc', max: 11 }, strand: { kind: 'taper' } }, helixThickness: 0.4, strandWidth: 5.0, coilWidth: 0.7, coilThickness: 0.4 },
  },
  surfaceGLSL: /* glsl */ `
// the five elements, by index: 0 black, 1 deep red, 2 saffron, 3 ultramarine, 4 green, 5 white, 6 ochre
vec3 element(float k){
  k = mod(k, 7.0);
  vec3 r = vec3(0.07, 0.06, 0.06);
  r = mix(r, vec3(0.70, 0.08, 0.07), step(0.5, k));
  r = mix(r, vec3(0.95, 0.55, 0.08), step(1.5, k));
  r = mix(r, vec3(0.10, 0.16, 0.58), step(2.5, k));
  r = mix(r, vec3(0.08, 0.42, 0.24), step(3.5, k));
  r = mix(r, vec3(0.94, 0.92, 0.86), step(4.5, k));
  return mix(r, vec3(0.84, 0.62, 0.16), step(5.5, k));
}
// ring sequence around a bindu, from the centre out: black, red, saffron, white, blue, green, ochre, red
vec3 ringCol(float i){
  i = clamp(i, 0.0, 7.0);
  vec3 r = element(0.0);
  r = mix(r, element(1.0), step(0.5, i));
  r = mix(r, element(2.0), step(1.5, i));
  r = mix(r, element(5.0), step(2.5, i));
  r = mix(r, element(3.0), step(3.5, i));
  r = mix(r, element(4.0), step(4.5, i));
  r = mix(r, element(6.0), step(5.5, i));
  return mix(r, element(1.0), step(6.5, i));
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  vec3 black = element(0.0);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool art = s.run.y > 0.5;
  bool back = !art && s.faceY < 0.0;
  if (abs(s.faceY) < 0.45 && !art) return lin(black);
  vec3 c;
  float under = 0.0;     // which colour the scumbled top layer lets through (element index)
  if (isHelix > 0.5) {
    float hid = art ? s.run.y : floor(X / 40.0);
    float h = hash11(hid * 3.1 + s.chain * 5.3 + s.seed);
    if (art) {
      // the whole helix is one bindu: concentric rings out from a black seed point
      float u = 2.0 * s.run.x - 1.0;
      float r = sqrt(u * u + s.across * s.across * max(0.0, 1.0 - u * u));
      float ring = floor(r * 7.2);
      c = ringCol(ring);
      // a fine black line between rings, and radiating spokes in the outer band
      float fr = fract(r * 7.2);
      c = mix(c, black, (1.0 - sstep(0.05, 0.09, min(fr, 1.0 - fr))) * step(1.0, ring) * step(r, 1.0));
      float ang = atan(s.across * sqrt(max(0.0, 1.0 - u * u)), u);
      float spoke = step(0.84, r) * (1.0 - sstep(0.10, 0.16, abs(fract(ang * 16.0 / 6.2831853 + 0.25) - 0.5)));
      c = mix(c, element(5.0), spoke);
      under = ring + 1.0;
    } else {
      // horizontal registers along the band: fire colours (deep red, saffron, ochre) in a centre and a middle
      // register, a black border register, divided by a white hairline
      float k0 = floor(h * 3.0);
      vec3 A = element(k0 < 0.5 ? 1.0 : (k0 < 1.5 ? 2.0 : 6.0));
      vec3 B = element(k0 < 0.5 ? 2.0 : (k0 < 1.5 ? 1.0 : 1.0));
      c = a < 0.40 ? A : (a < 0.72 ? B : black);
      c = mix(c, element(5.0), 1.0 - sstep(0.025, 0.05, abs(a - 0.72)));
      // the bindu: every so often a black seed point ringed by the elements, wider than the band
      float pitch = 17.0;
      float bid = floor(X / pitch);
      float cx = (bid + 0.5) * pitch;
      float has = step(0.45, hash11(bid * 2.7 + s.chain * 1.3 + s.seed));
      float r = length(vec2(X - cx, Y)) / 0.5;
      if (has > 0.5 && r < 8.0) {
        c = ringCol(floor(r));
        float fr = fract(r);
        c = mix(c, black, (1.0 - sstep(0.04, 0.09, min(fr, 1.0 - fr))) * step(1.0, r));
        under = floor(r) + 2.0;
      } else {
        under = k0 + 3.0;
      }
      // between the bindus: a block of radiating bands cut square across the band, like the rays of the bindu
      float g = fract(X / pitch);
      float rays = step(0.18, g) * step(g, 0.30) * step(0.5, fract(X * 1.4));
      c = mix(c, element(5.0), rays * step(a, 0.72) * 0.9);
    }
    if (back) c *= 0.55;
  } else if (s.ss > 1.5) {
    // paired triangles, point to point: prakriti (pointing back) and purusha (pointing on)
    float L = 4.4;
    float cell = floor(X / L);
    float u = fract(X / L);
    float dir = mod(cell, 2.0);
    float uu = dir > 0.5 ? 1.0 - u : u;
    float inTri = step(a, 1.0 - uu);
    float h = hash11(cell * 1.9 + s.chain * 7.1 + s.seed);
    // the strands carry the cool elements: ultramarine and green triangles against white
    float sh = hash11(floor(X / 20.0) * 1.3 + s.chain * 7.1 + s.seed);
    vec3 A = element(sh < 0.55 ? 3.0 : 4.0);
    vec3 B = mix(element(5.0), element(sh < 0.55 ? 4.0 : 3.0), step(0.75, h));
    if (art) {
      // the whole strand is one triangle; bands across it like the registers of a mandala, a bindu near the base
      float band = floor(s.run.x * 5.0);
      c = element(mod(band, 2.0) < 0.5 ? (sh < 0.55 ? 3.0 : 4.0) : 5.0);
      float fb = fract(s.run.x * 5.0);
      c = mix(c, black, (1.0 - sstep(0.02, 0.04, min(fb, 1.0 - fb))) * step(1.0, band));
      float bx = length(vec2((s.run.x - 0.12) * 9.0, s.across * 1.6));
      c = mix(c, element(5.0), 1.0 - sstep(0.62, 0.70, bx));
      c = mix(c, black, 1.0 - sstep(0.40, 0.48, bx));
      under = band + 1.0;
    } else {
      c = mix(B, A, inTri);
      // a black hairline traces each triangle edge
      float e = abs(a - (1.0 - uu));
      c = mix(c, black, 1.0 - sstep(0.03, 0.06, e));
      under = floor(h * 4.0) + 1.0 + inTri;
      if (s.arrow > 0.5) {
        c = element(2.0);
        float bx = length(vec2(fract(X / 4.0) - 0.5, Y * 0.55));
        c = mix(c, black, 1.0 - sstep(0.20, 0.26, bx));
        under = 1.0;
      }
      if (back) c *= 0.55;
    }
  } else {
    // loops: ochre, cut into short segments by black bars; a red bar now and then
    c = element(6.0);
    float g = fract(X / 1.8 + hash11(s.chain * 3.0 + s.seed));
    float bar = 1.0 - sstep(0.06, 0.10, abs(g - 0.5));
    float red = step(0.72, hash11(floor(X / 1.8) * 1.7 + s.chain));
    c = mix(c, red > 0.5 ? element(1.0) : black, bar);
    under = 6.0;
  }
  // scumbled acrylic: a dry top layer dragged over the colour beneath, which shows through in broken patches
  vec2 sp = vec2(X * 0.9, Y * 3.2) + s.seed * 3.0;
  float drag = fbm2(sp + vec2(fbm2(sp * 0.5) * 2.0, 0.0));
  float through = sstep(0.68, 0.82, drag);
  vec3 lower = element(under + 3.0);
  c = mix(c, mix(c, lower, 0.45), through * 0.55);
  c *= 0.92 + 0.14 * fbm2(vec2(X * 2.6, Y * 7.0) + s.seed);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.04, 0.035, 0.03], color2: [0.04, 0.035, 0.03], width: 1.6, widthVar: 0.0, wobble: 0.0, crease: 1.0, softness: 0.3, frequency: 1.0, breaks: 0, dissolve: 0.04, dissolveWidth: 0.8 },
};
