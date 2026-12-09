import type { LeadRecord } from '@spalonsoft/contracts/public/lead';

export interface LeadContext {
  requestId: string;
  ip: string;
  userAgent: string | undefined;
}

/**
 * Where accepted leads go. The Phase 1 implementation (milestone 1.3) inserts a
 * row in the platform leads table and, in the same transaction, an outbox row
 * `lead.created`; the worker then sends the confirmation email and the lead
 * appears in the Tenant Management Portal pipeline.
 */
export interface LeadSink {
  create(lead: LeadRecord, ctx: LeadContext): Promise<{ id: string }>;
}
