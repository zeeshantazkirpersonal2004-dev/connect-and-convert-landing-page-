// Vercel serverless function. Receives the form and securely forwards it to Google Apps Script.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, message: 'Method not allowed' });
  const origin = req.headers.origin;
  const allowed = process.env.SITE_ORIGIN;
  if (allowed && origin && origin !== allowed) return res.status(403).json({ ok: false, message: 'Origin not allowed' });
  const webhook = process.env.GOOGLE_APPS_SCRIPT_URL;
  const secret = process.env.LEAD_WEBHOOK_SECRET;
  if (!webhook || !secret) return res.status(503).json({ ok: false, message: 'Lead form is not configured yet. Please contact us on WhatsApp.' });
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const name = String(b.name || '').trim();
  const business = String(b.business || '').trim();
  const phone = String(b.phone || '').trim();
  const email = String(b.email || '').trim();
  const industry = String(b.industry || '').trim();
  if (!name || !business || !phone || !['Education','Real Estate'].includes(industry) || b.consent !== true) {
    return res.status(400).json({ ok: false, message: 'Please complete the required fields and consent.' });
  }
  if (!/^[0-9+() -]{8,18}$/.test(phone) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return res.status(400).json({ ok: false, message: 'Please check your phone number or email address.' });
  }
  const lead = {
    name: name.slice(0,90), business: business.slice(0,120), phone: phone.slice(0,18),
    email: email.slice(0,120), industry, service: String(b.service||'').slice(0,80),
    message: String(b.message||'').slice(0,1000), source: 'Connect & Convert website',
    page: 'landing-page', submittedAt: new Date().toISOString()
  };
  try {
    const upstream = await fetch(webhook, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, lead })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || data.ok !== true) throw new Error('Lead destination rejected the submission');
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Lead forwarding failed:', e.message);
    return res.status(502).json({ ok: false, message: 'We could not save your enquiry right now. Please try again or contact us on WhatsApp.' });
  }
}