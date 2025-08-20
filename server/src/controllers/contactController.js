import nodemailer from 'nodemailer';

export async function contact(req, res) {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields required' });

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: process.env.SMTP_USER && process.env.SMTP_PASS ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'no-reply@example.com',
    to: process.env.MAIL_TO || process.env.MAIL_FROM || 'owner@example.com',
    subject: `Contact form: ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`
  });

  res.json({ message: 'Message sent' });
}

