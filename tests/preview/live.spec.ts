// The preview that players of it get: it starts, draws its 3D picture, plays a recorded voice, keeps a save and signs nobody in.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from '../integration/player';

const URL_ = (process.env.PREVIEW_URL ?? 'https://stolen-words-preview-1515884796.pages.dev').replace(/\/?$/, '/');
const WANT = process.env.PREVIEW_SHA;
const SHOTS = process.env.EVIDENCE ?? 'test-results/preview-shots';
test.setTimeout(180_000);

const ready = (page: Page): Promise<unknown> => page.waitForFunction(() => typeof window.game?.step === 'function', undefined, { timeout: 60_000 });
const open = async (page: Page, query: string): Promise<void> => {
  // The site has no icon; the browser's own request for one is no fault of the game.
  await page.route('**/favicon.ico', r => r.fulfill({ status: 204 }));
  const response = await page.goto(`${URL_}?manual=1&seed=7&${query}`);
  expect(response!.status()).toBe(200);
  await ready(page);
};

test('the commit that was pushed is online', async ({ request }) => {
  test.skip(!WANT, 'PREVIEW_SHA names no commit to wait for');
  test.setTimeout(420_000);
  const started = Date.now();
  await expect.poll(async () => (await (await request.get(`${URL_}preview-commit.txt?t=${Date.now()}`)).text()).trim(),
    { timeout: 360_000, intervals: [10_000], message: 'Cloudflare has not put this commit online' }).toBe(WANT);
  console.log(`Online: ${WANT!.slice(0, 7)}, ${Math.round((Date.now() - started) / 1000)} s after this check began waiting.`);
});

test('the title opens, the game starts and the 3D picture is drawn', async ({ page }) => {
  const p = new Player(page);
  await open(page, '');
  await page.screenshot({ path: `${SHOTS}/title.jpg` });
  await page.keyboard.press('Enter');
  await p.wait(60);
  // Read in the same turn as the drawing: WebGL empties its picture afterwards.
  const picture = await page.evaluate(() => {
    window.game!.step(0);
    const game = document.querySelector<HTMLCanvasElement>('canvas#game')!, small = document.createElement('canvas');
    small.width = 96; small.height = 54;
    const draw = small.getContext('2d')!;
    draw.drawImage(game, 0, 0, 96, 54);
    const data = draw.getImageData(0, 0, 96, 54).data, colours = new Set<number>();
    for (let i = 0; i < data.length; i += 4) colours.add(((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3));
    return { webgl: !!game.getContext('webgl2'), colours: colours.size };
  });
  await page.screenshot({ path: `${SHOTS}/playing.jpg` });
  expect(picture.webgl).toBe(true);
  expect(picture.colours, 'a picture of one flat colour is no scene').toBeGreaterThan(40);
  expect(p.errors).toEqual([]);
});

test('a recorded voice is fetched, decoded and played, and the save stays after a reload', async ({ page }) => {
  // Counts the clips that really start: a voice is a decoded recording, played from a buffer.
  await page.addInitScript(() => {
    const w = window as unknown as { voices: number[] }, start = AudioBufferSourceNode.prototype.start;
    w.voices = [];
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...at) { w.voices.push(this.buffer?.duration ?? 0); start.apply(this, at); };
  });
  const clips: number[] = [];
  page.on('response', r => { if (r.url().endsWith('.mp3')) clips.push(r.status()); });
  const p = new Player(page);
  await open(page, 'scene=play');
  await page.mouse.click(5, 5); // sound may start only after a real tap
  const voices = (): Promise<number[]> => page.evaluate(() => (window as unknown as { voices: number[] }).voices);
  for (let i = 0; i < 30 && !(await voices()).length; i++) { await p.answer(); await page.waitForTimeout(300); }
  await expect.poll(async () => (await voices()).length, { message: 'no recording was played' }).toBeGreaterThan(0);
  expect((await voices())[0]).toBeGreaterThan(.1);
  expect(clips.length).toBeGreaterThan(0);
  expect(clips.filter(status => status >= 400)).toEqual([]);
  expect((await page.evaluate(() => window.game!.events as string[])).filter(e => e.startsWith('novoice'))).toEqual([]);

  await p.until('fetch');
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).not.toBeNull();
  await open(page, 'scene=play');
  expect((await p.state()).quest).toBe('fetch');
  expect(p.errors).toEqual([]);
});

test('nobody can sign in: no account screen and no call to a database', async ({ page }) => {
  const database: string[] = [];
  page.on('request', r => { if (/supabase/i.test(new URL(r.url()).host)) database.push(r.url()); });
  const p = new Player(page);
  await open(page, 'accounts=on');
  await expect(page.locator('input[type=email], input[type=password]')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await p.wait(60);
  expect(database).toEqual([]);
  expect(p.errors).toEqual([]);
});
