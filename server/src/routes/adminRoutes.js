const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const {
  getPendingRegistrations,
  approveRegistration,
  rejectRegistration,
  getAllStudents,
  toggleSuspendStudent,
  getDisputes,
  resolveDispute,
  forceCancelRequest,
  getAuditLogs,
} = require('../controllers/adminController');

router.use(protect, authorize('ADMIN'));

router.get('/registrations', getPendingRegistrations);
router.patch('/registrations/:id/approve', approveRegistration);
router.patch('/registrations/:id/reject', rejectRegistration);
router.get('/students', getAllStudents);
router.patch('/students/:id/suspend', toggleSuspendStudent);
router.get('/disputes', getDisputes);
router.patch('/disputes/:id/resolve', resolveDispute);
router.patch('/requests/:id/force-cancel', forceCancelRequest);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
