# Connect & Convert — Lead Generation Landing Page

This is a responsive, CRO-oriented website for a digital marketing agency serving Education and Real Estate businesses.

## Included
- `index.html` — landing page and lead form
- `thank-you.html` — dedicated thank-you page\n- `privacy-policy.html` — starter privacy notice; complete the placeholders before launch
- `api/lead.js` — Vercel serverless API endpoint
- `google-apps-script.js` — saves leads into Google Sheets
- `vercel.json` — clean deployment configuration

## Important: not publish-ready until configured
The website design and code are built, but the form requires the Google Sheets webhook setup below. Until the environment variables are configured, the API intentionally rejects submissions rather than pretending a lead was saved.

## A. Connect Google Sheets (free)
1. Create a Google Sheet named `Connect & Convert Leads`.
2. In the sheet, choose Extensions → Apps Script.
3. Copy the contents of `google-apps-script.js` into the Apps Script editor and save.
4. In Apps Script, open Project Settings → Script Properties. Add:
   - Property: `LEAD_WEBHOOK_SECRET`
   - Value: create a long random secret (at least 32 characters). Keep it private.
5. Deploy → New deployment → Select type: Web app.
6. Execute as: Me. Who has access: Anyone. Deploy and authorize. Copy the Web App URL ending in `/exec`.
7. Do not put the secret in frontend HTML or share it publicly.

## B. Deploy on Vercel
Commercial-use warning: Vercel Hobby terms are for personal, non-commercial use. This is an agency lead-generation site. Do not use Hobby for a commercial campaign; select a plan that permits the intended use or use a host whose free tier explicitly allows it.
1. Upload this project to a GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Other. Build command: leave blank. Output directory: `.` (or leave default if detected).
4. In Vercel → Project → Settings → Environment Variables, add:
   - `GOOGLE_APPS_SCRIPT_URL` = your Apps Script `/exec` URL
   - `LEAD_WEBHOOK_SECRET` = exactly the same secret as Script Properties
   - `SITE_ORIGIN` = your deployed site origin, e.g. `https://your-domain.example` (no trailing slash)
5. Redeploy after adding environment variables.
6. Test with a genuine test lead and confirm a new row appears in Google Sheets before advertising.

## C. Add Google Tag Manager
1. Create a GTM account and Web container. Copy the container ID (`GTM-XXXXXXX`).
2. Add the official GTM `<script>` snippet inside `<head>` on BOTH `index.html` and `thank-you.html`, replacing the placeholder. Add the official GTM `<noscript>` iframe immediately after the opening `<body>` on BOTH pages.
3. Publish/redeploy the site.
4. In GTM Preview / Tag Assistant, verify the container loads.
5. Create a Google tag using your GA4 Measurement ID and trigger it on All Pages.
6. Create Custom Event triggers for:
   - `generate_lead` (primary conversion; fires on thank-you only after a confirmed backend response)
   - `form_start`
   - `cta_click`
   - `whatsapp_click`
   - `phone_click`
7. Send events to GA4 with GA4 Event tags. Mark `generate_lead` as a key event in GA4.
8. For Google Ads, create a website lead conversion action and configure its Conversion ID + Label in a GTM Google Ads Conversion Tracking tag, using the `generate_lead` custom-event trigger. Add Conversion Linker on all pages. Do not configure Google Ads conversion using a generic submit-button click.
9. Use GTM Preview and GA4 DebugView / Realtime to verify. A test form should create one row in Sheets and one `generate_lead` event only after the server returns success.

## D. Privacy and launch checklist
- Publish a real Privacy Policy that explains what data is collected, why, retention, sharing and contact details.
- Confirm consent wording and operational privacy obligations for your jurisdiction.
- Do not send names, phone numbers, emails or message contents to GA4 or Google Ads. Only send non-identifying event parameters such as form_id and industry.
- Use the real agency email and business address where appropriate.
- Verify phone and WhatsApp number: +91 9451912777.
- Use HTTPS and test on mobile.
- Do not run paid campaigns until form delivery, consent, privacy notice and conversion tracking are verified.

## Tracking events already pushed to `dataLayer`
- `form_start`
- `generate_lead` (only on thank-you redirect after successful API response)
- `cta_click`
- `whatsapp_click`
- `phone_click`

## Vercel configuration
`vercel.json` routes `/api/lead` to the serverless function in `api/lead.js`. No framework build is required.


## Thank-you page troubleshooting
- The thank-you page is a separate file at `/thank-you.html`.
- The form redirects there only after `/api/lead` confirms that the Google Apps Script webhook saved the lead.
- If the page does not open, first configure `GOOGLE_APPS_SCRIPT_URL`, `LEAD_WEBHOOK_SECRET`, and `SITE_ORIGIN` in Vercel, then redeploy.
- Test from the deployed homepage, not by opening `index.html` directly from a local file.
- If the API returns an error, the form shows an error message and does not redirect; this avoids recording a conversion for a lead that was not stored.
- Do not change the form to redirect on every button click: that would count failed or incomplete submissions as conversions.
