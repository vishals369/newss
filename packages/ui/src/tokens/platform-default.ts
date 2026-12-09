import type { SpalonTokens } from './types.ts';

/**
 * Platform default tokens (layer 1 of B5: platform → tenant → branch → user).
 * The marketing site, emails and every PWA start from these values.
 * Brand owner: replace the base colours and font stacks here only.
 */
export const platformDefaultTokens: SpalonTokens = {
  colors: {
    primary: 'oklch(50% 0.15 335)',
    secondary: 'oklch(52% 0.08 195)',
    accent: 'oklch(74% 0.13 70)',
    neutral: 'oklch(52% 0.012 320)',
    success: 'oklch(55% 0.13 155)',
    warning: 'oklch(72% 0.15 70)',
    danger: 'oklch(55% 0.2 27)',
  },
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif',
  headingFontFamily:
    '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", "Noto Serif", Georgia, ui-serif, serif',
  monoFontFamily: 'ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace',
  fontSizes: { xs: 0.75, sm: 0.875, md: 1, lg: 1.125, xl: 1.25 },
  headingSizes: {
    display: { min: 2.25, max: 3.5 },
    h1: { min: 2, max: 3.25 },
    h2: { min: 1.6, max: 2.4 },
    h3: { min: 1.25, max: 1.5 },
    h4: { min: 1.0625, max: 1.125 },
  },
  lineHeights: { tight: 1.15, heading: 1.25, body: 1.6 },
  radius: { xs: 0.25, sm: 0.5, md: 0.75, lg: 1.25, xl: 2 },
  spacing: { xs: 0.5, sm: 0.75, md: 1, lg: 1.5, xl: 2.5, '2xl': 4, '3xl': 6 },
  shadows: {
    xs: '0 1px 2px oklch(20% 0.02 320 / 0.08)',
    sm: '0 1px 3px oklch(20% 0.02 320 / 0.1), 0 1px 2px oklch(20% 0.02 320 / 0.06)',
    md: '0 4px 12px oklch(20% 0.02 320 / 0.1), 0 2px 4px oklch(20% 0.02 320 / 0.06)',
    lg: '0 16px 40px oklch(20% 0.02 320 / 0.14), 0 4px 10px oklch(20% 0.02 320 / 0.06)',
    xl: '0 30px 80px oklch(20% 0.04 320 / 0.22)',
  },
  logo: '/assets/brand/logo.svg',
  favicon: '/assets/brand/favicon.svg',
  appIcon: '/assets/brand/app-icon.svg',
};
