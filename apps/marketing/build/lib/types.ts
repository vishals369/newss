export interface Crumb {
  name: string;
  path: string;
}

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  /** URL path with trailing slash, e.g. /features/inventory/ ; '/404' for the error page. */
  path: string;
  title: string;
  description: string;
  /** Short label for OG image and breadcrumbs. */
  label?: string;
  eyebrow?: string;
  breadcrumbs?: Crumb[];
  scripts?: string[];
  noindex?: boolean;
  priority?: number;
  dateModified?: string;
  ogType?: 'website' | 'article';
}

export interface Page extends PageMeta {
  /** Inner HTML of <main>, may contain build directives. */
  body: string;
  jsonLd?: JsonLd[];
}
