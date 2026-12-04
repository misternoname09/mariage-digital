import { defineConfig, devices } from '@playwright/test';

const PORT = process.env.PLAYWRIGHT_PORT || '3107';
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${PORT}`;
const SERVER_CMD =
  process.env.PLAYWRIGHT_USE_BUILD === '1'
    ? `npx next start -H 127.0.0.1 -p ${PORT}`
    : `npx next dev -H 127.0.0.1 -p ${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    locale: 'fr-FR',
  },
  projects: [
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: 'mobile-android-compact',
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 360, height: 780 },
      },
    },
    {
      name: 'mobile-safari',
      use: {
        ...devices['iPhone 14'],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: SERVER_CMD,
    port: Number(PORT),
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      RSVP_MOCK_MODE: 'true',
      RSVP_EXPORT_SECRET: 'playwright-test-secret',
      ADMIN_PASSWORD: 'playwright-admin-pass',
      RSVP_RATE_LIMIT_MAX: '50',
      NEXT_PUBLIC_SITE_URL: 'https://exemple-mariage.vercel.app',
      NEXT_PUBLIC_SUPABASE_URL: '',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: '',
      SUPABASE_URL: '',
      SUPABASE_SECRET_KEY: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
    },
  },
});
