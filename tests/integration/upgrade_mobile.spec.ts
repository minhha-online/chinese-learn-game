// The graphics presets on their own preview page, and the measuring tool run twice on the build (U10).
import { expect, test } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://u10.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/mobile/preview'), base: './', publicDir: false, logLevel: 'error', build: { write: false, chunkSizeWarningLimit: 2000 } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});

test('each preset draws the same scene, sharper or lighter, and keeps the label', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 }), page = await context.newPage(), errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: 204 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
  const pixels: number[] = [];
  for (const q of ['lite', 'standard', 'high', 'lite']) {
    await page.getByRole('button', { name: q }).click();
    await expect(page.locator('body')).toHaveAttribute('data-quality', q);
    await expect(page.locator('#label')).toBeVisible();
    // The scene is on the canvas, and stays: a pixel of its sky is not the page's dark background.
    await expect(page.locator('#said')).toContainText(`${q}: pixel ratio`);
    expect(await page.locator('canvas').evaluate((c: HTMLCanvasElement) => { const a = document.createElement('canvas'); a.width = a.height = 1; const x = a.getContext('2d')!; x.drawImage(c, 2, 2, 1, 1, 0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data[2]; })).toBeGreaterThan(150);
    pixels.push(Number(await page.locator('body').getAttribute('data-pixels')));
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${q}.png` });
  }
  expect(pixels).toEqual([360, 540, 720, 360]);
  expect(errors).toEqual([]);
  await context.close();
});

test('the measuring tool runs twice over, reports what it cannot measure, and fails with a reason', async ({}, info) => {
  test.setTimeout(240_000);
  test.skip(!existsSync('dist/index.html'), 'needs the folder build: npm run build');
  const out = info.outputPath('report'), run = ['tools/upgrades/mobile/baseline.mjs', '--runs', '1', '--seconds', '1', '--loops', '3', '--scenarios', 'title,writing', '--out', out];
  for (let i = 0; i < 2; i++) execFileSync('node', run, { stdio: 'pipe', timeout: 110_000 });
  const report = JSON.parse(readFileSync(join(out, 'report-phone.json'), 'utf8'));
  expect([report.scenarios.title.quest, report.scenarios.writing.quest]).toEqual(['intro', 'ink']);
  expect([report.audioStartMs, report.inputLatencyMs]).toEqual(['unavailable', 'unavailable']);
  expect(report.scenarios.writing.errors).toEqual([]);
  expect(report.stress).toMatchObject({ contextLoss: 'restored', inputAfter: true });
  const bad = spawnSync('node', ['tools/upgrades/mobile/baseline.mjs', '--dist', 'no-such-folder'], { encoding: 'utf8', timeout: 30_000 });
  expect([bad.status, bad.stderr.includes('No build')]).toEqual([1, true]);
});
