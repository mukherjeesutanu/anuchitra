# chitrakar

Renderings of real protein, DNA and RNA structures inspired by Indian artists, in the browser and
from the command line. Private test build.

chitrakar is built on the rendering engine of
[molart](https://github.com/martin-steinegger/molart) by Martin Steinegger (MIT). The engine (structure
loading, ribbons, ink and paper composite, CLI) is his; the styles and the paper ground are new.

## Styles

| id | Inspired by | Technique |
|---|---|---|
| `jaminiroy` | Jamini Roy | Flat earth tempera on a cream lime-wash ground: vermilion helices with dotted cream borders, ochre strands with black stripes, indigo loops with ochre beads; heavy even brush outline, no shading. |
| `ray` | Satyajit Ray (graphic work) | Brush-and-pen book-jacket graphics: swelling calligraphic black line on white, tone by hatching and cross-hatching, one flat vermilion accent on the helices, solid black loops. |
| `nandalal` | Nandalal Bose (Haripura posters) | Tempera on fibrous handmade paper: Indian-red helices, green-earth strands, ochre loops, two flat tones per form, quick brown-black brush contour with dry, skipping edges. |
| `normal` | Jane Richardson | Scientific reference ribbon (from molart). |

The styles are a tribute, not the artists' work: each is our own reading of the style, drawn by code.
No artwork, lettering or typeface is reproduced or used as a texture.

Every style also has an **art mode** (`--art`) that reshapes the drawn ribbon (display only):
Jamini Roy almond helices and leaf strands, Ray calligraphic brush strokes, Bose poster brush strokes.

## Engine change: paper ground

`ArtStyle.paper = { color, grain, fibre, through }` paints the picture on a tinted, mottled, fibrous
ground (lime wash, handmade paper, cloth) instead of plain white; `through` lets the ground glow
through the paint. With per-chain styles the base style's ground is used.

## Run

Node 20+ (conda env `chitrakar`).

```sh
conda activate chitrakar
npm install
npm run dev        # http://localhost:5173
npm run build      # needed before using the CLI
node cli/chitrakar.mjs render public/samples/1TIM.cif --style jaminiroy --width 2400 --height 2400 --output out.png
node cli/chitrakar.mjs render public/samples/1UBQ.cif --style ray --art --output ray-art.png
node cli/chitrakar.mjs gallery public/samples/1TIM.cif --size 2048 --output-dir outputs/
node cli/chitrakar.mjs styles
```

The CLI uses headless Chrome (`/usr/bin/google-chrome` here; set `MOLART_CHROMIUM` to override).

## Status / to do

- The molart styles remain in `src/art/` as templates but are not registered.
  `tests/e2e/run.mjs` still refers to them and needs porting; unit tests pass.
- Planned styles: Abanindranath Tagore (wash), Rabindranath Tagore, S. H. Raza (Bindu), Amrita Sher-Gil,
  and folk traditions (Madhubani, Warli, Pattachitra, Gond, Kalighat pat, Tanjore).

## Credits

- Engine: [molart](https://github.com/martin-steinegger/molart), Martin Steinegger, MIT.
- Sample structures in `public/samples/` are unmodified RCSB PDB downloads (CC0 1.0).

## License

MIT, see [LICENSE](LICENSE).
