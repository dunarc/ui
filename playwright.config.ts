import { defineConfig, devices } from '@playwright/test';

/** Runs on the built website, so run `npm run build` first. */
export default defineConfig({
    testDir: 'tests/browser',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
    use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
    projects: [
        { name: 'desktop', testIgnore: '**/touch.spec.ts', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
        { name: 'phone', testIgnore: ['**/keyboard.spec.ts', '**/drag.spec.ts'], use: devices['iPhone 13'] },
    ],
    webServer: { command: 'npm run preview -w docs', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
