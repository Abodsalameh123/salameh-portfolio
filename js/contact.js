/**
 * js/contact.js
 * Copy buttons, link binding and the contact form.
 *
 * HONESTY RULE: the form only says "sent" when the email service really
 * accepted the message. Until you add your EmailJS keys in js/data/site.js,
 * it tells the visitor nothing was sent and offers an "open in email app" link.
 */
import { site, whatsappUrl } from './data/site.js';
import { $, $$, showToast } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';
import { isBackendOn } from './remote.js';

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const COOLDOWN_MS = 20000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ------------------------------------------------------------------ */
/* Links (hero icons, contact list) are filled from js/data/site.js    */
/* ------------------------------------------------------------------ */
export function bindSiteLinks() {
  const urls = {
    github: site.github,
    linkedin: site.linkedin,
    email: `mailto:${site.email}`,
    phone: `tel:${site.phoneInternational}`,
    whatsapp: whatsappUrl,
  };
  $$('[data-site-link]').forEach((link) => {
    link.href = urls[link.dataset.siteLink] || '#';
  });
}

/* ------------------------------------------------------------------ */
/* Copy buttons                                                        */
/* ------------------------------------------------------------------ */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / non-secure contexts
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;inset-block-start:0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    area.remove();
    return copied;
  }
}

function initCopyButtons() {
  const values = { email: site.email, phone: site.phoneDisplay };
  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const copied = await copyText(values[button.dataset.copy]);
      showToast(copied ? t('common.copied') : t('common.copyFailed'), { type: copied ? 'info' : 'warning' });
    });
  });
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */
const isEmailServiceConfigured = () => Object.values(site.emailjs).every((value) => typeof value === 'string' && value.trim() !== '');

function validate(values) {
  const errors = {};
  if (values.name.length < 2) errors.name = values.name ? t('contact.form.nameShort') : t('contact.form.required');
  if (!values.email) errors.email = t('contact.form.required');
  else if (!EMAIL_PATTERN.test(values.email)) errors.email = t('contact.form.emailInvalid');
  if (values.subject.length < 3) errors.subject = values.subject ? t('contact.form.subjectShort') : t('contact.form.required');
  if (!values.message) errors.message = t('contact.form.required');
  else if (values.message.length < 10) errors.message = t('contact.form.messageShort');
  else if (values.message.length > 2000) errors.message = t('contact.form.messageLong');
  return errors;
}

async function sendWithEmailJs(values) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        service_id: site.emailjs.serviceId,
        template_id: site.emailjs.templateId,
        user_id: site.emailjs.publicKey, // the PUBLIC key (safe in the browser)
        // These names must match the {{variables}} in your EmailJS template (see README).
        template_params: {
          from_name: values.name,
          reply_to: values.email,
          subject: values.subject,
          message: values.message,
        },
      }),
    });
    return response.ok;
  } finally {
    window.clearTimeout(timeout);
  }
}

function initForm() {
  const form = $('#contact-form');
  const status = $('#form-status');
  const submit = $('#contact-submit');
  const submitLabel = $('#contact-submit-label');
  const fields = ['name', 'email', 'subject', 'message'];
  let lastSentAt = 0;

  const showStatus = (type, message, extraLink) => {
    status.hidden = false;
    status.dataset.type = type;
    status.textContent = message;
    if (extraLink) {
      status.append(document.createElement('br'), extraLink);
    }
  };

  const showFieldErrors = (errors) => {
    fields.forEach((name) => {
      const input = form.elements[name];
      const message = $(`#error-${name}`);
      const hasError = Boolean(errors[name]);
      input.setAttribute('aria-invalid', String(hasError));
      message.hidden = !hasError;
      message.textContent = errors[name] || '';
    });
  };

  const setLoading = (loading) => {
    form.classList.toggle('is-loading', loading);
    submit.disabled = loading;
    submit.setAttribute('aria-busy', String(loading));
    submitLabel.textContent = loading ? t('contact.form.sending') : t('contact.form.send');
  };

  // Clear a field's error as soon as the visitor edits it
  fields.forEach((name) => {
    form.elements[name].addEventListener('input', () => {
      form.elements[name].setAttribute('aria-invalid', 'false');
      $(`#error-${name}`).hidden = true;
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.hidden = true;

    // Honeypot: real visitors never see or fill this field. Bots do. Silently ignore them.
    if (form.elements.website.value.trim() !== '') return;

    const values = Object.fromEntries(fields.map((name) => [name, form.elements[name].value.trim()]));
    const errors = validate(values);
    showFieldErrors(errors);
    const firstInvalid = fields.find((name) => errors[name]);
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      showStatus('error', t('contact.form.fixErrors'));
      return;
    }

    if (Date.now() - lastSentAt < COOLDOWN_MS) {
      showStatus('info', t('contact.form.cooldown'));
      return;
    }

    // Admin panel backend (PHP + MySQL): the message is saved in the database.
    // We only say "sent" when the server really answered { ok: true }.
    if (isBackendOn()) {
      setLoading(true);
      try {
        const response = await fetch('api/contact.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        const result = await response.json().catch(() => ({}));
        if (response.ok && result.ok === true) {
          lastSentAt = Date.now();
          form.reset();
          showFieldErrors({});
          showStatus('success', t('contact.form.success'));
        } else {
          showStatus(response.status === 429 ? 'info' : 'error', response.status === 429 ? t('contact.form.cooldown') : t('contact.form.failure'));
        }
      } catch {
        showStatus('error', t('contact.form.failure'));
      } finally {
        setLoading(false);
      }
      return;
    }

    // Not configured yet: be honest and offer a working alternative.
    if (!isEmailServiceConfigured()) {
      console.info('[Portfolio] The contact form is not connected yet. See "Contact form (EmailJS)" in README.md.');
      const mailto = document.createElement('a');
      mailto.href = `mailto:${site.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(
        `${values.message}\n\n${values.name} (${values.email})`,
      )}`;
      mailto.textContent = t('contact.form.mailtoFallback');
      showStatus('info', t('contact.form.notConfigured'), mailto);
      return;
    }

    setLoading(true);
    try {
      const ok = await sendWithEmailJs(values);
      if (ok) {
        lastSentAt = Date.now();
        form.reset();
        showFieldErrors({});
        showStatus('success', t('contact.form.success'));
      } else {
        showStatus('error', t('contact.form.failure'));
      }
    } catch {
      showStatus('error', t('contact.form.failure'));
    } finally {
      setLoading(false);
    }
  });

  window.addEventListener(LANGUAGE_EVENT, () => {
    // Messages already on screen were written in the previous language: clear them.
    status.hidden = true;
    showFieldErrors({});
    if (!form.classList.contains('is-loading')) submitLabel.textContent = t('contact.form.send');
  });
}

export function initContact() {
  bindSiteLinks();
  initCopyButtons();
  initForm();
}
