import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const local = '/opt/pw-browsers/chromium';
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
    actionTimeout: 8_000,
    locale: 'ru-RU',
    // Вместо настоящего микрофона ровный звук: проверка записи голоса работает и на сервере.
    launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], ...(existsSync(local) ? { executablePath: local } : {}) },
  },
  webServer: { command: 'npm run preview', url: 'http://localhost:4173/', reuseExistingServer: true },
});
