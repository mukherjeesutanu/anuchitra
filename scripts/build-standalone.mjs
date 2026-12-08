// Build one self-contained HTML file that end users can simply double-click: the whole app (JS, CSS and the
// style thumbnails) inlined, no server and no install. Sample structures and PDB IDs are fetched from RCSB PDB
// when online; the user's own files work offline and never leave the browser.
// usage: node scripts/build-standalone.mjs  → release/anuchitra.html
import { build } from 'vite';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(ROOT, 'release', '.standalone');
rmSync(TMP, { recursive: true, force: true });
await build({
  root: ROOT,
  logLevel: 'error',
  base: './',
  publicDir: false,
  build: {
    outDir: TMP,
    target: 'es2022',
    cssCodeSplit: false,
    assetsInlineLimit: 1e8,
    rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } },
  },
});
const js = readFileSync(join(TMP, 'app.js'), 'utf8');
const css = readFileSync(join(TMP, 'app.css'), 'utf8');
if (/<\/script/i.test(js)) throw new Error('bundle contains </script>; cannot inline safely');
const thumbs = {};
for (const f of readdirSync(join(ROOT, 'public', 'thumbs'))) {
  if (f.endsWith('.jpg')) thumbs[f.slice(0, -4)] = 'data:image/jpeg;base64,' + readFileSync(join(ROOT, 'public', 'thumbs', f)).toString('base64');
}
const icon = readFileSync(join(ROOT, 'index.html'), 'utf8').match(/<link rel="icon" href="[^"]*" \/>/)?.[0] ?? '';
const version = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anuchitra</title>
<meta name="description" content="Anuchitra ${version}: real protein, DNA and RNA structures painted in the manner of Indian artists. Built on molart (MIT).">
${icon}
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script>window.__ANUCHITRA_THUMBS = ${JSON.stringify(thumbs)};</script>
<script type="module">
${js}
</script>
</body>
</html>
`;
mkdirSync(join(ROOT, 'release'), { recursive: true });
writeFileSync(join(ROOT, 'release', 'anuchitra.html'), html);
rmSync(TMP, { recursive: true, force: true });
console.log(`release/anuchitra.html  ${(html.length / 1024 / 1024).toFixed(2)} MB  (${Object.keys(thumbs).length} style thumbnails inlined)`);
