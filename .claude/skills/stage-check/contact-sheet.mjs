// Joins many screenshots into a few labelled sheets, so a review reads far fewer images.
// Usage: node contact-sheet.mjs <folder of pictures> <output folder> [text the names must hold]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [from, to, only = ''] = process.argv.slice(2);
if (!from || !to) { console.error('usage: contact-sheet.mjs <folder> <out folder> [name filter]'); process.exit(2); }
const names = readdirSync(from).filter(f => /\.(jpe?g|png)$/i.test(f) && f.includes(only)).sort();
if (!names.length) { console.error(`no pictures in ${from} with "${only}" in the name`); process.exit(1); }

// The same browser the tests use (playwright.config.ts).
const finder = '.claude/scripts/page-shot.sh';
const found = existsSync(finder) ? execFileSync('bash', [finder, '--which'], { encoding: 'utf8' }).trim() : process.env.PAGE_SHOT_BROWSER;
const browser = await chromium.launch({ executablePath: found || undefined });
const page = await browser.newPage({ viewport: { width: 1560, height: 900 } });
// Phone pictures are tall and narrow, so more of them fit in a row.
const tall = async name => page.evaluate(src => new Promise(done => { const i = new Image(); i.onload = () => done(i.height > i.width); i.src = src; }), data(name));
const data = name => `data:image/${name.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(join(from, name)).toString('base64')}`;
const columns = await tall(names[0]) ? 6 : 3, each = columns === 6 ? 12 : 9;
mkdirSync(to, { recursive: true });
for (let n = 0; n * each < names.length; n++) {
  const cells = names.slice(n * each, (n + 1) * each).map(name => `<figure><img src="${data(name)}"><figcaption>${name}</figcaption></figure>`).join('');
  await page.setContent(`<style>body{margin:0;padding:6px;background:#222;color:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat(${columns},1fr);gap:6px}figure{margin:0}img{width:100%;display:block}figcaption{overflow-wrap:anywhere}</style>${cells}`);
  const file = join(to, `sheet-${only || 'all'}-${n + 1}.jpg`);
  await page.screenshot({ path: file, fullPage: true, quality: 80, type: 'jpeg' });
  console.log(file);
}
await browser.close();
