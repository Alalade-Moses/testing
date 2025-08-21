import nodemailer from 'nodemailer';

let cachedTransporter = null;

export function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: process.env.SMTP_USER && process.env.SMTP_PASS ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
  return cachedTransporter;
}

export async function sendMail({ to, subject, text, html }) {
  const transporter = getTransporter();
  const from = process.env.MAIL_FROM || 'no-reply@example.com';
  return transporter.sendMail({ from, to, subject, text, html });
}

