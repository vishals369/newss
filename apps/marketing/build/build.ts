/**
 * SpalonSoft marketing build (Bun 1.4.5).
 *
 *   bun build/build.ts             full build into dist/
 *   bun build/build.ts --skip-og   skip Open Graph image rendering (faster local builds)
 *   bun build/build.ts --release   also fail if any data-placeholder content remains
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import {
  buildScales,
  oklchToHex,
  platformDefaultTokens,
  resolveRef,
  semanticColors,
  tokensToCss,
} from '@spalonsoft/ui/tokens';
import { siteConfig } from '../site.config.ts';
import { buildImages } from './images.ts';
import { buildOgImages } from './og.ts';
import { renderPage, type LayoutContext } from './lib/layout.ts';
import { parsePageSource } from './lib/frontmatter.ts';
import { minifyHtml } from './lib/html.ts';
import { bundleCss, minifyCss } from './lib/css.ts';
import { ogPath, robotsTxt, sitemapXml } from './lib/seo.ts';
import { globalJsonLd } from './lib/structured-data.ts';
import type { Page } from './lib/types.ts';
import { featurePages } from './templates/feature.ts';
import { solutionPages } from './templates/solution.ts';
import { articlePages } from './templates/article.ts';
import { logger } from './logger.ts';

const ROOT = join(import.meta.dir, '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const CACHE = join(ROOT, '.cache');
const args = new Set(process.argv.slice(2));

const hash10 = (data: string | Uint8Array): string => createHash('sha256').update(data).digest('hex').slice(0, 10);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** Writes the token CSS from packages/ui so the site and the apps share one source. */
export function writeTokensCss(): string {
  const css = tokensToCss(platformDefaultTokens);
  const target = join(SRC, 'css', 'generated', 'tokens.css');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, css);
  return css;
}

function themeColors(): { light: string; dark: string } {
  const scales = buildScales(platformDefaultTokens);
  return {
    light: oklchToHex(resolveRef(semanticColors.bg.light, scales)),
    dark: oklchToHex(resolveRef(semanticColors.bg.dark, scales)),
  };
}

function loadHandWrittenPages(): Page[] {
  const dir = join(SRC, 'pages');
  return walk(dir)
    .filter((f) => f.endsWith('.html'))
    .map((file) => {
      const { meta, body } = parsePageSource(readFileSync(file, 'utf8'), relative(ROOT, file));
      return { ...meta, body };
    });
}

async function bundleAssets(assetMap: Map<string, string>): Promise<void> {
  const css = minifyCss(bundleCss(join(SRC, 'css', 'site.css')));
  const cssFile = `/assets/css/site.${hash10(css)}.css`;
  mkdirSync(join(DIST, 'assets', 'css'), { recursive: true });
  writeFileSync(join(DIST, cssFile), css);
  assetMap.set('/assets/css/site.css', cssFile);

  const jsDir = join(SRC, 'js');
  const entries = ['main', 'forms', 'pricing', 'roi', 'tour', 'analytics'].map((n) => join(jsDir, `${n}.js`));
  const js = await Bun.build({
    entrypoints: entries,
    outdir: join(DIST, 'assets', 'js'),
    naming: { entry: '[name].[hash].[ext]', chunk: 'chunk.[hash].[ext]' },
    splitting: true,
    minify: true,
    target: 'browser',
    format: 'esm',
    define: {
      __SS_CONFIG__: JSON.stringify({
        apiOrigin: siteConfig.apiOrigin,
        leadsPath: siteConfig.leadsPath,
        analyticsSrc: siteConfig.analytics.src,
        consentCookie: siteConfig.consentCookie,
      }),
    },
  });
  if (!js.success) throw new AggregateError(js.logs, 'JS build failed');
  for (const out of js.outputs) {
    if (out.kind !== 'entry-point') continue;
    const file = out.path.split(sep).pop() ?? '';
    const name = file.split('.')[0] ?? '';
    assetMap.set(`/assets/js/${name}.js`, `/assets/js/${file}`);
  }
}

function copyStatic(assetMap: Map<string, string>): void {
  const staticDir = join(SRC, 'static');
  for (const file of walk(staticDir)) {
    const rel = `/${relative(staticDir, file).split(sep).join('/')}`;
    if (rel.startsWith('/assets/')) {
      const content = readFileSync(file);
      const dot = rel.lastIndexOf('.');
      const hashed = `${rel.slice(0, dot)}.${hash10(content)}${rel.slice(dot)}`;
      mkdirSync(dirname(join(DIST, hashed)), { recursive: true });
      writeFileSync(join(DIST, hashed), content);
      assetMap.set(rel, hashed);
      // Unhashed copy too, for stable URLs used in structured data and emails.
      writeFileSync(join(DIST, rel), content);
    } else {
      mkdirSync(dirname(join(DIST, rel)), { recursive: true });
      cpSync(file, join(DIST, rel));
    }
  }
}

function outputPath(page: Page): string {
  if (page.path === '/404') return join(DIST, '404.html');
  return join(DIST, ...page.path.split('/').filter(Boolean), 'index.html');
}

async function main(): Promise<void> {
  const started = performance.now();
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  const tokensCss = writeTokensCss();
  const assetMap = new Map<string, string>();
  copyStatic(assetMap);
  await bundleAssets(assetMap);
  const images = await buildImages(SRC, DIST, join(CACHE, 'img'));

  const pages: Page[] = [
    ...loadHandWrittenPages(),
    ...featurePages(),
    ...solutionPages(),
    ...articlePages(SRC, siteConfig.origin),
  ];
  const seen = new Set<string>();
  for (const p of pages) {
    if (seen.has(p.path)) throw new Error(`Duplicate page path ${p.path}`);
    seen.add(p.path);
  }

  const ctx: LayoutContext = {
    srcDir: SRC,
    images,
    apiOrigin: siteConfig.apiOrigin,
    leadsPath: siteConfig.leadsPath,
    themeColor: themeColors(),
    asset: (path) => {
      const mapped = assetMap.get(path);
      if (!mapped) throw new Error(`Unknown asset ${path}`);
      return mapped;
    },
    globals: {
      year: String(new Date().getUTCFullYear()),
      orgLegalName: siteConfig.organization.legalName,
      orgEmail: siteConfig.organization.email,
    },
    seo: {
      origin: siteConfig.origin,
      siteName: siteConfig.name,
      locales: siteConfig.locales,
      ogImage: (page) => ogPath(page.path === '/404' ? '/' : page.path),
    },
    globalJsonLd: (page) => globalJsonLd(page, siteConfig),
  };

  const placeholders: string[] = [];
  for (const page of pages) {
    const doc = minifyHtml(renderPage(page, ctx));
    for (const m of doc.matchAll(/data-placeholder="([^"]+)"/g)) placeholders.push(`${page.path}: ${m[1] ?? ''}`);
    const target = outputPath(page);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, doc);
  }

  const buildDate = new Date().toISOString().slice(0, 10);
  writeFileSync(join(DIST, 'sitemap.xml'), sitemapXml(siteConfig.origin, pages, buildDate));
  writeFileSync(join(DIST, 'robots.txt'), robotsTxt(siteConfig.origin, ['/contact/thanks/']));
  writeFileSync(join(DIST, 'asset-manifest.json'), JSON.stringify(Object.fromEntries(assetMap), null, 2));

  if (!args.has('--skip-og')) {
    const logo = readFileSync(join(SRC, 'static', 'assets', 'brand', 'logo.svg'), 'utf8');
    await buildOgImages(pages.filter((p) => p.path !== '/404'), DIST, join(CACHE, 'og'), tokensCss, logo);
  } else if (existsSync(join(CACHE, 'og'))) {
    logger.warn('Skipped OG images; social previews will 404 in this build');
  }

  const unique = [...new Set(placeholders)];
  logger.info({ pages: pages.length, placeholders: unique.length, ms: Math.round(performance.now() - started) }, 'Build complete');
  if (args.has('--release') && unique.length) {
    logger.error({ placeholders: unique }, 'Release build blocked: replace every placeholder (see docs/content-checklist.md)');
    process.exit(1);
  }
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    logger.error({ err: error }, 'Build failed');
    process.exit(1);
  });
}
