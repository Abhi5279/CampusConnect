const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { protect, verifiedStudentOnly } = require('../middleware/auth');
const {
  analyzeRequest,
  createRequest,
  getPublicRequests,
  getMyRequests,
  getAcceptedRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  acceptRequest,
  confirmHelper,
  cancelRequest,
  verifyOtp,
  regenerateOtp,
  raiseDispute,
} = require('../controllers/requestController');

// Tighter rate limiter on AI analysis endpoint to prevent API quota drain
const aiAnalyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 analysis requests per windowMs
  message: { success: false, message: 'Too many AI request analysis attempts, please try again after 15 minutes' },
});

router.post('/analyze', protect, verifiedStudentOnly, aiAnalyzeLimiter, analyzeRequest);
router.post('/', protect, verifiedStudentOnly, createRequest);
router.get('/', protect, getPublicRequests);
router.get('/my', protect, getMyRequests);
router.get('/accepted', protect, getAcceptedRequests);
router.get('/:id', protect, getRequestById);
router.patch('/:id', protect, verifiedStudentOnly, updateRequest);
router.delete('/:id', protect, verifiedStudentOnly, deleteRequest);
router.post('/:id/accept', protect, verifiedStudentOnly, acceptRequest);
router.post('/:id/confirm-helper', protect, verifiedStudentOnly, confirmHelper);
router.post('/:id/cancel', protect, cancelRequest);
router.post('/:id/verify-otp', protect, verifiedStudentOnly, verifyOtp);
router.post('/:id/regenerate-otp', protect, verifiedStudentOnly, regenerateOtp);
router.post('/:id/dispute', protect, raiseDispute);

module.exports = router;
