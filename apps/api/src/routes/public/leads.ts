import { createHash } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { publicLeadInputSchema, type LeadRecord, type PublicLeadResponse } from '@spalonsoft/contracts/public/lead';
import type { LeadSink } from '../../lib/lead-sink.ts';
import type { RateLimiter } from '../../lib/rate-limit.ts';

export interface PublicLeadsOptions {
  sink: LeadSink;
  limiter: RateLimiter;
  /** Origins allowed to POST from a browser, e.g. https://www.spalonsoft.com */
  allowedOrigins: readonly string[];
  /** Absolute URL of the marketing site, for no-JS redirects. */
  siteOrigin: string;
  /** Submissions faster than this after the form rendered are treated as bots. */
  minFillMs?: number;
  now?: () => number;
}

const LIMITS = {
  ip: { limit: 5, windowSeconds: 600 },
  email: { limit: 3, windowSeconds: 3600 },
} as const;

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/**
 * POST /public/leads: demo and trial requests from www.spalonsoft.com.
 * JSON in → JSON out (enhanced form); urlencoded in → 303 redirect (no-JS form).
 */
export async function publicLeadsRoutes(app: FastifyInstance, opts: PublicLeadsOptions): Promise<void> {
  const now = opts.now ?? Date.now;
  const minFillMs = opts.minFillMs ?? 2500;

  app.addContentTypeParser('application/x-www-form-urlencoded', { parseAs: 'string', bodyLimit: 16_384 }, (_req, body, done) => {
    done(null, Object.fromEntries(new URLSearchParams(String(body))));
  });

  const cors = (request: FastifyRequest, reply: FastifyReply): void => {
    const origin = request.headers.origin;
    reply.header('Vary', 'Origin');
    if (origin && opts.allowedOrigins.includes(origin)) {
      reply.header('Access-Control-Allow-Origin', origin);
      reply.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
      reply.header('Access-Control-Allow-Headers', 'Content-Type, Accept');
      reply.header('Access-Control-Max-Age', '600');
    }
  };

  app.options('/public/leads', async (request, reply) => {
    cors(request, reply);
    return reply.code(204).send();
  });

  app.post('/public/leads', { bodyLimit: 16_384 }, async (request, reply) => {
    cors(request, reply);
    const log = request.log.child({ route: 'public.leads' });
    const wantsJson = (request.headers['content-type'] ?? '').includes('application/json');
    const origin = request.headers.origin;
    if (origin && !opts.allowedOrigins.includes(origin)) {
      log.warn({ origin }, 'Lead rejected: origin not allowed');
      return reply.code(403).send({ ok: false, error: 'server' } satisfies PublicLeadResponse);
    }

    const respond = (status: 201 | 202 | 400 | 429 | 500, body: PublicLeadResponse, intent = 'demo'): FastifyReply => {
      if (wantsJson) return reply.code(status).send(body);
      const back = intent === 'trial' ? '/start-trial/' : '/contact/';
      const location = body.ok ? `/contact/thanks/?intent=${intent}` : `${back}?error=${body.error}`;
      return reply.code(303).header('Location', new URL(location, opts.siteOrigin).toString()).send();
    };

    const ipLimit = await opts.limiter.hit(`lead:ip:${request.ip}`, LIMITS.ip.limit, LIMITS.ip.windowSeconds);
    if (!ipLimit.allowed) {
      log.info({ reason: 'ip' }, 'Lead rate limited');
      reply.header('Retry-After', String(ipLimit.retryAfter));
      return respond(429, { ok: false, error: 'rate_limited' });
    }

    const parsed = publicLeadInputSchema.safeParse(request.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        fieldErrors[key] ??= issue.message;
      }
      log.info({ fields: Object.keys(fieldErrors) }, 'Lead failed validation');
      return respond(400, { ok: false, error: 'validation', fieldErrors });
    }

    const { website, startedAt, ...lead } = parsed.data;
    const tooFast = startedAt !== undefined && now() - startedAt < minFillMs;
    if (website || tooFast) {
      // Pretend success so bots learn nothing; store nothing.
      log.info({ reason: website ? 'honeypot' : 'too_fast' }, 'Lead discarded as bot');
      return respond(202, { ok: true, id: 'accepted' }, lead.intent);
    }

    const emailLimit = await opts.limiter.hit(`lead:email:${sha256(lead.email)}`, LIMITS.email.limit, LIMITS.email.windowSeconds);
    if (!emailLimit.allowed) {
      log.info({ reason: 'email' }, 'Lead rate limited');
      reply.header('Retry-After', String(emailLimit.retryAfter));
      return respond(429, { ok: false, error: 'rate_limited' }, lead.intent);
    }

    try {
      const record: LeadRecord = lead;
      const { id } = await opts.sink.create(record, { requestId: String(request.id), ip: request.ip, userAgent: request.headers['user-agent'] });
      // Never log the email, phone or name; the lead id is enough to trace it.
      log.info({ leadId: id, intent: lead.intent, country: lead.country, marketingConsent: lead.marketingConsent }, 'Lead created');
      return respond(201, { ok: true, id }, lead.intent);
    } catch (err) {
      log.error({ err }, 'Lead could not be stored');
      return respond(500, { ok: false, error: 'server' }, lead.intent);
    }
  });
}
