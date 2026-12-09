export type ColorRole = 'primary' | 'secondary' | 'accent' | 'neutral' | 'success' | 'warning' | 'danger';
export type SizeKey = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type HeadingKey = 'display' | 'h1' | 'h2' | 'h3' | 'h4';

/** One token object drives every surface (docs/foundations.md B5). Sizes are in rem. */
export interface SpalonTokens {
  /** Base colour per role, written as `oklch(L% C H)`; each becomes a 10-shade scale. */
  colors: Record<ColorRole, string>;
  fontFamily: string;
  headingFontFamily: string;
  monoFontFamily: string;
  fontSizes: Record<SizeKey, number>;
  /** Fluid heading sizes (rem), interpolated between 22.5rem and 80rem viewports. */
  headingSizes: Record<HeadingKey, { min: number; max: number }>;
  lineHeights: { tight: number; heading: number; body: number };
  radius: Record<SizeKey, number>;
  spacing: Record<SizeKey | '2xl' | '3xl', number>;
  shadows: Record<SizeKey, string>;
  logo: string;
  favicon: string;
  appIcon: string;
}
