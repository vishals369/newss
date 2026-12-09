import plans from '../data/plans.json';
import { detectCurrency, formatMinor, saveCurrency } from './currency.js';

const select = /** @type {HTMLSelectElement | null} */ (document.getElementById('currency'));
const label = document.querySelector('[data-currency-label]');
const reason = document.querySelector('[data-currency-reason]');
const REASONS = { saved: 'your saved choice', region: 'based on your region', default: 'change it above if needed' };

/** @param {string} code @param {'saved' | 'region' | 'default'} why */
function render(code, why) {
  for (const el of document.querySelectorAll('[data-price]')) {
    const plan = plans.plans.find((p) => p.code === el.getAttribute('data-price'));
    const minor = plan ? /** @type {Record<string, number>} */ (plan.prices)[code] : undefined;
    if (minor === undefined) continue;
    const annual = el.getAttribute('data-interval') === 'annual';
    el.textContent = formatMinor(annual ? Math.round((minor * plans.annualMonthsCharged) / 12) : minor, code);
  }
  if (label) label.textContent = code;
  if (reason) reason.textContent = REASONS[why];
  if (select) select.value = code;
}

if (select) {
  const detected = detectCurrency();
  render(detected.code, detected.reason);
  select.addEventListener('change', () => {
    saveCurrency(select.value);
    render(select.value, 'saved');
  });
}
