// A Vite plugin for the trial page of Stages 9 and on: gives it its own title, and leaves out the recordings that only other stages use, as a shared page has a size limit.
// Words stay, for the Morning Gate; so do the lines of the picnic. The device's own voice reads anything else.
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

/** Lines of other stages that these say again. */
const AGAIN = ['want_water', 'please_water', 'please_tea', 'bo_c_word'];

export function picnicVoices(): Plugin {
  const lines = [...['picnic', 'feast', 'name', 'lost', 'shop', 'school', 'grow', 'dragon', 'clock', 'phone', 'river'].flatMap(f => Object.keys(JSON.parse(readFileSync(`data/stages/${f}_lines.json`, 'utf8')) as object)), ...AGAIN];
  const keep = (name: string): boolean => /^hsk1_\d+(_slow)?$/.test(name) || lines.includes(name.replace(/_slow$/, ''));
  const about = 'A short 3D browser story for beginner Chinese: an old villager lays a picnic. Hear what each guest likes, read closed hampers, write a missing character for milk, answer a question yourself, help a child with no name to get it back, find the way home through a lantern festival, earn a coat at the tailor’s shop, learn to read at a night school, find out what to become, and look after a dragon that is ill. Cartoon meadow, Vietnamese and English help, recorded voice.';
  return { name: 'picnic-voices', enforce: 'pre', transformIndexHtml: html => html.replace(/<title>[^<]*/, '<title>The Empty Seat').replace(/(<meta name="claude:search" content=")[^"]*/, `$1${about}`), load(id) { const m = /\/voice\/([^/]+)\.mp3\?/.exec(id); return m && !keep(m[1]) ? 'export default undefined' : null; } };
}
