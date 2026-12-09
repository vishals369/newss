import { z } from 'zod';

/**
 * Public lead contract for POST https://api.spalonsoft.com/public/leads.
 * Accepts JSON (enhanced marketing forms) and urlencoded bodies (no-JS fallback),
 * so every field tolerates string input.
 */

const emptyToUndefined = (value: unknown): unknown => (typeof value === 'string' && value.trim() === '' ? undefined : value);

export const leadIntentSchema = z.enum(['demo', 'trial']);
export const branchesBandSchema = z.enum(['1', '2-5', '6-20', '21+']);

export const publicLeadInputSchema = z.object({
  intent: leadIntentSchema,
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address.')),
  phone: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(32).regex(/^[+0-9()\-\s.]{6,32}$/, 'Enter a valid phone number.').optional(),
  ),
  businessName: z.string().trim().min(2, 'Enter your business name.').max(160),
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Choose your country.'),
  branches: branchesBandSchema,
  staffCount: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100_000).optional()),
  message: z.preprocess(emptyToUndefined, z.string().trim().max(2000).optional()),
  marketingConsent: z
    .union([z.boolean(), z.enum(['true', 'false', 'on'])])
    .optional()
    .transform((v) => v === true || v === 'true' || v === 'on'),
  plan: z.preprocess(emptyToUndefined, z.string().max(40).regex(/^[a-z0-9-]+$/).optional()),
  page: z.preprocess(emptyToUndefined, z.string().max(200).regex(/^\/[\w\-/]*$/).optional()),
  /** Honeypot: must be empty. */
  website: z.preprocess(emptyToUndefined, z.string().max(500).optional()),
  /** Epoch ms when the form was rendered (set by JS); used as a time trap. */
  startedAt: z.preprocess(emptyToUndefined, z.coerce.number().int().nonnegative().optional()),
});

export type PublicLeadInput = z.input<typeof publicLeadInputSchema>;
export type PublicLead = z.output<typeof publicLeadInputSchema>;

/** What the API stores: the lead minus the anti-bot fields. */
export type LeadRecord = Omit<PublicLead, 'website' | 'startedAt'>;

export const publicLeadResponseSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), id: z.string() }),
  z.object({ ok: z.literal(false), error: z.enum(['validation', 'rate_limited', 'server']), fieldErrors: z.record(z.string(), z.string()).optional() }),
]);
export type PublicLeadResponse = z.infer<typeof publicLeadResponseSchema>;
