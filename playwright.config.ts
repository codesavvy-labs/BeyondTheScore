import { defineConfig } from '@playwright/test';

const root = 'http://127.0.0.1:4321';
const repository = 'http://127.0.0.1:4322';

export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  use: { channel: 'chromium', trace: 'retain-on-failure' },
  projects: [
    { name: 'mobile', use: { baseURL: root, viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'tablet', use: { baseURL: root, viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', use: { baseURL: root, viewport: { width: 1440, height: 900 } } },
    { name: 'notebook-1366', use: { baseURL: root, viewport: { width: 1366, height: 768 } } },
    { name: 'notebook-1280', use: { baseURL: root, viewport: { width: 1280, height: 720 } } },
    { name: 'repository', use: { baseURL: repository, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4321',
      url: root,
    },
    {
      command: 'npm run build -- --outDir dist-preview && npm run preview -- --ignore-lock --outDir dist-preview --host 127.0.0.1 --port 4322',
      env: { SITE_BASE: '/BeyondTheScore' },
      url: `${repository}/BeyondTheScore/`,
    },
  ],
});
