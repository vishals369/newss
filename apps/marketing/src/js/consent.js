import { config } from './config.js';

const { name, version, maxAgeDays } = config.consentCookie;

/** @returns {{ analytics: boolean } | null} */
export function readConsent() {
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  if (!match) return null;
  const [v, choice] = decodeURIComponent(match.slice(name.length + 1)).split('.');
  if (Number(v) !== version) return null;
  return { analytics: choice === 'a' };
}

/** @param {{ analytics: boolean }} consent */
function writeConsent(consent) {
  const value = `${version}.${consent.analytics ? 'a' : 'n'}`;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeDays * 86400}; Path=/; SameSite=Lax${secure}`;
}

let analyticsLoaded = false;
function loadAnalytics() {
  if (analyticsLoaded || !config.analyticsSrc) return;
  analyticsLoaded = true;
  const manifest = document.querySelector('meta[name="ss:analytics"]');
  const script = document.createElement('script');
  script.type = 'module';
  script.src = manifest?.getAttribute('content') || config.analyticsSrc;
  script.dataset.analytics = '';
  document.head.append(script);
}

export function initConsent() {
  const banner = document.getElementById('consent-banner');
  const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById('consent-dialog'));
  const toggle = /** @type {HTMLInputElement | null} */ (document.getElementById('consent-analytics'));
  const current = readConsent();

  if (current?.analytics) loadAnalytics();
  if (!current && banner) banner.hidden = false;

  /** @param {{ analytics: boolean }} consent */
  const apply = (consent) => {
    const before = readConsent();
    writeConsent(consent);
    if (banner) banner.hidden = true;
    if (consent.analytics) loadAnalytics();
    // Withdrawing consent: reload so any analytics already running stops.
    else if (before?.analytics) location.reload();
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const choice = target?.closest('[data-consent]')?.getAttribute('data-consent');
    if (choice) apply({ analytics: choice === 'accept' });
    if (target?.closest('[data-consent-open]') && dialog && toggle) {
      toggle.checked = readConsent()?.analytics ?? false;
      dialog.showModal();
    }
  });

  dialog?.addEventListener('close', () => {
    if (dialog.returnValue === 'save' && toggle) apply({ analytics: toggle.checked });
  });
}
