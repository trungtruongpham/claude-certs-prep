import { defineConfig } from '@playwright/test';

const port = 3418;

/** Drives the production build in `out/`, so run `npm run build` first. */
export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '*.browser.ts',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  use: { baseURL: `http://127.0.0.1:${port}`, channel: 'chrome' },
  webServer: {
    command: `node scripts/serve-out.mjs ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    stdout: 'ignore',
    stderr: 'ignore',
  },
});
