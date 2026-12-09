// KŌMØ Dental — inscription sur la liste d'attente du bilan OralScan (page /dental).
// Même acheminement que /api/professional-contact : un e-mail à l'équipe via Brevo ou Resend,
// selon la clé configurée. Aucune donnée de santé n'est demandée ni transmise.
const CONTACT_TO = process.env.KOMO_CONTACT_TO_EMAIL || 'contact@komolongevity.com';
const CONTACT_FROM = process.env.KOMO_CONTACT_FROM_EMAIL || 'contact@komolongevity.com';

const trim = (value, max = 200) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const WHERE = { home: 'At home', practice: 'At a partner practice', any: 'No preference' };
const LANGS = ['en', 'fr', 'es'];

function parseBody(request) {
  if (!request.body) return {};
  if (typeof request.body === 'object') return request.body;
  try { return JSON.parse(request.body); } catch (_) { return {}; }
}

function cleanEntry(input) {
  return {
    firstName: trim(input.firstName, 100),
    email: trim(input.email, 180).toLowerCase(),
    postcode: trim(input.postcode, 12),
    where: Object.hasOwn(WHERE, input.where) ? input.where : 'any',
    lang: LANGS.includes(input.lang) ? input.lang : 'en',
    page: trim(input.page, 200),
    consent: input.consent === true,
    honeypot: trim(input.website, 200)
  };
}

function buildEmail(entry) {
  const subject = `[KŌMØ DENTAL] Waitlist — ${entry.firstName} (${entry.lang.toUpperCase()})`;
  const rows = [
    ['First name', entry.firstName], ['Email', entry.email], ['Postcode', entry.postcode || '—'],
    ['Preferred place', WHERE[entry.where]], ['Language', entry.lang.toUpperCase()], ['Page', entry.page || '—'],
    ['Consent to be contacted', entry.consent ? 'Yes' : 'No'], ['Received', new Date().toISOString()]
  ];
  const html = `<!doctype html><html><body style="margin:0;background:#f2ede4;font-family:Arial,Helvetica,sans-serif;color:#121212"><div style="max-width:620px;margin:0 auto;padding:28px 18px"><div style="background:#060606;color:#f2ede4;padding:22px 26px;border-radius:16px 16px 0 0"><div style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#e8442e">KŌMØ Dental · Waitlist</div><h1 style="font-size:22px;line-height:1.25;margin:10px 0 0">${escapeHtml(entry.firstName)}</h1></div><div style="background:#fff;padding:8px 18px 20px;border-radius:0 0 16px 16px"><table role="presentation" style="width:100%;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:9px 12px;border-bottom:1px solid #ece7dd;color:#6b675f;font-size:13px;width:190px">${escapeHtml(k)}</td><td style="padding:9px 12px;border-bottom:1px solid #ece7dd;font-size:14px">${escapeHtml(v)}</td></tr>`).join('')}</table></div></div></body></html>`;
  const text = ['KŌMØ Dental — waitlist', '', ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
  return { subject, html, text };
}

async function sendWithBrevo(entry, email) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'KŌMØ Website', email: CONTACT_FROM },
      to: [{ email: CONTACT_TO, name: 'KŌMØ' }],
      replyTo: { email: entry.email, name: entry.firstName || entry.email },
      subject: email.subject, htmlContent: email.html, textContent: email.text,
      tags: ['website', 'dental-waitlist']
    })
  });
  if (!response.ok) throw new Error(`brevo_${response.status}`);
}

async function sendWithResend(entry, email) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: `KŌMØ Website <${CONTACT_FROM}>`, to: [CONTACT_TO], reply_to: entry.email, subject: email.subject, html: email.html, text: email.text })
  });
  if (!response.ok) throw new Error(`resend_${response.status}`);
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const entry = cleanEntry(parseBody(request));

  // Pot de miel : les robots reçoivent une réponse positive, sans envoi.
  if (entry.honeypot) return response.status(200).json({ ok: true });

  if (!entry.firstName || !isEmail(entry.email) || !entry.consent) {
    return response.status(400).json({ ok: false, error: 'invalid_payload' });
  }

  const email = buildEmail(entry);
  try {
    if (process.env.BREVO_API_KEY) {
      await sendWithBrevo(entry, email);
    } else if (process.env.RESEND_API_KEY) {
      await sendWithResend(entry, email);
    } else {
      return response.status(503).json({ ok: false, error: 'email_provider_not_configured' });
    }
    return response.status(200).json({ ok: true });
  } catch (error) {
    console.error('[dental-waitlist]', error.message);
    return response.status(502).json({ ok: false, error: 'send_failed' });
  }
}
