// A Vite plugin: writes LICENCES.txt beside the game, as the licences of what it carries ask for.
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const CARRIED = [
  ['three.js (MIT)', 'node_modules/three/LICENSE'],
  ['Stroke shapes: Make Me a Hanzi / hanzi-writer-data, from Arphic fonts (Arphic Public License)', 'node_modules/hanzi-writer-data/ARPHICPL.TXT'],
  ['Noto Sans (SIL Open Font License 1.1)', 'assets/fonts/noto-sans-LICENSE.txt'],
  ['Noto Serif (SIL Open Font License 1.1)', 'assets/fonts/noto-serif-LICENSE.txt'],
];

/** The licence texts of everything from others that ships in a build. */
export function licences(): Plugin {
  return {
    name: 'licences',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'LICENCES.txt', source: CARRIED.map(([name, file]) => `${name}\n\n${readFileSync(file, 'utf8')}`).join(`\n\n${'='.repeat(72)}\n\n`) });
    },
  };
}
