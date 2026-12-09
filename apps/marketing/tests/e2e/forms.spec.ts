import { rateLimitedHandlers, received } from '../msw/handlers.ts';
import { dismissConsent, expect, test, useMsw } from './fixtures.ts';

test.beforeEach(async ({ page, baseURL }) => {
  received.length = 0;
  await dismissConsent(page, baseURL ?? '');
});

test('demo form shows accessible errors for empty required fields', async ({ page }) => {
  await useMsw(page);
  await page.goto('/contact/');
  await page.getByRole('button', { name: 'Book my demo' }).click();
  const status = page.locator('#demo-form .form-status');
  await expect(status).toBeFocused();
  await expect(status.getByRole('heading')).toHaveText(/5 problems/);
  await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#demo-email-error')).toHaveText(/Enter your work email/);
  expect(received).toEqual([]);
});

test('demo form validates email format', async ({ page }) => {
  await useMsw(page);
  await page.goto('/contact/');
  await page.getByLabel('Work email').fill('not-an-email');
  await page.getByRole('button', { name: 'Book my demo' }).click();
  await expect(page.locator('#demo-email-error')).toHaveText(/name@yoursalon\.com/);
});

test('demo form submits to the lead API and lands on the thank-you page', async ({ page }) => {
  await useMsw(page);
  await page.goto('/contact/');
  await expect(page.getByLabel(/Send me product news/)).not.toBeChecked();
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Work email').fill('asha@example.com');
  await page.getByLabel('Business name').fill('Glow Studio');
  await page.getByLabel('Country').selectOption('IN');
  await page.getByLabel('Number of branches').selectOption('2-5');
  await page.waitForTimeout(2600); // the API ignores submissions faster than 2.5 s
  await page.getByRole('button', { name: 'Book my demo' }).click();
  await expect(page).toHaveURL(/\/contact\/thanks\/\?intent=demo$/);
  expect(received).toHaveLength(1);
  expect(received[0]).toMatchObject({ intent: 'demo', email: 'asha@example.com', country: 'IN', marketingConsent: false, website: '', page: '/contact/' });
});

test('trial form carries the chosen plan and marketing consent when ticked', async ({ page }) => {
  await useMsw(page);
  await page.goto('/start-trial/?plan=growth');
  await page.getByLabel('Your name').fill('Dev Mehta');
  await page.getByLabel('Work email').fill('dev@example.com');
  await page.getByLabel('Business name').fill('Fade Barbers');
  await page.getByLabel('Country').selectOption('AE');
  await page.getByLabel('Number of branches').selectOption('1');
  await page.getByLabel('Number of staff').fill('4');
  await page.getByLabel(/Send me product news/).check();
  await page.getByRole('button', { name: 'Start my free trial' }).click();
  await expect(page).toHaveURL(/\/contact\/thanks\/\?intent=trial$/);
  expect(received[0]).toMatchObject({ intent: 'trial', plan: 'growth', staffCount: '4', marketingConsent: true });
});

test('a rate-limited submission explains what to do', async ({ page }) => {
  await useMsw(page, rateLimitedHandlers);
  await page.goto('/contact/');
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Work email').fill('asha@example.com');
  await page.getByLabel('Business name').fill('Glow Studio');
  await page.getByLabel('Country').selectOption('IN');
  await page.getByLabel('Number of branches').selectOption('1');
  await page.getByRole('button', { name: 'Book my demo' }).click();
  await expect(page.locator('#demo-form .form-status')).toHaveText(/Too many attempts/);
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('the honeypot field is hidden from people and assistive tech', async ({ page }) => {
  await page.goto('/contact/');
  const honeypot = page.locator('#demo-website');
  await expect(honeypot).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('.hp')).toHaveAttribute('aria-hidden', 'true');
  const box = await honeypot.boundingBox();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(1);
});

test('without JavaScript the form posts natively to the API', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? '' });
  const page = await context.newPage();
  await page.goto('/contact/');
  const form = page.locator('#demo-form');
  await expect(form).toHaveAttribute('action', 'https://api.spalonsoft.com/public/leads');
  await expect(form).toHaveAttribute('method', 'post');
  await expect(page.getByLabel('Work email')).toHaveAttribute('required', '');
  await context.close();
});
