import { describe, expect, it } from '@jest/globals';
import { esc, html, minifyHtml, raw } from '../../build/lib/html.ts';
import { parsePageSource } from '../../build/lib/frontmatter.ts';
import { minifyCss } from '../../build/lib/css.ts';

describe('html helpers', () => {
  it('escapes interpolated values but not raw()', () => {
    expect(html`<p>${'<b>&"'}</p>${raw('<i>ok</i>')}`).toBe('<p>&lt;b&gt;&amp;&quot;</p><i>ok</i>');
    expect(esc("it's")).toBe('it&#39;s');
  });

  it('minifies without touching inline spacing or preserved blocks', () => {
    const out = minifyHtml(`<div>\n  <p>Hello <a href="/">there</a> <strong>friend</strong></p>\n  <!-- note -->\n  <pre>  keep\n  me </pre>\n<script type="application/ld+json">{ "a": 1 }</script></div>`);
    expect(out).toBe('<div><p>Hello <a href="/">there</a> <strong>friend</strong></p><pre>  keep\n  me </pre><script type="application/ld+json">{ "a": 1 }</script></div>');
  });

  it('minifies CSS conservatively', () => {
    expect(minifyCss('/* c */\n.a :hover {\n  color: red;\n}\n')).toBe('.a :hover{color: red}');
  });
});

describe('page front matter', () => {
  it('parses metadata and body', () => {
    const { meta, body } = parsePageSource('<script type="application/json" data-page>{"path":"/x/","title":"X","description":"D"}</script>\n<h1>X</h1>', 'x.html');
    expect(meta.path).toBe('/x/');
    expect(body).toBe('<h1>X</h1>');
  });

  it('fails loudly when required metadata is missing', () => {
    expect(() => parsePageSource('<script type="application/json" data-page>{"path":"/x/"}</script>', 'x.html')).toThrow('title');
    expect(() => parsePageSource('<h1>No meta</h1>', 'x.html')).toThrow('missing');
  });
});
