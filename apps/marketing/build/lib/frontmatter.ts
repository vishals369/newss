import type { PageMeta } from './types.ts';

const META_RE = /^\s*<script type="application\/json" data-page>([\s\S]*?)<\/script>\s*/;

/** Splits a hand-written page into its JSON metadata block and body HTML. */
export function parsePageSource(source: string, file: string): { meta: PageMeta; body: string } {
  const match = META_RE.exec(source);
  if (!match?.[1]) throw new Error(`${file}: missing <script type="application/json" data-page> block at the top`);
  const parsed: unknown = JSON.parse(match[1]);
  if (typeof parsed !== 'object' || parsed === null) throw new Error(`${file}: page metadata must be an object`);
  const meta = parsed as Partial<PageMeta>;
  for (const key of ['path', 'title', 'description'] as const) {
    if (typeof meta[key] !== 'string' || meta[key] === '') throw new Error(`${file}: page metadata needs "${key}"`);
  }
  return { meta: meta as PageMeta, body: source.slice(match[0].length) };
}
