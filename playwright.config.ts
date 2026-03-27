import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './config/env';

const environment = process.env.TEST_ENVIRONMENT || 'QA';

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 1,
    workers: process.env.CI ? 2 : undefined,
    timeout: 30 * 1000,
    expect: {
        timeout: 10 * 1000,
    },
    metadata: {
        Environment: environment,
    },
    reporter: [
        ['list'],
        ['html', { outputFolder: 'reports/html', open: 'never' }],
    ],
    use: {
        baseURL,
        headless: true,
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'on-first-retry',
        actionTimeout: 10 * 1000,
        navigationTimeout: 30 * 1000,
    },
    projects: [
        {
            name: `chromium [${environment}]`,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: `firefox [${environment}]`,
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: `webkit [${environment}]`,
            use: { ...devices['Desktop Safari'] },
        },
    ],
});
