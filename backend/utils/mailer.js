/**
 * Real password-reset email sending via SMTP (Nodemailer).
 *
 * Works with any SMTP provider -- Gmail (with an app password), Outlook,
 * SendGrid, Mailtrap (great for testing -- emails never leave a sandbox),
 * etc. If SMTP env vars aren't set, emails are logged to the console
 * instead of failing the request, so signup/login/reset flows keep
 * working during local development without any mail account.
 */
const nodemailer = require("nodemailer");

function isConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function sendPasswordResetEmail(toEmail, resetLink) {
  if (!isConfigured()) {
    if (process.env.NODE_ENV === "production") return { sent: false, reason: "smtp_not_configured" };
    console.log(`[mail] SMTP not configured -- would have sent password reset link to ${toEmail}:`);
    console.log(`[mail] ${resetLink}`);
    return { sent: false, reason: "smtp_not_configured" };
  }

  const transporter = getTransporter();
  await transporter.sendMail({
    from: process.env.MAIL_FROM || `"JanSetu" <no-reply@jansetu.app>`,
    to: toEmail,
    subject: "Reset your JanSetu password",
    text: `We received a request to reset your JanSetu password. Click the link below to choose a new one:\n\n${resetLink}\n\nThis link expires in 30 minutes. If you didn't request this, you can safely ignore this email.`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h2 style="color:#b5482a;">Reset your JanSetu password</h2>
        <p>We received a request to reset your password. Click the button below to choose a new one.</p>
        <p style="text-align:center;margin:28px 0;">
          <a href="${resetLink}" style="background:#b5482a;color:#fff;padding:12px 28px;border-radius:999px;text-decoration:none;font-weight:600;">Reset Password</a>
        </p>
        <p style="color:#888;font-size:0.85rem;">This link expires in 30 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>`
  });

  return { sent: true };
}

module.exports = { sendPasswordResetEmail, isConfigured };
