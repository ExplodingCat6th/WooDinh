// Enquiry notifications, sent through a Gmail account over SMTP (GMAIL_USER plus a Google
// "app password" in GMAIL_APP_PASSWORD). Gmail is used because John has no domain of his
// own to verify with a transactional email service; if he gets one, swap the transport here.
import 'server-only';
import nodemailer from 'nodemailer';

// Mails the enquiry with Reply-To set to the enquirer, so replying from the inbox it lands
// in goes straight to them. Returns false (and logs) when sending isn't configured.
export async function sendEnquiryEmail(to: string, enquiry: { name: string; email: string; message: string }) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    console.warn('[email] GMAIL_USER / GMAIL_APP_PASSWORD not set — enquiry from', enquiry.email, 'not emailed to', to);
    return false;
  }
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  await transport.sendMail({
    from: `WooDinh website <${user}>`,
    to,
    replyTo: { name: enquiry.name.replace(/[\r\n]+/g, ' '), address: enquiry.email },
    subject: `New enquiry — ${enquiry.name.replace(/[\r\n]/g, ' ')}`,
    text: `${enquiry.name} <${enquiry.email}> wrote:\n\n${enquiry.message}\n\nReply to this email to answer them directly.`,
  });
  return true;
}
