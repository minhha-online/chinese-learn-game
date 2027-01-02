// A phone held sideways shows less than 100vh while the browser's bar is there, so the writing sheet ran off the bottom
// (found by the simulated iPhone and Android checks). No desktop browser has such a bar, so the rule itself is checked.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('index.html', 'utf8');

describe('what is sized from the height of a phone held sideways', () => {
  it('says it again in dvh, after the vh that older browsers read', () => {
    const vh = [...css.matchAll(/(width|height|max-height): ([^;]*100vh - [^;]*);/g)];
    expect(vh.length).toBeGreaterThan(0);
    for (const [, name, value] of vh) {
      const dvh = `${name}: ${value.replaceAll('100vh', '100dvh')};`;
      expect(css.split(dvh).length - 1, dvh).toBeGreaterThanOrEqual(css.split(`${name}: ${value};`).length - 1);
    }
  });
});
