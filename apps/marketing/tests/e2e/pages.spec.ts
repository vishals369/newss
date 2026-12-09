import { allPaths, dismissConsent, expect, test } from './fixtures.ts';

const paths = allPaths();

test.describe('every page renders', () => {
  for (const path of paths) {
    test(`${path} renders without errors`, async ({ page, problems, baseURL }) => {
      await dismissConsent(page, baseURL ?? '');
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toBeVisible();
      await expect(page.locator('header.site-header')).toBeVisible();
      await expect(page.locator('footer.site-footer')).toBeVisible();
      expect(await page.title()).not.toBe('');
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      for (const img of await page.locator('img').all()) expect(await img.getAttribute('alt')).not.toBeNull();
      await page.waitForLoadState('networkidle');
      expect(problems).toEqual([]);
    });
  }

  test('titles and descriptions are unique', async ({ request }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const path of paths) {
      const htmlText = await (await request.get(path)).text();
      const title = /<title>([^<]+)<\/title>/.exec(htmlText)?.[1] ?? '';
      const description = /<meta name="description" content="([^"]+)"/.exec(htmlText)?.[1] ?? '';
      expect(titles.get(title), `duplicate title on ${path}`).toBeUndefined();
      expect(descriptions.get(description), `duplicate description on ${path}`).toBeUndefined();
      titles.set(title, path);
      descriptions.set(description, path);
    }
  });

  test('unknown URLs get the branded 404 page', async ({ page }) => {
    const response = await page.goto('/does-not-exist/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/couldn’t find that page/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('responses carry the security headers from .htaccess', async ({ request }) => {
    const res = await request.get('/');
    const headers = res.headers();
    expect(headers['content-security-policy']).toContain("script-src 'self'");
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['speculation-rules']).toBe('"/speculation-rules.json"');
  });

  test('clean URLs redirect to the trailing-slash form', async ({ request }) => {
    const res = await request.get('/pricing', { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()['location']).toMatch(/\/pricing\/$/);
  });
});
