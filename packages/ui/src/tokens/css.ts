import { formatOklch } from './oklch.ts';
import { buildScales, resolveRef, semanticColors, type ColorRef, type Scales } from './semantic.ts';
import type { SpalonTokens } from './types.ts';

const MIN_VW = 22.5; // rem (360px)
const MAX_VW = 80; // rem (1280px)
const rem = (n: number): string => `${Number(n.toFixed(4))}rem`;

/** clamp() that grows linearly from `min` at 360px to `max` at 1280px. */
export function fluid(min: number, max: number): string {
  const slope = (max - min) / (MAX_VW - MIN_VW);
  const intercept = min - slope * MIN_VW;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${Number((slope * 100).toFixed(4))}vw, ${rem(max)})`;
}

function refToCss(ref: ColorRef, scales: Scales): string {
  if ('role' in ref) return `var(--ss-${ref.role}-${ref.shade})`;
  return formatOklch(resolveRef(ref, scales));
}

/**
 * Renders the tokens as CSS custom properties inside `@layer tokens`.
 * Used by the marketing build and by packages/ui for the PWAs, so every
 * surface shares the exact same values.
 */
export function tokensToCss(tokens: SpalonTokens): string {
  const scales = buildScales(tokens);
  const lines: string[] = [];
  for (const [role, scale] of Object.entries(scales)) {
    scale.forEach((shade, i) => lines.push(`--ss-${role}-${i}: ${formatOklch(shade)};`));
  }
  for (const [name, { light, dark }] of Object.entries(semanticColors)) {
    lines.push(`--ss-color-${name}: light-dark(${refToCss(light, scales)}, ${refToCss(dark, scales)});`);
  }
  lines.push(`--ss-font-family: ${tokens.fontFamily};`);
  lines.push(`--ss-font-family-heading: ${tokens.headingFontFamily};`);
  lines.push(`--ss-font-family-mono: ${tokens.monoFontFamily};`);
  for (const [k, v] of Object.entries(tokens.fontSizes)) lines.push(`--ss-font-size-${k}: ${rem(v)};`);
  for (const [k, v] of Object.entries(tokens.headingSizes)) lines.push(`--ss-font-size-${k}: ${fluid(v.min, v.max)};`);
  for (const [k, v] of Object.entries(tokens.lineHeights)) lines.push(`--ss-line-height-${k}: ${v};`);
  for (const [k, v] of Object.entries(tokens.radius)) lines.push(`--ss-radius-${k}: ${rem(v)};`);
  for (const [k, v] of Object.entries(tokens.spacing)) lines.push(`--ss-space-${k}: ${rem(v)};`);
  for (const [k, v] of Object.entries(tokens.shadows)) lines.push(`--ss-shadow-${k}: ${v};`);

  const body = lines.map((l) => `    ${l}`).join('\n');
  return `/* Generated from packages/ui tokens. Do not edit by hand. */
@layer tokens {
  :root {
    color-scheme: light dark;
${body}
  }
  :root[data-theme='light'] { color-scheme: light; }
  :root[data-theme='dark'] { color-scheme: dark; }
  @media (prefers-contrast: more) {
    :root {
      --ss-color-text-muted: var(--ss-color-text);
      --ss-color-border: var(--ss-color-border-strong);
    }
  }
}
`;
}
