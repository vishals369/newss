import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, html, raw } from './html.ts';
import { breadcrumbList, headTags, jsonLdScripts, type SeoContext } from './seo.ts';
import { expandDirectives, type RenderContext } from './components.ts';
import type { JsonLd, Page } from './types.ts';

export interface LayoutContext extends RenderContext {
  srcDir: string;
  seo: SeoContext;
  /** Maps a source asset path (/assets/js/main.js) to its hashed URL. */
  asset: (path: string) => string;
  themeColor: { light: string; dark: string };
  globals: Record<string, string>;
  globalJsonLd: (page: Page) => JsonLd[];
}

const partialCache = new Map<string, string>();
function partial(srcDir: string, name: string): string {
  const cached = partialCache.get(name);
  if (cached !== undefined) return cached;
  const content = readFileSync(join(srcDir, 'partials', `${name}.html`), 'utf8');
  partialCache.set(name, content);
  return content;
}

function expandIncludes(input: string, srcDir: string, depth = 0): string {
  if (depth > 5) throw new Error('Partials nested too deeply');
  return input.replace(/<!--\s*@include\s+([a-z0-9-]+)\s*-->/g, (_m, name: string) => expandIncludes(partial(srcDir, name), srcDir, depth + 1));
}

function breadcrumbsNav(page: Page): string {
  const crumbs = page.breadcrumbs ?? [];
  if (crumbs.length < 2) return '';
  return html`<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) =>
    raw(i === crumbs.length - 1 ? html`<li><span aria-current="page">${c.name}</span></li>` : html`<li><a href="${c.path}">${c.name}</a></li>`),
  )}</ol></nav>`;
}

/** Marks the current page and section in navigation. */
function markCurrent(markup: string, path: string): string {
  let out = markup.replace(/<a class="nav-link" href="([^"]+)">/g, (m, href: string) =>
    href === path ? `<a class="nav-link" href="${href}" aria-current="page">` : path.startsWith(href) && href !== '/' ? `<a class="nav-link" href="${href}" aria-current="true">` : m,
  );
  out = out.replace(/data-section="([^"]+)"/g, (m, sections: string) =>
    sections.split(' ').some((s) => path.startsWith(s)) ? `${m} data-active` : m,
  );
  return out;
}

function replaceTokens(markup: string, ctx: LayoutContext): string {
  return markup
    .replace(/\{\{asset:([^}]+)\}\}/g, (_m, p: string) => ctx.asset(p))
    .replace(/\{\{([a-zA-Z]+)\}\}/g, (m, key: string) => ctx.globals[key] ?? m);
}

export function renderPage(page: Page, ctx: LayoutContext): string {
  const withIncludes = expandIncludes(page.body, ctx.srcDir).replace(/<!--\s*@breadcrumbs\s*-->/g, breadcrumbsNav(page));
  const body = expandDirectives(withIncludes, ctx);
  const header = markCurrent(expandDirectives(partial(ctx.srcDir, 'header'), ctx).html, page.path);
  const footer = expandDirectives(partial(ctx.srcDir, 'footer'), ctx).html;
  const consent = partial(ctx.srcDir, 'consent');

  const jsonLd: JsonLd[] = [...ctx.globalJsonLd(page), ...(page.jsonLd ?? []), ...(body.jsonLd ?? [])];
  if (page.breadcrumbs && page.breadcrumbs.length > 1) jsonLd.push(breadcrumbList(ctx.seo.origin, page.breadcrumbs));

  const scripts = ['/assets/js/main.js', ...(page.scripts ?? [])]
    .map((s) => `<script type="module" src="${ctx.asset(s)}"></script>`)
    .join('\n');

  const doc = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${headTags(page, ctx.seo)}
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${esc(ctx.themeColor.light)}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${esc(ctx.themeColor.dark)}">
<meta name="color-scheme" content="light dark">
<meta name="ss:analytics" content="{{asset:/assets/js/analytics.js}}">
<link rel="icon" href="{{asset:/assets/brand/favicon.svg}}" type="image/svg+xml">
<link rel="stylesheet" href="{{asset:/assets/css/site.css}}">
${scripts}
${jsonLdScripts(jsonLd)}
</head>
<body>
${header}
<main id="main" tabindex="-1">
${body.html}
</main>
${footer}
${consent}
</body>
</html>`;
  return replaceTokens(doc, ctx);
}
