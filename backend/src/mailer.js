const nodemailer = require('nodemailer');

let transporter;
function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sendResetEmail(to, fullName, link) {
  const t = getTransporter();


  if (!t) {
    console.log(`\n[DEV] Password reset link for ${to}:\n${link}\n`);
    return;
  }

  await t.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: 'Reset your Taskflow password',
    text:
      `Hi ${fullName},\n\n` +
      `We received a request to reset your Taskflow password. Open this link within 30 minutes:\n\n${link}\n\n` +
      `If you did not ask for this, you can ignore this email. Your password will not change.`,
    html:
      `<p>Hi ${esc(fullName)},</p>` +
      `<p>We received a request to reset your Taskflow password. This link is valid for 30 minutes:</p>` +
      `<p><a href="${esc(link)}">Reset my password</a></p>` +
      `<p>If you did not ask for this, you can ignore this email. Your password will not change.</p>`,
  });
}

module.exports = { sendResetEmail };