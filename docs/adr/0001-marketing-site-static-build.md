# ADR 0001: Static marketing site built with a small Bun script

- Status: accepted
- Date: 2026-12-09

## Context

www.spalonsoft.com must be fast (Lighthouse 95+ on mobile), accessible (WCAG 2.2 AA), deployable to cPanel `public_html`, and share design tokens with the React apps. The brief asks for hand-written HTML, modern CSS and minimal vanilla JS, with no framework.

## Decision

1. Pages are hand-written HTML files with a JSON metadata block. Repetitive pages (12 features, 6 solutions, blog articles) are generated from typed data through the same layout so copy lives in one place.
2. A Bun script (`apps/marketing/build/build.ts`) does partials, directives, minification, content hashing, sitemap, robots, JSON-LD, responsive images (sharp) and OG images (Chromium via Playwright).
3. CSS is bundled by our own ~30-line bundler, not `Bun.build`, because Bun 1.4.5's CSS bundler rewrites `light-dark()` and logical properties into fallbacks and offers no browser-target setting. All targeted browsers support these natively.
4. Design tokens live in `packages/ui/src/tokens` as one object; `tokensToCss()` emits OKLCH scales and semantic `light-dark()` colours. Contrast for every text/background pair is checked in Jest. Phase 1's Mantine theme factory consumes the same object.
5. Product imagery is illustrated UI (HTML mocks rendered to PNG), labelled as illustrative with sample data, until real screenshots exist.
6. Speculation rules are delivered with the `Speculation-Rules` HTTP header so the CSP can stay `script-src 'self'` with no inline scripts.
7. Leads post to a Fastify route with the Zod contract in `packages/contracts`; storage is behind a `LeadSink` interface implemented in Phase 1.

## Consequences

- No runtime on the web host; deploy is a file copy. `.htaccess` carries headers, caching, compression and clean URLs.
- New dependencies outside the pinned list: `sharp` (images), `@axe-core/playwright` (a11y tests), `eslint` + `typescript-eslint`, `@swc/jest` (TS transform for Jest), `@types/*`. None are on the forbidden list.
- Playwright tests and OG rendering need Chromium; `CHROME_PATH` lets CI use a system Chrome.
