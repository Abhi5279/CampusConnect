const crypto = require('crypto'); // Built-in Node.js module

// Generate a 6-digit numeric OTP code
const generate6DigitOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hash the OTP using SHA-256
const hashOtp = (otp) => {
  return crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
};

// Verify raw OTP against hash
const verifyOtpHash = (rawOtp, storedHash) => {
  if (!rawOtp || !storedHash) return false;
  const hashedInput = hashOtp(rawOtp);
  return crypto.timingSafeEqual(Buffer.from(hashedInput), Buffer.from(storedHash));
};

module.exports = {
  generate6DigitOtp,
  hashOtp,
  verifyOtpHash,
};
