import { existsSync } from 'node:fs';
import { chromium, type Browser } from '@playwright/test';

/** Launches Chromium for OG images and mocks. CHROME_PATH overrides Playwright's bundled browser. */
export async function launchChrome(): Promise<Browser> {
  const fallback = '/usr/bin/google-chrome';
  const executablePath = process.env['CHROME_PATH'] ?? (existsSync(fallback) ? fallback : undefined);
  return chromium.launch(executablePath ? { executablePath } : {});
}
