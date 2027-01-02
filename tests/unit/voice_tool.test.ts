import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { expect, test } from 'vitest';

/** Nothing else here runs the voice tools, so a line lost in a merge would go unseen. */
test('the voice tools are valid Python', () => {
  const python = process.platform === 'win32' ? 'python' : 'python3';
  const read = 'import ast, sys; ast.parse(open(sys.argv[1], encoding="utf-8").read())';
  for (const file of readdirSync('tools/voice').filter(f => f.endsWith('.py'))) expect(() => execFileSync(python, ['-c', read, `tools/voice/${file}`], { stdio: 'pipe' }), file).not.toThrow();
});
