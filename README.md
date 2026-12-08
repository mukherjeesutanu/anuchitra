<p align="center"><img src="docs/readme/hero.jpg" alt="Five structures painted in five Indian traditions" width="100%"></p>

<h1 align="center">Anuchitra</h1>

<p align="center"><b>Real protein, DNA and RNA structures, painted in the manner of Indian artists.</b><br>
40 styles · one command · coordinates never change<br>
<a href="https://mukherjeesutanu.github.io/anuchitra/"><b>Open Anuchitra in your browser →</b></a></p>

<p align="center"><sub>From left: triosephosphate isomerase as Jamini Roy (art mode), GFP as S. H. Raza's bindu (art mode),
haemoglobin as a Pichwai, B-DNA as Madhubani, CheY as Gond.</sub></p>

---

Anuchitra turns any structure from the PDB, or your own `.pdb` / `.cif` file, into a picture in the visual
language of an Indian painter or tradition, from the rock shelters of Bhimbetka and Harappan pottery to Jamini Roy,
Rabindranath Tagore's doodles, Warli, Gond, Kalighat and Tanjore. Alongside them are two media (wax crayon,
watercolour) and two text styles that write the picture in binary or in the protein's own sequence. Each style still draws the real fold: helices, strands and loops stay where the coordinates
put them, so the pictures are good for covers, posters, talks and teaching, not just decoration.

The name is Sanskrit: **Anuchitra** (अणुचित्र), from *aṇu* (अणु), "atom, minute particle", and *citra* (चित्र),
"picture": a picture made of atoms.

## Quick start

**In the browser (easiest).** Open **https://mukherjeesutanu.github.io/anuchitra/** — nothing to install.
To use it offline, download `anuchitra.html` from the
[latest release](https://github.com/mukherjeesutanu/anuchitra/releases/latest) and double-click it. Nothing to
install: it opens in your web browser (tested in Chrome; it needs WebGL 2) with every option on screen — type a PDB ID or open your own
`.pdb` / `.cif` file (it never leaves your computer), pick one of the styles from the pictures on the left, set the
mode, background, light and variation on the right, and press **Export PNG**. With the command line installed,
plain `anuchitra` opens the same app.

**From the command line**, for scripts and batches:

```bash
anuchitra 1ubq raza                    # PDB entry 1UBQ in S. H. Raza's style  → 1ubq_raza.png
anuchitra myprotein.pdb tagore --art   # your own file, art mode
anuchitra 4hhb all                     # every style, plus a comparison sheet
```

See [Install](#install) to get the `anuchitra` command.

## Gallery

All pictures below are ubiquitin ([1UBQ](https://www.rcsb.org/structure/1UBQ)) with the same camera, made with `anuchitra 1ubq all`
and `anuchitra 1ubq all --art`.

### Scientific

The reference: a classic ribbon diagram, for comparison.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/normal.jpg" width="190" alt="Scientific"><br><b>Scientific</b><br><code>normal</code></td></tr>
</table>

### Modern masters

Bengal and the Indian modernists: Jamini Roy, Satyajit Ray, Nandalal Bose, Abanindranath and Rabindranath Tagore, S. H. Raza, Amrita Sher-Gil.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/jaminiroy.jpg" width="190" alt="Jamini Roy"><br><b>Jamini Roy</b><br><code>jaminiroy</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/ray.jpg" width="190" alt="Satyajit Ray"><br><b>Satyajit Ray</b><br><code>ray</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/nandalal.jpg" width="190" alt="Nandalal Bose"><br><b>Nandalal Bose</b><br><code>nandalal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/abanindranath.jpg" width="190" alt="Abanindranath Tagore"><br><b>Abanindranath Tagore</b><br><code>abanindranath</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/rabindranath.jpg" width="190" alt="Rabindranath Tagore"><br><b>Rabindranath Tagore</b><br><code>rabindranath</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/rabindranathdoodle.jpg" width="190" alt="Rabindranath Tagore (doodles)"><br><b>Rabindranath Tagore (doodles)</b><br><code>rabindranathdoodle</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/raza.jpg" width="190" alt="S. H. Raza"><br><b>S. H. Raza</b><br><code>raza</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/shergil.jpg" width="190" alt="Amrita Sher-Gil"><br><b>Amrita Sher-Gil</b><br><code>shergil</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/jaminiroy.jpg" width="190" alt="Jamini Roy"><br><b>Jamini Roy</b><br><code>jaminiroy</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/ray.jpg" width="190" alt="Satyajit Ray"><br><b>Satyajit Ray</b><br><code>ray</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/nandalal.jpg" width="190" alt="Nandalal Bose"><br><b>Nandalal Bose</b><br><code>nandalal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/abanindranath.jpg" width="190" alt="Abanindranath Tagore"><br><b>Abanindranath Tagore</b><br><code>abanindranath</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/rabindranath.jpg" width="190" alt="Rabindranath Tagore"><br><b>Rabindranath Tagore</b><br><code>rabindranath</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/rabindranathdoodle.jpg" width="190" alt="Rabindranath Tagore (doodles)"><br><b>Rabindranath Tagore (doodles)</b><br><code>rabindranathdoodle</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/raza.jpg" width="190" alt="S. H. Raza"><br><b>S. H. Raza</b><br><code>raza</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/shergil.jpg" width="190" alt="Amrita Sher-Gil"><br><b>Amrita Sher-Gil</b><br><code>shergil</code></td></tr>
</table>

</details>

### Ancient & early

From the prehistoric rock shelters of Bhimbetka and the painted pottery of the Indus Valley to the Ajanta caves and the illustrated palm-leaf and paper manuscripts of the Pala and Jain traditions.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/bhimbetka.jpg" width="190" alt="Bhimbetka rock art"><br><b>Bhimbetka rock art</b><br><code>bhimbetka</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/harappa.jpg" width="190" alt="Harappan pottery"><br><b>Harappan pottery</b><br><code>harappa</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/ajanta.jpg" width="190" alt="Ajanta mural"><br><b>Ajanta mural</b><br><code>ajanta</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/pala.jpg" width="190" alt="Pala palm-leaf"><br><b>Pala palm-leaf</b><br><code>pala</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/jainmanuscript.jpg" width="190" alt="Jain manuscript"><br><b>Jain manuscript</b><br><code>jainmanuscript</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/bhimbetka.jpg" width="190" alt="Bhimbetka rock art"><br><b>Bhimbetka rock art</b><br><code>bhimbetka</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/harappa.jpg" width="190" alt="Harappan pottery"><br><b>Harappan pottery</b><br><code>harappa</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/ajanta.jpg" width="190" alt="Ajanta mural"><br><b>Ajanta mural</b><br><code>ajanta</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/pala.jpg" width="190" alt="Pala palm-leaf"><br><b>Pala palm-leaf</b><br><code>pala</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/jainmanuscript.jpg" width="190" alt="Jain manuscript"><br><b>Jain manuscript</b><br><code>jainmanuscript</code></td></tr>
</table>

</details>

### Classical & court

Temple murals, miniature painting and sacred cloth.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/keralamural.jpg" width="190" alt="Kerala mural"><br><b>Kerala mural</b><br><code>keralamural</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/mughal.jpg" width="190" alt="Mughal miniature"><br><b>Mughal miniature</b><br><code>mughal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/pahari.jpg" width="190" alt="Pahari (Kangra)"><br><b>Pahari (Kangra)</b><br><code>pahari</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/tanjore.jpg" width="190" alt="Tanjore"><br><b>Tanjore</b><br><code>tanjore</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/thangka.jpg" width="190" alt="Thangka / Paubha"><br><b>Thangka / Paubha</b><br><code>thangka</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/pichwai.jpg" width="190" alt="Pichwai"><br><b>Pichwai</b><br><code>pichwai</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/keralamural.jpg" width="190" alt="Kerala mural"><br><b>Kerala mural</b><br><code>keralamural</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/mughal.jpg" width="190" alt="Mughal miniature"><br><b>Mughal miniature</b><br><code>mughal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/pahari.jpg" width="190" alt="Pahari (Kangra)"><br><b>Pahari (Kangra)</b><br><code>pahari</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/tanjore.jpg" width="190" alt="Tanjore"><br><b>Tanjore</b><br><code>tanjore</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/thangka.jpg" width="190" alt="Thangka / Paubha"><br><b>Thangka / Paubha</b><br><code>thangka</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/pichwai.jpg" width="190" alt="Pichwai"><br><b>Pichwai</b><br><code>pichwai</code></td></tr>
</table>

</details>

### Folk & narrative

Storytelling scrolls, cloth paintings, bazaar art and the leather shadow puppets that perform the Ramayana.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/madhubani.jpg" width="190" alt="Madhubani"><br><b>Madhubani</b><br><code>madhubani</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/pattachitra.jpg" width="190" alt="Pattachitra"><br><b>Pattachitra</b><br><code>pattachitra</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/kalighat.jpg" width="190" alt="Kalighat pat"><br><b>Kalighat pat</b><br><code>kalighat</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/phad.jpg" width="190" alt="Phad"><br><b>Phad</b><br><code>phad</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/cheriyal.jpg" width="190" alt="Cheriyal scroll"><br><b>Cheriyal scroll</b><br><code>cheriyal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/kalamkari.jpg" width="190" alt="Kalamkari"><br><b>Kalamkari</b><br><code>kalamkari</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/tholubommalata.jpg" width="190" alt="Tholu Bommalata"><br><b>Tholu Bommalata</b><br><code>tholubommalata</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/madhubani.jpg" width="190" alt="Madhubani"><br><b>Madhubani</b><br><code>madhubani</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/pattachitra.jpg" width="190" alt="Pattachitra"><br><b>Pattachitra</b><br><code>pattachitra</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/kalighat.jpg" width="190" alt="Kalighat pat"><br><b>Kalighat pat</b><br><code>kalighat</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/phad.jpg" width="190" alt="Phad"><br><b>Phad</b><br><code>phad</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/cheriyal.jpg" width="190" alt="Cheriyal scroll"><br><b>Cheriyal scroll</b><br><code>cheriyal</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/kalamkari.jpg" width="190" alt="Kalamkari"><br><b>Kalamkari</b><br><code>kalamkari</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/tholubommalata.jpg" width="190" alt="Tholu Bommalata"><br><b>Tholu Bommalata</b><br><code>tholubommalata</code></td></tr>
</table>

</details>

### Tribal & ritual

Wall and floor art of Adivasi and village traditions.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/warli.jpg" width="190" alt="Warli"><br><b>Warli</b><br><code>warli</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/gond.jpg" width="190" alt="Gond"><br><b>Gond</b><br><code>gond</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/bhil.jpg" width="190" alt="Bhil"><br><b>Bhil</b><br><code>bhil</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/sohrai.jpg" width="190" alt="Sohrai Khovar"><br><b>Sohrai Khovar</b><br><code>sohrai</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/kolam.jpg" width="190" alt="Kolam"><br><b>Kolam</b><br><code>kolam</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/warli.jpg" width="190" alt="Warli"><br><b>Warli</b><br><code>warli</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/gond.jpg" width="190" alt="Gond"><br><b>Gond</b><br><code>gond</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/bhil.jpg" width="190" alt="Bhil"><br><b>Bhil</b><br><code>bhil</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/sohrai.jpg" width="190" alt="Sohrai Khovar"><br><b>Sohrai Khovar</b><br><code>sohrai</code></td></tr>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/kolam.jpg" width="190" alt="Kolam"><br><b>Kolam</b><br><code>kolam</code></td></tr>
</table>

</details>

### Crafts & popular

Embroidery, metal inlay, mud relief and the hand-painted film poster.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/kantha.jpg" width="190" alt="Kantha"><br><b>Kantha</b><br><code>kantha</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/bidri.jpg" width="190" alt="Bidri"><br><b>Bidri</b><br><code>bidri</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/lippan.jpg" width="190" alt="Lippan"><br><b>Lippan</b><br><code>lippan</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/bollywood.jpg" width="190" alt="Bollywood hand-painted poster"><br><b>Bollywood hand-painted poster</b><br><code>bollywood</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/kantha.jpg" width="190" alt="Kantha"><br><b>Kantha</b><br><code>kantha</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/bidri.jpg" width="190" alt="Bidri"><br><b>Bidri</b><br><code>bidri</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/lippan.jpg" width="190" alt="Lippan"><br><b>Lippan</b><br><code>lippan</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/bollywood.jpg" width="190" alt="Bollywood hand-painted poster"><br><b>Bollywood hand-painted poster</b><br><code>bollywood</code></td></tr>
</table>

</details>

### Media

Not a tradition but a medium: wax crayon scribbles and transparent watercolour washes.

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/crayon.jpg" width="190" alt="Wax crayon"><br><b>Wax crayon</b><br><code>crayon</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/watercolour.jpg" width="190" alt="Watercolour"><br><b>Watercolour</b><br><code>watercolour</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/crayon.jpg" width="190" alt="Wax crayon"><br><b>Wax crayon</b><br><code>crayon</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/watercolour.jpg" width="190" alt="Watercolour"><br><b>Watercolour</b><br><code>watercolour</code></td></tr>
</table>

</details>

### Text

After molart's ASCII Fold: the picture written in binary digits, or in the protein's own one-letter sequence (each character is the residue under it).

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/sci/binaryfold.jpg" width="190" alt="Binary Fold"><br><b>Binary Fold</b><br><code>binaryfold</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/sci/sequencefold.jpg" width="190" alt="Sequence Fold"><br><b>Sequence Fold</b><br><code>sequencefold</code></td></tr>
</table>

<details><summary>The same styles in art mode (<code>--art</code>)</summary>

<table>
<tr><td align="center" valign="top" width="25%"><img src="docs/readme/art/binaryfold.jpg" width="190" alt="Binary Fold"><br><b>Binary Fold</b><br><code>binaryfold</code></td><td align="center" valign="top" width="25%"><img src="docs/readme/art/sequencefold.jpg" width="190" alt="Sequence Fold"><br><b>Sequence Fold</b><br><code>sequencefold</code></td></tr>
</table>

</details>

## Art mode

By default every style draws the **true ribbon**. With `--art`, a style may reshape the forms in its own
idiom: Jamini Roy's helices close into almond eyes, Raza's become bindu discs, Abanindranath's become drifting
veils, Rabindranath's become masks. The coordinates are never changed, only the way they are drawn.
Open the *art mode* panels under each gallery group to compare.

## Backgrounds

<p align="center"><img src="docs/readme/backgrounds.jpg" width="80%" alt="Jamini Roy style on its own ground, on midnight blue, and on plain white"></p>

Each style paints on its own ground (lime wash, handmade paper, cloth, mud wall). Change the colour and keep
the texture, or make it flat for figures:

```bash
anuchitra 1ubq jaminiroy                      # the style's own ground (left)
anuchitra 1ubq jaminiroy --bg midnight        # any colour name or hex, texture kept (middle)
anuchitra 1ubq jaminiroy --bg white --plain   # flat white, for papers and slides (right)
```

## A different tradition on each chain

<p align="center"><img src="docs/readme/chains.jpg" width="55%" alt="Haemoglobin with Warli, Pattachitra, Tanjore and Kantha on its four chains"></p>

```bash
anuchitra 4hhb madhubani --chain-styles A=warli,B=pattachitra,C=tanjore,D=kantha
```

## Usage

```bash
anuchitra <file | PDB ID> [style ...] [options]

anuchitra 1ubq                         # default style (Jamini Roy); PDB IDs are downloaded once and cached
anuchitra 1ubq raza gond warli         # several styles, one picture each
anuchitra 1ubq doodle -o figures/      # save into a folder (or -o name.png)
anuchitra 1ubq ray --size 4000         # picture size in pixels (default 2400)
anuchitra 4hhb pichwai --chains A,B    # frame the view on some chains
anuchitra 1ubq raza --seed 7           # another variation of the hand-drawn patterns
anuchitra styles                       # list the styles, grouped
anuchitra app                          # interactive app in the browser: rotate, try styles, export
anuchitra --help
```

Style names are forgiving: `Raza`, `sher-gil`, `tagore`, `jamini` and `doodle` all work, and a typo gets a
"did you mean".

## Install

Anuchitra needs **Node.js 18 or newer** and **a Chrome-type browser** (Google Chrome, Chromium or Edge).
It runs on Linux, macOS and Windows.

The repository is private, so the machine needs the GitHub CLI logged in to an account with access
(`gh auth login`). Then:

```bash
gh release download v0.2.0 -R mukherjeesutanu/anuchitra -p 'anuchitra-*.tgz'
npm install -g anuchitra-0.2.0.tgz
anuchitra 1ubq raza
```

- Without admin rights: `npm install -g --prefix ~/.local anuchitra-0.2.0.tgz` (then `~/.local/bin` must be on PATH).
- With conda: `conda create -n anuchitra -c conda-forge nodejs`, activate it, then the install line.
- No `gh`? Download `anuchitra-0.2.0.tgz` from the Releases page in the browser, or copy it from another machine.
- No browser found: install Chrome/Chromium, or `npx playwright install chromium`, or set `ANUCHITRA_CHROME=/path/to/chrome`.
- Uninstall: `npm uninstall -g anuchitra`.

(`npm install -g github:...` does not work for this repo: npm links global git installs to a temporary folder.)


## All styles

<details><summary>Technique of every style</summary>

| id | Style | Technique |
|---|---|---|
| `normal` | Scientific | Ribbon drawing after Jane Richardson: spiral-ribbon helices, flat β-arrows and rope loops, pen outline and soft pastel colour by secondary structure. |
| `jaminiroy` | Jamini Roy | Flat earth tempera on a cream lime-wash ground: vermilion helices with dotted cream borders, ochre strands with black stripes, indigo loops with ochre beads; heavy even brush outline, no shading. |
| `ray` | Satyajit Ray | Brush-and-pen book-jacket graphics: swelling calligraphic black line on white, tone by hatching and cross-hatching, one flat vermilion accent on the helices, solid black loops. |
| `nandalal` | Nandalal Bose | Haripura-poster tempera on fibrous handmade paper: Indian-red helices, green-earth strands, ochre loops, two flat tones per form, quick brown-black brush contour with dry, skipping edges. |
| `abanindranath` | Abanindranath Tagore | Bengal School wash: layered tempera and watercolour washed out under water into misty, muted sepia, dusty green and pale ochre on warm toned paper, soft melting edges, a faint sepia line, and a blue-grey haze where forms recede. |
| `rabindranath` | Rabindranath Tagore | Late Tagore ink painting: red-brown, raw yellow, viridian and indigo inks rubbed on with rag and fingertip, glowing as strong silhouettes on an inky, nearly black ground, scored by a dark, rhythmic, scribbled pen line grown from manuscript crossings-out, with mask eyes in the helices. |
| `rabindranathdoodle` | Rabindranath Tagore (doodles) | Manuscript doodles: iron-gall ink on cream manuscript paper — helices as crossed-out ink blocks cut by chains of interlocking white rings, strands as stacked strike-through lines ending in a beaked creature head, loops as single joining pen strokes, the odd block in red ink. |
| `raza` | S. H. Raza | Bindu-period acrylic on a dark ground: fire-coloured helices in flat horizontal registers with black bindus ringed by the five element colours, ultramarine and green strands of paired triangles (prakriti / purusha), ochre loops cut by black bars; hard geometric divisions, scumbled dry-brush surface. |
| `shergil` | Amrita Sher-Gil | Oil on canvas with the weave showing through: ochre-terracotta helices, olive and mustard strands, muted crimson loops, modelled in a few broad soft tones with cool olive shadows; broad brushwork, brooding warm palette, a thick dark contour that comes and goes. |
| `bhimbetka` | Bhimbetka rock art | Prehistoric rock painting on sandstone: red-ochre helices outlined and filled with x-ray cross-hatching, solid haematite strands with kaolin-white arrowheads, finger-drawn ochre loops; the paint thin, faded and sunk into the grain of the rock. |
| `harappa` | Harappan pottery | Indus Valley painted ware: black geometric decoration on burnished red slip; helices ringed with bands and filled with the intersecting-circle net, strands as black pipal leaves with a reserved red midrib, loops as bands and wavy lines. |
| `ajanta` | Ajanta mural | Ancient tempera on lime plaster: ochre helices softly modelled down to red ochre with pale ridge highlights and pearl strings, terre-verte strands with lapis arrowheads, red-ochre loops; a confident red-brown contour, the paint crazed and flaked away to the plaster in patches. |
| `pala` | Pala palm-leaf | Pala-period palm-leaf manuscript painting: flat vermilion helices with a yellow ridge, malachite strands with indigo arrowheads, orpiment-yellow loops, edges gently shaded, a fine dark line; on a straw-coloured leaf with long fibres. |
| `jainmanuscript` | Jain manuscript | Western Indian (Jain Kalpasūtra) manuscript painting: flat brilliant colour on a vermilion page — gold helices sown with tiny red rosettes, lapis strands with white dotted borders, white loops — no modelling, a wiry angular black line. |
| `keralamural` | Kerala mural | Panchavarna temple mural on lime plaster: green helices shaded darker toward their edges and ringed with yellow ornament bands, yellow-ochre strands with red-ochre triangle borders, red-ochre loops; crisp fine black outline. |
| `mughal` | Mughal miniature | Opaque watercolour on burnished paper: lapis helices with jadwal rules and gold arabesque scrolls, malachite strands sown with gold flowers, vermilion loops beaded with gold; hair-fine contour, pardakht stipple shading. |
| `pahari` | Pahari (Kangra) | Kangra hill-painting: clear lyrical colour on white-primed paper: rose-madder helices with white blossom sprigs, fresh leaf-green strands with fine veins, cornflower-blue loops; gentle modelling, a fine flowing red-brown line. |
| `tanjore` | Tanjore | Thanjavur gesso-and-gold-foil: embossed 22-carat gold helices with beaded edges, raised scrolls and red, green and white glass stones in beaded bezels; flat emerald strands, beaded gold-cord loops, on crimson, inside thick dark outlines. |
| `thangka` | Thangka / Paubha | Mineral pigments on a deep malachite ground: helices as rainbow halo bands (azurite to cinnabar, white heart), malachite strands with pale cloud scrolls, cinnabar loops; soft edge-shading inside each band and a fine shell-gold line closing every form. |
| `pichwai` | Pichwai | Nathdwara temple cloth on a deep indigo night ground: helices as rows of white-to-pink lotus petals with crimson outlines, strands as lotus pads floating on dark pond water, loops as jasmine garlands on vermilion cord; flat decorative colour, gold rules, white highlights and a fine dark outline. |
| `madhubani` | Madhubani | Mithila double-line drawing on handmade paper: every form outlined twice, the gap filled with kachni hatching or flat bharni colour — turmeric, vermilion, indigo, leaf green — with fish-scale, sun, lotus and bamboo motifs and no empty space. |
| `pattachitra` | Pattachitra | Lacquered Odisha cloth painting: deep cinnabar ground, ochre, conch-white and lamp-black forms edged with fine creeper and flower bands, hair-fine black line, soft varnish sheen and crackle. |
| `kalighat` | Kalighat pat | Bazaar watercolour on mill paper: one large sweeping black outline, indigo, ochre and vermilion washes darkened in a tonal band that hugs the outline and fades inward, a few tin highlights. |
| `phad` | Phad | Rajasthani epic scroll: orange-yellow starched cloth, flat vermilion, green and blue forms crowded with winding vines and five-dot flowers, bold even black outline, no shading. |
| `cheriyal` | Cheriyal scroll | Telangana storyteller scroll: bright red khadi ground, helices divided into flat yellow, blue and white registers by green flower-border bands, blue strands, yellow loops, bold black outline, matte and unmodelled. |
| `kalamkari` | Kalamkari | Srikalahasti pen-and-dye cotton: off-white ground, madder-red paisley fields, mustard tree-of-life strands with green leaves, indigo loops, a fine wavering iron-black kalam line and slightly bled dyes. |
| `tholubommalata` | Tholu Bommalata | Andhra leather shadow puppets (the Ramayana theatre) lit from behind: translucent hide dyed red, green and saffron, glowing like stained glass, pierced with rows of punched holes that shine as points of lamplight, banded with black painted lines, against a warm lamp-lit cloth screen. |
| `warli` | Warli | White rice paste on a red-brown dung-and-mud wall: helices as chains of hand-holding stick figures, strands as rows of white triangles, loops as single twig lines; circles, triangles, lines and dots only. |
| `gond` | Gond | Pardhan Gond painting on white: flowing black outlines filled edge to edge with contour-following rows of dashes, dots, fine lines and fish scales, in saturated magenta, turquoise, marigold, parrot green, orange and cobalt. |
| `bhil` | Bhil | Bhil dot painting on a plain dark ground: flat bright bodies covered with rows of maize-grain dots in white, yellow, red, green, blue and pink that carry the form; loops are single rows of dots, no line infill. |
| `sohrai` | Sohrai Khovar | Hazaribagh mud-wall sgraffito: black and red-ochre earth coats combed through to pale kaolin in bundles of thick parallel lines — waves, arcs, chevrons — with finger dots, yellow-ochre finger-stroke loops, on a mud-plastered wall. |
| `kolam` | Kolam | Rice-flour threshold drawing on dark, damp swept earth: dot grids (pulli) with a white line woven diagonally around every dot, crossing over and under, turning at the edges; interlocking loops on the strands, a few fields of coloured rangoli powder. |
| `kantha` | Kantha | Running-stitch embroidery on layered old cotton saris: off-white cloth puckered by the quilting, rows of bold dashed stitches — red on the helices, indigo on the strands, black and red on the loops — following each form, stitched lotus, paisley and fish outlines, a dashed thread outline. |
| `bidri` | Bidri | Matte blackened zinc alloy inlaid with polished silver: chevron borders and poppy roundels on the helices, a wire vine scroll on the strands, twin wires along the loops; the body velvety and dull, the silver glinting with the view. |
| `lippan` | Lippan | Kutch mud-and-mirror relief: raised white clay coils in zigzags, borders and rosettes on an earthen wall, small round mirrors set in clay rims that reflect the room and flash with the light. |
| `bollywood` | Bollywood hand-painted poster | Hand-painted poster drama: airbrushed gradients and bold brush modelling, an orange key light, magenta and cyan rim lights and deep violet shadows; crimson helices, electric-blue strands, chrome-yellow loops on a dark poster ground. |
| `crayon` | Wax crayon | Wax crayon on toothy paper: back-and-forth scribbles that change direction every few residues, paper tooth flecking through the wax, a darker cross-scribble in the shadows; red-orange helices, blue strands with violet arrowheads, green loops, a waxy skipping outline. |
| `watercolour` | Watercolour | Transparent washes on cold-pressed paper: crimson helices, ultramarine strands, sap-green loops; pigment pooling into dark wet edges, soft blooms and granulation, cool violet glazes in the shadows, highlights left as bare paper, only a faint pencil line. |
| `binaryfold` | Binary Fold | The protein as a field of 0s and 1s: each character cell holds a digit, more 1s where the ribbon is dark, more 0s where it is light, dissolving left to right into a flat-shaded cartoon. After molart's ASCII Fold. |
| `sequencefold` | Sequence Fold | The protein written in its own sequence: each character cell shows the one-letter code of the residue beneath it (red helices, blue strands, gold loops), dissolving left to right into a flat-shaded cartoon. After molart's ASCII Fold. |

</details>

## How it works

Anuchitra is built on the rendering engine of [molart](https://github.com/martin-steinegger/molart) by Martin
Steinegger (MIT): structure loading, ribbon geometry, and a screen-space ink-and-paint composite, run in the
browser with WebGL; the command line drives the same renderer in headless Chrome, so the CLI and the app give
identical pictures. Anuchitra adds the 40 styles, a textured *ground* for every style (paper, cloth, plaster,
mud), the background control, and the friendly command.

Every style is a small shader (`src/art/<style>/index.ts`) written from our own reading of the tradition.
**No artwork, scan, photograph or typeface is used as a texture**: all patterns are procedural. The styles are
a tribute to the techniques, not reproductions of anyone's work.

## Development

```bash
git clone https://github.com/mukherjeesutanu/anuchitra && cd anuchitra
npm install
ln -s "$PWD/bin/anuchitra" ~/.local/bin/anuchitra   # runs this checkout; rebuilds automatically when sources change
npm test                                      # unit tests
```

A new style is one file, `src/art/<id>/index.ts`, exporting an `ArtStyle`, registered in `src/art/registry.ts`.

### Making a new release

```bash
# bump "version" in package.json, commit, then:
npm pack --pack-destination release          # builds the app and writes release/anuchitra-<version>.tgz
gh release create v<version> release/anuchitra-<version>.tgz -R mukherjeesutanu/anuchitra
```

## Credits

- Rendering engine: [molart](https://github.com/martin-steinegger/molart), Martin Steinegger (MIT).
- Structures shown: RCSB PDB entries 1UBQ, 1TIM, 1EMA, 4HHB, 1BNA, 3CHY (CC0 1.0).
- The artists and the many traditional painters whose techniques inspired these styles.

## License

MIT, see [LICENSE](LICENSE).
