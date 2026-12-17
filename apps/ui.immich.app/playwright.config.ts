import { defineConfig, devices, type Project } from '@playwright/test';

const port = 3110;
const baseURL = `http://127.0.0.1:${port}`;
const devServer = !!process.env.PLAYWRIGHT_DEV_SERVER;
const ci = !!process.env.CI;
const serverFlags = `--host 127.0.0.1 --port ${port} --strictPort`;

const Viewport = {
  Desktop: { name: 'desktop', size: { width: 1280, height: 800 } },
  Mobile: { name: 'mobile', size: { width: 390, height: 844 } },
} as const;

const ColorSchemes = ['light', 'dark'] as const;

const screens = (viewport: (typeof Viewport)[keyof typeof Viewport], testIgnore?: string): Project[] =>
  ColorSchemes.map((colorScheme) => ({
    name: `${viewport.name}-${colorScheme}`,
    testMatch: 'screens/**/*.spec.ts',
    testIgnore,
    use: { viewport: viewport.size, colorScheme },
    metadata: { squint: { viewport: viewport.name } },
  }));

export default defineConfig({
  testDir: './test',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 2 : 0,
  reporter: [
    ...(ci ? [['github'] as const] : [['list'] as const]),
    ['html', { open: 'never' }],
    ['@futo-org/squint/playwright', { outputDir: 'squint-report' }],
  ],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: {
      args: ['--disable-gpu', '--disable-partial-raster', '--disable-skia-runtime-opts', '--force-color-profile=srgb'],
    },
  },
  projects: [
    { name: 'medium', testMatch: 'medium/specs/**/*.spec.ts' },
    ...screens(Viewport.Desktop),
    ...screens(Viewport.Mobile, 'screens/components.spec.ts'),
  ],
  webServer: {
    command: devServer ? `pnpm exec vite dev ${serverFlags}` : `pnpm build && pnpm exec vite preview ${serverFlags}`,
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: !ci,
    stdout: ci ? 'pipe' : 'ignore',
    stderr: 'pipe',
  },
});
