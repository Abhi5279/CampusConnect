const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'campusconnect_jwt_super_secret_key_2026');
      const user = await User.findById(decoded.id).select('-passwordHash');

      if (!user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      if (user.status === 'SUSPENDED') {
        return res.status(403).json({ success: false, message: 'Your account has been suspended by an administrator' });
      }

      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const verifiedStudentOnly = (req, res, next) => {
  if (req.user.role === 'ADMIN') {
    return next();
  }

  if (req.user.status !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      message: 'Account pending admin approval. You cannot perform this action until approved.',
    });
  }

  next();
};

module.exports = { protect, verifiedStudentOnly };
