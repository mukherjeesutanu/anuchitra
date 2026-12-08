import type { ArtStyle } from './types';
import { normalStyle } from './normal';
import { schieleStyle } from './schiele';
import { picassoStyle } from './picasso';
import { klimtStyle } from './klimt';
import { vanGoghStyle } from './vangogh';
import { daliStyle } from './dali';
import { monetStyle } from './monet';
import { hokusaiStyle } from './hokusai';
import { okeeffeStyle } from './okeeffe';
import { warholStyle } from './warhol';
import { pollockStyle } from './pollock';
import { kandinskyStyle } from './kandinsky';
import { matisseStyle } from './matisse';
import { mondrianStyle } from './mondrian';
import { sumieStyle } from './sumie';
import { davinciStyle } from './davinci';
import { glassStyle } from './glass';
import { asciiFoldStyle } from './asciifold';
import { toonStyle } from './toon';
import { surfaceStyle } from './surface';
import { frostedStyle } from './frosted';
import { jaminiRoyStyle } from './jaminiroy';
import { rayStyle } from './ray';
import { nandalalStyle } from './nandalal';
import { warliStyle } from './warli';
import { madhubaniStyle } from './madhubani';
import { pattachitraStyle } from './pattachitra';
import { kalighatStyle } from './kalighat';
import { phadStyle } from './phad';
import { cheriyalStyle } from './cheriyal';
import { kalamkariStyle } from './kalamkari';
import { mughalStyle } from './mughal';
import { pahariStyle } from './pahari';
import { tanjoreStyle } from './tanjore';
import { keralaMuralStyle } from './keralamural';
import { thangkaStyle } from './thangka';
import { truckArtStyle } from './truckart';
import { rickshawStyle } from './rickshaw';
import { bollywoodStyle } from './bollywood';
import { bidriStyle } from './bidri';
import { kanthaStyle } from './kantha';
import { ajantaStyle } from './ajanta';
import { pichwaiStyle } from './pichwai';
import { gondStyle } from './gond';
import { bhilStyle } from './bhil';
import { sohraiStyle } from './sohrai';
import { lippanStyle } from './lippan';
import { kolamStyle } from './kolam';
import { abanindranathStyle } from './abanindranath';
import { rabindranathStyle } from './rabindranath';
import { rabindranathDoodleStyle } from './rabindranathdoodle';
import { razaStyle } from './raza';
import { sherGilStyle } from './shergil';
import { binaryFoldStyle } from './binaryfold';
import { sequenceFoldStyle } from './sequencefold';
import { crayonStyle } from './crayon';
import { watercolourStyle } from './watercolour';
import { bhimbetkaStyle } from './bhimbetka';
import { harappaStyle } from './harappa';
import { palaStyle } from './pala';
import { jainManuscriptStyle } from './jainmanuscript';
import { tholuBommalataStyle } from './tholubommalata';

/** Style registry. To add a style: create src/art/<name>/index.ts exporting an ArtStyle and register it here. */
// Anuchitra styles first. The molart styles stay in the tree (as templates) but are not registered.
const styles: ArtStyle[] = [
  normalStyle, jaminiRoyStyle, rayStyle, nandalalStyle, abanindranathStyle, rabindranathStyle, rabindranathDoodleStyle, razaStyle, sherGilStyle,
  warliStyle, madhubaniStyle, pattachitraStyle, kalighatStyle, phadStyle, cheriyalStyle, kalamkariStyle, mughalStyle, pahariStyle, tanjoreStyle, keralaMuralStyle, thangkaStyle, bollywoodStyle, bidriStyle, kanthaStyle, ajantaStyle, pichwaiStyle,
  gondStyle, bhilStyle, sohraiStyle, lippanStyle, kolamStyle,
  bhimbetkaStyle, harappaStyle, palaStyle, jainManuscriptStyle, tholuBommalataStyle,
  crayonStyle, watercolourStyle, binaryFoldStyle, sequenceFoldStyle,
];
// Unregistered (not Indian): truck art (Pakistan), rickshaw art (Bangladesh). Source kept as templates.
void [truckArtStyle, rickshawStyle, schieleStyle, picassoStyle, klimtStyle, vanGoghStyle, daliStyle, monetStyle, hokusaiStyle, okeeffeStyle, warholStyle, pollockStyle, kandinskyStyle, matisseStyle, mondrianStyle, sumieStyle, davinciStyle, glassStyle, asciiFoldStyle, toonStyle, surfaceStyle, frostedStyle];

/** Style groups, in the order the app and the command line list them. */
export const STYLE_GROUPS: [string, string[]][] = [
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

export function registerStyle(s: ArtStyle) {
  const i = styles.findIndex((x) => x.id === s.id);
  if (i >= 0) styles[i] = s;
  else styles.push(s);
}
export const allStyles = (): readonly ArtStyle[] => styles;
export function getStyle(id: string): ArtStyle {
  const s = styles.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown style "${id}". Available: ${styles.map((x) => x.id).join(', ')}`);
  return s;
}
