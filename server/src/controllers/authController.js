const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const generateToken = require('../utils/generateToken');
const { serializeUserProfile } = require('../services/privacyService');

// Seed default admin on backend init from env variables
const seedDefaultAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@campusconnect.edu';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123!';

    const existingAdmin = await User.findOne({ role: 'ADMIN' });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(adminPassword, salt);

      const admin = await User.create({
        name: 'Campus Administrator',
        email: adminEmail.toLowerCase(),
        passwordHash,
        registerNumber: 'ADMIN-001',
        department: 'Administration',
        year: 'Staff',
        role: 'ADMIN',
        status: 'APPROVED',
        campusPoints: 9999,
      });

      console.log(`[Admin Seeded]: Created default admin account for ${admin.email}`);
    }
  } catch (err) {
    console.error('[Admin Seed Error]:', err.message);
  }
};

// Register Student
const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, registerNumber, department, year } = req.body;

    if (!name || !email || !password || !registerNumber || !department || !year) {
      return res.status(400).json({ success: false, message: 'Please provide all required registration fields' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A student account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      registerNumber,
      department,
      year,
      role: 'STUDENT',
      status: 'PENDING_APPROVAL',
      campusPoints: 50,
    });

    await AuditLog.create({
      userId: user._id,
      action: 'STUDENT_REGISTERED',
      metadata: { email: user.email, name: user.name, department: user.department },
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Your account is pending admin approval.',
      token,
      user: serializeUserProfile(user),
    });
  } catch (err) {
    next(err);
  }
};

// Login User
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: serializeUserProfile(user),
    });
  } catch (err) {
    next(err);
  }
};

// Get current user profile
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.recalculateReliability();
    await user.save();

    return res.json({
      success: true,
      user: serializeUserProfile(user),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  seedDefaultAdmin,
  registerStudent,
  loginUser,
  getMe,
};
