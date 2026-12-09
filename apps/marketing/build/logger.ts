import pino from 'pino';

/** Build-time logger. pino-pretty only when a person is watching a terminal. */
export const logger = pino({
  name: 'marketing-build',
  ...(process.stdout.isTTY ? { transport: { target: 'pino-pretty', options: { colorize: true } } } : {}),
});
