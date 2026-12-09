import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Inlines `@import './x.css' [layer(name)]` recursively. We do our own bundling
 * because Bun's CSS bundler lowers modern features (light-dark(), logical
 * properties) into fallbacks; every browser we target supports them natively.
 */
export function bundleCss(entry: string, seen = new Set<string>()): string {
  if (seen.has(entry)) throw new Error(`Circular CSS import: ${entry}`);
  seen.add(entry);
  const source = readFileSync(entry, 'utf8');
  return source.replace(/@import\s+['"]([^'"]+)['"](?:\s+layer\(([\w-]+)\))?\s*;/g, (_m, rel: string, layer?: string) => {
    const inner = bundleCss(join(dirname(entry), rel), new Set(seen));
    return layer ? `@layer ${layer} {\n${inner}\n}` : inner;
  });
}

/** Conservative CSS minifier: comments and layout whitespace only, never selector semantics. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}
