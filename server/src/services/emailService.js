const { createTransporter } = require('../config/mail');

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.log(`[Email Service Sim]: To=${to} | Subject=${subject} | Body=${text || html}`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"CampusConnect Notifications" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log(`[Email Sent Successfully]: To=${to} | Subject=${subject}`);
    return true;
  } catch (err) {
    console.error(`[Email Send Error]: To=${to} | Error=${err.message}`);
    return false;
  }
};

module.exports = { sendEmail };
