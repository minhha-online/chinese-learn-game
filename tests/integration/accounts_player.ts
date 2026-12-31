// Opens the game built with accounts (dist-accounts/) at a secure address, against the stand-in project.
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { FakeSupabase } from '../support/fake_supabase';
import { CODE } from '../support/fake_supabase';
import { KEY, Player } from './player';

export const HOME = 'https://game.test/chinese-learn-game/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
const newest = (path: string): number => { const s = statSync(path); return s.isDirectory() ? Math.max(0, ...readdirSync(path).map(f => newest(join(path, f)))) : s.mtimeMs; };
const fresh = (): boolean => existsSync('dist-accounts/index.html') && statSync('dist-accounts/index.html').mtimeMs >= Math.max(...['src', 'data', 'index.html', 'assets/data', 'assets/fonts'].map(newest));
const NOON = new Date().setHours(12, 0, 0, 0);

export interface Device { context: BrowserContext; page: Page; p: Player }

const open = new Set<BrowserContext>();
/** After every check: a device that stays open goes on drawing its game, and slows every check that comes after it. */
export async function closeDevices(): Promise<void> { for (const context of open) await context.close(); open.clear(); }

/** A browser of its own, as another device is: its own storage, and the same server. */
export async function device(browser: Browser, server: FakeSupabase, guest?: string): Promise<Device> {
  expect(fresh(), 'dist-accounts/ is missing or older than the game: npm run build:accounts').toBe(true);
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  open.add(context);
  await context.addInitScript(([noon, key, text]) => {
    const Real = Date;
    window.Date = class extends Real { constructor(...at: unknown[]) { super(...(at.length ? at : [noon]) as [number]); } static now(): number { return noon as number; } } as DateConstructor;
    if (text && !localStorage.getItem('put')) { localStorage.setItem(key as string, text as string); localStorage.setItem('put', '1'); }
  }, [NOON, KEY, guest ?? ''] as const);
  await context.route(`${HOME}**`, r => {
    const path = decodeURIComponent(new URL(r.request().url()).pathname).replace('/chinese-learn-game/', ''), file = join('dist-accounts', path || 'index.html');
    return existsSync(file) ? r.fulfill({ contentType: TYPES[extname(file)], body: readFileSync(file) }) : r.fulfill({ status: 404 });
  });
  await server.install(context);
  const page = await context.newPage();
  const d = { context, page, p: new Player(page) };
  await page.goto(`${HOME}?manual=1&seed=7&render=cheap`);
  await ready(d);
  return d;
}

export async function ready({ page, p }: Device): Promise<void> {
  await expect.poll(() => page.evaluate(() => typeof window.game?.step).catch(() => ''), { timeout: 60_000 }).toBe('function');
  await p.wait(5);
}
export const reload = async (d: Device): Promise<void> => { await d.page.reload(); await ready(d); };

export const chip = (d: Device) => d.page.locator('#bAccount');
export const box = (d: Device) => d.page.locator('#account');
/** Presses something after which the page is loaded anew. */
export async function andReload(d: Device, press: () => Promise<void>): Promise<void> {
  await d.page.evaluate(() => { (window as { old?: boolean }).old = true; });
  await press();
  await expect.poll(() => d.page.evaluate(() => (window as { old?: boolean }).old ?? false).catch(() => true), { timeout: 30_000 }).toBe(false);
  await ready(d);
}
export async function signIn(d: Device, email: string): Promise<void> {
  await chip(d).click();
  await d.page.locator('#account-signin').click();
  await box(d).locator('input[name=email]').fill(email);
  await box(d).locator('form button').click();
  await box(d).locator('input[name=code]').fill(CODE);
  await andReload(d, () => box(d).locator('form button').click());
}
