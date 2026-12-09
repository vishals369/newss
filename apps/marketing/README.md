# www.spalonsoft.com (apps/marketing)

Static marketing site: hand-written semantic HTML5, modern CSS (cascade layers, nesting, container queries, `:has()`, OKLCH, `light-dark()`, `clamp()` type, cross-document view transitions) and a few small vanilla ES modules. No framework.

## Commands (run from this folder)

| Command | What it does |
|---|---|
| `bun run build` | Full build into `dist/` (pages, CSS, JS, images, OG images, sitemap, robots) |
| `bun run build:fast` | Same without Open Graph images |
| `bun build/build.ts --release` | Full build that **fails if any `data-placeholder` content remains**. Use this for production. |
| `bun run serve` | Serves `dist/` on http://localhost:4321 with the same headers as `.htaccess` |
| `bun run mocks` | Re-renders the illustrated UI mocks (`src/mocks/*.html`) to `src/images/*.png` after token or mock changes |
| `bun run e2e` | Playwright tests (builds and serves automatically) |

From the repo root: `bun run test` (Jest), `bun run typecheck`, `bun run lint`, `bun run check:forbidden`.

Chromium: the build (OG images, mocks) and Playwright use `CHROME_PATH`, else `/usr/bin/google-chrome`, else Playwright's own browser (`bunx playwright install chromium`).

## How it is built

- `src/pages/**/index.html`: hand-written pages. Each starts with a `<script type="application/json" data-page>` block (path, title, description, breadcrumbs, extra scripts).
- `build/templates/*.ts`: the 12 feature pages, 6 solution pages and blog articles are generated from `src/data/*.ts` through the same layout.
- `src/partials/*.html`: header, footer, consent banner, CTA band, placeholders. Pages pull them in with `<!-- @include name -->`.
- Directives such as `<!-- @faq home -->`, `<!-- @picture calendar eager -->`, `<!-- @lead-form demo -->` and `<!-- @plans -->` are expanded by `build/lib/components.ts`. FAQ directives also emit FAQPage JSON-LD.
- Design tokens come from `packages/ui` (`tokensToCss`) and are written to `src/css/generated/tokens.css` at build time, so the site and the apps share one source. Site CSS may only use `var(--ss-*)` tokens; a Jest test enforces it.
- CSS is bundled and minified by our own small bundler (`build/lib/css.ts`) because Bun's CSS bundler lowers `light-dark()` and logical properties into fallbacks. JS is bundled by `Bun.build` with code splitting. Every asset gets a content hash in its file name.
- Responsive images: `sharp` turns each mock PNG into AVIF, WebP and PNG at several widths for `<picture>`.
- OG images: one 1200×630 PNG per page at `/og/<page>.png`, rendered with Chromium and cached in `.cache/og`.
- Also generated: `sitemap.xml`, `robots.txt`, canonical and hreflang links, JSON-LD (Organization, WebSite, SoftwareApplication, Product with offers, FAQPage, BreadcrumbList, Article).

## Forms and the lead API

The demo (`/contact/`) and trial (`/start-trial/`) forms post to `https://api.spalonsoft.com/public/leads` (`apps/api/src/routes/public/leads.ts`).

- With JavaScript: client-side validation with an error summary, then a JSON `fetch`; success goes to `/contact/thanks/`.
- Without JavaScript: native validation and a normal form POST; the API answers with a 303 redirect.
- Bot protection: hidden honeypot field, a time trap (`startedAt`), and Redis rate limits per IP and per email on the API.
- The marketing consent box is unticked by default.

The API route needs Phase 1's `LeadSink` (lead row + `lead.created` outbox row → confirmation email) before it goes live. Until then the forms will show the "could not send" message.

## Cookie consent and analytics

Only the necessary `ss_consent` cookie is set until the visitor chooses. Analytics (`src/js/analytics.js`, currently a stub) is injected only after "Accept analytics". "Cookie settings" in the footer reopens the choice. Replace the stub with your analytics and add its origin to the CSP if it is external.

## Deploying to cPanel (public_html)

1. **Build on a machine with Bun 1.4.5** (your laptop or CI), not on the cPanel server:
   ```sh
   bun install --frozen-lockfile
   bun run test && bun run --cwd apps/marketing e2e
   bun --cwd apps/marketing build/build.ts --release
   ```
   `--release` stops if any placeholder is left (see `docs/marketing-content-checklist.md`).
2. **Check the output**: `apps/marketing/dist/` holds `index.html`, one folder per page, `404.html`, `assets/`, `og/`, `sitemap.xml`, `robots.txt`, `speculation-rules.json` and `.htaccess` (hidden file: make sure your tools copy dotfiles).
3. **Upload** the *contents* of `dist/` into the `public_html` of the `www.spalonsoft.com` document root:
   - Preferred, over SSH: `rsync -av --delete --exclude asset-manifest.json apps/marketing/dist/ USER@HOST:~/public_html/`
   - Without SSH: zip the contents of `dist/`, upload with cPanel **File Manager**, extract into `public_html`, and turn on **Settings → Show Hidden Files** to confirm `.htaccess` is there.
   - Keep older hashed assets for a day if you deploy without `--delete`, so open pages keep working; the next deploy with `--delete` clears them.
4. **Domains and SSL** in cPanel:
   - **Domains**: `www.spalonsoft.com` and `spalonsoft.com` both point at this document root (`.htaccess` redirects the apex to `www`).
   - **SSL/TLS Status**: run AutoSSL so both names have a valid certificate before you rely on the HSTS header. The HSTS header includes `preload`; submit to hstspreload.org only once every subdomain serves HTTPS.
   - **Zone Editor**: an `A` (or `CNAME`) record for `www`, and `api.spalonsoft.com` pointing at the API proxy.
5. **Apache modules**: the `.htaccess` needs `mod_rewrite`, `mod_headers`, `mod_expires` and `mod_deflate` (and uses `mod_brotli` if present). Most cPanel servers have them; ask your host or use **WHM → EasyApache 4** if headers are missing.
6. **Verify after upload**:
   ```sh
   curl -sI https://www.spalonsoft.com/ | grep -iE 'content-security|strict-transport|referrer|permissions|cache-control|content-encoding'
   curl -sI https://spalonsoft.com/pricing   # 301 → https://www.spalonsoft.com/pricing/
   curl -sI https://www.spalonsoft.com/nope/ # 404 with the branded page
   ```
   Then submit `https://www.spalonsoft.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools, and check a page in the Rich Results Test.
7. **Rollback**: keep the previous `dist/` zip; re-upload it the same way.

## Quality bar

- Lighthouse (mobile, local server): 100 for performance, accessibility, best practices and SEO on the home, pricing, feature, solution, contact, blog and global pages.
- Playwright: every page renders with no console errors, unique titles and descriptions, no broken internal links or anchors, axe WCAG 2.2 AA scan in light and dark mode on desktop and mobile, keyboard flows, forms (MSW), consent and pricing.
- Jest: tokens and contrast, lead contract, API route, build helpers, `.htaccess` headers, tokens-only CSS.
