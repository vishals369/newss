import { dismissConsent, expect, test } from './fixtures.ts';

test.describe('pricing in India', () => {
  test.use({ timezoneId: 'Asia/Kolkata', locale: 'en-IN' });
  test('detects INR from the region and switches to annual billing', async ({ page, baseURL }) => {
    await dismissConsent(page, baseURL ?? '');
    await page.goto('/pricing/');
    await expect(page.getByLabel('Currency')).toHaveValue('INR');
    const growthMonthly = page.locator('[data-price="growth"][data-interval="monthly"]');
    await expect(growthMonthly).toContainText('₹');
    await expect(growthMonthly).toBeVisible();
    await page.getByText('Annual', { exact: false }).first().click();
    await expect(page.locator('[data-price="growth"][data-interval="annual"]')).toBeVisible();
    await expect(growthMonthly).toBeHidden();
  });
});

test.describe('pricing in the UK', () => {
  test.use({ timezoneId: 'Europe/London', locale: 'en-GB' });
  test('detects GBP and remembers a manual override', async ({ page, baseURL }) => {
    await dismissConsent(page, baseURL ?? '');
    await page.goto('/pricing/');
    await expect(page.getByLabel('Currency')).toHaveValue('GBP');
    await expect(page.locator('[data-price="essentials"][data-interval="monthly"]')).toContainText('£');
    await page.getByLabel('Currency').selectOption('AED');
    await expect(page.locator('[data-price="essentials"][data-interval="monthly"]')).toContainText('AED');
    await expect(page.locator('[data-currency-reason]')).toHaveText('your saved choice');
    await page.reload();
    await expect(page.getByLabel('Currency')).toHaveValue('AED');
  });
});

test('ROI calculator updates as inputs change', async ({ page, baseURL }) => {
  await dismissConsent(page, baseURL ?? '');
  await page.goto('/');
  const annual = page.locator('[data-roi-annual]');
  const before = await annual.textContent();
  await page.getByLabel('Service staff').fill('12');
  await expect(annual).not.toHaveText(before ?? '');
  await page.getByLabel('Service staff').fill('0');
  await expect(annual).toHaveText(/0/);
});
