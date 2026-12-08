/**
 * Procedural glyph atlas for the text styles (ASCII Fold, Binary Fold, Sequence Fold).
 * The twelve characters of the ramp ".,:;-=+*x#%@" are described as dots, strokes and rings and rasterised
 * here into a small distance-field texture. No font file or system font is involved, so the text looks
 * the same on every machine and stays sharp at any export size.
 */
export const GLYPH_RAMP = '.,:;-=+*x#%@';
/** Binary digits, after the ramp in the atlas. */
export const GLYPH_BINARY = '01';
/** One-letter residue codes (20 amino acids, U for RNA, X for anything else), after the digits. */
export const GLYPH_LETTERS = 'ACDEFGHIKLMNPQRSTVWYUX';
/** Every glyph in atlas order: ramp, then digits, then letters. */
export const GLYPH_ALL = GLYPH_RAMP + GLYPH_BINARY + GLYPH_LETTERS;
export const GLYPH_BINARY_BASE = GLYPH_RAMP.length;
export const GLYPH_LETTER_BASE = GLYPH_RAMP.length + GLYPH_BINARY.length;

const THREE_TO_ONE: Record<string, string> = {
  ALA: 'A', CYS: 'C', ASP: 'D', GLU: 'E', PHE: 'F', GLY: 'G', HIS: 'H', ILE: 'I', LYS: 'K', LEU: 'L',
  MET: 'M', ASN: 'N', PRO: 'P', GLN: 'Q', ARG: 'R', SER: 'S', THR: 'T', VAL: 'V', TRP: 'W', TYR: 'Y',
  // common variants and modified residues drawn as their parent
  MSE: 'M', SEC: 'C', PYL: 'K', HSD: 'H', HSE: 'H', HSP: 'H', HID: 'H', HIE: 'H', HIP: 'H', CYX: 'C', CYM: 'C',
  ASH: 'D', GLH: 'E', LYN: 'K', SEP: 'S', TPO: 'T', PTR: 'Y', MLY: 'K', CSO: 'C', HYP: 'P',
  // nucleotides (DNA and RNA)
  DA: 'A', DC: 'C', DG: 'G', DT: 'T', DU: 'U', A: 'A', C: 'C', G: 'G', U: 'U', T: 'T',
};
/** Atlas index of the one-letter code of a residue name (X when unknown). */
export function residueGlyph(name: string): number {
  const one = THREE_TO_ONE[name.trim().toUpperCase()] ?? 'X';
  return GLYPH_LETTER_BASE + GLYPH_LETTERS.indexOf(one);
}
export const GLYPH_ASPECT = 0.6; // cell width / cell height
/** Distance (in cell heights) mapped onto half of the texture's value range. */
export const GLYPH_RANGE = 0.08;

type Dot = { k: 'dot'; x: number; y: number; r: number };
type Seg = { k: 'seg'; x1: number; y1: number; x2: number; y2: number };
type Ring = { k: 'ring'; x: number; y: number; rx: number; ry: number };
/** Elliptical arc, counter-clockwise from a0 to a1 degrees (0 = right, 90 = up); rx in cell widths. */
type Arc = { k: 'arc'; x: number; y: number; rx: number; ry: number; a0: number; a1: number };
type Prim = Dot | Seg | Ring | Arc;

const HW = 0.047; // stroke half-width in cell heights (bold)
const dot = (x: number, y: number, r = 0.078): Dot => ({ k: 'dot', x, y, r });
const seg = (x1: number, y1: number, x2: number, y2: number): Seg => ({ k: 'seg', x1, y1, x2, y2 });
/** rx is given in cell widths, ry in cell heights. */
const ring = (x: number, y: number, rx: number, ry: number): Ring => ({ k: 'ring', x, y, rx, ry });
const arc = (x: number, y: number, rx: number, ry: number, a0: number, a1: number): Arc => ({ k: 'arc', x, y, rx, ry, a0, a1 });
const star = (cx: number, cy: number, r: number): Seg[] =>
  [90, 30, 150].map((deg) => {
    const a = (deg * Math.PI) / 180, dx = (r * Math.cos(a)) / GLYPH_ASPECT, dy = r * Math.sin(a);
    return seg(cx - dx, cy - dy, cx + dx, cy + dy);
  });

// Coordinates: x across the cell (0..1 of its width), y up (0..1 of its height); baseline near 0.22.
const GLYPHS: Record<string, Prim[]> = {
  '.': [dot(0.5, 0.27)],
  ',': [dot(0.5, 0.27), seg(0.5, 0.25, 0.4, 0.11)],
  ':': [dot(0.5, 0.28), dot(0.5, 0.58)],
  ';': [dot(0.5, 0.58), dot(0.5, 0.28), seg(0.5, 0.26, 0.4, 0.12)],
  '-': [seg(0.22, 0.44, 0.78, 0.44)],
  '=': [seg(0.2, 0.35, 0.8, 0.35), seg(0.2, 0.55, 0.8, 0.55)],
  '+': [seg(0.17, 0.44, 0.83, 0.44), seg(0.5, 0.22, 0.5, 0.66)],
  '*': star(0.5, 0.5, 0.2),
  x: [seg(0.2, 0.22, 0.8, 0.62), seg(0.2, 0.62, 0.8, 0.22)],
  '#': [seg(0.34, 0.2, 0.41, 0.76), seg(0.59, 0.2, 0.66, 0.76), seg(0.13, 0.38, 0.87, 0.38), seg(0.13, 0.58, 0.87, 0.58)],
  '%': [seg(0.2, 0.2, 0.8, 0.76), ring(0.25, 0.66, 0.15, 0.09), ring(0.75, 0.3, 0.15, 0.09)],
  '@': [ring(0.5, 0.46, 0.37, 0.31), ring(0.55, 0.46, 0.14, 0.1), seg(0.72, 0.36, 0.72, 0.56)],
  // digits and capitals: cap height from the baseline B to T
  '0': [ring(0.5, 0.5, 0.3, 0.27)],
  '1': [seg(0.54, 0.23, 0.54, 0.77), seg(0.54, 0.77, 0.32, 0.64), seg(0.3, 0.23, 0.78, 0.23)],
  A: [seg(0.16, 0.22, 0.5, 0.78), seg(0.5, 0.78, 0.84, 0.22), seg(0.29, 0.43, 0.71, 0.43)],
  C: [arc(0.54, 0.5, 0.34, 0.27, 50, 310)],
  D: [seg(0.22, 0.22, 0.22, 0.78), seg(0.22, 0.78, 0.44, 0.78), seg(0.22, 0.22, 0.44, 0.22), arc(0.44, 0.5, 0.36, 0.28, -90, 90)],
  E: [seg(0.24, 0.22, 0.24, 0.78), seg(0.24, 0.78, 0.8, 0.78), seg(0.24, 0.5, 0.7, 0.5), seg(0.24, 0.22, 0.8, 0.22)],
  F: [seg(0.24, 0.22, 0.24, 0.78), seg(0.24, 0.78, 0.8, 0.78), seg(0.24, 0.5, 0.7, 0.5)],
  G: [arc(0.54, 0.5, 0.34, 0.27, 45, 360), seg(0.58, 0.5, 0.88, 0.5)],
  H: [seg(0.2, 0.22, 0.2, 0.78), seg(0.8, 0.22, 0.8, 0.78), seg(0.2, 0.5, 0.8, 0.5)],
  I: [seg(0.5, 0.22, 0.5, 0.78), seg(0.28, 0.78, 0.72, 0.78), seg(0.28, 0.22, 0.72, 0.22)],
  K: [seg(0.22, 0.22, 0.22, 0.78), seg(0.22, 0.42, 0.8, 0.78), seg(0.4, 0.54, 0.82, 0.22)],
  L: [seg(0.26, 0.22, 0.26, 0.78), seg(0.26, 0.22, 0.8, 0.22)],
  M: [seg(0.16, 0.22, 0.16, 0.78), seg(0.16, 0.78, 0.5, 0.4), seg(0.5, 0.4, 0.84, 0.78), seg(0.84, 0.78, 0.84, 0.22)],
  N: [seg(0.2, 0.22, 0.2, 0.78), seg(0.2, 0.78, 0.8, 0.22), seg(0.8, 0.22, 0.8, 0.78)],
  P: [seg(0.24, 0.22, 0.24, 0.78), seg(0.24, 0.78, 0.54, 0.78), seg(0.24, 0.48, 0.54, 0.48), arc(0.54, 0.63, 0.27, 0.15, -90, 90)],
  Q: [ring(0.5, 0.5, 0.33, 0.27), seg(0.58, 0.35, 0.86, 0.16)],
  R: [seg(0.24, 0.22, 0.24, 0.78), seg(0.24, 0.78, 0.54, 0.78), seg(0.24, 0.48, 0.54, 0.48), arc(0.54, 0.63, 0.27, 0.15, -90, 90), seg(0.5, 0.48, 0.82, 0.22)],
  S: [arc(0.5, 0.635, 0.3, 0.145, 25, 270), arc(0.5, 0.365, 0.3, 0.145, -155, 90)],
  T: [seg(0.16, 0.78, 0.84, 0.78), seg(0.5, 0.78, 0.5, 0.22)],
  V: [seg(0.16, 0.78, 0.5, 0.22), seg(0.5, 0.22, 0.84, 0.78)],
  W: [seg(0.1, 0.78, 0.28, 0.22), seg(0.28, 0.22, 0.5, 0.62), seg(0.5, 0.62, 0.72, 0.22), seg(0.72, 0.22, 0.9, 0.78)],
  Y: [seg(0.16, 0.78, 0.5, 0.5), seg(0.84, 0.78, 0.5, 0.5), seg(0.5, 0.5, 0.5, 0.22)],
  U: [seg(0.2, 0.78, 0.2, 0.44), seg(0.8, 0.78, 0.8, 0.44), arc(0.5, 0.44, 0.3, 0.22, 180, 360)],
  X: [seg(0.18, 0.22, 0.82, 0.78), seg(0.18, 0.78, 0.82, 0.22)],
};

function distance(p: Prim, x: number, y: number): number {
  const A = GLYPH_ASPECT;
  if (p.k === 'dot') return Math.hypot((x - p.x) * A, y - p.y) - p.r;
  if (p.k === 'seg') {
    const ax = p.x1 * A, bx = p.x2 * A, px = x * A;
    const dx = bx - ax, dy = p.y2 - p.y1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (y - p.y1) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px - ax - t * dx, y - p.y1 - t * dy) - HW;
  }
  const rx = p.rx * A, ry = p.ry;
  const ex = ((x - p.x) * A) / rx, ey = (y - p.y) / ry;
  if (p.k === 'arc') {
    let ang = (Math.atan2(ey, ex) * 180) / Math.PI;
    while (ang < p.a0) ang += 360;
    while (ang >= p.a0 + 360) ang -= 360;
    if (ang > p.a1) {
      // outside the arc: distance to the nearer end point
      const end = (a: number) => {
        const r = (a * Math.PI) / 180;
        return Math.hypot(x * A - (p.x * A + rx * Math.cos(r)), y - (p.y + ry * Math.sin(r)));
      };
      return Math.min(end(p.a0), end(p.a1)) - HW * 0.9;
    }
  }
  const q = Math.hypot(ex, ey);
  return Math.abs(q - 1) * Math.min(rx, ry) - HW * 0.9;
}

/** Single-channel atlas, glyphs side by side in ramp order; value 0.5 lies on the stroke edge. */
export function buildGlyphAtlas(cellW = 48, cellH = 80): { data: Uint8Array; width: number; height: number; count: number } {
  const count = GLYPH_ALL.length, width = cellW * count;
  const data = new Uint8Array(width * cellH);
  for (let g = 0; g < count; g++) {
    const prims = GLYPHS[GLYPH_ALL[g]];
    for (let j = 0; j < cellH; j++) {
      for (let i = 0; i < cellW; i++) {
        const x = (i + 0.5) / cellW, y = (j + 0.5) / cellH;
        let d = 1e9;
        for (const p of prims) d = Math.min(d, distance(p, x, y));
        data[j * width + g * cellW + i] = Math.round(255 * Math.max(0, Math.min(1, 0.5 - d / (2 * GLYPH_RANGE))));
      }
    }
  }
  return { data, width, height: cellH, count };
}
