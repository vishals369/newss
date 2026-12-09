import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test as base, expect, type Page } from '@playwright/test';
import { getResponse, type RequestHandler } from 'msw';
import { leadHandlers } from '../msw/handlers.ts';

const DIST = join(import.meta.dirname, '..', '..', 'dist');

/** Every page in the sitemap, as a path, plus pages kept out of it. */
export function allPaths(): string[] {
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const paths = [...xml.matchAll(/<loc>https:\/\/www\.spalonsoft\.com([^<]*)<\/loc>/g)].map((m) => m[1] ?? '/');
  return [...paths, '/contact/thanks/'];
}

/** Routes calls to the production API through MSW handlers. */
export async function useMsw(page: Page, handlers: RequestHandler[] = leadHandlers): Promise<void> {
  await page.route('https://api.spalonsoft.com/**', async (route) => {
    const req = route.request();
    const request = new Request(req.url(), { method: req.method(), headers: await req.allHeaders(), body: ['GET', 'HEAD'].includes(req.method()) ? null : req.postData() });
    const response = await getResponse(handlers, request);
    if (!response) return route.abort();
    await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: Buffer.from(await response.arrayBuffer()) });
  });
}

/** Collects console errors, page errors and failed same-origin requests. */
export const test = base.extend<{ problems: string[] }>({
  problems: async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
    });
    page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
    page.on('response', (res) => {
      if (baseURL && res.url().startsWith(baseURL) && res.status() >= 400 && !res.url().includes('/does-not-exist')) problems.push(`HTTP ${res.status()} ${res.url()}`);
    });
    await use(problems);
  },
});

/** Accept nothing: set a "necessary only" consent cookie so the banner doesn't cover content. */
export async function dismissConsent(page: Page, baseURL: string): Promise<void> {
  await page.context().addCookies([{ name: 'ss_consent', value: '1.n', url: baseURL }]);
}

export { expect };
