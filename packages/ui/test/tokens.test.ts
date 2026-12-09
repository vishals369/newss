import { describe, expect, it } from '@jest/globals';
import {
  buildScales,
  contrastPairs,
  contrastRatio,
  platformDefaultTokens,
  resolveRef,
  semanticColors,
  tokensToCss,
} from '../src/tokens/index.ts';
import { inSrgbGamut, oklchToHex, parseOklch } from '../src/tokens/oklch.ts';

describe('design tokens', () => {
  const scales = buildScales(platformDefaultTokens);

  it('generates 10 in-gamut shades per colour role, light to dark', () => {
    for (const scale of Object.values(scales)) {
      expect(scale).toHaveLength(10);
      scale.forEach((shade) => expect(inSrgbGamut(shade)).toBe(true));
      for (let i = 1; i < scale.length; i += 1) expect(scale[i]?.l).toBeLessThan(scale[i - 1]?.l ?? 1);
    }
  });

  it.each(['light', 'dark'] as const)('meets WCAG 2.2 AA for every text/background pair in %s mode', (mode) => {
    const failures = contrastPairs
      .map((p) => ({ ...p, ratio: contrastRatio(resolveRef(semanticColors[p.fg][mode], scales), resolveRef(semanticColors[p.bg][mode], scales)) }))
      .filter((p) => p.ratio < p.min)
      .map((p) => `${p.fg} on ${p.bg}: ${p.ratio.toFixed(2)} < ${p.min}`);
    expect(failures).toEqual([]);
  });

  it('exports CSS custom properties with light-dark() and fluid type', () => {
    const css = tokensToCss(platformDefaultTokens);
    expect(css).toContain('@layer tokens');
    expect(css).toMatch(/--ss-color-bg: light-dark\(/);
    expect(css).toMatch(/--ss-font-size-h1: clamp\(/);
    expect(css).toContain('--ss-primary-9: oklch(');
  });

  it('converts OKLCH to hex for theme-color', () => {
    expect(oklchToHex(parseOklch('oklch(100% 0 0)'))).toBe('#ffffff');
    expect(oklchToHex(parseOklch('oklch(0% 0 0)'))).toBe('#000000');
  });
});
