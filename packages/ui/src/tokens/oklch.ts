/**
 * OKLCH colour maths used by the token pipeline.
 * Pure functions, no dependencies, so the same code runs in Bun, Node and Jest.
 */

export interface Oklch {
  /** Perceived lightness, 0..1 */
  l: number;
  /** Chroma, 0..~0.37 */
  c: number;
  /** Hue in degrees, 0..360 */
  h: number;
}

export type LinearRgb = readonly [number, number, number];

export function oklchToLinearSrgb({ l, c, h }: Oklch): LinearRgb {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const EPS = 1e-6;

export function inSrgbGamut(color: Oklch): boolean {
  return oklchToLinearSrgb(color).every((v) => v >= -EPS && v <= 1 + EPS);
}

/** Reduce chroma (keeping lightness and hue) until the colour fits sRGB. */
export function gamutMap(color: Oklch): Oklch {
  if (inSrgbGamut(color)) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    if (inSrgbGamut({ ...color, c: mid })) lo = mid;
    else hi = mid;
  }
  return { ...color, c: lo };
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = oklchToLinearSrgb(gamutMap(color)).map((v) => Math.min(1, Math.max(0, v))) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two colours (1..21). */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function formatOklch({ l, c, h }: Oklch): string {
  const r = (n: number, d: number): string => Number(n.toFixed(d)).toString();
  return `oklch(${r(l * 100, 2)}% ${r(c, 4)} ${r(h, 2)})`;
}

/** Parses the `oklch(L% C H)` form used in token files. */
export function parseOklch(input: string): Oklch {
  const match = /^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(input.trim());
  if (!match) throw new Error(`Not an oklch() colour: ${input}`);
  const [, l, c, h] = match;
  return { l: Number(l) / 100, c: Number(c), h: Number(h) };
}

/** sRGB hex for places that cannot take oklch() (meta theme-color, emails). */
export function oklchToHex(color: Oklch): string {
  const encode = (v: number): number => {
    const c = Math.min(1, Math.max(0, v));
    const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(s * 255);
  };
  return `#${oklchToLinearSrgb(gamutMap(color))
    .map((v) => encode(v).toString(16).padStart(2, '0'))
    .join('')}`;
}
