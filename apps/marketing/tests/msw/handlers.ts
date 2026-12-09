import { http, HttpResponse } from 'msw';
import { publicLeadInputSchema } from '@spalonsoft/contracts/public/lead';

export const LEADS_URL = 'https://api.spalonsoft.com/public/leads';

/** Records what the site sent so tests can assert on payloads. */
export const received: unknown[] = [];

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Accept', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

/** Mirrors the Fastify route's contract using the same Zod schema. */
export const leadHandlers = [
  http.options(LEADS_URL, () => new HttpResponse(null, { status: 204, headers: cors })),
  http.post(LEADS_URL, async ({ request }) => {
    const body: unknown = await request.json();
    received.push(body);
    const parsed = publicLeadInputSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
      return HttpResponse.json({ ok: false, error: 'validation', fieldErrors }, { status: 400, headers: cors });
    }
    return HttpResponse.json({ ok: true, id: '01930000-0000-7000-8000-00000000abcd' }, { status: 201, headers: cors });
  }),
];

export const rateLimitedHandlers = [
  http.options(LEADS_URL, () => new HttpResponse(null, { status: 204, headers: cors })),
  http.post(LEADS_URL, () => HttpResponse.json({ ok: false, error: 'rate_limited' }, { status: 429, headers: { ...cors, 'Retry-After': '600' } })),
];
