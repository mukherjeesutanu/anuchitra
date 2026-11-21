import { ArtStyle, baseInk } from '../types';

/**
 * Bollywood hand-painted film poster — the Bombay poster and hoarding painters of the 1960s–80s.
 * Oil and poster colour on paper or canvas: saturated, high-contrast, modelled boldly by brush and
 * airbrush; forms lit from several sides at once by hot coloured lights — an orange key, a magenta rim
 * on one side and an electric-cyan rim on the other — over deep violet shadows, with soft airbrushed
 * gradients and a few bold painterly highlight strokes. Only the lighting and painting technique is
 * borrowed here: no faces, figures, titles or lettering.
 *   helices — crimson-to-orange flesh tones, airbrushed, with hot rims;
 *   strands — electric blue going to violet in shadow, white-hot highlights;
 *   loops   — chrome yellow;
 *   backs   — deep violet shadow with a magenta bounce light.
 * Drawn from our own reading of the style; no artwork, film, actor, title or lettering is reproduced.
 */
export const bollywoodStyle: ArtStyle = {
  id: 'bollywood',
  label: 'Bollywood hand-painted poster',
  technique: 'Hand-painted poster drama: airbrushed gradients and bold brush modelling, an orange key light, magenta and cyan rim lights and deep violet shadows; crimson helices, electric-blue strands, chrome-yellow loops on a dark poster ground.',
  mesh: 'smooth',
  ribbon: { helixWidth: 3.2, helixThickness: 0.9, strandWidth: 2.9, strandThickness: 0.8, arrowWidth: 4.2, coilWidth: 1.2, coilThickness: 1.0, coilFlatness: 2.5, flatness: 3.5 },
  paper: { color: [0.10, 0.05, 0.16], grain: 0.4, fibre: 0.0, through: 0.0 },
  art: {
    note: 'the hoarding painter\'s heroics: helices swell into bold flame-like tongues and strands into diving streaks, all thrown into relief by coloured lights from both sides.',
    fit: 0.3,
    ribbon: { smooth: { helix: 8, strand: 4, coil: 3 }, gap: 0.8, exaggerate: 0.4, outline: { helix: { kind: 'flame', amount: 0.9 }, strand: { kind: 'taper', amount: 0.9 }, coil: { kind: 'brush', amount: 0.5, min: 0.5 } }, helixWidth: 5.0, strandWidth: 3.8, coilWidth: 1.4, helixThickness: 2.0, strandThickness: 1.4 },
  },
  surfaceGLSL: /* glsl */ `
vec3 shadeSurface(Surface s){
  float X = s.phys.x, Y = s.phys.y;
  float still = 1.0 - step(0.0005, fwidth(vSurf.w));
  float isHelix = still * step(0.5, s.ss) * step(s.ss, 1.5);
  vec3 n = s.n, v = s.v;
  // painterly: the normal is wobbled by broad brush strokes running along the form
  float stroke = fbm2(vec2(X * 0.45, Y * 2.2) + s.seed);
  n = normalize(n + s.bin * (stroke - 0.5) * 0.35);
  vec3 base, shadow;
  if (isHelix > 0.5)      { base = vec3(0.95, 0.30, 0.16); shadow = vec3(0.42, 0.04, 0.18); }
  else if (s.ss > 1.5)    { base = vec3(0.12, 0.42, 1.00); shadow = vec3(0.18, 0.05, 0.42); }
  else                    { base = vec3(1.00, 0.80, 0.10); shadow = vec3(0.55, 0.15, 0.25); }
  vec3 key = normalize(KEY);
  float d = dot(n, key);
  // airbrushed modelling: a broad soft ramp, with a slightly firmer painted terminator
  float ramp = sstep(-0.35, 0.75, d);
  ramp = mix(ramp, sstep(0.05, 0.25, d), 0.35);
  vec3 c = mix(shadow, base, ramp);
  // orange key warms the lit side
  c = mix(c, c * vec3(1.15, 0.95, 0.70) + vec3(0.12, 0.05, 0.0), ramp * 0.5);
  // two hot rim lights: magenta from screen-right, cyan from screen-left
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  float right = sstep(-0.2, 0.6, n.x), left = sstep(-0.2, 0.6, -n.x);
  c += vec3(1.0, 0.10, 0.65) * fres * right * 1.3;
  c += vec3(0.05, 0.95, 1.0) * fres * left * 1.1;
  // bold white-hot highlight stroke
  float sp = blinn(n, v, 40.0);
  c += vec3(1.0, 0.95, 0.85) * sstep(0.30, 0.65, sp) * 0.9;
  if (s.faceY < -0.45) c = mix(c, shadow * 0.7 + vec3(0.20, 0.02, 0.18) * fres, 0.5);
  // canvas tooth and the airbrush's fine speckle
  c *= 0.93 + 0.12 * stroke;
  c += (hash12(floor(vec2(X, Y) * 14.0) + s.seed) - 0.5) * 0.03;
  return lin(clamp(c, 0.0, 1.0));
}`,
  ink: { ...baseInk, color: [0.06, 0.02, 0.08], color2: [0.20, 0.02, 0.15], width: 1.6, widthVar: 0.4, wobble: 0.2, crease: 0.0, softness: 0.9, frequency: 0.8 },
};
