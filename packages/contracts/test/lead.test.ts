import { describe, expect, it } from '@jest/globals';
import { publicLeadInputSchema } from '../src/public/lead.ts';

const valid = {
  intent: 'demo',
  name: 'Asha Rao',
  email: ' Asha@Example.com ',
  businessName: 'Glow Studio',
  country: 'in',
  branches: '2-5',
};

describe('publicLeadInputSchema', () => {
  it('accepts a minimal lead and normalises it', () => {
    const lead = publicLeadInputSchema.parse(valid);
    expect(lead.email).toBe('asha@example.com');
    expect(lead.country).toBe('IN');
    expect(lead.marketingConsent).toBe(false);
  });

  it('treats empty strings from urlencoded forms as missing', () => {
    const lead = publicLeadInputSchema.parse({ ...valid, phone: '', staffCount: '', message: '', website: '', startedAt: '' });
    expect(lead.phone).toBeUndefined();
    expect(lead.staffCount).toBeUndefined();
    expect(lead.website).toBeUndefined();
  });

  it('only records marketing consent when explicitly given', () => {
    expect(publicLeadInputSchema.parse({ ...valid, marketingConsent: 'true' }).marketingConsent).toBe(true);
    expect(publicLeadInputSchema.parse({ ...valid, marketingConsent: true }).marketingConsent).toBe(true);
    expect(publicLeadInputSchema.parse({ ...valid, marketingConsent: 'false' }).marketingConsent).toBe(false);
  });

  it.each([
    ['email', 'not-an-email'],
    ['country', 'India'],
    ['branches', '3'],
    ['intent', 'buy'],
    ['phone', 'call me'],
    ['name', 'A'],
    ['page', 'https://evil.example/'],
  ])('rejects an invalid %s', (field, value) => {
    const result = publicLeadInputSchema.safeParse({ ...valid, [field]: value });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.path[0]).toBe(field);
  });
});
