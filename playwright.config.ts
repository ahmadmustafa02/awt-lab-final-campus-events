import { defineConfig, devices } from '@playwright/test';

// Own ports and a fresh API process, so the test never touches a running dev server.
const API_PORT = 4100;
const WEB_PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: `http://localhost:${WEB_PORT}`, trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'node service/src/server.js',
      url: `http://localhost:${API_PORT}/api/v1/resources`,
      env: { PORT: String(API_PORT), JWT_SECRET: 'e2e-only', LOG_LEVEL: 'silent' },
    },
    {
      command: `npm run build && npm run start -- -p ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      timeout: 180_000,
      env: {
        API_URL: `http://localhost:${API_PORT}`,
        AUTH_SECRET: 'e2e-only-secret-that-never-leaves-this-machine',
        AUTH_TRUST_HOST: 'true',
        LOG_LEVEL: 'silent',
      },
    },
  ],
});
