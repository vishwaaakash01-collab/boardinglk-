const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return null; // email not configured — calls become no-ops
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

async function sendMail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[email skipped — SMTP not configured] To: ${to} | ${subject}`);
    return { skipped: true };
  }
  return t.sendMail({
    from: `BoardingLK <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
}

async function sendRegistrationPending(to, name) {
  return sendMail({
    to,
    subject: "BoardingLK — Registration received",
    text: `Hi ${name}, we received your registration. Our team will verify your documents within 24 hours.`,
    html: `<p>Hi ${name},</p><p>We received your registration. Our team will verify your documents within 24 hours.</p><p>— BoardingLK</p>`,
  });
}

async function sendVacancyAlert(to, listing) {
  return sendMail({
    to,
    subject: `BoardingLK — New boarding match: ${listing.title}`,
    text: `A new listing matching your alert is available: ${listing.title} — Rs. ${listing.monthlyRent}/month in ${listing.city}.`,
    html: `<p>A new listing matching your alert is available:</p><p><strong>${listing.title}</strong><br/>Rs. ${listing.monthlyRent}/month — ${listing.city}</p>`,
  });
}

module.exports = { sendMail, sendRegistrationPending, sendVacancyAlert };
