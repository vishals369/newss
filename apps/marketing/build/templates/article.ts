import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { html, raw } from '../lib/html.ts';
import type { Page } from '../lib/types.ts';
import { ogPath } from '../lib/seo.ts';
import { posts } from '../../src/data/blog.ts';

/** Blog article template: metadata from src/data/blog.ts, body from src/content/blog/<slug>.html. */
export function articlePages(srcDir: string, origin: string): Page[] {
  return posts.map((p) => {
    const content = readFileSync(join(srcDir, 'content', 'blog', `${p.slug}.html`), 'utf8');
    const url = `/blog/${p.slug}/`;
    return {
      path: url,
      title: p.title,
      description: p.description,
      label: p.title,
      eyebrow: 'Blog',
      ogType: 'article',
      dateModified: p.dateModified,
      priority: 0.6,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog/' },
        { name: p.title, path: url },
      ],
      jsonLd: [
        {
          '@type': 'Article',
          headline: p.title,
          description: p.description,
          datePublished: p.datePublished,
          dateModified: p.dateModified,
          author: { '@type': 'Organization', name: p.author },
          publisher: { '@type': 'Organization', name: 'SpalonSoft', logo: { '@type': 'ImageObject', url: `${origin}/assets/brand/logo.svg` } },
          mainEntityOfPage: `${origin}${url}`,
          image: `${origin}${ogPath(url)}`,
        },
      ],
      body: html`
<article>
  <header class="hero hero--page"><div class="container container--narrow hero__inner"><div class="hero__copy">
    <!-- @breadcrumbs -->
    <p class="eyebrow">${p.tags.join(' · ')}</p>
    <h1>${p.title}</h1>
    <p class="article-meta">By ${p.author} · <time datetime="${p.datePublished}">${new Date(p.datePublished).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time> · ${p.readingMinutes} min read</p>
  </div></div></header>
  <div class="section"><div class="container container--narrow prose"${raw(p.sample ? ' data-placeholder="sample article: replace or keep after review"' : '')}>${raw(content)}</div></div>
</article>
<!-- @include cta-band -->`,
    };
  });
}
