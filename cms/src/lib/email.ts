// Resend wrapper — lazily initialized so a missing RESEND_API_KEY doesn't crash `next build`.
// RESEND_FROM defaults to Resend's own test sender (onboarding@resend.dev), which works with
// no domain setup; swap it for a verified woodinh.com.au address once that domain is added
// in Resend, or emails will only land reliably for the account owner's own inbox.
import 'server-only';
import { Resend } from 'resend';

let _resend: Resend | null = null;
function client() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM = process.env.RESEND_FROM || 'WooDinh CMS <onboarding@resend.dev>';

export async function sendMagicLinkEmail(to: string, link: string) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY not set — sign-in link for', to, 'is:', link);
    return;
  }
  await client().emails.send({
    from: FROM,
    to,
    subject: 'Sign in to the WooDinh Workshop CMS',
    text: `Sign in with this link (works once, expires in an hour):\n\n${link}\n\nIf you didn't request this, ignore it.`,
    html: `<p>Sign in with the link below. It works once and expires in an hour.</p><p><a href="${link}">${link}</a></p><p>If you didn't request this, ignore it.</p>`,
  });
}

// The contact form's enquiry endpoint mails John with Reply-To set to the enquirer, so
// replying from his own inbox goes straight to them — see build/content.mjs enquiryEndpoint
// and the "Enquiries: email & spreadsheet integration" doc.
export async function sendEnquiryEmail(to: string, enquiry: { name: string; email: string; message: string }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY not set — enquiry from', enquiry.email, 'not emailed to', to);
    return;
  }
  await client().emails.send({
    from: FROM,
    to,
    replyTo: enquiry.email,
    subject: `New enquiry — ${enquiry.name}`,
    text: `${enquiry.name} <${enquiry.email}> wrote:\n\n${enquiry.message}\n\nReply to this email to answer them directly.`,
    html: `<p><strong>${enquiry.name}</strong> &lt;${enquiry.email}&gt; wrote:</p><p>${enquiry.message.replace(/\n/g, '<br>')}</p><p>Reply to this email to answer them directly.</p>`,
  });
}
