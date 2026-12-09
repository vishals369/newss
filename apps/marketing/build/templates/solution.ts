import { html, raw } from '../lib/html.ts';
import type { Page } from '../lib/types.ts';
import { solutions } from '../../src/data/solutions.ts';
import { icon } from '../../src/data/icons.ts';

export function solutionPages(): Page[] {
  return solutions.map((s) => ({
    path: `/solutions/${s.slug}/`,
    title: s.title,
    description: s.description,
    label: s.name,
    eyebrow: 'Solutions',
    priority: 0.8,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' },
      { name: s.name, path: `/solutions/${s.slug}/` },
    ],
    body: html`
<section class="hero hero--page">
  <div class="container hero__inner">
    <div class="hero__copy">
      <!-- @breadcrumbs -->
      <p class="eyebrow">${s.name}</p>
      <h1>${s.headline}</h1>
      <p class="hero__lead">${s.intro}</p>
      <div class="cluster"><a class="btn btn--lg" href="/start-trial/">Start free trial</a><a class="btn btn--secondary btn--lg" href="/contact/">Book a demo</a></div>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="challenges">
  <div class="container">
    <div class="section-head"><h2 id="challenges">Problems we solve for ${s.name.toLowerCase()}</h2></div>
    <div class="grid">${s.challenges.map((c) =>
      raw(html`<article class="card"><span class="card__icon">${raw(icon(s.icon))}</span><h3>${c.title}</h3><p>${c.body}</p></article>`),
    )}</div>
  </div>
</section>
<section class="section section--tint" aria-labelledby="modules">
  <div class="container">
    <div class="section-head"><h2 id="modules">The modules ${s.name.toLowerCase()} use most</h2></div>
    <!-- @feature-cards ${s.features.join(' ')} -->
  </div>
</section>
<section class="section" aria-labelledby="proof">
  <div class="container">
    <div class="section-head"><h2 id="proof">From ${s.name.toLowerCase()} using SpalonSoft</h2></div>
    <!-- @include testimonial-placeholder -->
  </div>
</section>
<section class="section" aria-labelledby="faq-title">
  <div class="container">
    <div class="section-head is-center"><h2 id="faq-title">Questions</h2></div>
    <!-- @faq solution:${s.slug} -->
  </div>
</section>
<!-- @include cta-band -->`,
  }));
}
