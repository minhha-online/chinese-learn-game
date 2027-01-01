// The language and media audit (U04): seeded faults are found, a second reading is a flag and no fault, and it writes only where told.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { MissingInput, audit, fromFixture, fromRepo, lightly, reviewSheet, summaryText } from '../../../../tools/upgrades/audit/audit.mjs';

const FIXTURES = 'tests/unit/upgrades/audit/fixtures', CLI = 'tools/upgrades/audit/cli.mjs';
const temp = mkdtempSync(join(tmpdir(), 'u04-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));
const run = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
const found = () => audit(fromFixture(FIXTURES));

describe('the seeded faults', () => {
  it.each([
    ['a line with no recording', 'b_silent', 'recording', 'fail'], ['a reading that does not match', 'c_reading', 'reading', 'warn'], ['an empty translation', 'd_empty', 'translation', 'fail'],
    ['two identical choices', 'q_twins', 'duplicate_choice', 'fail'], ['an answer shown in the prompt', 'q_leak', 'answer_leak', 'fail'], ['a second natural answer', 'q_two', 'ambiguous', 'fail'],
  ])('%s is found', (_, id, check, severity) => {
    expect(found().findings.filter(f => f.id === id).map(f => [f.check, f.severity])).toContainEqual([check, severity]);
  });
  it('a valid second reading is only something to listen to', () => {
    expect(found().findings.filter(f => f.id === 'a_ok').map(f => f.severity)).toEqual(['pending']);
  });
  it('are listed in the same order however the input is ordered', () => {
    const a = fromFixture(FIXTURES), b = fromFixture(FIXTURES);
    b.lines.reverse(); b.words.reverse(); b.questions.reverse();
    expect(audit(b).findings.map(f => `${f.id} ${f.check}`)).toEqual(audit(a).findings.map(f => `${f.id} ${f.check}`));
  });
});

describe('a light syllable', () => {
  it('may lose its mark, and gets no other', () => {
    expect(lightly('Zhège bēibāo', 'gè')).toBe(true);
    expect(lightly('Zǎochen', 'zǎochén')).toBe(true);
    expect(lightly('Zǎochén', 'zǎochen')).toBe(false);
    expect(lightly('shuí', 'shuǐ')).toBe(false);
  });
});

describe('the command', () => {
  it('ends 1 on failures and writes the manifest, the summary and the sheet only where told', () => {
    const status = (): string => execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }), before = status();
    const one = run('--fixture', FIXTURES, '--out', join(temp, '1')), two = run('--fixture', FIXTURES, '--out', join(temp, '2'));
    expect([one.status, two.status]).toEqual([1, 1]);
    for (const f of ['manifest.json', 'summary.md', 'review.csv']) expect(readFileSync(join(temp, '1', f), 'utf8'), f).toBe(readFileSync(join(temp, '2', f), 'utf8'));
    expect(status()).toBe(before);
    expect(readFileSync(join(temp, '1', 'review.csv'), 'utf8').split('\n')[0]).toBe('prompt,character/reading ID,pinyin,VI,EN,Han Viet,expected clip,context,provenance,reviewer,review date,result,severity,source version');
  });
  it('never passes what is not there', () => {
    expect(run('--stage', 'no_such_stage').status).toBe(2);
    expect(run('--fixture', temp).status).toBe(2);
    expect(run('--stage').status).toBe(2);
    const empty = join(temp, 'empty');
    cpSync(FIXTURES, empty, { recursive: true });
    for (const f of ['lines', 'questions']) writeFileSync(join(empty, `${f}.json`), f === 'lines' ? '{}' : '[]');
    expect(run('--fixture', empty).stderr).toContain('nothing to inspect');
    expect(run('--build', join(temp, 'no-build')).status).toBe(2);
    expect(() => fromFixture(join(temp, 'gone'))).toThrow(MissingInput);
  });
});

describe('the game itself', () => {
  // What it finds there is a report for the owners of the data, not a gate on their work, so no finding is asserted.
  it('the well, the market and the picnic can be read, with the well lesson', () => {
    const input = fromRepo(process.cwd(), 'pilot'), report = audit(input);
    expect(report.counts.lessons).toBe(1);
    expect(report.counts.lines).toBeGreaterThan(50);
    expect(summaryText('pilot', report)).toContain('The built game was not checked.');
    expect(reviewSheet(report, input.hanViet, 'test')).toContain('我想喝水。,');
  });
});
