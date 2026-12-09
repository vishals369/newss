import AxeBuilder from '@axe-core/playwright';
import { allPaths, dismissConsent, expect, test } from './fixtures.ts';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`axe (${scheme})`, () => {
    test.use({ colorScheme: scheme });
    for (const path of allPaths()) {
      test(`${path} has no accessibility violations`, async ({ page, baseURL }) => {
        await dismissConsent(page, baseURL ?? '');
        await page.goto(path);
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

test('consent banner and dialog are accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#consent-banner')).toBeVisible();
  let results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await page.locator('#consent-banner').getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeVisible();
  results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test.describe('keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'Keyboard flows run on desktop');

  test('first Tab reaches the skip link, which moves focus to main', async ({ page, baseURL }) => {
    await dismissConsent(page, baseURL ?? '');
    await page.goto('/pricing/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('feature menu opens from the keyboard and closes with Escape', async ({ page, baseURL }) => {
    await dismissConsent(page, baseURL ?? '');
    await page.goto('/');
    const button = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Features' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#menu-features')).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu-features')).toBeHidden();
  });

  test('feature tour tabs follow the ARIA tabs pattern', async ({ page, baseURL }) => {
    await dismissConsent(page, baseURL ?? '');
    await page.goto('/');
    const first = page.getByRole('tab').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    const second = page.getByRole('tab').nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
  });
});
