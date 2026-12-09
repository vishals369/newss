import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { mocks, type MockName } from '../src/data/mocks.ts';
import type { ImageEntry, ImageManifest, ImageVariant } from './lib/components.ts';

const DESKTOP_WIDTHS = [640, 960, 1280, 1600];
const PHONE_WIDTHS = [360, 540, 720];
const FORMATS = ['avif', 'webp', 'png'] as const;

/** Converts each rendered mock PNG into AVIF, WebP and PNG at several widths, content-hashed. */
export async function buildImages(srcDir: string, outDir: string, cacheDir: string): Promise<ImageManifest> {
  const manifest: ImageManifest = {};
  mkdirSync(join(outDir, 'assets', 'img'), { recursive: true });
  mkdirSync(cacheDir, { recursive: true });
  for (const name of Object.keys(mocks) as MockName[]) {
    const source = join(srcDir, 'images', `${name}.png`);
    if (!existsSync(source)) throw new Error(`Missing ${source}. Run \`bun run mocks\` first.`);
    const input = readFileSync(source);
    const srcHash = createHash('sha256').update(input).digest('hex').slice(0, 12);
    const meta = mocks[name];
    const widths = meta.phone ? PHONE_WIDTHS : DESKTOP_WIDTHS;
    const entry: ImageEntry = { width: meta.width, height: meta.height, avif: [], webp: [], png: [] };
    for (const width of widths) {
      for (const format of FORMATS) {
        const cached = join(cacheDir, `${name}-${srcHash}-${width}.${format}`);
        if (!existsSync(cached)) {
          const pipeline = sharp(input).resize({ width });
          const buffer =
            format === 'avif'
              ? await pipeline.avif({ quality: 55, effort: 4 }).toBuffer()
              : format === 'webp'
                ? await pipeline.webp({ quality: 78 }).toBuffer()
                : await pipeline.png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
          writeFileSync(cached, buffer);
        }
        const hash = createHash('sha256').update(readFileSync(cached)).digest('hex').slice(0, 10);
        const file = `${name}-${width}.${hash}.${format}`;
        copyFileSync(cached, join(outDir, 'assets', 'img', file));
        const variant: ImageVariant = { width, url: `/assets/img/${file}` };
        entry[format].push(variant);
      }
    }
    manifest[name] = entry;
  }
  return manifest;
}
