import { allPaths, expect, test } from './fixtures.ts';

test('internal links and in-page anchors resolve', async ({ request }) => {
  const checked = new Map<string, number>();
  const broken: string[] = [];
  for (const path of allPaths()) {
    const htmlText = await (await request.get(path)).text();
    const ids = new Set([...htmlText.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const m of htmlText.matchAll(/\s(?:href|src|srcset)="([^"]+)"/g)) {
      for (const candidate of (m[1] ?? '').split(',').map((s) => s.trim().split(' ')[0] ?? '')) {
        if (!candidate || candidate.startsWith('mailto:') || candidate.startsWith('tel:')) continue;
        if (candidate.startsWith('#')) {
          if (candidate.length > 1 && !ids.has(candidate.slice(1))) broken.push(`${path} → ${candidate} (no such id)`);
          continue;
        }
        if (/^https?:/.test(candidate) && !candidate.startsWith('https://www.spalonsoft.com')) continue;
        const target = candidate.replace('https://www.spalonsoft.com', '').split('#')[0]?.split('?')[0] ?? '';
        if (target.startsWith('/og/')) continue; // OG images are skipped in --skip-og test builds
        if (!checked.has(target)) checked.set(target, (await request.get(target)).status());
        if (checked.get(target) !== 200) broken.push(`${path} → ${candidate} (${checked.get(target)})`);
      }
    }
  }
  expect(broken).toEqual([]);
  expect(checked.size).toBeGreaterThan(50);
});

test('sitemap and robots.txt are served', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://www.spalonsoft.com/sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://www.spalonsoft.com/features/action-board/</loc>');
  expect(sitemap).not.toContain('/contact/thanks/');
});
