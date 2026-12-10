import { defineConfig, devices } from '@playwright/test'

/**
 * REQ-101 (ADR-0061 S5, Q240a–Q244a): browser checks on a production build, in Chromium only,
 * at a phone size and a laptop size. The server and its database are the caller's: CI starts
 * them with the starting content; locally, use a scratch database (see tests/e2e/README.md).
 */
const port = 3200
// Locally, an already-downloaded Chromium can be used instead of Playwright's own.
const executablePath = process.env.PW_CHROMIUM || undefined

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.e2e.spec.ts',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1, // one database: the enquiry test writes to it
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    // The veil and entrance motion are skipped, as for visitors who ask for less motion.
    reducedMotion: 'reduce',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions: { executablePath } } },
    {
      name: 'laptop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        launchOptions: { executablePath },
      },
    },
  ],
  webServer: {
    command: `pnpm start -p ${port}`,
    url: `http://localhost:${port}/robots.txt`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
