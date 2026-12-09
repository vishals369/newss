/**
 * Fails CI if a forbidden package appears in any package.json or bun.lock, or if
 * Docker / PM2 files exist. Run: bun scripts/check-forbidden.ts
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

const ROOT = join(import.meta.dir, '..');

export const FORBIDDEN = [
  'pm2', 'express', 'jsonwebtoken', 'jose', 'jwt-decode', '@fastify/jwt', 'ioredis', '@sentry/node', '@sentry/browser',
  '@sentry/react', 'vitest', 'bullmq', 'bull', 'winston', 'pg', 'bcrypt', 'bcryptjs', 'pnpm',
] as const;

/**
 * Allowed transitive uses, each with the reason. `pg` may appear only as Prisma's
 * PostgreSQL driver adapter dependency (master context exception; never imported by our code).
 */
export const TRANSITIVE_ALLOWLIST: Record<string, string[]> = {
  pg: ['@prisma/adapter-pg'],
};

const FORBIDDEN_FILES = [/^Dockerfile/i, /^docker-compose\.ya?ml$/i, /^compose\.ya?ml$/i, /^\.dockerignore$/, /^ecosystem\.config\.(c?js|json)$/, /^\.pm2/];
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.cache']);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function findProblems(root: string): string[] {
  const problems: string[] = [];
  const files = walk(root);
  for (const file of files) {
    const name = basename(file);
    if (FORBIDDEN_FILES.some((re) => re.test(name))) problems.push(`Forbidden file: ${relative(root, file)}`);
    if (name === 'package.json') {
      const pkg = JSON.parse(readFileSync(file, 'utf8')) as Record<string, Record<string, string> | undefined>;
      for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
        for (const dep of Object.keys(pkg[field] ?? {})) {
          if ((FORBIDDEN as readonly string[]).includes(dep)) problems.push(`${relative(root, file)}: ${field} has forbidden "${dep}"`);
        }
      }
    }
  }
  const lock = join(root, 'bun.lock');
  if (existsSync(lock)) {
    const text = readFileSync(lock, 'utf8');
    for (const dep of FORBIDDEN) {
      // bun.lock package entries look like:  "name": ["name@version", ...
      const entry = new RegExp(`^\\s*"${dep.replace('/', '\\/')}": \\["${dep.replace('/', '\\/')}@`, 'm');
      if (!entry.test(text)) continue;
      const allowedParents = TRANSITIVE_ALLOWLIST[dep] ?? [];
      const parents = [...text.matchAll(new RegExp(`^\\s*"([^"]+)": \\[[^\\n]*"${dep}":`, 'gm'))].map((m) => m[1] ?? '');
      const unexpected = parents.filter((p) => !allowedParents.includes(p));
      if (!parents.length || unexpected.length) problems.push(`bun.lock contains forbidden "${dep}"${unexpected.length ? ` (via ${unexpected.join(', ')})` : ''}`);
    }
  }
  return problems;
}

if (import.meta.main) {
  const problems = findProblems(ROOT);
  if (problems.length) {
    process.stderr.write(`Forbidden technology found:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    process.exit(1);
  }
  process.stdout.write('check-forbidden: OK\n');
}
