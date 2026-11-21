import { ArtStyle, baseInk } from '../types';

/**
 * Kantha — the quilted running-stitch embroidery of Bengal (West Bengal and Bangladesh). Several layers
 * of old, soft, washed cotton saris and dhotis are laid together and stitched through with rows of small
 * running stitches (the kantha phor) that follow the outline of each motif and then fill it, so the
 * cloth puckers into a gentle quilted wrinkle. Threads are pulled from the coloured borders of the old
 * saris: red, blue, green, yellow, black, on an off-white ground. Motifs: the lotus, fish, paisley
 * (kalka), the tree of life, all drawn in stitch.
 *   helices — rows of red running stitch following the ribbon, with lotus outlines stitched in black and
 *             mustard at intervals;
 *   strands — indigo stitch rows with a fish outlined in red at intervals; arrowheads green;
 *   loops   — two lines of running stitch, black and red, on the cloth;
 *   backs   — the reverse of the cloth: the same rows, the stitches offset into the gaps.
 * Ribbons are the cloth itself (off-white, quilted by the stitching); the outline is a dashed thread.
 * Drawn from our own reading of the style; no artwork is reproduced.
 */
export const kanthaStyle: ArtStyle = {
  id: 'kantha',
  label: 'Kantha',
  technique: 'Running-stitch embroidery on layered old cotton saris: off-white cloth puckered by the quilting, rows of bold dashed stitches — red on the helices, indigo on the strands, black and red on the loops — following each form, stitched lotus, paisley and fish outlines, a dashed thread outline.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.4, helixThickness: 0.4, strandWidth: 3.0, strandThickness: 0.4, arrowWidth: 4.3, coilWidth: 1.8, coilThickness: 0.4, coilFlatness: 5, flatness: 6 },
  paper: { color: [0.89, 0.84, 0.74], grain: 0.5, fibre: 0.7, through: 0.0 },
  art: {
    note: 'the embroidered quilt: helices fold into paisley and lotus-petal shapes, strands into leaves, loops into one long meandering line of running stitch that wanders between them.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 2 }, face: 'all', gap: 1.0, wave: { amp: 0.6, period: 5 }, outline: { helix: { kind: 'petal', amount: 0.9 }, strand: { kind: 'petal', amount: 0.7 }, coil: { kind: 'brush', amount: 0.1, min: 0.9 } }, helixWidth: 5.6, strandWidth: 3.6, coilWidth: 1.1 },
  },
  surfaceGLSL: /* glsl */ `
// one running stitch row along u, centred at row coordinate v0 (in the same units as v); returns coverage
float runStitch(float u, float v, float v0, float len, float gap, float w, float phase){
  float p = fract(u / (len + gap) + phase) * (len + gap);
  float on = step(p, len);
  float ends = sstep(0.0, 0.08, p) * sstep(len, len - 0.08, p);
  return on * ends * (1.0 - sstep(w * 0.6, w, abs(v - v0)));
}
vec3 thread(float k){
  k = mod(k, 5.0);
  if (k < 1.0) return vec3(0.80, 0.08, 0.10);   // red
  if (k < 2.0) return vec3(0.08, 0.20, 0.62);   // blue
  if (k < 3.0) return vec3(0.07, 0.48, 0.22);   // green
  if (k < 4.0) return vec3(0.90, 0.58, 0.04);   // yellow (mustard)
  return vec3(0.05, 0.04, 0.05);                 // black
}
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float a = abs(s.across);
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  bool back = s.faceY < 0.0;
  // the cloth: off-white old cotton, a faint faded tint per layer, puckered by the quilting rows
  vec3 cloth = vec3(0.98, 0.96, 0.91);
  if (isHelix > 0.5) cloth = vec3(0.99, 0.94, 0.91);
  else if (s.ss > 1.5) cloth = vec3(0.95, 0.97, 0.92);
  float row = 0.58;                                   // stitch row spacing, Å
  float pucker = 0.5 + 0.5 * cos(Y / row * 6.2831853);    // the cloth bulges between stitch rows
  float wrinkle = fbm2(vec2(X * 0.5, Y * 1.5) + s.seed);
  float L = halfLambert(s.n);
  cloth *= 0.74 + 0.30 * L;
  cloth *= 0.92 + 0.06 * pucker + 0.06 * (wrinkle - 0.5);
  // weave
  cloth *= 0.97 + 0.03 * sin(X * 40.0) * sin(Y * 40.0);
  vec3 c = cloth;
  if (abs(s.faceY) < 0.45) return lin(cloth * 0.8);
  float rowId = floor(Y / row + 0.5);
  float v = Y - rowId * row;
  float jitter = hash11(rowId * 1.7 + s.chain + s.seed);
  float stitchLen = 0.52, gapLen = 0.24;
  float sw = 0.22;                                    // thread width, Å
  if (back) {
    float st = runStitch(X, v, 0.0, gapLen, stitchLen, sw, jitter + 0.4) ;
    vec3 tc = isHelix > 0.5 ? thread(0.0) : (s.ss > 1.5 ? thread(1.0) : thread(4.0));
    return lin(mix(c, tc * 0.85, st * 0.9));
  }
  vec3 tc;
  float st = 0.0;
  float motif = 0.0;
  if (isHelix > 0.5) {
    // red / blue rows, a lotus outline every few Å stitched over the rows (the rows stop inside it)
    tc = thread(0.0);
    float P = 6.0;
    vec2 q = vec2((fract(X / P + hash11(s.chain + s.seed)) - 0.5) * P, Y);
    float r = length(q), th = atan(q.y, q.x);
    float lotus = 1.15 * (0.55 + 0.45 * pow(abs(cos(th * 2.0)), 0.6));
    float inside = 1.0 - step(lotus, r);
    // the outline itself as running stitch around the shape
    float per = th * lotus;
    float ring = 1.0 - sstep(0.06, 0.11, abs(r - lotus));
    float dash = step(fract(per / 0.5), 0.6);
    motif = ring * dash;
    float ring2 = (1.0 - sstep(0.06, 0.11, abs(r - lotus * 0.55))) * step(fract(th * lotus * 0.55 / 0.4), 0.6);
    st = runStitch(X, v, 0.0, stitchLen, gapLen, sw, jitter) * (1.0 - inside);
    c = mix(c, tc, st);
    c = mix(c, thread(3.0), ring2);
    c = mix(c, thread(4.0), motif);
    c = mix(c, thread(0.0), (1.0 - sstep(0.10, 0.16, r)));
  } else if (s.ss > 1.5) {
    tc = thread(1.0);
    // a fish every few Å: body = lens, tail = triangle, stitched outline
    float P = 4.2;
    float u = (fract(X / P) - 0.5) * P;
    vec2 q = vec2(u, Y);
    float body = length(vec2(q.x / 1.0, q.y / 0.55));
    float fishLine = 1.0 - sstep(0.10, 0.18, abs(body - 1.0));
    float tailX = q.x + 1.25;
    float tail = (1.0 - sstep(0.04, 0.09, abs(abs(q.y) - (0.55 - tailX * 0.7)))) * step(-0.35, tailX) * step(tailX, 0.35);
    float inside = 1.0 - step(1.0, body);
    float dash = step(fract((q.x + abs(q.y)) / 0.36), 0.6);
    motif = max(fishLine, tail) * dash;
    st = runStitch(X, v, 0.0, stitchLen, gapLen, sw, jitter) * (1.0 - inside);
    c = mix(c, tc, st);
    c = mix(c, thread(0.0), motif);
    c = mix(c, thread(4.0), 1.0 - sstep(0.09, 0.13, length(q - vec2(0.55, 0.12))));
    if (s.arrow > 0.5) c = mix(c, thread(2.0), runStitch(X, v, 0.0, stitchLen, gapLen, sw, jitter + 0.5));
  } else {
    // two lines of running stitch, black and red, offset by half a stitch
    float ph = hash11(s.chain + s.seed);
    c = mix(c, thread(4.0), runStitch(X, Y, 0.26, stitchLen, gapLen, sw, ph));
    c = mix(c, thread(0.0), runStitch(X, Y, -0.26, stitchLen, gapLen, sw, ph + 0.5));
  }
  // thread sits slightly proud: a tiny highlight on the stitches
  return lin(c);
}`,
  ink: { ...baseInk, color: [0.55, 0.06, 0.08], color2: [0.08, 0.14, 0.45], width: 2.8, widthVar: 0.15, wobble: 0.25, crease: 1.0, softness: 0.35, frequency: 2.4, breaks: 0.28 },
};
