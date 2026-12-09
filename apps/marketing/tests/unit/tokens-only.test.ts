import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const CSS_DIR = join(__dirname, '..', '..', 'src', 'css');

function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (name === 'generated') return [];
    return statSync(full).isDirectory() ? cssFiles(full) : full.endsWith('.css') ? [full] : [];
  });
}

/** Master context rule 8: no hard-coded colours, font families or font sizes outside the tokens. */
describe('site CSS uses design tokens only', () => {
  const files = cssFiles(CSS_DIR);
  it.each(files.map((f) => [relative(CSS_DIR, f), f]))('%s', (_name, file) => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const problems: string[] = [];
    for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\((?!0% 0 0 \/)/g)) problems.push(`colour literal ${m[0]}`);
    for (const m of css.matchAll(/font-size:(?!\s*(?:var\(|inherit|100%|1em|0\.92em))[^;]+/g)) problems.push(m[0]);
    for (const m of css.matchAll(/font-family:(?!\s*(?:var\(|inherit))[^;]+/g)) problems.push(m[0]);
    expect(problems).toEqual([]);
  });
});
