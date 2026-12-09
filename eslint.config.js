import tseslint from 'typescript-eslint';

/** Forbidden packages from the master context; check-forbidden.ts enforces the same list on manifests. */
export const FORBIDDEN_PACKAGES = [
  { name: 'pm2', message: 'Use systemd units.' },
  { name: 'express', message: 'Use Fastify 5.12.8.' },
  { name: 'jsonwebtoken', message: 'No JWT: use Better Auth database sessions.' },
  { name: 'jose', message: 'No JWT: use Better Auth database sessions.' },
  { name: 'jwt-decode', message: 'No JWT: use Better Auth database sessions.' },
  { name: '@fastify/jwt', message: 'No JWT: use Better Auth database sessions.' },
  { name: 'ioredis', message: 'Use the official redis (node-redis) client.' },
  { name: '@sentry/node', message: 'Use pino + pino-roll.' },
  { name: '@sentry/browser', message: 'Use pino + pino-roll.' },
  { name: '@sentry/react', message: 'Use pino + pino-roll.' },
  { name: 'vitest', message: 'Use Jest 30.5.2, Playwright 1.65.2 and MSW 3.0.9.' },
  { name: 'bullmq', message: 'Use Redis Streams.' },
  { name: 'bull', message: 'Use Redis Streams.' },
  { name: 'winston', message: 'Use pino.' },
  { name: 'pg', message: 'Use Prisma ORM 7.10. pg is allowed only as Prisma\'s internal dependency.' },
  { name: 'bcrypt', message: 'Use scrypt (Better Auth default).' },
  { name: 'bcryptjs', message: 'Use scrypt (Better Auth default).' },
];

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '**/.cache/**', 'apps/marketing/src/css/generated/**'] },
  ...tseslint.configs.recommended,
  {
    rules: {
      'no-console': 'error',
      'no-restricted-imports': ['error', { paths: FORBIDDEN_PACKAGES, patterns: [{ group: ['@sentry/*'], message: 'Use pino.' }] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
);
