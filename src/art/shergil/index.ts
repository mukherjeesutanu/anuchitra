import { ArtStyle, baseInk } from '../types';

/**
 * Amrita Sher-Gil (1913–1941) — oil on canvas, from the Paris years through the Indian paintings of
 * 1936–41. A post-impressionist training (Gauguin, Cézanne) turned toward Ajanta and the Pahari and
 * Basohli miniatures: forms flattened and simplified into heavy, sculptural masses, modelled in a few
 * broad, soft tones rather than fine gradation; a warm earthy palette — terracotta, burnt sienna, deep
 * ochre skin tones, olive and mustard, muted crimson, off-white — with cool olive-grey in the shadows;
 * a brooding, melancholic stillness. The paint is laid thin enough that the canvas weave shows, and a
 * thick dark contour closes the forms in places and dissolves into shadow in others.
 *   helices — deep ochre and terracotta flesh, modelled in broad tones down to burnt sienna with
 *             olive-grey shadows and a pale warm light on the ridge;
 *   strands — olive and mustard drapery, broadly modelled;
 *   loops   — muted crimson cloth, or off-white;
 *   backs   — sunk into the brown-olive shade.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const sherGilStyle: ArtStyle = {
  id: 'shergil',
  label: 'Amrita Sher-Gil',
  technique: 'Oil on canvas with the weave showing through: ochre-terracotta helices, olive and mustard strands, muted crimson loops, modelled in a few broad soft tones with cool olive shadows; broad brushwork, brooding warm palette, a thick dark contour that comes and goes.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.7, strandWidth: 3.0, strandThickness: 0.6, arrowWidth: 4.3, coilWidth: 1.4, coilThickness: 0.8, coilFlatness: 2.0, flatness: 3.2 },
  paper: { color: [0.40, 0.35, 0.26], grain: 0.6, fibre: 0.9, through: 0.10 },
  art: {
    note: 'the seated figures: helices settle into heavy, rounded, slumped masses, strands into the long falling folds of a sari, loops into slack, weighted lines — still, simplified and sculptural.',
    fit: 0.3,
    ribbon: { smooth: { helix: 12, strand: 5, coil: 5 }, face: 'helix', gap: 0.6, outline: { helix: { kind: 'petal', amount: 0.75 }, strand: { kind: 'brush', amount: 0.4 }, coil: { kind: 'brush', amount: 0.3, min: 0.8 } }, helixWidth: 6.6, helixThickness: 1.3, strandWidth: 3.8, strandThickness: 0.9, coilWidth: 1.4, coilThickness: 1.0, flatness: 3.0, coilFlatness: 1.6 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  // broad oil strokes along the form, slightly bending the light (painted, not polished)
  float sx = X * 0.45 + s.seed, sy = Y * 1.8;
  float stroke = fbm2(vec2(sx, sy));
  float lane = floor(Y * 1.3 + 0.6 * sin(X * 0.3 + s.seed));
  float lid = hash11(lane * 3.7 + floor(X / 2.6 + hash11(lane) * 5.0) * 1.3 + s.seed);
  vec3 n = normalize(s.n + (s.bin * (stroke - 0.5) * 0.5 + s.tangent * (lid - 0.5) * 0.25));
  // soft broad modelling: the light falls into three wide tones with soft, brushed transitions
  float L = halfLambert(n);
  L = L * 0.85 + 0.15 * lambert(n);
  float wob = 0.06 * (stroke - 0.5);
  float midT = sstep(0.38 + wob, 0.50 + wob, L);      // shadow -> half tone
  float hiT = sstep(0.72 + wob, 0.86 + wob, L);       // half tone -> light
  if (s.faceY < -0.45) { midT *= 0.35; hiT = 0.0; }
  vec3 dark, mid, lite, cool;
  if (isHelix > 0.5) {
    // ochre flesh and terracotta: one of two related tones per helix
    float h = hash11(floor(X / 30.0) + s.chain * 4.7 + s.seed);
    mid  = mix(vec3(0.62, 0.40, 0.22), vec3(0.56, 0.28, 0.17), step(0.5, h));
    lite = mix(vec3(0.80, 0.58, 0.38), vec3(0.74, 0.46, 0.32), step(0.5, h));
    dark = vec3(0.34, 0.17, 0.10);                    // burnt sienna
    cool = vec3(0.34, 0.34, 0.24);                    // olive-grey in the deepest shade
  } else if (s.ss > 1.5) {
    float h = hash11(floor(X / 25.0) * 2.1 + s.chain * 1.9 + s.seed);
    mid  = mix(vec3(0.46, 0.46, 0.22), vec3(0.74, 0.58, 0.18), step(0.62, h));   // olive or mustard
    lite = mix(vec3(0.64, 0.62, 0.36), vec3(0.88, 0.76, 0.38), step(0.62, h));
    dark = mix(vec3(0.24, 0.25, 0.13), vec3(0.42, 0.30, 0.10), step(0.62, h));
    cool = vec3(0.20, 0.22, 0.16);
  } else {
    float h = hash11(floor(X / 18.0) * 1.3 + s.chain * 2.9 + s.seed);
    mid  = mix(vec3(0.48, 0.17, 0.15), vec3(0.78, 0.72, 0.60), step(0.72, h));   // muted crimson or off-white
    lite = mix(vec3(0.60, 0.25, 0.21), vec3(0.88, 0.84, 0.74), step(0.72, h));
    dark = mix(vec3(0.30, 0.10, 0.09), vec3(0.50, 0.44, 0.34), step(0.72, h));
    cool = vec3(0.26, 0.18, 0.16);
  }
  vec3 c = mix(dark, mid, midT);
  c = mix(c, lite, hiT);
  // the deepest shade turns cool (olive-grey), the way she laid green under the brown
  c = mix(c, cool, (1.0 - midT) * sstep(0.30, 0.10, L) * 0.6);
  // a dark umber where the form turns away at its edges (the contour sinks into shadow)
  float graze = 1.0 - abs(dot(s.n, s.v));
  c = mix(c, vec3(0.20, 0.12, 0.08), sstep(0.55, 0.95, graze) * 0.55);
  if (abs(s.faceY) < 0.45 && s.run.y < 0.5) c = mix(dark, cool, 0.4);
  // brushwork: each broad stroke a slightly different mix of the same colour
  c *= 0.92 + 0.12 * lid;
  c = mix(c, c * vec3(1.05, 0.97, 0.88), 0.5 * stroke);
  // canvas weave: the thin oil catches on the threads, so the weave shows as fine light and dark cross-grain
  vec2 w = s.canvas * 7.5;
  float warp = sin(w.x * 3.14159), weft = sin(w.y * 3.14159);
  float weave = 0.5 + 0.5 * warp * weft;
  float thread = 0.5 + 0.25 * (sin(w.x * 6.2832 + vnoise2(w * 0.3) * 2.0) + sin(w.y * 6.2832 + vnoise2(w.yx * 0.3) * 2.0));
  c *= 0.86 + 0.16 * weave + 0.10 * (thread - 0.5);
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.14, 0.08, 0.05], color2: [0.22, 0.12, 0.07], width: 3.6, widthVar: 0.7, wobble: 0.5, crease: 1.2, softness: 0.9, frequency: 0.7, breaks: 0.22, dissolve: 0.12, dissolveWidth: 1.4 },
};
