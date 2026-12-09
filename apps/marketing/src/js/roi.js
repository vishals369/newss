import { detectCurrency, localeFor } from './currency.js';
import { estimateRecovery } from './roi-math.js';

const form = /** @type {HTMLFormElement | null} */ (document.querySelector('[data-roi]'));

/** @param {HTMLFormElement} root @param {string} name */
const num = (root, name) => {
  const input = /** @type {HTMLInputElement | null} */ (root.elements.namedItem(name));
  const value = Number(input?.value);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

/** Example starting tickets per currency. Inputs only, not claims; visitors change them. */
const EXAMPLE_TICKET = /** @type {Record<string, number>} */ ({ INR: 1500, USD: 60, EUR: 55, GBP: 50, AED: 220, AUD: 90, CAD: 80, SGD: 80 });

if (form) {
  let currency = detectCurrency().code;
  const ticket = /** @type {HTMLInputElement | null} */ (form.elements.namedItem('ticket'));
  let ticketEdited = false;
  ticket?.addEventListener('input', () => {
    ticketEdited = true;
  });
  const applyExampleTicket = () => {
    if (ticket && !ticketEdited) ticket.value = String(EXAMPLE_TICKET[currency] ?? 60);
  };
  applyExampleTicket();
  const set = (/** @type {string} */ sel, /** @type {string} */ text) => {
    const el = form.querySelector(sel);
    if (el) el.textContent = text;
  };
  const update = () => {
    const fmt = new Intl.NumberFormat(localeFor(currency), { style: 'currency', currency, maximumFractionDigits: 0 });
    const r = estimateRecovery({
      staff: num(form, 'staff'),
      appointments: num(form, 'appointments'),
      ticket: num(form, 'ticket'),
      noShowRate: num(form, 'noShowRate'),
      recoveryRate: num(form, 'recoveryRate'),
    });
    set('[data-roi-annual]', fmt.format(r.recoveredAnnual));
    set('[data-roi-monthly]', fmt.format(r.recoveredMonthly));
    set('[data-roi-lost]', fmt.format(r.lostMonthly));
    set('[data-roi-currency]', currency);
    set('#roi-noshow-out', String(num(form, 'noShowRate')));
    set('#roi-recovery-out', String(num(form, 'recoveryRate')));
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  document.addEventListener('ss:currency', (e) => {
    currency = /** @type {CustomEvent<{ code: string }>} */ (e).detail.code;
    applyExampleTicket();
    update();
  });
  update();
}
