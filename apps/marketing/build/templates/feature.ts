import { html, raw } from '../lib/html.ts';
import type { Page } from '../lib/types.ts';
import { features, featureBySlug, type Feature } from '../../src/data/features.ts';
import { icon } from '../../src/data/icons.ts';

function featurePage(f: Feature): Page {
  const body = html`
<section class="hero hero--page has-media">
  <div class="container hero__inner">
    <div class="hero__copy">
      <!-- @breadcrumbs -->
      <p class="eyebrow">${f.name}</p>
      <h1>${f.headline}</h1>
      <p class="hero__lead">${f.intro}</p>
      <div class="cluster"><a class="btn btn--lg" href="/start-trial/">Start free trial</a><a class="btn btn--secondary btn--lg" href="/contact/">Book a demo</a></div>
    </div>
    <!-- @picture ${f.mock} eager -->
  </div>
</section>
<section class="section" aria-labelledby="capabilities">
  <div class="container">
    <div class="section-head"><h2 id="capabilities">What you get</h2></div>
    <div class="grid grid--wide">${f.groups.map((g) =>
      raw(html`<article class="card"><span class="card__icon">${raw(icon(f.icon))}</span><h3>${g.title}</h3><ul>${g.items.map((i) => raw(html`<li>${i}</li>`))}</ul></article>`),
    )}</div>
  </div>
</section>
<section class="section section--tint" aria-labelledby="faq-title">
  <div class="container">
    <div class="section-head is-center"><h2 id="faq-title">Questions about ${f.name.toLowerCase()}</h2></div>
    <!-- @faq feature:${f.slug} -->
  </div>
</section>
<section class="section" aria-labelledby="related-title">
  <div class="container">
    <div class="section-head"><h2 id="related-title">Works hand in hand with</h2></div>
    <!-- @feature-cards ${f.related.join(' ')} -->
  </div>
</section>
<!-- @include cta-band -->`;
  return {
    path: `/features/${f.slug}/`,
    title: f.title,
    description: f.description,
    label: f.name,
    eyebrow: 'Features',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Features', path: '/features/' },
      { name: f.name, path: `/features/${f.slug}/` },
    ],
    priority: 0.8,
    body,
  };
}

export function featurePages(): Page[] {
  return features.map((f) => featurePage(featureBySlug(f.slug)));
}
