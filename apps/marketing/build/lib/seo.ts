import { esc } from './html.ts';
import type { Crumb, JsonLd, Page } from './types.ts';
import type { Faq } from '../../src/data/features.ts';

export interface SeoContext {
  origin: string;
  siteName: string;
  locales: ReadonlyArray<{ hreflang: string; pathPrefix: string }>;
  ogImage: (page: Page) => string;
}

export function absoluteUrl(origin: string, path: string): string {
  return new URL(path, origin).toString();
}

export function pageTitle(page: Page, siteName: string): string {
  return page.path === '/' ? page.title : `${page.title} | ${siteName}`;
}

export function headTags(page: Page, ctx: SeoContext): string {
  const url = absoluteUrl(ctx.origin, page.path === '/404' ? '/' : page.path);
  const image = absoluteUrl(ctx.origin, ctx.ogImage(page));
  const title = pageTitle(page, ctx.siteName);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
  ];
  if (page.noindex) {
    tags.push('<meta name="robots" content="noindex, follow">');
  } else {
    tags.push(`<link rel="canonical" href="${esc(url)}">`);
    for (const locale of ctx.locales) {
      tags.push(`<link rel="alternate" hreflang="${esc(locale.hreflang)}" href="${esc(absoluteUrl(ctx.origin, locale.pathPrefix + page.path))}">`);
    }
    tags.push(`<link rel="alternate" hreflang="x-default" href="${esc(url)}">`);
  }
  tags.push(
    `<meta property="og:type" content="${page.ogType ?? 'website'}">`,
    `<meta property="og:site_name" content="${esc(ctx.siteName)}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(page.title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  );
  return tags.join('\n');
}

export function jsonLdScripts(items: JsonLd[]): string {
  return items
    .map((item) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...item }).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
}

export function breadcrumbList(origin: string, crumbs: Crumb[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(origin, c.path) })),
  };
}

export function faqPage(faqs: Faq[]): JsonLd {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs
      .filter((f) => !f.placeholder)
      .map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function sitemapXml(origin: string, pages: Page[], buildDate: string): string {
  const urls = pages
    .filter((p) => !p.noindex)
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (p) =>
        `  <url><loc>${esc(absoluteUrl(origin, p.path))}</loc><lastmod>${p.dateModified ?? buildDate}</lastmod>${
          p.priority === undefined ? '' : `<priority>${p.priority.toFixed(1)}</priority>`
        }</url>`,
    );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function robotsTxt(origin: string, disallow: string[]): string {
  return ['User-agent: *', 'Allow: /', ...disallow.map((d) => `Disallow: ${d}`), '', `Sitemap: ${absoluteUrl(origin, '/sitemap.xml')}`, ''].join('\n');
}

/** Stable OG image path for a page: /og/home.png, /og/features-inventory.png */
export function ogPath(path: string): string {
  const slug = path.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
  return `/og/${slug}.png`;
}
