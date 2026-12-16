import { defineConfig } from '@playwright/test';

/**
 * 浏览器端回归。固定端口 4173；每次都重新构建 + 预览，避免跑到旧包。
 * 只用系统 Chrome（channel: 'chrome'），不下载额外浏览器。
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 1440, height: 900 },
    channel: 'chrome',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
