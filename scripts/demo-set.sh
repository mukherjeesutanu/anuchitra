#!/usr/bin/env bash
# Render the anuchitra demo set: every registered style on several structures, science and art mode,
# with a same-camera comparison sheet per structure and mode. Usage: scripts/demo-set.sh [outdir] [tile px]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-demo}; SIZE=${2:-1600}
for f in 1TIM 1UBQ 4HHB 1BNA 1AAY; do
  node cli/anuchitra.mjs gallery public/samples/$f.cif --size "$SIZE" --output-dir "$OUT/$f/science"
  [ "$f" = 1BNA ] && continue   # art mode does not reshape nucleic acids
  node cli/anuchitra.mjs gallery public/samples/$f.cif --size "$SIZE" --art --output-dir "$OUT/$f/art"
done
# one picture with a different tradition on each chain of haemoglobin
node cli/anuchitra.mjs render public/samples/4HHB.cif --style madhubani --chain-styles A=warli,B=pattachitra,C=tanjore,D=kantha \
  --width 2400 --height 2400 --output "$OUT/4HHB-four-traditions.png" || true
