import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { estimateRecovery } from '../../src/js/roi-math.js';

describe('ROI estimate', () => {
  it('follows the published formula', () => {
    const r = estimateRecovery({ staff: 6, appointments: 25, ticket: 60, noShowRate: 8, recoveryRate: 30 });
    expect(r.lostMonthly).toBeCloseTo(((6 * 25 * 52) / 12) * 0.08 * 60, 6);
    expect(r.recoveredMonthly).toBeCloseTo(r.lostMonthly * 0.3, 6);
    expect(r.recoveredAnnual).toBeCloseTo(r.recoveredMonthly * 12, 6);
  });
  it('is zero when nothing is lost', () => {
    expect(estimateRecovery({ staff: 3, appointments: 10, ticket: 50, noShowRate: 0, recoveryRate: 50 }).recoveredAnnual).toBe(0);
  });
});

describe('.htaccess', () => {
  const htaccess = readFileSync(join(__dirname, '..', '..', 'src', 'static', '.htaccess'), 'utf8');
  const header = (name: string): string => new RegExp(`Header always set ${name} "([^"]+)"`).exec(htaccess)?.[1] ?? '';

  it('sends the required security headers', () => {
    expect(header('Strict-Transport-Security')).toMatch(/max-age=\d{8}/);
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(header('Permissions-Policy')).toContain('camera=()');
  });

  it('has a strict CSP that still allows the lead API', () => {
    const csp = header('Content-Security-Policy');
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain('connect-src \'self\' https://api.spalonsoft.com');
    expect(csp).toContain('form-action \'self\' https://api.spalonsoft.com');
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it('caches hashed assets for a year and HTML not at all', () => {
    expect(htaccess).toMatch(/max-age=31536000, immutable/);
    expect(htaccess).toMatch(/FilesMatch "\\\.html\$">\s*Header set Cache-Control "no-cache"/);
  });
});
