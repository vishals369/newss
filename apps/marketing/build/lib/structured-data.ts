import type { JsonLd, Page } from './types.ts';
import type { SiteConfig } from '../../site.config.ts';
import plansData from '../../src/data/plans.json' with { type: 'json' };

function organization(cfg: SiteConfig): JsonLd {
  return {
    '@type': 'Organization',
    '@id': `${cfg.origin}/#organization`,
    name: cfg.name,
    url: cfg.origin,
    logo: `${cfg.origin}/assets/brand/logo.svg`,
    email: cfg.organization.email,
    ...(cfg.organization.sameAs.length ? { sameAs: cfg.organization.sameAs } : {}),
  };
}

function softwareApplication(cfg: SiteConfig): JsonLd {
  return {
    '@type': 'SoftwareApplication',
    name: cfg.name,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Salon and spa management',
    operatingSystem: 'Web browser (installable progressive web app)',
    url: cfg.origin,
    publisher: { '@id': `${cfg.origin}/#organization` },
    offers: { '@type': 'Offer', url: `${cfg.origin}/pricing/`, category: 'Free trial', price: '0', priceCurrency: plansData.currencies[0]?.code ?? 'USD' },
  };
}

function product(cfg: SiteConfig): JsonLd {
  const offers = plansData.plans.flatMap((plan) =>
    Object.entries(plan.prices).map(([currency, minor]) => ({
      '@type': 'Offer',
      name: `${plan.name} (${currency})`,
      price: (minor / 100).toFixed(2),
      priceCurrency: currency,
      url: `${cfg.origin}/pricing/`,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: (minor / 100).toFixed(2),
        priceCurrency: currency,
        unitText: plan.unit,
        billingDuration: 'P1M',
      },
    })),
  );
  return {
    '@type': 'Product',
    name: `${cfg.name} subscription`,
    description: 'Salon and spa management software, priced per branch per month.',
    brand: { '@type': 'Brand', name: cfg.name },
    offers,
  };
}

/** JSON-LD every page type gets automatically; page-specific items come from the page or directives. */
export function globalJsonLd(page: Page, cfg: SiteConfig): JsonLd[] {
  if (page.path === '/') {
    return [
      organization(cfg),
      { '@type': 'WebSite', '@id': `${cfg.origin}/#website`, name: cfg.name, url: cfg.origin, publisher: { '@id': `${cfg.origin}/#organization` } },
      softwareApplication(cfg),
    ];
  }
  if (page.path === '/about/' || page.path === '/contact/') return [organization(cfg)];
  if (page.path === '/features/') return [softwareApplication(cfg)];
  if (page.path === '/pricing/') return [product(cfg)];
  return [];
}
