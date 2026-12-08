import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45000,
  expect: { timeout: 7000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { actionTimeout: 8000, navigationTimeout: 15000, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires', screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'escritorio', use: { browserName: 'chromium', viewport: { width: 1440, height: 1000 } } },
    { name: 'movil', use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
