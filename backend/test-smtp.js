const fs = require('fs');
const lines = fs.readFileSync(__dirname + '/.env', 'utf8').split('\n');
const env = {};
lines.forEach(l => {
  const idx = l.indexOf('=');
  if (idx > 0 && !l.startsWith('#')) {
    env[l.substring(0, idx).trim()] = l.substring(idx + 1).trim();
  }
});

console.log('SMTP_USER:', env.SMTP_USER);
console.log('SMTP_PASS:', env.SMTP_PASS ? env.SMTP_PASS.substring(0,4) + '****' : 'MISSING');

const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  tls: { rejectUnauthorized: false }
});

transporter.verify((err) => {
  if (err) {
    console.error('SMTP FAILED:', err.message);
    process.exit(1);
  }
  console.log('SMTP connected! Sending test email...');
  transporter.sendMail({
    from: env.MAIL_FROM || env.SMTP_USER,
    to: env.SMTP_USER,
    subject: 'SADS Email Test - Working!',
    html: '<div style="font-family:Arial;padding:20px;border:2px solid #10b981;border-radius:10px"><h2 style="color:#10b981">Email notifications are working!</h2><p>Detection alerts and admin notifications will now be delivered to this inbox.</p></div>'
  }, (err2, info) => {
    if (err2) console.error('Send failed:', err2.message);
    else console.log('Email sent! Check inbox:', env.SMTP_USER, '| ID:', info.messageId);
    process.exit(0);
  });
});
