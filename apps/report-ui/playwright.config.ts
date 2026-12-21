import {defineConfig} from '@playwright/test';

const port = Number(process.env['RIPPLE_REPORT_PORT'] ?? 4221);
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.ts',
  outputDir: '../../test-results/report-ui/browser',
  use: {baseURL, reducedMotion: 'reduce'},
  projects: [
    {name: 'desktop', use: {viewport: {width: 1440, height: 1000}}},
    {name: 'mobile', use: {viewport: {width: 375, height: 812}}}
  ],
  webServer: {
    cwd: '../..',
    command: 'npm run report -- --host 127.0.0.1 --port ' + port,
    url: baseURL,
    timeout: 120000
  }
});
