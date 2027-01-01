// Checks the Cloudflare preview that is online, not a build on this computer: npm run check:preview.
// PREVIEW_URL picks another address; PREVIEW_SHA waits until that commit is the one online.
import { defineConfig } from '@playwright/test';
import game from './playwright.config';

export default defineConfig({ ...game, testDir: 'tests/preview', fullyParallel: false, workers: 1, reporter: 'list', outputDir: 'test-results/preview' });
