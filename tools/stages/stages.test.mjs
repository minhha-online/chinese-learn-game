// node --test tools/stages/stages.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stepsIn } from '../handover/rules.mjs';
import { badImports, guess, importsIn, lost, oldNames, planOf, stagesIn, table, withTable } from './rules.mjs';

const head = n => `// A stage (design/stage-${n}-plan.md).\n`, ROOM = 'src/stages/033-room-zero';
const RECORD = { world: ['src/world/a.ts'], lines: ['data/stages/a_lines.json'], tests: ['tests/integration/a.spec.ts'] };
const facts = (code, o = {}) => ({ code: new Map(Object.entries(code)), legacy: {}, records: new Map(), ...o });
const errors = (code, o) => stagesIn(facts(code, o)).errors.join('\n');

test('lists flat files and folders together, by number', () => {
  const f = facts({ [`${ROOM}/index.ts`]: `${head(33)}const A = {\n  l3s33a_intro: hall({}),\n};`, [`${ROOM}/chapter-b.ts`]: '// B\nconst B = {\n  l3s33b_intro: hall({}),\n};', [`${ROOM}/world.ts`]: '', 'src/stages/old.ts': `${head(10)}const A = {\n  na_intro: day({}),\n};`, 'src/stages/rows.ts': '// Shared by Stages 19 on.' }, { legacy: { 10: RECORD }, records: new Map([[ROOM, { lines: RECORD.lines, tests: RECORD.tests }]]) });
  const { stages, errors } = stagesIn(f); assert.deepEqual(errors, []); assert.deepEqual(stages.map(s => [s.n, s.logic, s.world]), [[10, ['src/stages/old.ts'], ['src/world/a.ts']], [33, [`${ROOM}/index.ts`], [`${ROOM}/world.ts`]]]);
  const text = table(stages, { code: f.code, titles: new Map([[33, 'Room zero']]), steps: stepsIn });
  assert.match(text, /\| 33 \| \[Room zero\]\(\.\.\/design\/stage-33-plan\.md\) \| \[033-room-zero\]\(\.\.\/src\/stages\/033-room-zero\/index\.ts\) \| \[world\].*\| l3s33a, l3s33b \|/); assert.match(text, /\| \[old\]\(\.\.\/src\/stages\/old\.ts\) .*\| na \|/);
});

test('reads the plan in the first three lines only', () => {
  assert.equal(planOf('// a\n// b\n// design/stage-09-plan.md'), 9); assert.equal(planOf('// a\n// b\n// c\n// design/stage-9-plan.md'), null);
});

test('says what is wrong with the layout', () => {
  const index = { [`${ROOM}/index.ts`]: head(33) }, records = new Map([[ROOM, {}]]);
  assert.equal(errors(index, { records }), '');
  assert.match(errors(index), /has no stage\.json/);
  assert.match(errors({ [`${ROOM}/index.ts`]: head(32) }, { records }), /must name design\/stage-33-plan\.md.*names Stage 32/);
  assert.match(errors({ ...index, [`${ROOM}/chapter-a.ts`]: head(33) }, { records }), /Only index\.ts/);
  assert.match(errors({ [`${ROOM}/chapter-a.ts`]: '' }, { records }), /has no index\.ts/);
  assert.match(errors({ ...index, 'src/stages/room.ts': head(33) }, { records }), /and also in src\/stages\/room\.ts/);
  assert.match(errors({ ...index, 'src/stages/033-room-one/index.ts': head(33) }, { records }), /has two folders/);
  assert.match(errors(index, { records, legacy: { 33: RECORD } }), /take it out of tools\/stages\/legacy\.json/);
  assert.match(errors({ 'src/stages/room/index.ts': head(33) }), /not named like/);
  assert.match(errors({}, { legacy: { 12: RECORD } }), /no file in src\/stages names its plan/);
  assert.match(errors({ 'src/stages/new.ts': head(34) }), /Stage 34 .* has no record\. Run: npm run index:stages/);
  assert.match(errors({ 'src/stages/a.ts': head(9), 'src/stages/b.ts': head(9) }, { legacy: { 9: { ...RECORD, logic: ['src/stages/a.ts'] } } }), /b\.ts names the plan of Stage 9/);
});

test('makes a first record for a new stage from its own code', () => {
  const code = new Map([['src/stages/land3stage34.ts', "import { bag } from '../world/suitcase';\nimport { show } from '../world/picnic';\nsay('case_open'); say('case_shut'); say('pc_tea');"]]);
  assert.deepEqual(guess([...code.keys()], { code, lines: new Map([['data/stages/picnic_lines.json', ['pc_tea']], ['data/stages/case_lines.json', ['case_open', 'case_shut']]]), tests: ['tests/integration/land3stage34.spec.ts'] }), { world: ['src/world/suitcase.ts'], lines: ['data/stages/case_lines.json'], tests: ['tests/integration/land3stage34.spec.ts'] });
});

test('reads the imports that TypeScript found, and names the ones that tie stages together', () => {
  const edges = importsIn("node_modules/three/a.d.ts\n   Imported via 'three' from file 'src/main.ts'\nsrc/stages/old.ts\n   Imported via './stages/old' from file 'src/main.ts'\n   Imported via '../old' from file 'src/stages/033-room-zero/chapter-a.ts'\n   Imported via './old' from file 'src/stages/new.ts'\n   Imported via '../stages/old' from file 'src/play/ask.ts'\n   Matched by include pattern 'src' in 'tsconfig.json'\nsrc/stages/033-room-zero/chapter-a.ts\n   Imported via './chapter-a' from file 'src/stages/033-room-zero/index.ts'\n");
  assert.equal(edges.length, 5); const bad = badImports(edges); assert.equal(bad.length, 2);
  assert.match(bad.join('\n'), /033-room-zero\/chapter-a\.ts imports another stage: src\/stages\/old\.ts/); assert.match(bad.join('\n'), /src\/play\/ask\.ts is shared and imports a stage/);
});

test('says which steps, lines, tests and chapters are gone', () => {
  const base = { steps: { 'a.ts': ['ya_intro', 'ya_end'] }, lines: { 'x_lines.json': ['x1', 'x2'] }, tests: ['a.spec.ts'], chapters: ['ya_intro', 'ya_end'] };
  const now = { steps: ['ya_end', 'ya_intro', 'yb_intro'], lines: new Map([['x_lines.json', ['x1', 'x2', 'x3']]]), tests: ['a.spec.ts'], chapters: ['ya_intro', 'ya_end', 'yb_intro'] };
  assert.deepEqual(lost(base, now), []);
  assert.match(lost(base, { ...now, steps: ['ya_intro'] })[0], /1 step names gone .*ya_end/); assert.match(lost(base, { ...now, lines: new Map() })[0], /2 lines of x_lines\.json gone/);
  assert.match(lost(base, { ...now, tests: [] })[0], /browser tests gone/); assert.match(lost(base, { ...now, chapters: ['ya_end', 'ya_intro'] })[0], /order/);
});

test('changes the table and nothing around it', () => {
  const page = 'Top\n<!-- stages: written by npm run index:stages, do not edit by hand -->\nold\n<!-- /stages -->\nEnd\n';
  assert.equal(withTable(page, 'new'), page.replace('old', 'new')); assert.throws(() => withTable('Top', 'new'), /lost the marks/);
});

test('finds who still takes a helper from its old place', () => {
  const names = ['both', 'halves'];
  assert.deepEqual(oldNames("import { halves, room } from './school';", 'school', names), ['halves']); assert.deepEqual(oldNames("import {\n  type both,\n  halves as h,\n} from '../school';", 'school', names), ['both', 'halves']);
  assert.deepEqual(oldNames("export * from './school';", 'school', names), names); assert.deepEqual(oldNames("import { halves } from '../play/text';\nimport { room } from './school';", 'school', names), []);
});
