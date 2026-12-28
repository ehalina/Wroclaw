import { existsSync } from 'node:fs';
import { chromium, defineConfig, devices } from '@playwright/test';

// On macOS the standalone headless shell renders WebGL in software. Use
// Playwright's full Chromium when installed, so walking tests run on Metal.
const chrome = process.platform==='darwin' && existsSync(chromium.executablePath())
  ? {channel:'chromium'} : {};

const port = Number(process.env.E2E_PORT || process.env.PORT || 6173);
const host = '127.0.0.1';
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  timeout: 30_000,
  expect: {
    timeout: 5_000
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: `python3 -m http.server ${port} --bind ${host} --directory www`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 15_000
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: {
        ...devices['Desktop Chrome'], ...chrome,
        viewport: { width: 1280, height: 800 }
      }
    },
    {
      name: 'chromium-mobile',
      use: {
        ...devices['Pixel 5'], ...chrome
      }
    },
    {
      name: 'webkit-mobile',
      use: {
        ...devices['iPhone 13']
      }
    }
  ]
});
