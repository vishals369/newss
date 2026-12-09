# apps/api

Fastify 5.12.8 + tRPC 11 API. Phase 0 adds only the public lead route used by the marketing site:

- `src/routes/public/leads.ts`: `POST /public/leads` and its CORS preflight. Validates with the Zod contract in `packages/contracts/src/public/lead.ts`, rejects honeypot and too-fast submissions silently, and rate-limits by IP (5 per 10 minutes) and by hashed email (3 per hour) on Redis 8.
- `src/lib/rate-limit.ts`: Redis (node-redis) fixed-window limiter, plus an in-memory one for tests.
- `src/lib/lead-sink.ts`: the `LeadSink` interface. Phase 1 milestone 1.3 provides the Prisma implementation that writes the lead and a `lead.created` outbox row in one transaction; the worker sends the confirmation email.

Wire it in the Phase 1 server bootstrap:

```ts
await app.register(publicLeadsRoutes, {
  sink: prismaLeadSink,
  limiter: createRedisRateLimiter(redis),
  allowedOrigins: ['https://www.spalonsoft.com'],
  siteOrigin: 'https://www.spalonsoft.com',
});
```

Set Fastify `trustProxy` to the Apache proxy address so `request.ip` is the visitor's address.
