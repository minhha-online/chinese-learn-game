// Installing from the home screen (M03), on a build with it switched on, served under /chinese-learn-game/ as on GitHub Pages.
// What an iPhone or an Android phone does with it needs the phone (docs/mobile/device-checks.md).
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { wantsInstall } from '../../tools/build/install';
import { serve } from '../../tools/upgrades/offline/serve.mjs';

test.describe.configure({ mode: 'serial' });
const OUT = 'test-results/install-dist';
let site: Awaited<ReturnType<typeof serve>>, broken: string | null = null;

test.beforeAll(async () => {
  test.setTimeout(180_000);
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', OUT, '--emptyOutDir'], { env: { ...process.env, VITE_INSTALL: 'on' }, stdio: 'ignore' });
  site = await serve({ dist: OUT, demo: OUT, hook: (path: string) => broken && path.includes(broken) ? 'fail' : undefined });
});
test.afterAll(() => site?.close());

const opened = async (page: Page): Promise<void> => { await page.goto(`${site.url}?render=cheap`); await expect(page.locator('#bStart')).toBeVisible({ timeout: 60_000 }); };

test('the manifest is read without errors, with its icons, and no worker is registered', async ({ page }) => {
  await opened(page);
  const cdp = await page.context().newCDPSession(page);
  const got = await cdp.send('Page.getAppManifest') as { url: string; errors: unknown[]; data?: string };
  expect([got.url, got.errors]).toEqual([`${site.url}app.webmanifest`, []]);
  const manifest = JSON.parse(got.data!) as { id: string; start_url: string; scope: string; display: string; icons: { src: string }[] };
  expect([manifest.id, manifest.start_url, manifest.scope, manifest.display]).toEqual(['/chinese-learn-game/', './', './', 'standalone']);
  for (const i of manifest.icons) expect((await page.request.get(site.url + i.src)).ok(), i.src).toBe(true);
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});

for (const [name, agent, words] of [['an iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', 'Add to Home Screen'], ['another browser', undefined, 'Install app']] as const) {
  test(`on ${name} the title says how to install, in both languages, and the game still starts`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 568 }, ...agent ? { userAgent: agent } : {} }), page = await context.newPage();
    await opened(page);
    await expect(page.locator('#bStart')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#bInstall')).toBeInViewport({ ratio: 1 });
    await page.click('#bInstall');
    await expect(page.locator('#installHow')).toContainText(words);
    await expect(page.locator('#installHow')).toContainText('Bản đã cài');
    await page.keyboard.press('Enter'); // closes it, and does not start the game behind
    await expect(page.locator('#installHow')).toHaveCount(0);
    await expect(page.locator('#title')).toBeVisible();
    await page.click('#bStart');
    await expect(page.locator('#title')).toBeHidden();
    await context.close();
  });
}

test('the browser’s own install prompt is used when it offers one', async ({ page }) => {
  await opened(page);
  await page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); Object.assign(e, { prompt: async () => { document.body.dataset.prompted = '1'; } }); dispatchEvent(e); });
  await page.click('#bInstall');
  await expect(page.locator('body')).toHaveAttribute('data-prompted', '1');
  await expect(page.locator('#installHow')).toHaveCount(0);
});

test('opened from the home screen, there is nothing to install', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await opened(page);
  await expect(page.locator('#bInstall')).toHaveCount(0);
});

test('a load that fails offers to try again, and then the game starts', async ({ page }) => {
  broken = 'assets/main-';
  await page.goto(`${site.url}?render=cheap`);
  await expect(page.locator('#bRetry')).toBeVisible({ timeout: 60_000 });
  broken = null;
  await page.click('#bRetry');
  await expect(page.locator('#bStart')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('#bRetry')).toHaveCount(0);
});

test('the switch is off unless asked for, and the official build carries none of it', () => {
  expect([wantsInstall({}), wantsInstall({ CF_PAGES_BRANCH: 'main' }), wantsInstall({ VITE_INSTALL: 'on' }), wantsInstall({ CF_PAGES_BRANCH: 'preview/install' })]).toEqual([false, false, true, true]);
  const official = readFileSync('dist/index.html', 'utf8');
  expect(official).not.toContain('manifest');
  expect(readFileSync('.github/workflows/play-online.yml', 'utf8')).not.toContain('VITE_INSTALL');
});
