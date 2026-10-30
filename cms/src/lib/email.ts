// Enquiry notifications, sent through a Gmail account over SMTP (GMAIL_USER plus a Google
// "app password" in GMAIL_APP_PASSWORD). Gmail is used because John has no domain of his
// own to verify with a transactional email service; if he gets one, swap the transport here.
import 'server-only';
import nodemailer from 'nodemailer';

// Mails the enquiry with Reply-To set to the enquirer, so replying from the inbox it lands
// in goes straight to them. Returns false (and logs) when sending isn't configured.
function gmail() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return { user, transport: nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }) };
}

export async function sendEnquiryEmail(to: string, enquiry: { name: string; email: string; message: string }) {
  const mail = gmail();
  if (!mail) {
    console.warn('[email] GMAIL_USER / GMAIL_APP_PASSWORD not set — enquiry from', enquiry.email, 'not emailed to', to);
    return false;
  }
  const { user, transport } = mail;
  await transport.sendMail({
    from: `WooDinh Craftsmen website <${user}>`,
    to,
    replyTo: { name: enquiry.name.replace(/[\r\n]+/g, ' '), address: enquiry.email },
    subject: `New enquiry — ${enquiry.name.replace(/[\r\n]/g, ' ')}`,
    text: `${enquiry.name} <${enquiry.email}> wrote:\n\n${enquiry.message}\n\nReply to this email to answer them directly.`,
  });
  return true;
}

// A plain notice to the workshop owner's own addresses (see lib/settings-change.ts). Returns
// false (and logs) when sending isn't configured; callers treat a failure as non-fatal.
export async function sendSecurityNotice(to: string[], subject: string, text: string) {
  const mail = gmail();
  if (!mail || !to.length) {
    console.warn('[email] security notice not sent (Gmail not configured or no recipients):', subject);
    return false;
  }
  await mail.transport.sendMail({ from: `WooDinh Craftsmen website <${mail.user}>`, to, subject, text });
  return true;
}
