// A part of a character that nobody listed is no part at all: the player would have to write the whole of it (Stage 53).
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

test('every PARTS.x that a stage asks for is listed', () => {
  const cards = readFileSync('src/play/cards.ts', 'utf8'), from = cards.indexOf('export const PARTS'), list = cards.slice(from, cards.indexOf('};', from));
  const asked = readdirSync('src/stages', { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.ts')).flatMap(f => [...readFileSync(`src/stages/${f}`, 'utf8').matchAll(/PARTS\.([^\x00-\x7f])/g)].map(m => m[1]));
  expect(asked.length).toBeGreaterThan(20);
  expect(asked.filter(ch => !list.includes(` ${ch}: [`))).toEqual([]);
});
