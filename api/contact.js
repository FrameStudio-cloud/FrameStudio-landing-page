import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

/**
 * POST /api/contact — the website's one way in.
 *
 * An enquiry has two destinations on purpose:
 *
 *   the dashboard   a `contact_messages` row, which is the record: it can be
 *                   marked read, answered, annotated and counted.
 *   email           a notification, so somebody hears about it now rather than
 *                   when they next open the dashboard.
 *
 * Neither is allowed to take the other down. The row is written first, because
 * a mailing outage should not lose an enquiry; if the row cannot be written the
 * email still goes, because a missed record is cheaper than a missed customer.
 * The request only fails when both fail — otherwise the visitor sees "that did
 * not send" for a message that did.
 *
 * Own Supabase client rather than the invoice module's, the same way
 * `pricingApi.js` and `invoiceApi.js` each own theirs: this is a public,
 * sessionless path and has no business importing invoice plumbing.
 */

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

/** Everything below is interpolated into an email, so escape it. */
const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Subjects are headers: a newline in one is a header-injection bug. */
const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').slice(0, 160)

/**
 * The dashboard row. Returns the new id, or null when the write did not happen
 * (no credentials, or the RPC refused) — a null here is logged, not thrown.
 */
async function fileEnquiry(enquiry) {
  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.warn('contact: no Supabase service credentials — enquiry was not filed')
    return null
  }

  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data, error } = await supabase.rpc('submit_enquiry', {
      p_name: enquiry.name,
      p_email: enquiry.email || null,
      p_phone: enquiry.phone || null,
      p_services: enquiry.services,
      p_package: enquiry.package || '',
      p_message: enquiry.message,
      p_source: enquiry.source === 'chat' ? 'chat' : 'contact',
    })

    if (error) {
      console.warn('contact: enquiry was not filed —', error.message)
      return null
    }
    return data
  } catch (err) {
    console.warn('contact: enquiry was not filed —', err?.message)
    return null
  }
}

/**
 * The services a visitor ticked, as a clean array.
 *
 * Accepts an array (the form), a comma-separated string (the chat handoff, and
 * anything else that posts here), or nothing at all. Capped so one submission
 * cannot carry a paragraph in the field the dashboard renders as badges.
 */
function normalizeServices(input) {
  const list = Array.isArray(input) ? input : String(input || '').split(',')
  return [...new Set(list.map((value) => oneLine(value).trim()).filter(Boolean))].slice(0, 8)
}

async function sendEmail(enquiry) {
  const { name, email, phone, services, package: plan, message, source } = enquiry
  const fromChat = source === 'chat'
  const resend = new Resend(process.env.RESEND_API_KEY)
  const serviceLabel = services.length ? services.join(', ') : 'Not specified'

  await resend.emails.send({
    from: 'FrameStudio <noreply@keel.framestudio.co.ke>',
    to: 'email.framestudio@gmail.com',
    ...(email ? { replyTo: email } : {}),
    subject: `${fromChat ? '[Chat] ' : ''}New Contact: ${oneLine(name)} — ${oneLine(services[0] || plan || 'General')}`,
    html: `
      <h2>${fromChat ? 'New chat enquiry' : 'New Contact Form Submission'}</h2>
      <table style="border-collapse:collapse;width:100%;max-width:500px;">
        <tr><td style="padding:8px 0;color:#666;font-weight:600;">Name</td><td style="padding:8px 0;">${escapeHtml(name)}</td></tr>
        ${email ? `<tr><td style="padding:8px 0;color:#666;font-weight:600;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>` : ''}
        ${phone ? `<tr><td style="padding:8px 0;color:#666;font-weight:600;">Phone</td><td style="padding:8px 0;"><a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a></td></tr>` : ''}
        ${plan ? `<tr><td style="padding:8px 0;color:#666;font-weight:600;">Package</td><td style="padding:8px 0;">${escapeHtml(plan)}</td></tr>` : ''}
        <tr><td style="padding:8px 0;color:#666;font-weight:600;">Service</td><td style="padding:8px 0;">${escapeHtml(serviceLabel)}</td></tr>
      </table>
      <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
      <p style="color:#333;line-height:1.6;white-space:pre-line;">${escapeHtml(message)}</p>
    `,
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body || {}
  const { name, email, phone, service, services, package: plan, message, source } = body

  // A phone is enough: the site chat asks for "a phone number or an email".
  // The contact form still sends both, so nothing there changes.
  if (!name || !message || (!email && !phone)) {
    return res.status(400).json({ error: 'Name, and an email or phone, are required' })
  }

  const enquiry = {
    name: oneLine(name),
    email: email ? oneLine(email) : '',
    phone: phone ? oneLine(phone) : '',
    services: normalizeServices(services ?? service),
    package: oneLine(plan),
    message: String(message).slice(0, 5000),
    source: source === 'chat' ? 'chat' : 'contact',
  }

  // Both paths run; only a total failure is an error the visitor should see.
  const [filed, mailed] = await Promise.allSettled([fileEnquiry(enquiry), sendEmail(enquiry)])

  const filedOk = filed.status === 'fulfilled' && Boolean(filed.value)
  const mailedOk = mailed.status === 'fulfilled'

  if (mailed.status === 'rejected') console.error('Resend error:', mailed.reason)

  if (!filedOk && !mailedOk) {
    return res.status(500).json({ error: 'Failed to send message' })
  }

  return res.status(200).json({ success: true, id: filedOk ? filed.value : null })
}
