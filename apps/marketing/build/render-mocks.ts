/**
 * Renders the illustrated UI mocks (src/mocks/*.html) to 2x PNGs in src/images/.
 * Run after changing a mock or the design tokens: `bun run mocks`. Commit the PNGs.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchChrome } from './chrome.ts';
import { writeTokensCss } from './build.ts';
import { mocks, type MockName } from '../src/data/mocks.ts';
import { logger } from './logger.ts';

const SRC = join(import.meta.dir, '..', 'src');
writeTokensCss();
const browser = await launchChrome();
for (const name of Object.keys(mocks) as MockName[]) {
  const meta = mocks[name];
  const context = await browser.newContext({ viewport: { width: meta.width / 2, height: meta.height / 2 }, deviceScaleFactor: 2, colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(pathToFileURL(join(SRC, 'mocks', `${name}.html`)).toString(), { waitUntil: 'load' });
  await page.screenshot({ path: join(SRC, 'images', `${name}.png`) });
  await context.close();
  logger.info({ mock: name }, 'Rendered mock');
}
await browser.close();
