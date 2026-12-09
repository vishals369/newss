import { allPaths, expect, test } from './fixtures.ts';

async function jsonLd(request: import('@playwright/test').APIRequestContext, path: string): Promise<Record<string, unknown>[]> {
  const text = await (await request.get(path)).text();
  return [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1] ?? '{}') as Record<string, unknown>);
}
const types = (items: Record<string, unknown>[]): unknown[] => items.map((i) => i['@type']);

test('every page has valid JSON-LD, a canonical URL and hreflang', async ({ request }) => {
  for (const path of allPaths()) {
    const text = await (await request.get(path)).text();
    const items = await jsonLd(request, path);
    for (const item of items) expect(item['@context']).toBe('https://schema.org');
    if (path === '/contact/thanks/') continue;
    expect(text).toContain(`<link rel="canonical" href="https://www.spalonsoft.com${path}">`);
    expect(text).toContain('hreflang="x-default"');
    if (path !== '/') expect(types(items)).toContain('BreadcrumbList');
  }
});

test('structured data by page type', async ({ request }) => {
  expect(types(await jsonLd(request, '/'))).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage']));
  expect(types(await jsonLd(request, '/pricing/'))).toEqual(expect.arrayContaining(['Product', 'FAQPage']));
  const product = (await jsonLd(request, '/pricing/')).find((i) => i['@type'] === 'Product');
  expect((product?.['offers'] as unknown[]).length).toBeGreaterThan(0);
  expect(types(await jsonLd(request, '/features/appointments-calendar/'))).toContain('FAQPage');
  expect(types(await jsonLd(request, '/blog/reduce-no-shows-checklist/'))).toContain('Article');
});
