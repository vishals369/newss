import { expect, test } from './fixtures.ts';

const analyticsRequested = (urls: string[]): boolean => urls.some((u) => /\/assets\/js\/analytics\.[a-z0-9]+\.js$/.test(u));

test('analytics loads only after the visitor opts in', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('/');
  await expect(page.locator('#consent-banner')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(analyticsRequested(urls)).toBe(false);
  expect((await page.context().cookies()).find((c) => c.name === 'ss_consent')).toBeUndefined();

  await page.getByRole('button', { name: 'Accept analytics' }).click();
  await expect(page.locator('#consent-banner')).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-analytics', 'loaded');
  expect(analyticsRequested(urls)).toBe(true);

  urls.length = 0;
  await page.reload();
  await expect(page.locator('#consent-banner')).toBeHidden();
  await page.waitForLoadState('networkidle');
  expect(analyticsRequested(urls)).toBe(true);
});

test('choosing necessary only keeps analytics off across pages', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('/');
  await page.getByRole('button', { name: 'Necessary only' }).click();
  await page.goto('/pricing/');
  await expect(page.locator('#consent-banner')).toBeHidden();
  await page.waitForLoadState('networkidle');
  expect(analyticsRequested(urls)).toBe(false);
  const cookie = (await page.context().cookies()).find((c) => c.name === 'ss_consent');
  expect(cookie?.value).toBe('1.n');
});

test('cookie settings in the footer can change the choice', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Necessary only' }).click();
  await page.locator('footer').getByRole('button', { name: 'Cookie settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
  await expect(dialog.getByLabel(/Analytics/)).not.toBeChecked();
  await dialog.getByLabel(/Analytics/).check();
  await dialog.getByRole('button', { name: 'Save choices' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-analytics', 'loaded');
});
