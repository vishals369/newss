/** HTML helpers with no runtime dependencies (used by the Bun build and by Jest). */

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch);
}

/** Tagged template that escapes interpolated strings; pass raw() for trusted HTML. */
export class Raw {
  constructor(readonly html: string) {}
  toString(): string {
    return this.html;
  }
}
export const raw = (html: string): Raw => new Raw(html);

type Interp = string | number | Raw | null | undefined | false | ReadonlyArray<string | Raw>;

export function html(strings: TemplateStringsArray, ...values: Interp[]): string {
  let out = strings[0] ?? '';
  values.forEach((value, i) => {
    out += render(value) + (strings[i + 1] ?? '');
  });
  return out;
}

function render(value: Interp): string {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof Raw) return value.html;
  if (Array.isArray(value)) return value.map((v) => (v instanceof Raw ? v.html : String(v))).join('');
  return esc(String(value));
}

const BLOCK_TAGS = new Set(
  (
    'html head body meta link title script style main header footer nav section article aside div p ul ol li dl dt dd ' +
    'h1 h2 h3 h4 h5 h6 table thead tbody tfoot tr th td form fieldset legend details summary dialog figure figcaption ' +
    'picture source blockquote hr br noscript template option select'
  ).split(' '),
);

const PRESERVE = /<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi;

/**
 * Conservative HTML minifier: drops comments, collapses whitespace, and removes
 * whitespace next to block-level tags only, so inline spacing is preserved.
 */
export function minifyHtml(input: string): string {
  const preserved: string[] = [];
  let doc = input.replace(PRESERVE, (match) => {
    preserved.push(match);
    return `<ss-keep-${preserved.length - 1}>`;
  });
  doc = doc.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  doc = doc.replace(/\s+/g, ' ');
  doc = doc.replace(/\s*(<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>)\s*/g, (full, tag: string, name: string) =>
    BLOCK_TAGS.has(name.toLowerCase()) || name.startsWith('ss-keep-') ? tag : full,
  );
  doc = doc.replace(/<ss-keep-(\d+)>/g, (_, i: string) => preserved[Number(i)] ?? '');
  return doc.trim();
}

/** URL-safe slug for ids and anchors. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
