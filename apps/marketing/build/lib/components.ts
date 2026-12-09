import { esc, html, raw } from './html.ts';
import { faqPage } from './seo.ts';
import type { JsonLd } from './types.ts';
import { features, featureBySlug, type Faq } from '../../src/data/features.ts';
import { solutions } from '../../src/data/solutions.ts';
import { homeFaq, pricingFaq } from '../../src/data/faq.ts';
import { icon, type IconName } from '../../src/data/icons.ts';
import { mocks, type MockName } from '../../src/data/mocks.ts';
import { integrations } from '../../src/data/integrations.ts';
import { posts } from '../../src/data/blog.ts';
import { countryOptions } from '../../src/data/countries.ts';
import plansData from '../../src/data/plans.json' with { type: 'json' };

export interface ImageVariant {
  width: number;
  url: string;
}
export interface ImageEntry {
  width: number;
  height: number;
  avif: ImageVariant[];
  webp: ImageVariant[];
  png: ImageVariant[];
}
export type ImageManifest = Partial<Record<MockName, ImageEntry>>;

export interface RenderContext {
  images: ImageManifest;
  apiOrigin: string;
  leadsPath: string;
}

export interface Rendered {
  html: string;
  jsonLd?: JsonLd[];
}

type Directive = (args: string[], ctx: RenderContext) => Rendered;

const h = (markup: string): Rendered => ({ html: markup });

function faqSet(name: string): Faq[] {
  if (name === 'home') return homeFaq;
  if (name === 'pricing') return pricingFaq;
  const [kind, slug] = name.split(':');
  if (kind === 'feature' && slug) return featureBySlug(slug).faq;
  if (kind === 'solution' && slug) {
    const s = solutions.find((x) => x.slug === slug);
    if (s) return s.faq;
  }
  throw new Error(`Unknown FAQ set: ${name}`);
}

export function renderFaq(faqs: Faq[], group: string): string {
  return html`<div class="faq">${faqs.map((f) =>
    raw(html`<details name="${group}"${raw(f.placeholder ? ` data-placeholder="${esc(f.placeholder)}"` : '')}><summary>${f.q}</summary><div class="faq__answer"><p>${f.a}</p></div></details>`),
  )}</div>`;
}

export function picture(name: MockName, ctx: RenderContext, opts: { eager?: boolean; sizes?: string } = {}): string {
  const entry = ctx.images[name];
  const meta = mocks[name];
  if (!entry) throw new Error(`Image "${name}" missing: run \`bun run mocks\` then build again`);
  const sizes = opts.sizes ?? (meta.phone ? '(min-width: 64rem) 22rem, 80vw' : '(min-width: 76rem) 40rem, (min-width: 64rem) 52vw, 92vw');
  const srcset = (list: ImageVariant[]): string => list.map((v) => `${v.url} ${v.width}w`).join(', ');
  const fallback = entry.png[Math.min(1, entry.png.length - 1)] ?? entry.png[0];
  if (!fallback) throw new Error(`Image "${name}" has no PNG fallback`);
  const loading = opts.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<figure class="ui-frame${meta.phone ? ' ui-frame--phone' : ''}"><picture>` +
    `<source type="image/avif" srcset="${srcset(entry.avif)}" sizes="${sizes}">` +
    `<source type="image/webp" srcset="${srcset(entry.webp)}" sizes="${sizes}">` +
    `<img src="${fallback.url}" srcset="${srcset(entry.png)}" sizes="${sizes}" width="${entry.width}" height="${entry.height}" alt="${esc(meta.alt)}" ${loading}>` +
    `</picture><figcaption>Illustrative product UI with sample data.</figcaption></figure>`;
}

function featureCard(slug: string): string {
  const f = featureBySlug(slug);
  return html`<a class="card card--link" href="/features/${f.slug}/"><span class="card__icon">${raw(icon(f.icon))}</span><h3>${f.name}</h3><p>${f.summary}</p><span class="card__more" aria-hidden="true">Learn more →</span></a>`;
}

function megaList(items: { href: string; name: string; summary: string }[]): string {
  return html`<ul class="mega__grid">${items.map((i) =>
    raw(html`<li><a class="mega__link" href="${i.href}"><strong>${i.name}</strong><span>${i.summary}</span></a></li>`),
  )}</ul>`;
}

const resources = [
  { href: '/blog/', name: 'Blog', summary: 'Guides for running a better salon or spa.' },
  { href: '/help/', name: 'Help centre', summary: 'Answers, setup guides and support.' },
  { href: '/integrations/', name: 'Integrations', summary: 'Payments, messaging and accounting connections.' },
  { href: '/about/', name: 'About', summary: 'Who we are and why we build SpalonSoft.' },
];

function money(minor: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: minor % 100 === 0 ? 0 : 2 }).format(minor / 100);
}

function plans(): Rendered {
  const base = plansData.currencies[0];
  if (!base) throw new Error('plans.json needs at least one currency');
  const months = plansData.annualMonthsCharged;
  const cards = plansData.plans.map((p) => {
    const minor = (p.prices as Record<string, number>)[base.code] ?? 0;
    const annualPerMonth = Math.round((minor * months) / 12);
    return html`<article class="plan${raw(p.featured ? ' is-featured' : '')}" data-plan="${p.code}">
      <div class="stack">${raw(p.featured ? '<span class="badge badge--brand">Most popular</span>' : '')}<h3>${p.name}</h3><p class="text-muted">${p.tagline}</p></div>
      <div class="plan__price price-monthly"><span class="plan__amount" data-price="${p.code}" data-interval="monthly">${money(minor, base.code, base.locale)}</span><span class="plan__unit">${p.unit}, billed monthly</span></div>
      <div class="plan__price price-annual"><span class="plan__amount" data-price="${p.code}" data-interval="annual">${money(annualPerMonth, base.code, base.locale)}</span><span class="plan__unit">${p.unit}, billed annually</span></div>
      <ul class="checklist">${p.includes.map((i) => raw(html`<li>${i}</li>`))}</ul>
      <a class="btn${raw(p.featured ? '' : ' btn--secondary')} btn--block" href="/start-trial/?plan=${p.code}">Start free trial</a>
    </article>`;
  });
  const ent = plansData.enterprise;
  cards.push(html`<article class="plan" data-plan="enterprise"><div class="stack"><h3>${ent.name}</h3><p class="text-muted">${ent.tagline}</p></div>
    <div class="plan__price"><span class="plan__amount">Custom</span><span class="plan__unit">Talk to us about volume pricing</span></div>
    <ul class="checklist">${ent.includes.map((i) => raw(html`<li>${i}</li>`))}</ul>
    <a class="btn btn--secondary btn--block" href="/contact/?topic=enterprise">Book a demo</a></article>`);
  const options = plansData.currencies.map((c) => raw(`<option value="${c.code}">${c.code}</option>`));
  const placeholderAttr = plansData.placeholder ? raw(' data-placeholder="sample prices from plans.json"') : '';
  return h(html`<div class="pricing">
    <div class="pricing-controls">
      <fieldset class="segmented"><legend>Billing period</legend>
        <label><input type="radio" name="billing" id="billing-monthly" value="monthly" checked> Monthly</label>
        <label><input type="radio" name="billing" id="billing-annual" value="annual"> Annual <span class="badge">2 months free</span></label>
      </fieldset>
      <label class="currency-picker"><span>Currency</span><select id="currency" name="currency" data-default="${base.code}">${options}</select></label>
    </div>
    <div class="plans"${placeholderAttr}>${cards.map((c) => raw(c))}</div>
    <p class="pricing-note" id="pricing-note">Prices exclude taxes. Shown in <span data-currency-label>${base.code}</span>; <span data-currency-reason>choose your currency above</span>.</p>
  </div>`);
}

function leadForm(kind: string, ctx: RenderContext): string {
  const isDemo = kind === 'demo';
  const countries = countryOptions().map((c) => raw(`<option value="${c.code}">${esc(c.name)}</option>`));
  const id = (n: string): string => `${kind}-${n}`;
  return html`<form class="form" id="${kind}-form" data-lead-form="${kind}" method="post" action="${ctx.apiOrigin}${ctx.leadsPath}" accept-charset="utf-8">
    <div class="form-status" role="status" aria-live="polite" tabindex="-1"></div>
    <input type="hidden" name="intent" value="${kind}">
    <input type="hidden" name="startedAt" value="">
    <input type="hidden" name="page" value="">
    <input type="hidden" name="plan" value="">
    <div class="hp" aria-hidden="true"><label for="${id('website')}">Leave this field empty</label><input type="text" id="${id('website')}" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="form__row">
      <div class="field"><label for="${id('name')}">Your name</label><input id="${id('name')}" name="name" autocomplete="name" required minlength="2" maxlength="120" aria-describedby="${id('name')}-error"><p class="error" id="${id('name')}-error"></p></div>
      <div class="field"><label for="${id('email')}">Work email</label><input id="${id('email')}" name="email" type="email" autocomplete="email" required maxlength="254" aria-describedby="${id('email')}-error"><p class="error" id="${id('email')}-error"></p></div>
    </div>
    <div class="form__row">
      <div class="field"><label for="${id('phone')}">Phone <span class="optional">(optional)</span></label><input id="${id('phone')}" name="phone" type="tel" autocomplete="tel" maxlength="32" pattern="[+0-9()\\-\\s.]{6,32}" aria-describedby="${id('phone')}-hint ${id('phone')}-error"><p class="hint" id="${id('phone')}-hint">Include your country code, for example +91.</p><p class="error" id="${id('phone')}-error"></p></div>
      <div class="field"><label for="${id('business')}">Business name</label><input id="${id('business')}" name="businessName" autocomplete="organization" required minlength="2" maxlength="160" aria-describedby="${id('business')}-error"><p class="error" id="${id('business')}-error"></p></div>
    </div>
    <div class="form__row">
      <div class="field"><label for="${id('country')}">Country</label><select id="${id('country')}" name="country" required autocomplete="country" aria-describedby="${id('country')}-error"><option value="">Choose your country</option>${countries}</select><p class="error" id="${id('country')}-error"></p></div>
      <div class="field"><label for="${id('branches')}">Number of branches</label><select id="${id('branches')}" name="branches" required aria-describedby="${id('branches')}-error"><option value="">Choose</option><option value="1">1</option><option value="2-5">2 to 5</option><option value="6-20">6 to 20</option><option value="21+">21 or more</option></select><p class="error" id="${id('branches')}-error"></p></div>
    </div>
    ${raw(isDemo
      ? html`<div class="field"><label for="${id('message')}">What would you like to see? <span class="optional">(optional)</span></label><textarea id="${id('message')}" name="message" maxlength="2000"></textarea></div>`
      : html`<div class="field"><label for="${id('staff')}">Number of staff <span class="optional">(optional)</span></label><input id="${id('staff')}" name="staffCount" type="number" inputmode="numeric" min="1" max="100000" aria-describedby="${id('staff')}-error"><p class="error" id="${id('staff')}-error"></p></div>`)}
    <label class="check"><input type="checkbox" name="marketingConsent" value="true" id="${id('consent')}"><span>Send me product news and tips by email. You can unsubscribe at any time.</span></label>
    <p class="small text-muted">We use your details to ${isDemo ? 'arrange your demo' : 'set up your trial'} and reply to you. See our <a href="/legal/privacy/">privacy policy</a>.</p>
    <button class="btn btn--lg" type="submit">${isDemo ? 'Book my demo' : 'Start my free trial'}</button>
  </form>`;
}

const compareRows: [string, string, string][] = [
  ['Daily guidance', 'Action Board ranks what to do today, with the money each action is worth', 'Reports you have to read and interpret yourself'],
  ['Client booking', 'Your own branded app on your domain, installable without an app store', 'A shared marketplace listing or a generic booking page'],
  ['Countries and tax', 'Taxes, currencies, languages and payment providers configured per country', 'Built for one country, with workarounds elsewhere'],
  ['Multi-branch', 'Regions, branch overrides, transfers and franchise royalties built in', 'Separate accounts per location, or add-ons'],
  ['Data protection', 'Database-level isolation, field encryption and a full audit trail', 'Varies, and is often not documented'],
  ['Brand', 'Your colours, fonts and logo across the booking app, emails and receipts', 'The vendor’s brand on your client experience'],
];

function compare(): string {
  return html`<div class="table-wrap"><table class="compare"><caption class="visually-hidden">SpalonSoft compared with typical salon software</caption>
    <thead><tr><th scope="col"><span class="visually-hidden">Area</span></th><th scope="col">SpalonSoft</th><th scope="col">Typical salon software</th></tr></thead>
    <tbody>${compareRows.map(([area, ours, theirs]) =>
      raw(html`<tr><th scope="row">${area}</th><td data-label="SpalonSoft">${ours}</td><td data-label="Typical salon software">${theirs}</td></tr>`),
    )}</tbody></table></div>`;
}

const tourSlides: { id: string; feature: string; mock: MockName; points: string[] }[] = [
  { id: 'calendar', feature: 'appointments-calendar', mock: 'calendar', points: ['Staff, rooms and equipment in one booking', 'Processing time and buffers in the slot maths', 'Deposits and no-show protection'] },
  { id: 'checkout', feature: 'point-of-sale-payments', mock: 'pos', points: ['Services, retail, packages and gift cards on one ticket', 'Split payments and tips', 'Tax-compliant invoices for your country'] },
  { id: 'board', feature: 'action-board', mock: 'board', points: ['A ranked list of what to do today', 'Estimated money impact for each action', 'One-click follow-through'] },
  { id: 'booking', feature: 'client-booking-app', mock: 'booking', points: ['Your brand and your domain', 'Installable, no app store', 'Memberships, packages and loyalty in the app'] },
];

function featureTour(ctx: RenderContext): string {
  const tabs = tourSlides.map((s, i) => {
    const f = featureBySlug(s.feature);
    return raw(html`<li role="presentation"><button type="button" role="tab" id="tab-${s.id}" aria-controls="panel-${s.id}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">${f.name}</button></li>`);
  });
  const panels = tourSlides.map((s) => {
    const f = featureBySlug(s.feature);
    return raw(html`<div class="tour-panel" role="tabpanel" id="panel-${s.id}" aria-labelledby="tab-${s.id}">
      <div class="stack"><h3>${f.headline}</h3><p class="text-muted">${f.intro}</p><ul class="checklist">${s.points.map((p) => raw(html`<li>${p}</li>`))}</ul><p><a href="/features/${f.slug}/">Explore ${f.name.toLowerCase()} →</a></p></div>
      ${raw(picture(s.mock, ctx))}
    </div>`);
  });
  return html`<div class="feature-tour" data-tour><ul class="tour-tabs" role="tablist" aria-label="Product tour">${tabs}</ul>${panels}</div>`;
}

function roi(): string {
  return html`<form class="roi" data-roi aria-labelledby="roi-title" novalidate>
    <div class="roi__inputs">
      <h3 id="roi-title">Estimate revenue you could recover from no-shows</h3>
      <div class="field"><label for="roi-staff">Service staff</label><input id="roi-staff" name="staff" type="number" inputmode="numeric" min="1" max="5000" value="6"></div>
      <div class="field"><label for="roi-appts">Appointments per staff member per week</label><input id="roi-appts" name="appointments" type="number" inputmode="numeric" min="1" max="200" value="25"></div>
      <div class="field"><label for="roi-ticket">Average ticket (<span data-roi-currency>INR</span>)</label><input id="roi-ticket" name="ticket" type="number" inputmode="decimal" min="0" step="any" value="1500"></div>
      <div class="field"><label for="roi-noshow">No-show and late-cancellation rate: <output id="roi-noshow-out" for="roi-noshow">8</output>%</label><input id="roi-noshow" name="noShowRate" type="range" min="0" max="40" step="1" value="8"></div>
      <div class="field"><label for="roi-recovery">Share you expect to recover: <output id="roi-recovery-out" for="roi-recovery">30</output>%</label><input id="roi-recovery" name="recoveryRate" type="range" min="0" max="100" step="5" value="30" aria-describedby="roi-recovery-hint"><p class="hint" id="roi-recovery-hint">Your own assumption, from reminders, deposits, waitlist fills and fees. We don’t promise a particular rate.</p></div>
    </div>
    <div class="roi__result" aria-live="polite">
      <p>Estimated recovered revenue per year</p>
      <p class="roi__figure" data-roi-annual>–</p>
      <p class="text-muted">That is <strong data-roi-monthly>–</strong> a month, out of <strong data-roi-lost>–</strong> a month lost to no-shows today.</p>
      <p class="small text-muted">Estimate only: staff × appointments per week × 52 ÷ 12 × no-show rate × average ticket × share recovered.</p>
      <noscript><p class="small">Turn on JavaScript to use the calculator.</p></noscript>
    </div>
  </form>`;
}

function integrationsTable(): string {
  const cats = [...new Set(integrations.map((i) => i.category))];
  return cats
    .map((cat) => html`<h2 class="mt-xl">${cat}</h2><div class="grid grid--wide mt-lg">${integrations
      .filter((i) => i.category === cat)
      .map((i) => raw(html`<article class="card"><h3>${i.name}</h3><p>${i.description}</p><p><span class="badge${raw(i.status === 'launch' ? ' badge--brand' : '')}">${i.status === 'launch' ? 'Available at launch' : 'Planned'}</span></p></article>`))}</div>`)
    .join('');
}

function blogList(): string {
  return html`<div class="grid grid--wide">${posts.map((p) =>
    raw(html`<article class="card"${raw(p.sample ? ' data-placeholder="sample article"' : '')}><p class="article-meta"><time datetime="${p.datePublished}">${new Date(p.datePublished).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time> · ${p.readingMinutes} min read</p><h2 class="h3"><a href="/blog/${p.slug}/">${p.title}</a></h2><p>${p.description}</p></article>`),
  )}</div>`;
}

export const directives: Record<string, Directive> = {
  'mega-features': () => h(megaList(features.map((f) => ({ href: `/features/${f.slug}/`, name: f.name, summary: f.summary })))),
  'mega-solutions': () => h(megaList(solutions.map((s) => ({ href: `/solutions/${s.slug}/`, name: s.name, summary: s.summary })))),
  'mega-resources': () => h(megaList(resources)),
  'mobile-nav': () =>
    h(html`<ul>
      <li><details name="mobile-nav"><summary>Features</summary><ul>${[{ slug: '', name: 'All features' }, ...features].map((f) => raw(html`<li><a href="/features/${f.slug ? `${f.slug}/` : ''}">${f.name}</a></li>`))}</ul></details></li>
      <li><details name="mobile-nav"><summary>Solutions</summary><ul>${[{ slug: '', name: 'All solutions' }, ...solutions].map((s) => raw(html`<li><a href="/solutions/${s.slug ? `${s.slug}/` : ''}">${s.name}</a></li>`))}</ul></details></li>
      <li><a class="nav-link" href="/pricing/">Pricing</a></li>
      <li><a class="nav-link" href="/global/">Global</a></li>
      <li><a class="nav-link" href="/security/">Security &amp; compliance</a></li>
      ${resources.map((r) => raw(html`<li><a class="nav-link" href="${r.href}">${r.name}</a></li>`))}
    </ul>`),
  'footer-solutions': () => h(html`<ul>${solutions.map((s) => raw(html`<li><a href="/solutions/${s.slug}/">${s.name}</a></li>`))}</ul>`),
  'feature-cards': (args) => h(html`<div class="grid">${(args.length ? args : features.map((f) => f.slug)).map((s) => raw(featureCard(s)))}</div>`),
  'solution-cards': () =>
    h(html`<div class="grid">${solutions.map((s) => raw(html`<a class="card card--link" href="/solutions/${s.slug}/"><span class="card__icon">${raw(icon(s.icon))}</span><h3>${s.name}</h3><p>${s.summary}</p><span class="card__more" aria-hidden="true">Learn more →</span></a>`))}</div>`),
  picture: ([name, mode], ctx) => {
    if (!name || !(name in mocks)) throw new Error(`@picture needs a mock name, got ${name ?? 'nothing'}`);
    return h(picture(name as MockName, ctx, { eager: mode === 'eager' }));
  },
  faq: ([set]) => {
    const faqs = faqSet(set ?? 'home');
    return { html: renderFaq(faqs, `faq-${set ?? 'home'}`), jsonLd: [faqPage(faqs)] };
  },
  'lead-form': ([kind], ctx) => h(leadForm(kind === 'trial' ? 'trial' : 'demo', ctx)),
  plans: () => plans(),
  compare: () => h(compare()),
  'feature-tour': (_a, ctx) => h(featureTour(ctx)),
  roi: () => h(roi()),
  integrations: () => h(integrationsTable()),
  'blog-list': () => h(blogList()),
  icon: ([name]) => h(icon((name ?? 'spark') as IconName)),
};

const DIRECTIVE_RE = /<!--\s*@([a-z-]+)((?:\s+[^\s>]+)*)\s*-->/g;

/** Expands `<!-- @name args -->` directives. Unknown directives fail the build. */
export function expandDirectives(input: string, ctx: RenderContext): Rendered {
  const jsonLd: JsonLd[] = [];
  const out = input.replace(DIRECTIVE_RE, (_m, name: string, rawArgs: string) => {
    const fn = directives[name];
    if (!fn) throw new Error(`Unknown directive @${name}`);
    const result = fn(rawArgs.trim().split(/\s+/).filter(Boolean), ctx);
    if (result.jsonLd) jsonLd.push(...result.jsonLd);
    return result.html;
  });
  return { html: out, jsonLd };
}
