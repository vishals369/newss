import { describe, expect, it } from '@jest/globals';
import { breadcrumbList, faqPage, headTags, ogPath, robotsTxt, sitemapXml } from '../../build/lib/seo.ts';
import type { Page } from '../../build/lib/types.ts';

const origin = 'https://www.spalonsoft.com';
const page: Page = { path: '/pricing/', title: 'Pricing', description: 'Plans & prices', body: '' };
const ctx = { origin, siteName: 'SpalonSoft', locales: [{ hreflang: 'en', pathPrefix: '' }], ogImage: (p: Page) => ogPath(p.path) };

describe('SEO helpers', () => {
  it('renders title, canonical, hreflang and Open Graph tags', () => {
    const head = headTags(page, ctx);
    expect(head).toContain('<title>Pricing | SpalonSoft</title>');
    expect(head).toContain('<link rel="canonical" href="https://www.spalonsoft.com/pricing/">');
    expect(head).toContain('hreflang="en"');
    expect(head).toContain('hreflang="x-default"');
    expect(head).toContain('content="https://www.spalonsoft.com/og/pricing.png"');
    expect(head).toContain('Plans &amp; prices');
  });

  it('marks noindex pages and omits canonical', () => {
    const head = headTags({ ...page, noindex: true }, ctx);
    expect(head).toContain('noindex');
    expect(head).not.toContain('rel="canonical"');
  });

  it('builds a sitemap without noindex pages', () => {
    const xml = sitemapXml(origin, [page, { ...page, path: '/contact/thanks/', noindex: true }], '2026-12-09');
    expect(xml).toContain('<loc>https://www.spalonsoft.com/pricing/</loc>');
    expect(xml).not.toContain('thanks');
  });

  it('writes robots.txt with the sitemap', () => {
    expect(robotsTxt(origin, ['/contact/thanks/'])).toBe('User-agent: *\nAllow: /\nDisallow: /contact/thanks/\n\nSitemap: https://www.spalonsoft.com/sitemap.xml\n');
  });

  it('leaves placeholder answers out of FAQPage data', () => {
    const data = faqPage([{ q: 'A?', a: 'Yes' }, { q: 'B?', a: 'TBC', placeholder: 'x' }]);
    expect((data['mainEntity'] as unknown[]).length).toBe(1);
  });

  it('numbers breadcrumbs from 1', () => {
    const data = breadcrumbList(origin, [{ name: 'Home', path: '/' }, { name: 'Pricing', path: '/pricing/' }]);
    expect(data['itemListElement']).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.spalonsoft.com/' },
      { '@type': 'ListItem', position: 2, name: 'Pricing', item: 'https://www.spalonsoft.com/pricing/' },
    ]);
  });

  it('derives stable OG image paths', () => {
    expect(ogPath('/')).toBe('/og/home.png');
    expect(ogPath('/features/inventory/')).toBe('/og/features-inventory.png');
  });
});
