import { describe, expect, it } from 'vitest';
import { SHARED, specsFor } from '../../tools/preview/specs.mjs';

const PAGE = '| 11 | [Lost](../design/stage-11-plan.md) | [lost](../src/stages/lost.ts) | [fair](../src/world/fair.ts) | [lost](../data/stages/lost_lines.json) | [lost](../tests/integration/lost.spec.ts) | la |';

describe('specsFor', () => {
  it('runs a stage\'s own tests and the story for its files', () => {
    for (const file of ['src/stages/lost.ts', 'src/world/fair.ts', 'data/stages/lost_lines.json']) {
      expect(specsFor([file], PAGE)).toEqual(['tests/integration/lost.spec.ts', 'tests/integration/story.spec.ts']);
    }
  });
  it('runs the shared ways for other game files', () => {
    expect(specsFor(['src/main.ts'], PAGE)).toEqual([...SHARED].sort());
  });
  it('runs a changed test file itself', () => {
    expect(specsFor(['tests/integration/book.spec.ts'], PAGE)).toEqual(['tests/integration/book.spec.ts']);
  });
  it('runs nothing for documents and workflow files', () => {
    expect(specsFor(['README.md', 'docs/previews.md', '.github/workflows/preview.yml', 'STATUS.md'], PAGE)).toEqual([]);
  });
});
