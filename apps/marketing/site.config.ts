/**
 * Site-wide settings for www.spalonsoft.com.
 * Values marked PLACEHOLDER must be replaced before launch (see docs/content-checklist.md).
 */
export const siteConfig = {
  name: 'SpalonSoft',
  origin: 'https://www.spalonsoft.com',
  apiOrigin: 'https://api.spalonsoft.com',
  leadsPath: '/public/leads',
  defaultLocale: 'en',
  /** Language versions. Add an entry (and src/pages-<code>/) to publish another language; hreflang follows. */
  locales: [{ code: 'en', hreflang: 'en', pathPrefix: '', dir: 'ltr' as const }],
  themeColor: { light: '#fbf9fb', dark: '#1d1a1d' },
  organization: {
    legalName: 'PLACEHOLDER legal entity name',
    email: 'hello@spalonsoft.com',
    /** PLACEHOLDER: add real profiles, or leave empty. */
    sameAs: [] as string[],
    address: null as null | { street: string; locality: string; region: string; postalCode: string; country: string },
  },
  /**
   * Analytics loads only after the visitor opts in. `src` is a self-hosted
   * script path or a full URL (add its origin to the CSP in .htaccess).
   * null = no analytics configured yet (PLACEHOLDER).
   */
  analytics: { src: '/assets/js/analytics.js' as string | null },
  consentCookie: { name: 'ss_consent', version: 1, maxAgeDays: 180 },
} as const;

export type SiteConfig = typeof siteConfig;
