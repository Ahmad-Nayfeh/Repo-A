import { defineConfig, devices } from '@playwright/test';

// Local sandbox has only Chromium; CI installs Chromium, Firefox and WebKit (determinism gate D3-24 is mandatory there).
const ci = !!process.env.CI;
const port = Number(process.env.PW_PORT ?? 4173); // parallel worktrees use different ports
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: 0,
  use: { baseURL: `http://localhost:${port}`, trace: 'off' },
  webServer: { command: `npx vite preview --port ${port} --strictPort`, port, reuseExistingServer: !ci },
  projects: ci
    ? [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
      ]
    : [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { executablePath: process.env.PW_CHROMIUM ?? undefined } } }],
});
