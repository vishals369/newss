# Marketing site: content checklist

Everything below is placeholder or sample content that the owner must replace or confirm before launch. Placeholders on the page carry `data-placeholder="…"` and a dashed outline; `bun --cwd apps/marketing build/build.ts --release` fails until none remain. Nothing on the site invents customers, testimonials, logos, ratings or statistics.

## Business and legal identity
- [ ] Legal entity name: `apps/marketing/site.config.ts` → `organization.legalName` (shown in every footer and in Organization JSON-LD).
- [ ] Postal address (optional): `organization.address`.
- [ ] Social profiles for JSON-LD `sameAs`: `organization.sameAs`.
- [ ] Confirm the addresses `hello@`, `support@`, `security@` and `privacy@spalonsoft.com` exist and are monitored.
- [ ] Phone, WhatsApp and office address on `/contact/` (`src/pages/contact/index.html`), or delete that line.
- [ ] Brand: final logo, favicon and app icon in `src/static/assets/brand/`; base colours and fonts in `packages/ui/src/tokens/platform-default.ts` (then `bun run mocks` and rebuild; the token tests re-check contrast).

## Pricing and trial
- [ ] Replace `src/data/plans.json` with the real Phase 1 plan catalog export (names, per-currency prices in minor units, quotas, inclusions) and set `"placeholder": false`.
- [ ] Confirm the annual discount (`annualMonthsCharged`, currently 10 months for 12) and the "2 months free" badge.
- [ ] Trial length, what happens at the end, and whether a card is needed: home hero note, `/start-trial/`, and the home FAQ "Is there a free trial?" (`src/data/faq.ts`).
- [ ] Support hours and channels on `/pricing/`.
- [ ] Pricing FAQ answers (`src/data/faq.ts` → `pricingFaq`): overage billing, upgrades and downgrades, tax wording.
- [ ] "Single sign-on (planned)" in the Enterprise plan.

## Proof (add only real, permissioned content)
- [ ] Customer logos: `src/partials/logos-placeholder.html` (home).
- [ ] Testimonials: `src/partials/testimonial-placeholder.html` (home and each solution page). Real quotes with written permission.

## Product claims to confirm
- [ ] Launch countries table on `/global/` (country, tax, currency, language, payment provider).
- [ ] Integrations status badges in `src/data/integrations.ts` ("Available at launch" vs "Planned").
- [ ] Feature copy in `src/data/features.ts` and `src/data/solutions.ts` matches what ships in Phases 1 to 3.
- [ ] AI FAQ answer about whether client data is used for model training (`features.ts`, AI assistant).
- [ ] Medspa FAQ: HIPAA position (`solutions.ts`).
- [ ] Barbershop FAQ: chair-rental support (`solutions.ts`).
- [ ] Comparison table on the home page (`build/lib/components.ts` → `compareRows`): keep claims you can stand behind.

## Security page (`/security/`)
- [ ] Uptime target or SLA.
- [ ] Public status page URL.
- [ ] Hosting country and data centre.
- [ ] Certifications actually held (or remove the row).

## Company and help
- [ ] About page story and team (`src/pages/about/index.html`).
- [ ] Help centre: link topics to real articles and connect the search box to your help-centre tool, or remove the search form.

## Blog
- [ ] Review the sample article `src/content/blog/reduce-no-shows-checklist.html`; keep it (set `sample: false` in `src/data/blog.ts`) or replace it. Author name and dates.

## Legal (have counsel draft or review)
- [ ] Privacy policy, Terms of service, Data processing agreement, Cookie policy, Sub-processors (`src/pages/legal/*/index.html`). Each currently has headings and bracketed prompts only.
- [ ] Effective dates on each legal page.
- [ ] Sub-processor list with real vendors and data locations.
- [ ] Grievance officer / DPO details if required under the DPDP Act or GDPR.

## Analytics and tracking
- [ ] Choose analytics (self-hosted preferred) and replace `src/js/analytics.js`; if it loads from another origin, add that origin to the CSP in `src/static/.htaccess` and list its cookies in the cookie policy.

## Language versions
- [ ] Only English is published. To add a language, add it to `siteConfig.locales` and create translated pages; hreflang tags follow automatically.
