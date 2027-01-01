// Which browser tests belong to a change, as plain rules: the changed files and the table in docs/stages.md in, test files out.
const T = 'tests/integration/';
/** The way every player goes, for a change that no stage row claims: start and save, old saves, and stage to stage. */
export const SHARED = [`${T}square.spec.ts`, `${T}old_saves.spec.ts`, `${T}story.spec.ts`];
const NOT_THE_GAME = /\.md$|^(docs|design|production|prototypes|research|studio-tests|supabase|\.claude|\.github)\/|^tools\/(handover|preview|stages)\/|^tests\/(unit|preview)\/|^playwright\.preview\.config\.ts$/;

/** The rows of the stage table: every file a row links to, and its browser tests. */
function rows(page) {
  return page.split('\n').filter(line => /^\| \d+ \|/.test(line)).map(line => {
    const files = [...line.matchAll(/\]\(\.\.\/([^)]+)\)/g)].map(m => m[1]);
    return { files, tests: files.filter(f => f.startsWith(T) && f.endsWith('.spec.ts')) };
  });
}

/** The test files to run, in order. A stage's own files run its tests and the story; anything else of the game runs the shared ones. */
export function specsFor(changed, page) {
  const table = rows(page), out = new Set();
  for (const file of changed) {
    if (NOT_THE_GAME.test(file)) continue;
    if (file.startsWith(T) && file.endsWith('.spec.ts')) { out.add(file); continue; }
    const mine = table.filter(row => row.files.includes(file));
    const tests = mine.flatMap(row => row.tests);
    for (const t of tests.length ? [...tests, `${T}story.spec.ts`] : SHARED) out.add(t);
  }
  return [...out].sort();
}
