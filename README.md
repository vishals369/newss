# SpalonSoft

Multi-tenant salon and spa management platform. Bun 1.4.5 workspaces monorepo (see `docs/foundations.md` B1 once added).

| Path | What |
|---|---|
| `apps/marketing` | Phase 0: www.spalonsoft.com static site ([README](apps/marketing/README.md)) |
| `apps/api` | Fastify API; currently the public lead route for the marketing site |
| `packages/ui` | Design tokens (OKLCH scales, semantic colours, type, spacing) shared by every surface |
| `packages/contracts` | Zod contracts shared by the API and the apps |
| `scripts/check-forbidden.ts` | Fails CI on forbidden technology |
| `docs/` | ADRs and content checklist |

```sh
bun install
bun run check:forbidden && bun run lint && bun run typecheck && bun run test
bun run marketing:build && bun run marketing:e2e
```

Runtime versions: Bun 1.4.5 (primary), Node.js 24.23.0 (Jest and Playwright run on Node).
