/**
 * Local static server for dist/ that mirrors .htaccess: directory index, trailing
 * slash redirect, 404 page, and the same security headers (read from .htaccess).
 *   bun build/serve.ts [--port 4321]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { logger } from './logger.ts';

const DIST = join(import.meta.dir, '..', 'dist');
const portArg = process.argv.indexOf('--port');
const port = Number(portArg > -1 ? process.argv[portArg + 1] : process.env['PORT'] ?? 4321);

export function headersFromHtaccess(htaccess: string): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const m of htaccess.matchAll(/^\s*Header always set ([\w-]+) "((?:[^"\\]|\\.)*)"/gm)) {
    const [, name, value] = m;
    if (name && value !== undefined) headers[name] = value.replace(/\\"/g, '"');
  }
  // Local http server: HSTS and upgrade-insecure-requests would break plain http testing.
  delete headers['Strict-Transport-Security'];
  if (headers['Content-Security-Policy']) headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
  return headers;
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

const security = headersFromHtaccess(readFileSync(join(DIST, '.htaccess'), 'utf8'));

function file(path: string, status = 200): Response {
  const type = path.endsWith('speculation-rules.json') ? 'application/speculationrules+json' : TYPES[extname(path)] ?? 'application/octet-stream';
  const immutable = /\.[0-9a-z]{8,10}\.\w+$/.test(path);
  return new Response(Bun.file(path), {
    status,
    headers: { ...security, 'Content-Type': type, 'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache' },
  });
}

const server = Bun.serve({
  port,
  fetch(req) {
    const url = new URL(req.url);
    const path = normalize(decodeURIComponent(url.pathname));
    if (path.includes('..') || path.endsWith('asset-manifest.json') || path.includes('/.')) return file(join(DIST, '404.html'), 404);
    const target = join(DIST, path);
    if (existsSync(target) && statSync(target).isFile()) return file(target);
    if (existsSync(join(target, 'index.html'))) {
      if (!path.endsWith('/')) return Response.redirect(`${url.origin}${path}/${url.search}`, 301);
      return file(join(target, 'index.html'));
    }
    return file(join(DIST, '404.html'), 404);
  },
});
logger.info({ url: server.url.toString() }, 'Serving dist/');
