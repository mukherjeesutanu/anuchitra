# Kanada

Renderings of real protein, DNA and RNA structures inspired by Indian artists, in the browser and
from the command line. Private test build.

Named after Kaṇāda, the sage of Vaiśeṣika atomism. Kanada is built on the rendering engine of
[molart](https://github.com/martin-steinegger/molart) by Martin Steinegger (MIT). The engine (structure
loading, ribbons, ink and paper composite, CLI) is his; the styles and the paper ground are new.

## Styles

31 styles. Every one draws the true ribbon by default; `--art` lets a style reshape it.
Truck art and rickshaw art (Pakistan, Bangladesh) and the original molart styles stay in `src/art/` as unregistered templates.

**Scientific**

| id | Inspired by | Technique |
|---|---|---|
| `normal` | Scientific | Ribbon drawing after Jane Richardson: spiral-ribbon helices, flat β-arrows and rope loops, pen outline and soft pastel colour by secondary structure. |

**Modern masters**

| id | Inspired by | Technique |
|---|---|---|
| `jaminiroy` | Jamini Roy | Flat earth tempera on a cream lime-wash ground: vermilion helices with dotted cream borders, ochre strands with black stripes, indigo loops with ochre beads; heavy even brush outline, no shading. |
| `ray` | Satyajit Ray | Brush-and-pen book-jacket graphics: swelling calligraphic black line on white, tone by hatching and cross-hatching, one flat vermilion accent on the helices, solid black loops. |
| `nandalal` | Nandalal Bose | Haripura-poster tempera on fibrous handmade paper: Indian-red helices, green-earth strands, ochre loops, two flat tones per form, quick brown-black brush contour with dry, skipping edges. |
| `abanindranath` | Abanindranath Tagore | Bengal School wash: layered tempera and watercolour washed out under water into misty, muted sepia, dusty green and pale ochre on warm toned paper, soft melting edges, a faint sepia line, and a blue-grey haze where forms recede. |
| `rabindranath` | Rabindranath Tagore | Late Tagore ink painting: red-brown, raw yellow, viridian and indigo inks rubbed on with rag and fingertip, glowing as strong silhouettes on an inky, nearly black ground, scored by a dark, rhythmic, scribbled pen line grown from manuscript crossings-out, with mask eyes in the helices. |
| `rabindranathdoodle` | Rabindranath Tagore (doodles) | Manuscript doodles: iron-gall ink on cream manuscript paper — helices as crossed-out ink blocks cut by chains of interlocking white rings, strands as stacked strike-through lines ending in a beaked creature head, loops as single joining pen strokes, the odd block in red ink. |
| `raza` | S. H. Raza | Bindu-period acrylic on a dark ground: fire-coloured helices in flat horizontal registers with black bindus ringed by the five element colours, ultramarine and green strands of paired triangles (prakriti / purusha), ochre loops cut by black bars; hard geometric divisions, scumbled dry-brush surface. |
| `shergil` | Amrita Sher-Gil | Oil on canvas with the weave showing through: ochre-terracotta helices, olive and mustard strands, muted crimson loops, modelled in a few broad soft tones with cool olive shadows; broad brushwork, brooding warm palette, a thick dark contour that comes and goes. |

**Classical & court**

| id | Inspired by | Technique |
|---|---|---|
| `ajanta` | Ajanta mural | Ancient tempera on lime plaster: ochre helices softly modelled down to red ochre with pale ridge highlights and pearl strings, terre-verte strands with lapis arrowheads, red-ochre loops; a confident red-brown contour, the paint crazed and flaked away to the plaster in patches. |
| `keralamural` | Kerala mural | Panchavarna temple mural on lime plaster: green helices shaded darker toward their edges and ringed with yellow ornament bands, yellow-ochre strands with red-ochre triangle borders, red-ochre loops; crisp fine black outline. |
| `mughal` | Mughal miniature | Opaque watercolour on burnished paper: lapis helices with jadwal rules and gold arabesque scrolls, malachite strands sown with gold flowers, vermilion loops beaded with gold; hair-fine contour, pardakht stipple shading. |
| `pahari` | Pahari (Kangra) | Kangra hill-painting: clear lyrical colour on white-primed paper: rose-madder helices with white blossom sprigs, fresh leaf-green strands with fine veins, cornflower-blue loops; gentle modelling, a fine flowing red-brown line. |
| `tanjore` | Tanjore | Thanjavur gesso-and-gold-foil: embossed 22-carat gold helices with beaded edges, raised scrolls and red, green and white glass stones in beaded bezels; flat emerald strands, beaded gold-cord loops, on crimson, inside thick dark outlines. |
| `thangka` | Thangka / Paubha | Mineral pigments on a deep malachite ground: helices as rainbow halo bands (azurite to cinnabar, white heart), malachite strands with pale cloud scrolls, cinnabar loops; soft edge-shading inside each band and a fine shell-gold line closing every form. |
| `pichwai` | Pichwai | Nathdwara temple cloth on a deep indigo night ground: helices as rows of white-to-pink lotus petals with crimson outlines, strands as lotus pads floating on dark pond water, loops as jasmine garlands on vermilion cord; flat decorative colour, gold rules, white highlights and a fine dark outline. |

**Folk & narrative**

| id | Inspired by | Technique |
|---|---|---|
| `madhubani` | Madhubani | Mithila double-line drawing on handmade paper: every form outlined twice, the gap filled with kachni hatching or flat bharni colour — turmeric, vermilion, indigo, leaf green — with fish-scale, sun, lotus and bamboo motifs and no empty space. |
| `pattachitra` | Pattachitra | Lacquered Odisha cloth painting: deep cinnabar ground, ochre, conch-white and lamp-black forms edged with fine creeper and flower bands, hair-fine black line, soft varnish sheen and crackle. |
| `kalighat` | Kalighat pat | Bazaar watercolour on mill paper: one large sweeping black outline, indigo, ochre and vermilion washes darkened in a tonal band that hugs the outline and fades inward, a few tin highlights. |
| `phad` | Phad | Rajasthani epic scroll: orange-yellow starched cloth, flat vermilion, green and blue forms crowded with winding vines and five-dot flowers, bold even black outline, no shading. |
| `cheriyal` | Cheriyal scroll | Telangana storyteller scroll: bright red khadi ground, helices divided into flat yellow, blue and white registers by green flower-border bands, blue strands, yellow loops, bold black outline, matte and unmodelled. |
| `kalamkari` | Kalamkari | Srikalahasti pen-and-dye cotton: off-white ground, madder-red paisley fields, mustard tree-of-life strands with green leaves, indigo loops, a fine wavering iron-black kalam line and slightly bled dyes. |

**Tribal & ritual**

| id | Inspired by | Technique |
|---|---|---|
| `warli` | Warli | White rice paste on a red-brown dung-and-mud wall: helices as chains of hand-holding stick figures, strands as rows of white triangles, loops as single twig lines; circles, triangles, lines and dots only. |
| `gond` | Gond | Pardhan Gond painting on white: flowing black outlines filled edge to edge with contour-following rows of dashes, dots, fine lines and fish scales, in saturated magenta, turquoise, marigold, parrot green, orange and cobalt. |
| `bhil` | Bhil | Bhil dot painting on a plain dark ground: flat bright bodies covered with rows of maize-grain dots in white, yellow, red, green, blue and pink that carry the form; loops are single rows of dots, no line infill. |
| `sohrai` | Sohrai Khovar | Hazaribagh mud-wall sgraffito: black and red-ochre earth coats combed through to pale kaolin in bundles of thick parallel lines — waves, arcs, chevrons — with finger dots, yellow-ochre finger-stroke loops, on a mud-plastered wall. |
| `kolam` | Kolam | Rice-flour threshold drawing on dark, damp swept earth: dot grids (pulli) with a white line woven diagonally around every dot, crossing over and under, turning at the edges; interlocking loops on the strands, a few fields of coloured rangoli powder. |

**Crafts & popular**

| id | Inspired by | Technique |
|---|---|---|
| `kantha` | Kantha | Running-stitch embroidery on layered old cotton saris: off-white cloth puckered by the quilting, rows of bold dashed stitches — red on the helices, indigo on the strands, black and red on the loops — following each form, stitched lotus, paisley and fish outlines, a dashed thread outline. |
| `bidri` | Bidri | Matte blackened zinc alloy inlaid with polished silver: chevron borders and poppy roundels on the helices, a wire vine scroll on the strands, twin wires along the loops; the body velvety and dull, the silver glinting with the view. |
| `lippan` | Lippan | Kutch mud-and-mirror relief: raised white clay coils in zigzags, borders and rosettes on an earthen wall, small round mirrors set in clay rims that reflect the room and flash with the light. |
| `bollywood` | Bollywood hand-painted poster | Hand-painted poster drama: airbrushed gradients and bold brush modelling, an orange key light, magenta and cyan rim lights and deep violet shadows; crimson helices, electric-blue strands, chrome-yellow loops on a dark poster ground. |

## Engine change: paper ground

`ArtStyle.paper = { color, grain, fibre, through }` paints the picture on a tinted, mottled, fibrous
ground (lime wash, handmade paper, cloth) instead of plain white; `through` lets the ground glow
through the paint. With per-chain styles the base style's ground is used.

## Install on another machine

Kanada needs **Node.js 18 or newer** and **a Chrome-type browser** (Google Chrome, Chromium or Edge).
It runs on Linux, macOS and Windows.

The repository is private, so the machine needs the GitHub CLI logged in to an account with access
(`gh auth login`). Then:

```bash
gh release download v0.1.0 -R mukherjeesutanu/kanada -p '*.tgz'
npm install -g kanada-0.1.0.tgz
kanada 1ubq raza
```

- Without admin rights: `npm install -g --prefix ~/.local kanada-0.1.0.tgz` (then `~/.local/bin` must be on PATH).
- With conda: `conda create -n kanada -c conda-forge nodejs`, activate it, then the install line.
- No `gh`? Download `kanada-0.1.0.tgz` from the Releases page in the browser, or copy it from another machine.
- No browser found: install Chrome/Chromium, or `npx playwright install chromium`, or set `KANADA_CHROME=/path/to/chrome`.
- Uninstall: `npm uninstall -g kanada`.

(`npm install -g github:...` does not work for this repo: npm links global git installs to a temporary folder.)

### Making a new release

```bash
# bump "version" in package.json, commit, then:
npm pack --pack-destination release          # builds the app and writes release/kanada-<version>.tgz
gh release create v<version> release/kanada-<version>.tgz -R mukherjeesutanu/kanada
```

### Working from the source

```bash
git clone https://github.com/mukherjeesutanu/kanada && cd kanada
npm install
ln -s "$PWD/bin/kanada" ~/.local/bin/kanada   # the command now runs this checkout and rebuilds on changes
```

## Run

Node 20+ (conda env `kanada`).

Once (already done on this workstation):

```bash
conda activate chitrakar && npm install
ln -s "$PWD/bin/kanada" ~/.local/bin/kanada     # puts the `kanada` command on your PATH
```

Then, from any folder, with no conda activation or build step:

```bash
kanada 1ubq                         # PDB entry 1UBQ (downloaded once, cached in ~/.cache/kanada) in the default style
kanada 1ubq raza                    # S. H. Raza's style  → 1ubq_raza.png
kanada 1ubq raza gond warli         # several styles at once
kanada myprotein.pdb tagore --art   # your own file, art mode
kanada 4hhb all                     # every style + a comparison sheet
kanada 1ubq ray --bg white --plain  # flat white background (figures)
kanada 4hhb warli --chain-styles A=jamini,B=kalighat
kanada styles                       # the styles, grouped
kanada app                          # the interactive app in your browser
kanada --help
```

Style names are forgiving (`Raza`, `sher-gil`, `tagore`, `jamini`, `doodle`), a typo gets a "did you mean",
and the app is rebuilt automatically when the sources change. The CLI renders with headless Chrome
(`/usr/bin/google-chrome` here; set `KANADA_CHROME` to override); `KANADA_NODE` overrides the Node.js used.

## Status / to do

- The molart styles remain in `src/art/` as templates but are not registered.
  `tests/e2e/run.mjs` still refers to them and needs porting; unit tests pass.

## Credits

- Engine: [molart](https://github.com/martin-steinegger/molart), Martin Steinegger, MIT.
- Sample structures in `public/samples/` are unmodified RCSB PDB downloads (CC0 1.0).

## License

MIT, see [LICENSE](LICENSE).
