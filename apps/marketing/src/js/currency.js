import plans from '../data/plans.json';

const STORAGE_KEY = 'ss.currency';
const SUPPORTED = new Set(plans.currencies.map((c) => c.code));

/** Time zone prefixes → currency. Heuristic only; the visitor can always override. */
const ZONE_CURRENCY = [
  ['Asia/Kolkata', 'INR'],
  ['Asia/Calcutta', 'INR'],
  ['Asia/Dubai', 'AED'],
  ['Asia/Singapore', 'SGD'],
  ['Europe/London', 'GBP'],
  ['Europe/', 'EUR'],
  ['Australia/', 'AUD'],
  ['America/Toronto', 'CAD'],
  ['America/Vancouver', 'CAD'],
  ['America/Edmonton', 'CAD'],
  ['America/Winnipeg', 'CAD'],
  ['America/Halifax', 'CAD'],
  ['America/', 'USD'],
];

const REGION_CURRENCY = /** @type {Record<string, string>} */ ({
  IN: 'INR', AE: 'AED', SG: 'SGD', GB: 'GBP', AU: 'AUD', CA: 'CAD', US: 'USD',
  IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR', PT: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR',
});

/** @returns {{ code: string, reason: 'saved' | 'region' | 'default' }} */
export function detectCurrency() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.has(saved)) return { code: saved, reason: 'saved' };
  } catch {
    // Storage can be blocked; fall through to detection.
  }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  const byZone = ZONE_CURRENCY.find(([prefix]) => zone.startsWith(prefix ?? ''))?.[1];
  if (byZone && SUPPORTED.has(byZone)) return { code: byZone, reason: 'region' };
  for (const lang of navigator.languages ?? []) {
    const region = new Intl.Locale(lang).region;
    const code = region ? REGION_CURRENCY[region] : undefined;
    if (code && SUPPORTED.has(code)) return { code, reason: 'region' };
  }
  return { code: 'USD', reason: 'default' };
}

/** @param {string} code */
export function saveCurrency(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore: the choice still applies for this page view.
  }
  document.dispatchEvent(new CustomEvent('ss:currency', { detail: { code } }));
}

/** @param {string} code */
export function localeFor(code) {
  return plans.currencies.find((c) => c.code === code)?.locale ?? 'en';
}

/**
 * Formats integer minor units for display.
 * @param {number} minor
 * @param {string} code
 */
export function formatMinor(minor, code) {
  const digits = plans.currencies.find((c) => c.code === code)?.minorUnits ?? 2;
  const factor = 10 ** digits;
  return new Intl.NumberFormat(localeFor(code), {
    style: 'currency',
    currency: code,
    maximumFractionDigits: minor % factor === 0 ? 0 : digits,
  }).format(minor / factor);
}
