import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { launchChrome } from './chrome.ts';
import { esc } from './lib/html.ts';
import { ogPath } from './lib/seo.ts';
import type { Page } from './lib/types.ts';

function ogHtml(page: Page, tokensCss: string, logoSvg: string): string {
  const heading = page.label && page.path !== '/' ? page.title : 'Salon and spa software for every country';
  return `<!doctype html><html><head><meta charset="utf-8"><style>${tokensCss}
  html,body{margin:0;color-scheme:light}
  body{width:1200px;height:630px;display:grid;grid-template-rows:auto 1fr auto;padding:72px 80px;box-sizing:border-box;
    font-family:var(--ss-font-family);color:var(--ss-neutral-0);
    background:radial-gradient(700px 420px at 95% 0%, color-mix(in oklch, var(--ss-accent-4) 55%, transparent), transparent 70%),
    radial-gradient(600px 400px at 0% 100%, var(--ss-primary-6), transparent 70%), var(--ss-primary-9)}
  .brand{display:flex;align-items:center;gap:18px;font-family:var(--ss-font-family-heading);font-size:40px;font-weight:700}
  .brand svg{width:64px;height:64px}
  h1{font-family:var(--ss-font-family-heading);font-size:${heading.length > 60 ? 54 : 66}px;line-height:1.08;margin:0;align-self:center;max-width:1000px;letter-spacing:-0.01em}
  .eyebrow{font-size:24px;letter-spacing:.12em;text-transform:uppercase;color:var(--ss-accent-2);font-weight:700;margin-bottom:16px}
  footer{display:flex;justify-content:space-between;font-size:26px;color:var(--ss-primary-1)}
  </style></head><body><div class="brand">${logoSvg}<span>SpalonSoft</span></div>
  <div style="align-self:center"><div class="eyebrow">${esc(page.eyebrow ?? 'SpalonSoft')}</div><h1>${esc(heading)}</h1></div>
  <footer><span>www.spalonsoft.com</span><span>Start free trial · Book a demo</span></footer></body></html>`;
}

/** Renders a 1200×630 Open Graph PNG per page, cached by content hash. */
export async function buildOgImages(pages: Page[], outDir: string, cacheDir: string, tokensCss: string, logoSvg: string): Promise<void> {
  mkdirSync(cacheDir, { recursive: true });
  const todo = pages.map((page) => {
    const markup = ogHtml(page, tokensCss, logoSvg);
    const hash = createHash('sha256').update(markup).digest('hex').slice(0, 16);
    return { page, markup, cached: join(cacheDir, `${hash}.png`) };
  });
  const missing = todo.filter((t) => !existsSync(t.cached));
  if (missing.length) {
    const browser = await launchChrome();
    const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    const tab = await context.newPage();
    for (const item of missing) {
      await tab.setContent(item.markup, { waitUntil: 'load' });
      await tab.screenshot({ path: item.cached, type: 'png' });
    }
    await browser.close();
  }
  for (const item of todo) {
    const target = join(outDir, ogPath(item.page.path));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(item.cached, target);
  }
}
