const nodemailer = require('nodemailer');
require('dotenv').config();

const emailUser = (process.env.EMAIL_USER || '').trim();
const emailPassword = (process.env.EMAIL_PASSWORD || '').replace(/\s+/g, '').trim();

let transporter = null;
if (emailUser && emailPassword) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
  });
} else {
  console.warn(
    'Email is disabled: set EMAIL_USER and EMAIL_PASSWORD in server/.env to enable SMTP.'
  );
}

/**
 * Send an email
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Plain text body (optional)
 * @param {string} html - HTML body (optional)
 */
async function sendEmail({ to, subject, text, html }) {
  if (!transporter) {
    return { skipped: true, reason: 'email_not_configured' };
  }

  try {
    const mailOptions = {
      from: emailUser,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    if (error && error.code === 'EAUTH') {
      throw new Error(
        'Email authentication failed. For Gmail, use EMAIL_USER as the full Gmail address and EMAIL_PASSWORD as a 16-character Google App Password (not your normal Gmail password).'
      );
    }
    throw error;
  }
}

module.exports = sendEmail;
