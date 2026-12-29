// A Vite plugin: turns assets/data/chinese/ into one download per land.
//   virtual:lands     { 1: () => import land 1, 2: ... } for every land that has word files
//   virtual:land/<n>  that land's words, and the strokes of every character they use
// A new words_hsk<level>_<part>.json is found by its name: no list to update. The folder build has every
// land as its own file, fetched when the player gets there. The single-file build holds only the lands named
// in data/stages/stages.json, as it must carry everything it has.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { filesOfLand, hanziOf, landsIn, type Strokes, type Word } from '../../src/game/words';

const DATA = resolve('assets/data/chinese'), STROKES = resolve('node_modules/hanzi-writer-data');
const ALL = '\0virtual:lands', ONE = '\0virtual:land/';

interface Stages { extra_characters: string; lands: number[] }
const stages = (): Stages => JSON.parse(readFileSync(resolve('data/stages/stages.json'), 'utf8'));

function landModule(land: number, watch: (file: string) => void): string {
  const words: Word[] = [], strokes: Record<string, Strokes> = {};
  for (const f of filesOfLand(readdirSync(DATA), land)) {
    const path = join(DATA, f);
    watch(path);
    words.push(...JSON.parse(readFileSync(path, 'utf8')) as Word[]);
  }
  const chars = new Set(words.flatMap(w => [...hanziOf(w.hanzi), ...hanziOf(w.example.hanzi)]));
  if (land === 1) for (const c of stages().extra_characters) chars.add(c);
  for (const c of chars) {
    const path = join(STROKES, `${c}.json`);
    if (!existsSync(path)) continue; // shown with the device's own font instead
    const d = JSON.parse(readFileSync(path, 'utf8')) as { strokes: string[]; medians: [number, number][][] };
    strokes[c] = { s: d.strokes, m: d.medians };
  }
  // A string to parse is quicker to start than the same data written as code.
  return `export default JSON.parse(${JSON.stringify(JSON.stringify({ words, strokes }))})`;
}

/** The land loader. single: only the lands that are built. */
export function lands(single: boolean): Plugin {
  return {
    name: 'lands',
    resolveId(id) { return id === 'virtual:lands' || id.startsWith('virtual:land/') ? '\0' + id : null; },
    load(id) {
      if (id === ALL) {
        const list = landsIn(readdirSync(DATA)).filter(n => !single || stages().lands.includes(n));
        return `export const lands = { ${list.map(n => `${n}: () => import('virtual:land/${n}')`).join(', ')} }`;
      }
      return id.startsWith(ONE) ? landModule(Number(id.slice(ONE.length)), f => this.addWatchFile(f)) : null;
    },
    configureServer(server) {
      server.watcher.add(DATA);
      const fresh = (file: string): void => {
        if (!resolve(file).startsWith(DATA)) return;
        for (const [id, m] of server.moduleGraph.idToModuleMap) if (id.startsWith('\0virtual:land')) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', fresh).on('unlink', fresh).on('change', fresh);
    },
  };
}
