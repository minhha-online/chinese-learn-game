// Installing from the home screen (docs/mobile-app-and-offline.md, M03), for test builds only: off unless VITE_INSTALL=on, or
// a Cloudflare preview of a branch preview/install. The official, single-file and trial builds are as they were. No service worker.
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const FROM = 'tools/upgrades/offline';
const ICONS = ['icon-192.png', 'icon-512.png', 'maskable-192.png', 'maskable-512.png'];

export const wantsInstall = (env: Record<string, string | undefined> = process.env): boolean => env.VITE_INSTALL === 'on' || /^preview\/install/.test(env.CF_PAGES_BRANCH ?? '');

export function install(): Plugin[] {
  return [{
    // Before Vite reads the page, so that the script is bundled with the game.
    name: 'install-script',
    transformIndexHtml: { order: 'pre', handler: () => [{ tag: 'script', attrs: { type: 'module', src: '/src/upgrades/install/install.ts' }, injectTo: 'head' }] },
  }, {
    // After, so that Vite leaves these addresses alone: they keep their plain names beside the page.
    name: 'install-files',
    transformIndexHtml: { order: 'post', handler: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './app.webmanifest' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icons/icon-192.png' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'theme-color', content: '#6b2d3a' }, injectTo: 'head' },
    ] },
    generateBundle() {
      const manifest = JSON.parse(readFileSync(`${FROM}/site/app.webmanifest`, 'utf8')) as Record<string, unknown>;
      // The id stays the official game's; the addresses are relative, so a preview at another path works too.
      this.emitFile({ type: 'asset', fileName: 'app.webmanifest', source: JSON.stringify({ ...manifest, start_url: './', scope: './' }, null, 1) });
      for (const icon of ICONS) this.emitFile({ type: 'asset', fileName: `icons/${icon}`, source: readFileSync(`${FROM}/icons/${icon}`) });
    },
  }];
}
