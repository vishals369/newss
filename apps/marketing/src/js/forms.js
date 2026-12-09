import { config } from './config.js';

/** @typedef {HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement} Field */

const MESSAGES = /** @type {Record<string, (f: Field) => string>} */ ({
  valueMissing: (f) => (f instanceof HTMLSelectElement ? `Choose your ${labelText(f).toLowerCase()}.` : `Enter your ${labelText(f).toLowerCase()}.`),
  typeMismatch: () => 'Enter an email address like name@yoursalon.com.',
  tooShort: (f) => `${labelText(f)} must be at least ${f.getAttribute('minlength')} characters.`,
  tooLong: (f) => `${labelText(f)} must be at most ${f.getAttribute('maxlength')} characters.`,
  patternMismatch: () => 'Enter a phone number using digits, spaces and an optional + country code.',
  rangeUnderflow: (f) => `${labelText(f)} must be at least ${f.getAttribute('min')}.`,
  rangeOverflow: (f) => `${labelText(f)} must be at most ${f.getAttribute('max')}.`,
  badInput: (f) => `Enter a valid ${labelText(f).toLowerCase()}.`,
});

/** @param {Field} field */
function labelText(field) {
  const label = field.labels?.[0];
  return (label?.firstChild?.textContent ?? field.name).trim();
}

/** @param {Field} field */
function messageFor(field) {
  for (const key of Object.keys(MESSAGES)) {
    if (field.validity[/** @type {keyof ValidityState} */ (key)]) return MESSAGES[key]?.(field) ?? 'Check this field.';
  }
  return field.validationMessage;
}

/** @param {HTMLFormElement} form @param {Field} field @param {string} message */
function showError(form, field, message) {
  const el = form.querySelector(`#${CSS.escape(field.id)}-error`);
  if (el) el.textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

/** @param {HTMLFormElement} form @returns {Field[]} */
function fields(form) {
  return /** @type {Field[]} */ ([...form.elements]).filter((el) => 'validity' in el && el.name && el.type !== 'hidden' && !el.closest('.hp'));
}

/** @param {HTMLFormElement} form */
function validate(form) {
  const invalid = [];
  for (const field of fields(form)) {
    if (field instanceof HTMLInputElement) field.value = field.type === 'checkbox' ? field.value : field.value.trim();
    const message = field.checkValidity() ? '' : messageFor(field);
    showError(form, field, message);
    if (message) invalid.push({ field, message });
  }
  return invalid;
}

/** @param {HTMLElement} status @param {'error' | 'success' | 'info'} kind @param {string} html */
function setStatus(status, kind, html) {
  status.dataset.kind = kind;
  status.innerHTML = html;
}

const escapeHtml = (/** @type {string} */ s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** @param {HTMLFormElement} form */
function enhance(form) {
  const status = /** @type {HTMLElement} */ (form.querySelector('.form-status'));
  const submit = /** @type {HTMLButtonElement} */ (form.querySelector('[type="submit"]'));
  const set = (/** @type {string} */ name, /** @type {string} */ value) => {
    const input = form.elements.namedItem(name);
    if (input instanceof HTMLInputElement) input.value = value;
  };
  set('startedAt', String(Date.now()));
  set('page', location.pathname);
  set('plan', new URLSearchParams(location.search).get('plan') ?? '');
  form.noValidate = true;
  // Errors passed back by the API's no-JS redirect (?error=validation|rate_limited|server).
  const returned = new URLSearchParams(location.search).get('error');
  if (returned) {
    const text = {
      validation: 'Some details were missing or invalid. Please check the form and try again.',
      rate_limited: 'Too many attempts from your connection. Please wait a few minutes and try again.',
      server: 'We could not send your details just now. Please try again.',
    }[returned];
    if (text) setStatus(status, 'error', text);
  }
  let attempted = false;
  let sending = false;

  form.addEventListener('input', (event) => {
    if (!attempted) return;
    const field = /** @type {Field} */ (event.target);
    if ('validity' in field) showError(form, field, field.checkValidity() ? '' : messageFor(field));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    attempted = true;
    const invalid = validate(form);
    if (invalid.length) {
      setStatus(
        status,
        'error',
        `<div class="error-summary"><h2>There ${invalid.length === 1 ? 'is a problem' : `are ${invalid.length} problems`} with your details</h2><ul>${invalid
          .map((i) => `<li><a href="#${i.field.id}">${escapeHtml(i.message)}</a></li>`)
          .join('')}</ul></div>`,
      );
      status.focus();
      return;
    }

    sending = true;
    submit.setAttribute('aria-disabled', 'true');
    setStatus(status, 'info', 'Sending…');
    const data = Object.fromEntries(new FormData(form));
    const payload = { ...data, marketingConsent: data['marketingConsent'] === 'true' };
    try {
      const response = await fetch(`${config.apiOrigin}${config.leadsPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok) {
        location.assign(`/contact/thanks/?intent=${encodeURIComponent(String(data['intent'] ?? 'demo'))}`);
        return;
      }
      if (response.status === 429) {
        setStatus(status, 'error', 'Too many attempts from your connection. Please wait a few minutes and try again.');
      } else if (response.status === 400) {
        const body = await response.json().catch(() => ({}));
        const errors = /** @type {Record<string, string>} */ (body?.fieldErrors ?? {});
        for (const [name, message] of Object.entries(errors)) {
          const field = form.elements.namedItem(name);
          if (field && 'validity' in field) showError(form, /** @type {Field} */ (field), message);
        }
        setStatus(status, 'error', 'Please check the highlighted fields.');
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch {
      setStatus(status, 'error', 'We could not send your details just now. Please try again, or email <a href="mailto:hello@spalonsoft.com">hello@spalonsoft.com</a>.');
    } finally {
      sending = false;
      submit.removeAttribute('aria-disabled');
    }
    status.focus();
  });
}

for (const form of document.querySelectorAll('form[data-lead-form]')) enhance(/** @type {HTMLFormElement} */ (form));
