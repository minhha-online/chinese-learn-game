// Draws the app icons (an ink drop with eyes, made here) as PNG files. Run once when the drawing changes:
// node tools/upgrades/offline/icons.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const out = resolve(fileURLToPath(import.meta.url), '../icons');
const drop = '<path d="M50 12C38 34 20 48 20 66a30 26 0 0 0 60 0c0-18-18-32-30-54z" fill="#241236" stroke="#f2b32c" stroke-width="3"/><ellipse cx="40" cy="62" rx="6" ry="8" fill="#fff1cf"/><ellipse cx="60" cy="62" rx="6" ry="8" fill="#fff1cf"/><circle cx="41" cy="64" r="3" fill="#241236"/><circle cx="59" cy="64" r="3" fill="#241236"/><path d="M42 76q8 7 16 0" stroke="#fff1cf" stroke-width="3" fill="none" stroke-linecap="round"/>';
// Any: a rounded tile. Maskable: to the edges, the drawing inside the middle 80% that every shape keeps.
const svg = maskable => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="${maskable ? 0 : 18}" fill="#c9562f"/><g transform="translate(50 50) scale(${maskable ? .68 : .88}) translate(-50 -52)">${drop}</g></svg>`;

mkdirSync(out, { recursive: true });
let found;
try { found = execFileSync('bash', ['.claude/scripts/page-shot.sh', '--which'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { found = process.env.PAGE_SHOT_BROWSER; }
const browser = await chromium.launch({ executablePath: found || undefined });
try {
  for (const size of [192, 512]) for (const [name, maskable] of [['icon', false], ['maskable', true]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>body{margin:0;width:${size}px;height:${size}px}svg{display:block}</style>${svg(maskable)}`);
    await page.screenshot({ path: `${out}/${name}-${size}.png`, omitBackground: true });
    await page.close();
  }
} finally { await browser.close(); }
