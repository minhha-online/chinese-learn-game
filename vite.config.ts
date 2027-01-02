// npm run build        -> dist/: the folder build, for shipping (itch.io, a website)
// npm run build:single -> dist-single/index.html: one file with everything
//                         inlined, which every check opens from disk
// npm run build:trial  -> dist-trial/index.html: the same, small enough to share as a page:
//                         it opens the picnic of Stage 9, which leads on to Stage 10, and leaves out the other stages' voices
// npm run build:accounts -> dist-accounts/: with accounts on, against the stand-in server of the checks (.env.accounts-test)
// Vitest reads the test block; Playwright has its own config.
import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { guestOnCloudflare } from './tools/build/guest';
import { install, wantsInstall } from './tools/build/install';
import { lands } from './tools/build/lands';
import { licences } from './tools/build/licences';
import { picnicVoices } from './tools/build/trial';

const oneFile = (mode: string): boolean => mode === 'single' || mode === 'trial';

// A Cloudflare preview is for guests only (docs/previews.md).
guestOnCloudflare();

export default defineConfig(({ mode }) => ({
  // Relative paths, so the build works from any folder, itch.io included.
  base: './',
  // Assets are imported in the code (new URL('../assets/x.png', import.meta.url)),
  // so Vite hashes them and the single file inlines them. A public folder would
  // not be inlined, so there is none.
  publicDir: false,
  plugins: oneFile(mode) ? [lands(true), licences(), ...mode === 'trial' ? [picnicVoices()] : [], viteSingleFile()] : [lands(false), licences(), ...wantsInstall() ? install() : []],
  // The game's page only: other pages in the project (one-shots in prototypes/)
  // are not scanned for packages.
  optimizeDeps: { entries: ['index.html'] },
  build: {
    outDir: oneFile(mode) ? `dist-${mode}` : mode === 'accounts-test' ? 'dist-accounts' : 'dist',
    emptyOutDir: true,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
}));
