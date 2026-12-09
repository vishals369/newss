import { gamutMap, type Oklch } from './oklch.ts';

/** Lightness stops for shades 0..9 (Mantine-style 10-shade scale). */
const LIGHTNESS = [0.975, 0.94, 0.88, 0.8, 0.71, 0.62, 0.53, 0.45, 0.37, 0.28] as const;
/** Chroma multiplier per shade, relative to the base colour's chroma. */
const CHROMA = [0.12, 0.25, 0.45, 0.7, 0.88, 1, 1, 0.92, 0.8, 0.62] as const;

export type ShadeScale = readonly [Oklch, Oklch, Oklch, Oklch, Oklch, Oklch, Oklch, Oklch, Oklch, Oklch];

/** Generates a 10-shade scale from one base colour in OKLCH, gamut-mapped to sRGB. */
export function generateScale(base: Oklch): ShadeScale {
  const shades = LIGHTNESS.map((l, i) => gamutMap({ l, c: base.c * (CHROMA[i] ?? 1), h: base.h }));
  return shades as unknown as ShadeScale;
}
