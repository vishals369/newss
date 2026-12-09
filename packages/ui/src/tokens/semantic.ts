import { generateScale, type ShadeScale } from './scale.ts';
import { parseOklch, type Oklch } from './oklch.ts';
import type { ColorRole, SpalonTokens } from './types.ts';

export type Scales = Record<ColorRole, ShadeScale>;
type Shade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
/** A semantic colour is a shade of a role scale, or a lightness on the neutral hue. */
export type ColorRef = { role: ColorRole; shade: Shade } | { neutralL: number };

export interface SemanticColor {
  light: ColorRef;
  dark: ColorRef;
}

export const semanticColors = {
  bg: { light: { neutralL: 0.985 }, dark: { neutralL: 0.17 } },
  surface: { light: { neutralL: 1 }, dark: { neutralL: 0.215 } },
  'surface-2': { light: { role: 'neutral', shade: 1 }, dark: { neutralL: 0.255 } },
  'surface-brand': { light: { role: 'primary', shade: 0 }, dark: { neutralL: 0.235 } },
  text: { light: { neutralL: 0.22 }, dark: { neutralL: 0.96 } },
  'text-muted': { light: { role: 'neutral', shade: 7 }, dark: { neutralL: 0.78 } },
  border: { light: { role: 'neutral', shade: 2 }, dark: { neutralL: 0.34 } },
  'border-strong': { light: { role: 'neutral', shade: 5 }, dark: { neutralL: 0.55 } },
  link: { light: { role: 'primary', shade: 7 }, dark: { role: 'primary', shade: 3 } },
  action: { light: { role: 'primary', shade: 7 }, dark: { role: 'primary', shade: 3 } },
  'action-hover': { light: { role: 'primary', shade: 8 }, dark: { role: 'primary', shade: 2 } },
  'on-action': { light: { neutralL: 1 }, dark: { neutralL: 0.17 } },
  'action-subtle': { light: { role: 'primary', shade: 1 }, dark: { neutralL: 0.3 } },
  'on-action-subtle': { light: { role: 'primary', shade: 8 }, dark: { role: 'primary', shade: 2 } },
  accent: { light: { role: 'accent', shade: 5 }, dark: { role: 'accent', shade: 4 } },
  'accent-subtle': { light: { role: 'accent', shade: 0 }, dark: { neutralL: 0.27 } },
  'on-accent-subtle': { light: { role: 'accent', shade: 9 }, dark: { role: 'accent', shade: 2 } },
  secondary: { light: { role: 'secondary', shade: 7 }, dark: { role: 'secondary', shade: 3 } },
  success: { light: { role: 'success', shade: 7 }, dark: { role: 'success', shade: 3 } },
  warning: { light: { role: 'warning', shade: 8 }, dark: { role: 'warning', shade: 3 } },
  danger: { light: { role: 'danger', shade: 7 }, dark: { role: 'danger', shade: 3 } },
  focus: { light: { role: 'primary', shade: 6 }, dark: { role: 'accent', shade: 3 } },
} satisfies Record<string, SemanticColor>;

export type SemanticName = keyof typeof semanticColors;

/** Text/background pairs that must meet WCAG 2.2 AA (4.5:1 normal text, 3:1 UI). */
export const contrastPairs: ReadonlyArray<{ fg: SemanticName; bg: SemanticName; min: number }> = [
  { fg: 'text', bg: 'bg', min: 4.5 },
  { fg: 'text', bg: 'surface', min: 4.5 },
  { fg: 'text', bg: 'surface-2', min: 4.5 },
  { fg: 'text', bg: 'surface-brand', min: 4.5 },
  { fg: 'text-muted', bg: 'bg', min: 4.5 },
  { fg: 'text-muted', bg: 'surface', min: 4.5 },
  { fg: 'text-muted', bg: 'surface-2', min: 4.5 },
  { fg: 'text-muted', bg: 'surface-brand', min: 4.5 },
  { fg: 'link', bg: 'bg', min: 4.5 },
  { fg: 'link', bg: 'surface', min: 4.5 },
  { fg: 'link', bg: 'surface-2', min: 4.5 },
  { fg: 'link', bg: 'surface-brand', min: 4.5 },
  { fg: 'on-action', bg: 'action', min: 4.5 },
  { fg: 'on-action', bg: 'action-hover', min: 4.5 },
  { fg: 'on-action-subtle', bg: 'action-subtle', min: 4.5 },
  { fg: 'on-accent-subtle', bg: 'accent-subtle', min: 4.5 },
  { fg: 'secondary', bg: 'surface', min: 4.5 },
  { fg: 'success', bg: 'surface', min: 4.5 },
  { fg: 'danger', bg: 'surface', min: 4.5 },
  { fg: 'danger', bg: 'bg', min: 4.5 },
  { fg: 'focus', bg: 'bg', min: 3 },
  { fg: 'focus', bg: 'surface', min: 3 },
  { fg: 'border-strong', bg: 'surface', min: 3 },
];

export function buildScales(tokens: SpalonTokens): Scales {
  const entries = Object.entries(tokens.colors).map(([role, base]) => [role, generateScale(parseOklch(base))]);
  return Object.fromEntries(entries) as Scales;
}

export function resolveRef(ref: ColorRef, scales: Scales): Oklch {
  if ('neutralL' in ref) {
    const neutral = scales.neutral[5];
    return { l: ref.neutralL, c: Math.min(neutral.c, ref.neutralL > 0.9 || ref.neutralL < 0.3 ? 0.008 : neutral.c), h: neutral.h };
  }
  return scales[ref.role][ref.shade];
}
