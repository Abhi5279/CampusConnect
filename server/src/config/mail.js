const nodemailer = require('nodemailer');

const createTransporter = () => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null; // Email service will use console logger fallback
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
};

module.exports = { createTransporter };
