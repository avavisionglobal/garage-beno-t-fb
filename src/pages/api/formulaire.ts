/*
 * Reçoit les formulaires du site (contact, partenaires) et les transmet par e-mail via Resend.
 *
 * Variables d'environnement (Vercel, Production uniquement) :
 *   RESEND_API_KEY     clé Resend limitée à l'envoi (« Sending access ») et au domaine d'expédition
 *   CONTACT_TO_EMAIL   destinataire fixe des demandes (le garage)
 *   CONTACT_FROM_EMAIL expéditeur, sur un domaine validé chez Resend, ex. « Site Garage Benoit <formulaires@domaine.ch> »
 *
 * Le destinataire ne vient jamais de la requête : le formulaire ne peut écrire qu'au garage.
 * Les données des visiteurs ne sont pas écrites dans les journaux.
 */
import type { APIRoute } from 'astro';

export const prerender = false;

const FORMS = {
  contact: {
    label: 'Formulaire de contact',
    fields: { nom: 'Contact-Name', email: 'Votre-e-mail', message: 'Contact-Area' },
  },
  partenaire: {
    label: 'Formulaire partenaires',
    fields: { nom: 'name', email: 'email', message: 'field' },
  },
} as const;

type FormKey = keyof typeof FORMS;

const LIMITS = { nom: 256, email: 256, message: 5000 };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const HONEYPOT = 'site_web';

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '';

export const POST: APIRoute = async ({ request, url }) => {
  // Même origine seulement : la route ne sert que les formulaires du site.
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== url.host) return json(403, { ok: false });
  if (!request.headers.get('content-type')?.includes('application/json')) return json(415, { ok: false });

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 20_000) return json(413, { ok: false });
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false });
  }

  // Champ piège invisible : un robot le remplit, un visiteur non. On répond « reçu » sans rien envoyer.
  if (clean(body[HONEYPOT], 500)) return json(200, { ok: true });

  const formKey = body.formulaire as FormKey;
  const form = FORMS[formKey];
  if (!form) return json(400, { ok: false });

  const nom = clean(body[form.fields.nom], LIMITS.nom).replace(/\s+/g, ' ');
  const email = clean(body[form.fields.email], LIMITS.email);
  const message = clean(body[form.fields.message], LIMITS.message);
  if (!nom || !EMAIL_RE.test(email) || (formKey === 'contact' && !message)) {
    return json(422, { ok: false });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error('[formulaire] configuration incomplète', { RESEND_API_KEY: !!apiKey, CONTACT_TO_EMAIL: !!to, CONTACT_FROM_EMAIL: !!from });
    return json(500, { ok: false });
  }

  const page = clean(body.page, 200);
  const text = [
    `${form.label} — garagebenoit.com`,
    '',
    `Nom : ${nom}`,
    `E-mail : ${email}`,
    page ? `Page : ${page}` : '',
    '',
    'Message :',
    message || '(vide)',
    '',
    'Répondez directement à cet e-mail pour écrire à la personne.',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');

  const html = `
    <p><strong>${escapeHtml(form.label)}</strong> — garagebenoit.com</p>
    <p><strong>Nom :</strong> ${escapeHtml(nom)}<br>
       <strong>E-mail :</strong> ${escapeHtml(email)}${page ? `<br><strong>Page :</strong> ${escapeHtml(page)}` : ''}</p>
    <p><strong>Message :</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(message || '(vide)')}</p>
    <p style="color:#666">Répondez directement à cet e-mail pour écrire à la personne.</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'garagebenoit-site/1.0',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: [email],
      subject: `${form.label} : ${nom.slice(0, 80)}`,
      text,
      html,
      tags: [{ name: 'formulaire', value: formKey }],
    }),
  }).catch(() => null);

  if (!res?.ok) {
    console.error('[formulaire] envoi Resend refusé', { status: res?.status ?? 'réseau' });
    return json(502, { ok: false });
  }
  return json(200, { ok: true });
};

export const ALL: APIRoute = () => json(405, { ok: false });
