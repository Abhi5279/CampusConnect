const Notification = require('../models/Notification');
const { sendEmail } = require('./emailService');

const createNotification = async ({ userId, type = 'INFO', title, message, userEmail = null }) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
    });

    if (userEmail) {
      sendEmail({
        to: userEmail,
        subject: `CampusConnect: ${title}`,
        text: message,
        html: `<div style="font-family: sans-serif; padding: 20px; color: #1F1720; background: #FAF9FB; border-radius: 8px;">
          <h2 style="color: #6D1A36; margin-top: 0;">${title}</h2>
          <p style="font-size: 15px; line-height: 1.5;">${message}</p>
          <hr style="border: none; border-top: 1px solid #EDE9FE; margin: 20px 0;" />
          <p style="font-size: 12px; color: #6B6470;">CampusConnect — Privacy-Aware Campus Assistance Platform</p>
        </div>`,
      });
    }

    return notification;
  } catch (err) {
    console.error('[Create Notification Error]:', err.message);
  }
};

module.exports = { createNotification };
