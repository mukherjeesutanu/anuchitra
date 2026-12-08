#!/usr/bin/env node
// Anuchitra CLI — renders through the same browser renderer as the app (headless Chrome), so CLI output
// matches the interactive viewer. Local structure files are read on this machine and passed into the
// page; a PDB ID is downloaded from RCSB once and cached. Built on the molart engine (MIT).
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execSync, spawn } from 'node:child_process';
import { launch, openApp, serveStatic } from './browser.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'anuchitra', 'pdb');
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const b = (s) => (tty ? `\x1b[1m${s}\x1b[0m` : s);
const dim = (s) => (tty ? `\x1b[2m${s}\x1b[0m` : s);

const USAGE = `${b('anuchitra')} — protein structures painted in the manner of Indian artists ${dim('(built on molart)')}

${b('Quick start')}
  anuchitra 1ubq                       paint PDB entry 1UBQ (downloaded once) in the default style
  anuchitra 1ubq raza                  ... in S. H. Raza's style  → 1ubq_raza.png
  anuchitra 1ubq raza gond warli       several styles at once, one picture each
  anuchitra myprotein.pdb tagore --art art mode: simplified, reshaped forms
  anuchitra 4hhb all                   every style, plus a comparison sheet
  anuchitra styles                     list the styles
  anuchitra                            open the app in your browser, every option on screen
  anuchitra app                        the same

${b('Usage')}
  anuchitra <file | PDB ID> [style ...] [options]

${b('Options')}
  --art                 art mode (styles draw simplified or reshaped forms instead of the true ribbon)
  --size 1600           picture size in pixels, square (default 2400); or --width / --height
  --bg white            background: a colour name (white, black, cream, ...) or hex '#1a1a2e';
                        the style's paper / cloth / wall texture is kept
  --plain               flat background without texture (e.g. --bg white --plain for figures)
  -o, --out path        output file (.png) or folder (default: current folder)
  --chains A,B          frame the view on these chains (all chains are still drawn)
  --chain-styles A=warli,B=kantha   a different style for some chains
  --seed 7              another variation of the hand-drawn patterns
  --camera cam.json     a saved view ("Copy camera" in the app)
  --json                print machine-readable results
  -h, --help            this help

Style names are forgiving: 'Raza', 'sher-gil', 'tagore', 'jamini' and 'doodle' all work.
`;

// ---- style names: groups for the listing, and friendly aliases --------------------------------------------
const GROUPS = [
  ['Scientific', ['normal']],
  ['Modern masters', ['jaminiroy', 'ray', 'nandalal', 'abanindranath', 'rabindranath', 'rabindranathdoodle', 'raza', 'shergil']],
  ['Ancient & early', ['bhimbetka', 'harappa', 'ajanta', 'pala', 'jainmanuscript']],
  ['Classical & court', ['keralamural', 'mughal', 'pahari', 'tanjore', 'thangka', 'pichwai']],
  ['Folk & narrative', ['madhubani', 'pattachitra', 'kalighat', 'phad', 'cheriyal', 'kalamkari', 'tholubommalata']],
  ['Tribal & ritual', ['warli', 'gond', 'bhil', 'sohrai', 'kolam']],
  ['Crafts & popular', ['kantha', 'bidri', 'lippan', 'bollywood']],
  ['Media', ['crayon', 'watercolour']],
  ['Text', ['binaryfold', 'sequencefold']],
];
const ALIASES = {
  scientific: 'normal', science: 'normal', richardson: 'normal', ribbon: 'normal',
  jamini: 'jaminiroy', satyajit: 'ray', satyajitray: 'ray', nandalalbose: 'nandalal', bose: 'nandalal',
  abanindranathtagore: 'abanindranath', bengalschool: 'abanindranath', wash: 'abanindranath',
  tagore: 'rabindranath', rabindranathtagore: 'rabindranath', robindronath: 'rabindranath',
  doodle: 'rabindranathdoodle', doodles: 'rabindranathdoodle', tagoredoodle: 'rabindranathdoodle', rabindranathdoodles: 'rabindranathdoodle',
  shraza: 'raza', bindu: 'raza', amritashergil: 'shergil', amrita: 'shergil',
  mithila: 'madhubani', patachitra: 'pattachitra', kalighatpat: 'kalighat', pat: 'kalighat',
  kerala: 'keralamural', mural: 'keralamural', thanjavur: 'tanjore', paubha: 'thangka', kangra: 'pahari',
  sohraikhovar: 'sohrai', khovar: 'sohrai', rangoli: 'kolam', poster: 'bollywood',
  rockart: 'bhimbetka', rock: 'bhimbetka', cave: 'bhimbetka', prehistoric: 'bhimbetka',
  indus: 'harappa', harappan: 'harappa', mohenjodaro: 'harappa', induspottery: 'harappa',
  palmleaf: 'pala', palmanuscript: 'pala', jain: 'jainmanuscript', kalpasutra: 'jainmanuscript', westernindian: 'jainmanuscript',
  tholu: 'tholubommalata', bommalata: 'tholubommalata', shadowpuppet: 'tholubommalata', shadowpuppets: 'tholubommalata', puppet: 'tholubommalata', leatherpuppet: 'tholubommalata', ramayana: 'tholubommalata',
  watercolor: 'watercolour', crayons: 'crayon', wax: 'crayon', waxcrayon: 'crayon',
  binary: 'binaryfold', bits: 'binaryfold', sequence: 'sequencefold', seq: 'sequencefold', letters: 'sequencefold', onelettercode: 'sequencefold',
};
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** Resolve what the user typed to a style id, or null; `styles` = [{id, label}]. */
function matchStyle(q, styles) {
  const n = norm(q);
  if (!n) return null;
  const ids = styles.map((s) => s.id);
  if (ids.includes(n)) return n;
  if (ALIASES[n] && ids.includes(ALIASES[n])) return ALIASES[n];
  const byLabel = styles.find((s) => norm(s.label) === n);
  if (byLabel) return byLabel.id;
  const pre = ids.filter((id) => id.startsWith(n));
  if (pre.length === 1) return pre[0];
  return null;
}
function suggest(q, styles) {
  const n = norm(q);
  const cands = [...styles.map((s) => s.id), ...Object.keys(ALIASES)];
  const best = cands.map((c) => [c, lev(n, c)]).sort((x, y) => x[1] - y[1]).filter(([, d]) => d <= Math.max(2, n.length / 3)).slice(0, 3).map(([c]) => ALIASES[c] ?? c);
  return [...new Set(best)];
}
function looksLikeStyle(q, styles) {
  return !!matchStyle(q, styles) || norm(q) === 'all';
}

// ---- colours -----------------------------------------------------------------------------------------------
const NAMED = {
  white: '#ffffff', black: '#000000', cream: '#f3ead6', ivory: '#fbf6ea', paper: '#f6f1e4', grey: '#808080', gray: '#808080',
  lightgrey: '#d9d9d9', lightgray: '#d9d9d9', darkgrey: '#303030', darkgray: '#303030', charcoal: '#222222', navy: '#14213d',
  indigo: '#1a1a3a', midnight: '#0d1021', maroon: '#5a1414', ochre: '#c98a2b', saffron: '#f39c12', vermilion: '#d23c1e',
  sand: '#e5d3ad', beige: '#ece2cc', sky: '#cfe3f2', mint: '#d8efe1', blush: '#f6dede', transparent: null,
};
function parseBg(v) {
  if (v === undefined || v === true || v === 'true' || norm(v) === 'style' || norm(v) === 'default') return null;
  const n = norm(v);
  if (n === 'transparent') throw new Error('Pictures are always opaque. Pick a colour, e.g. --bg white --plain.');
  if (NAMED[n]) return NAMED[n];
  const h = String(v).replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(h)) return '#' + h.toLowerCase();
  if (/^[0-9a-f]{3}$/i.test(h)) return '#' + h.split('').map((c) => c + c).join('').toLowerCase();
  throw new Error(`Unknown background "${v}". Use a hex colour like '#1a1a2e' or a name: ${Object.keys(NAMED).filter((k) => NAMED[k]).join(', ')}.`);
}
function parseColors(v) {
  const c = String(v).split(',').map((x) => (x.startsWith('#') ? x : '#' + x));
  if (c.length !== 2 || !c.every((x) => /^#[0-9a-f]{6}$/i.test(x))) throw new Error(`--colors expects two hex colours, e.g. --colors '#5cc8e8,#4a6cf0' (got "${v}")`);
  return c;
}

// ---- arguments ---------------------------------------------------------------------------------------------
const FLAGS = new Set(['art', 'plain', 'json', 'help', 'no-faces', 'quiet', 'version']);
const SHORT = { o: 'out', h: 'help', s: 'size', q: 'quiet', v: 'version' };
function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    if (/^-[a-z]$/i.test(a)) a = '--' + (SHORT[a[1]] ?? a[1]);
    if (a.startsWith('--')) {
      let k = a.slice(2), v;
      if (k.includes('=')) [k, v] = [k.slice(0, k.indexOf('=')), k.slice(k.indexOf('=') + 1)];
      k = { background: 'bg', output: 'out', style: 'style', styles: 'style' }[k] ?? k;
      if (v === undefined) v = FLAGS.has(k) || !argv[i + 1] || argv[i + 1].startsWith('-') ? true : argv[++i];
      if (k === 'style') out._style = [...(out._style ?? []), ...String(v).split(',')];
      else out[k] = v;
    } else out._.push(a);
  }
  return out;
}
function parseChainStyles(v, styles) {
  const out = {};
  for (const part of String(v).split(',')) {
    const m = /^([^=]+)=(.+)$/.exec(part.trim());
    if (!m) throw new Error(`--chain-styles expects chain=style pairs, e.g. --chain-styles A=warli,B=kantha (got "${v}")`);
    const id = matchStyle(m[2], styles);
    if (!id) throw new Error(unknownStyleMsg(m[2], styles));
    out[m[1]] = id;
  }
  return out;
}
const int = (v, name, lo, hi) => {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n) || n < lo || n > hi) throw new Error(`${name} expects a whole number from ${lo} to ${hi} (got "${v}")`);
  return n;
};
function unknownStyleMsg(q, styles) {
  const s = suggest(q, styles);
  return `There is no style called "${q}".${s.length ? ` Did you mean ${s.map((x) => b(x)).join(' or ')}?` : ''} Run ${b('anuchitra styles')} to see them all.`;
}

// ---- input: a file, a bundled sample, or a PDB ID ----------------------------------------------------------
async function resolveInput(q) {
  if (existsSync(q) && statSync(q).isFile()) return { file: q, id: basename(q).replace(/\.[^.]+$/, '') };
  const id = String(q).trim();
  if (/^[0-9][a-z0-9]{3}$/i.test(id)) {
    const up = id.toUpperCase();
    for (const ext of ['.cif', '.pdb']) {
      for (const dir of [join(ROOT, 'public', 'samples'), join(ROOT, 'dist', 'samples')]) {
        const sample = join(dir, up + ext);
        if (existsSync(sample)) return { file: sample, id: up };
      }
    }
    const cached = join(CACHE, up + '.cif');
    if (existsSync(cached)) return { file: cached, id: up };
    note(`downloading ${up} from the RCSB PDB …`);
    let rsp;
    try {
      rsp = await fetch(`https://files.rcsb.org/download/${up}.cif`);
    } catch {
      throw new Error(`Could not reach the RCSB PDB to download ${up}. Check the internet connection, or give a local .pdb / .cif file.`);
    }
    if (rsp.status === 404) throw new Error(`${up} is not in the PDB (or has no mmCIF file). Check the ID, or give a local file.`);
    if (!rsp.ok) throw new Error(`Downloading ${up} failed (HTTP ${rsp.status}). Try again, or give a local file.`);
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(cached, Buffer.from(await rsp.arrayBuffer()));
    return { file: cached, id: up };
  }
  const near = existsSync(dirname(resolve(q))) ? readdirSync(dirname(resolve(q))).filter((f) => /\.(pdb|cif|mmcif|ent)$/i.test(f)) : [];
  throw new Error(`"${q}" is neither a file nor a PDB ID (4 characters, like 1UBQ).${near.length ? `\nStructure files here: ${near.slice(0, 8).join(', ')}` : ''}`);
}

// ---- browser plumbing ----------------------------------------------------------------------------------------
let QUIET = false;
const note = (m) => { if (!QUIET) console.error(dim('anuchitra: ' + m)); };

function newestMtime(dir) {
  let t = 0;
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    t = Math.max(t, f.isDirectory() ? newestMtime(p) : statSync(p).mtimeMs);
  }
  return t;
}
/** Build the app when it is missing or older than its sources, so nobody has to remember `npm run build`. */
function ensureBuilt() {
  const dist = join(ROOT, 'dist', 'index.html');
  const vite = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  // an installed package ships the built app and no sources: use it as it is
  if (!existsSync(join(ROOT, 'src')) || !existsSync(vite)) {
    if (existsSync(dist)) return join(ROOT, 'dist');
    throw new Error('The app is not built and the build tools are missing. In the source folder run: npm install && npm run build');
  }
  const stale = !existsSync(dist) || newestMtime(join(ROOT, 'src')) > statSync(dist).mtimeMs || statSync(join(ROOT, 'index.html')).mtimeMs > statSync(dist).mtimeMs;
  if (stale) {
    note(existsSync(dist) ? 'sources changed, rebuilding the app …' : 'building the app (first run) …');
    execSync(`"${process.execPath}" "${vite}" build --logLevel error`, { cwd: ROOT, stdio: 'inherit' });
  }
  return join(ROOT, 'dist');
}

async function withPage(fn) {
  const server = await serveStatic(ensureBuilt());
  const { browser, page, errors } = await launch();
  try {
    await openApp(page, server.url);
    return await fn(page, errors);
  } finally {
    await browser.close();
    server.close();
  }
}

async function prepare(page, args, file) {
  const text = readFileSync(file, 'utf8');
  const info = await page.evaluate(([t, n]) => window.anuchitra.loadText(t, n), [text, basename(file)]);
  if (!info) throw new Error(`Could not read a structure from ${file}.`);
  await page.evaluate(([seed, deform]) => {
    window.anuchitra.setSeed(seed);
    window.anuchitra.setDeform(deform);
  }, [int(args.seed ?? '42', '--seed', 0, 2 ** 31), parseFloat(args.deform ?? '0')]);
  if (args['no-faces']) await page.evaluate(() => window.anuchitra.setFaces(false));
  await page.evaluate((on) => window.anuchitra.setArtMode(on), !!args.art);
  if (args.ascii !== undefined) {
    const v = parseFloat(args.ascii);
    if (!(v >= 0 && v <= 1)) throw new Error(`--ascii expects a number from 0 to 1 (got "${args.ascii}")`);
    await page.evaluate((x) => window.anuchitra.setAsciiAmount(x), v);
  }
  const bg = parseBg(args.bg);
  if (bg || args.plain) await page.evaluate(([c, p]) => window.anuchitra.setGround(c, p), [bg, !!args.plain]);
  if (args.chains) {
    const want = String(args.chains).split(',');
    const bad = want.filter((c) => !info.chains.includes(c));
    if (bad.length) throw new Error(`--chains: no chain ${bad.join(', ')} in ${info.id} (chains: ${info.chains.join(', ')})`);
    await page.evaluate((c) => window.anuchitra.frameChains(c), want);
  } else await page.evaluate(() => window.anuchitra.resetCamera());
  if (args.camera) await page.evaluate((c) => window.anuchitra.setCamera(c), JSON.parse(readFileSync(args.camera, 'utf8')));
  return info;
}

/** Where a picture goes: --out as a file (one style) or a folder, else the current folder. */
function outPath(args, id, style, many) {
  const name = `${id.toLowerCase()}_${style}${args.art ? '_art' : ''}.png`;
  const o = args.out;
  if (!o || o === true) return name;
  // a path without an extension (or an existing folder) is a folder; a file name gets _<style> added when there are several
  if ((existsSync(o) && statSync(o).isDirectory()) || o.endsWith('/') || !extname(o)) return join(o, name);
  return many ? join(dirname(o), `${basename(o, extname(o))}_${style}${extname(o)}`) : o;
}

async function comparisonSheet(page, tiles, size) {
  const labels = await page.evaluate(() => Object.fromEntries(window.anuchitra.styles().map((s) => [s.id, s.label])));
  const b64 = await page.evaluate(
    async ([tiles, size, labels]) => {
      const cols = Math.min(4, tiles.length), rows = Math.ceil(tiles.length / cols), lab = Math.round(size * 0.07);
      const c = document.createElement('canvas');
      c.width = cols * size;
      c.height = rows * (size + lab);
      const g = c.getContext('2d', { alpha: false });
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#5b524b';
      g.font = `${Math.round(lab * 0.42)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      for (let i = 0; i < tiles.length; i++) {
        const img = new Image();
        img.src = 'data:image/png;base64,' + tiles[i].b64;
        await img.decode();
        const x = (i % cols) * size, y = Math.floor(i / cols) * (size + lab);
        g.drawImage(img, x, y, size, size);
        g.fillText(labels[tiles[i].id] ?? tiles[i].id, x + size / 2, y + size + lab * 0.6);
      }
      return c.toDataURL('image/png').split(',')[1];
    },
    [tiles, size, labels],
  );
  return Buffer.from(b64, 'base64');
}

// ---- commands --------------------------------------------------------------------------------------------------
async function listStyles(args) {
  const styles = await withPage((page) => page.evaluate(() => window.anuchitra.styles()));
  if (args.json) return console.log(JSON.stringify(styles, null, 2));
  const byId = Object.fromEntries(styles.map((s) => [s.id, s]));
  const seen = new Set();
  const w = Math.max(...styles.map((s) => s.id.length)) + 2;
  const cols = process.stdout.columns || 100;
  const line = (s) => {
    seen.add(s.id);
    const lab = s.label.length > 30 ? s.label.slice(0, 29) + '…' : s.label;
    console.log(`  ${b(s.id.padEnd(w))}${lab.padEnd(32)}${dim(s.technique.slice(0, Math.max(0, cols - w - 36)) + (s.technique.length > cols - w - 36 ? '…' : ''))}`);
  };
  for (const [g, ids] of GROUPS) {
    const here = ids.filter((id) => byId[id]);
    if (!here.length) continue;
    console.log('\n' + b(g));
    here.forEach((id) => line(byId[id]));
  }
  const rest = styles.filter((s) => !seen.has(s.id));
  if (rest.length) { console.log('\n' + b('Other')); rest.forEach(line); }
  console.log(`\n${styles.length} styles. Example: ${b('anuchitra 1ubq raza')}   ·   all of them: ${b('anuchitra 1ubq all')}`);
}

async function openAppCmd() {
  const server = await serveStatic(ensureBuilt());
  console.log(`Anuchitra is running at ${b(server.url)}  ${dim('(Ctrl+C to stop)')}`);
  const [cmd, argv] = process.platform === 'darwin' ? ['open', [server.url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', server.url]] : ['xdg-open', [server.url]];
  try { spawn(cmd, argv, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* print the URL only */ }
  await new Promise(() => {});
}

async function paint(args, input, styleWords) {
  const t0 = Date.now();
  const { file, id: fileId } = await resolveInput(input);
  const results = [];
  await withPage(async (page, errors) => {
    const styles = await page.evaluate(() => window.anuchitra.styles());
    let ids = [];
    let all = false;
    for (const w of styleWords) {
      if (norm(w) === 'all') { all = true; ids.push(...styles.map((s) => s.id)); continue; }
      const id = matchStyle(w, styles);
      if (!id) throw new Error(unknownStyleMsg(w, styles));
      ids.push(id);
    }
    const defaulted = !ids.length;
    if (defaulted) ids = ['jaminiroy'];
    ids = [...new Set(ids)];
    const size = args.size !== undefined ? int(args.size, '--size', 64, 8192) : all ? 1200 : 2400;
    const W = args.width !== undefined ? int(args.width, '--width', 64, 8192) : size;
    const H = args.height !== undefined ? int(args.height, '--height', 64, 8192) : args.width !== undefined ? W : size;
    const info = await prepare(page, args, file);
    const id = fileId.length === 4 ? fileId.toUpperCase() : info.id || fileId;
    let chainStyles = null;
    if (args['chain-styles']) {
      chainStyles = parseChainStyles(args['chain-styles'], styles);
      for (const c of Object.keys(chainStyles)) if (!info.chains.includes(c)) throw new Error(`--chain-styles: no chain "${c}" in ${id} (chains: ${info.chains.join(', ')})`);
    }
    const label = Object.fromEntries(styles.map((s) => [s.id, s.label]));
    note(`${id} · ${info.residues} residues · chains ${info.chains.join(',')} · ${W}×${H}${args.art ? ' · art mode' : ''}`);
    const tiles = [];
    for (const [i, sid] of ids.entries()) {
      const t1 = Date.now();
      await page.evaluate((s) => window.anuchitra.setStyle(s), sid);
      if (chainStyles) await page.evaluate((m) => window.anuchitra.setChainStyles(m), chainStyles);
      if (args.colors) await page.evaluate((c) => window.anuchitra.setColors(c[0], c[1]), parseColors(args.colors));
      const b64 = await page.evaluate(([w, h]) => window.anuchitra.exportPNGBase64(w, h), [W, H]);
      const out = outPath(args, id, sid, ids.length > 1);
      mkdirSync(dirname(resolve(out)), { recursive: true });
      writeFileSync(out, Buffer.from(b64, 'base64'));
      if (all) tiles.push({ id: sid, b64 });
      results.push({ output: out, style: sid, width: W, height: H });
      if (!args.json && !QUIET) console.log(`${ids.length > 1 ? dim(`[${i + 1}/${ids.length}] `) : ''}${label[sid].padEnd(ids.length > 1 ? 30 : 0)} → ${b(out)} ${dim(`(${((Date.now() - t1) / 1000).toFixed(1)} s)`)}`);
    }
    if (all) {
      const sheet = join(dirname(results[0].output), `${id.toLowerCase()}_all${args.art ? '_art' : ''}.png`);
      writeFileSync(sheet, await comparisonSheet(page, tiles, Math.min(600, W)));
      results.push({ output: sheet, style: 'comparison' });
      if (!args.json && !QUIET) console.log(`comparison sheet → ${b(sheet)}`);
    }
    if (errors.length) throw new Error('The renderer reported errors:\n' + errors.join('\n'));
    const cam = await page.evaluate(() => window.anuchitra.getCamera());
    if (args.json) console.log(JSON.stringify({ structure: id, file, fingerprint: info.fingerprint, seed: parseInt(args.seed ?? '42', 10), camera: cam, results }, null, 2));
    else if (defaulted && !QUIET) console.log(dim(`tip: add a style name, e.g. anuchitra ${input} raza  —  see them all with: anuchitra styles`));
  });
  note(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  QUIET = !!args.quiet || !!args.json;
  if (args.version) return console.log(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version);
  const [cmd, ...rest] = args._;
  if (args.help) return console.log(USAGE);
  if (!cmd) {
    // no arguments: the friendliest thing is the app itself, with every option on screen
    console.log(dim(`(for the command line, run ${b('anuchitra --help')})`));
    return openAppCmd();
  }
  if (cmd === 'styles' || cmd === 'list') return listStyles(args);
  if (cmd === 'app' || cmd === 'open') return openAppCmd();
  // old form: anuchitra render <file> --style x   |   anuchitra gallery <file> [--styles a,b]
  if (cmd === 'render') return paint(args, rest[0] ?? '', [...rest.slice(1), ...(args._style ?? [])]);
  if (cmd === 'gallery') return paint({ ...args, size: args.size ?? '1024' }, rest[0] ?? '', args._style ?? ['all']);
  if (cmd === 'help') return console.log(USAGE);
  // anuchitra <input> [styles...]   (also tolerates the style first: anuchitra raza 1ubq)
  let input = cmd, words = rest;
  if (!existsSync(cmd) && rest.length === 1 && !/^[0-9][a-z0-9]{3}$/i.test(cmd) && (existsSync(rest[0]) || /^[0-9][a-z0-9]{3}$/i.test(rest[0]))) [input, words] = [rest[0], [cmd]];
  return paint(args, input, [...words, ...(args._style ?? [])]);
}

main().catch((e) => {
  console.error(`${tty ? '\x1b[31m' : ''}anuchitra:${tty ? '\x1b[0m' : ''} ${e.message}`);
  process.exit(1);
});
