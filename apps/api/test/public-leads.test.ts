import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import Fastify, { type FastifyInstance } from 'fastify';
import { publicLeadsRoutes } from '../src/routes/public/leads.ts';
import { createMemoryRateLimiter } from '../src/lib/rate-limit.ts';
import type { LeadSink } from '../src/lib/lead-sink.ts';

const SITE = 'https://www.spalonsoft.com';
const NOW = 1_800_000_000_000;

const lead = {
  intent: 'trial',
  name: 'Asha Rao',
  email: 'asha@example.com',
  businessName: 'Glow Studio',
  country: 'IN',
  branches: '1',
  marketingConsent: false,
  startedAt: NOW - 30_000,
};

describe('POST /public/leads', () => {
  let app: FastifyInstance;
  let create: jest.Mock<LeadSink['create']>;

  beforeEach(async () => {
    create = jest.fn<LeadSink['create']>().mockResolvedValue({ id: '01930000-0000-7000-8000-000000000001' });
    app = Fastify({ logger: false });
    await app.register(publicLeadsRoutes, {
      sink: { create },
      limiter: createMemoryRateLimiter(() => NOW),
      allowedOrigins: [SITE],
      siteOrigin: SITE,
      now: () => NOW,
    });
  });
  afterEach(async () => {
    await app.close();
  });

  const post = (body: unknown, headers: Record<string, string> = {}) =>
    app.inject({ method: 'POST', url: '/public/leads', headers: { 'content-type': 'application/json', origin: SITE, ...headers }, payload: JSON.stringify(body) });

  it('creates a lead and returns 201 with CORS headers', async () => {
    const res = await post(lead);
    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ ok: true, id: '01930000-0000-7000-8000-000000000001' });
    expect(res.headers['access-control-allow-origin']).toBe(SITE);
    expect(create).toHaveBeenCalledTimes(1);
    const stored = create.mock.calls[0]?.[0];
    expect(stored).not.toHaveProperty('website');
    expect(stored).not.toHaveProperty('startedAt');
    expect(stored?.marketingConsent).toBe(false);
  });

  it('answers the CORS preflight', async () => {
    const res = await app.inject({ method: 'OPTIONS', url: '/public/leads', headers: { origin: SITE } });
    expect(res.statusCode).toBe(204);
    expect(res.headers['access-control-allow-methods']).toContain('POST');
  });

  it('returns field errors for invalid input', async () => {
    const res = await post({ ...lead, email: 'nope', country: '' });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ ok: false, error: 'validation', fieldErrors: { email: expect.any(String), country: expect.any(String) } });
    expect(create).not.toHaveBeenCalled();
  });

  it('silently discards honeypot submissions', async () => {
    const res = await post({ ...lead, website: 'http://spam.example' });
    expect(res.statusCode).toBe(202);
    expect(create).not.toHaveBeenCalled();
  });

  it('silently discards submissions faster than a person can type', async () => {
    const res = await post({ ...lead, startedAt: NOW - 500 });
    expect(res.statusCode).toBe(202);
    expect(create).not.toHaveBeenCalled();
  });

  it('rate-limits repeated submissions for the same email', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 4; i += 1) statuses.push((await post(lead)).statusCode);
    expect(statuses).toEqual([201, 201, 201, 429]);
  });

  it('rate-limits an IP after 5 attempts', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post({ ...lead, email: `p${i}@example.com` })).statusCode);
    expect(statuses.at(-1)).toBe(429);
  });

  it('rejects other browser origins', async () => {
    const res = await post(lead, { origin: 'https://evil.example' });
    expect(res.statusCode).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it('redirects no-JS form posts to the thank-you page', async () => {
    const body = new URLSearchParams({ ...lead, branches: '1', startedAt: '', marketingConsent: 'true' } as unknown as Record<string, string>).toString();
    const res = await app.inject({ method: 'POST', url: '/public/leads', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: SITE }, payload: body });
    expect(res.statusCode).toBe(303);
    expect(res.headers.location).toBe(`${SITE}/contact/thanks/?intent=trial`);
    expect(create.mock.calls[0]?.[0].marketingConsent).toBe(true);
  });

  it('returns 500 without leaking details when storage fails', async () => {
    create.mockRejectedValueOnce(new Error('db down'));
    const res = await post(lead);
    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ ok: false, error: 'server' });
  });
});
