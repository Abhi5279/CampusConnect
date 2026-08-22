const User = require('../models/User');
const AssistanceRequest = require('../models/AssistanceRequest');
const Dispute = require('../models/Dispute');
const AuditLog = require('../models/AuditLog');
const { createNotification } = require('../services/notificationService');
const { serializeUserProfile, serializeAdminRequest } = require('../services/privacyService');

// 1. Get Pending Registration Requests
const getPendingRegistrations = async (req, res, next) => {
  try {
    const pendingStudents = await User.find({ role: 'STUDENT', status: 'PENDING_APPROVAL' }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: pendingStudents.length,
      students: pendingStudents.map(serializeUserProfile),
    });
  } catch (err) {
    next(err);
  }
};

// 2. Approve Student Registration
const approveRegistration = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student registration not found' });
    }

    student.status = 'APPROVED';
    await student.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'STUDENT_APPROVED',
      metadata: { studentId: student._id, studentEmail: student.email },
    });

    await createNotification({
      userId: student._id,
      type: 'ACCOUNT_APPROVED',
      title: 'Registration Approved!',
      message: 'Congratulations! Your student account has been verified and approved by the campus administration. You can now post and accept assistance requests.',
      userEmail: student.email,
    });

    return res.json({
      success: true,
      message: `Approved registration for ${student.name}`,
      student: serializeUserProfile(student),
    });
  } catch (err) {
    next(err);
  }
};

// 3. Reject Student Registration
const rejectRegistration = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student registration not found' });
    }

    student.status = 'REJECTED';
    await student.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'STUDENT_REJECTED',
      metadata: { studentId: student._id, studentEmail: student.email },
    });

    await createNotification({
      userId: student._id,
      type: 'ACCOUNT_REJECTED',
      title: 'Registration Status Update',
      message: 'Your registration request could not be approved at this time. Please contact administration for details.',
      userEmail: student.email,
    });

    return res.json({
      success: true,
      message: `Rejected registration for ${student.name}`,
      student: serializeUserProfile(student),
    });
  } catch (err) {
    next(err);
  }
};

// 4. Get All Registered Students
const getAllStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'STUDENT' }).sort({ createdAt: -1 });

    const serialized = students.map((s) => {
      s.recalculateReliability();
      return serializeUserProfile(s);
    });

    return res.json({
      success: true,
      count: serialized.length,
      students: serialized,
    });
  } catch (err) {
    next(err);
  }
};

// 5. Suspend / Reactivate Student
const toggleSuspendStudent = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const newStatus = student.status === 'SUSPENDED' ? 'APPROVED' : 'SUSPENDED';
    student.status = newStatus;
    await student.save();

    await AuditLog.create({
      userId: req.user._id,
      action: newStatus === 'SUSPENDED' ? 'STUDENT_SUSPENDED' : 'STUDENT_REACTIVATED',
      metadata: { studentId: student._id, studentEmail: student.email },
    });

    return res.json({
      success: true,
      message: `Student account status updated to ${newStatus}`,
      student: serializeUserProfile(student),
    });
  } catch (err) {
    next(err);
  }
};

// 6. Get All Disputes
const getDisputes = async (req, res, next) => {
  try {
    const disputes = await Dispute.find()
      .populate('raisedBy', 'name email department year')
      .populate({
        path: 'requestId',
        populate: [
          { path: 'requesterId', select: 'name email department' },
          { path: 'helperId', select: 'name email department' },
        ],
      })
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: disputes.length,
      disputes,
    });
  } catch (err) {
    next(err);
  }
};

// 7. Resolve Dispute
const resolveDispute = async (req, res, next) => {
  try {
    const { status, adminDecision, adminNotes } = req.body;
    if (!status || !['RESOLVED_REQUESTER_FAVOR', 'RESOLVED_HELPER_FAVOR', 'DISMISSED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid resolution status is required' });
    }

    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) {
      return res.status(404).json({ success: false, message: 'Dispute not found' });
    }

    dispute.status = status;
    dispute.adminDecision = adminDecision || `Admin resolved dispute as ${status}`;
    dispute.adminNotes = adminNotes || '';
    dispute.resolvedAt = new Date();
    await dispute.save();

    const request = await AssistanceRequest.findById(dispute.requestId);
    if (request) {
      if (status === 'RESOLVED_HELPER_FAVOR') {
        request.status = 'COMPLETED';
        request.completedAt = new Date();
        const helper = await User.findById(request.helperId);
        if (helper) {
          helper.campusPoints += 20 + (request.reward || 0);
          helper.successfulHandoffs += 1;
          helper.recalculateReliability();
          await helper.save();
        }
      } else {
        request.status = 'CANCELLED';
      }
      await request.save();
    }

    await AuditLog.create({
      userId: req.user._id,
      action: 'DISPUTE_RESOLVED',
      metadata: { disputeId: dispute._id, status, decision: adminDecision },
    });

    return res.json({
      success: true,
      message: 'Dispute resolved successfully',
      dispute,
    });
  } catch (err) {
    next(err);
  }
};

// 8. Force Cancel Request (Admin emergency action)
const forceCancelRequest = async (req, res, next) => {
  try {
    const { reason = 'Administrative cancellation' } = req.body;
    const request = await AssistanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    request.status = 'CANCELLED';
    await request.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_FORCE_CANCELLED',
      requestId: request._id,
      metadata: { reason },
    });

    return res.json({
      success: true,
      message: 'Request force cancelled by administrator',
    });
  } catch (err) {
    next(err);
  }
};

// 9. Get Audit Logs
const getAuditLogs = async (req, res, next) => {
  try {
    const { action } = req.query;
    const query = {};
    if (action) query.action = action;

    const logs = await AuditLog.find(query)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPendingRegistrations,
  approveRegistration,
  rejectRegistration,
  getAllStudents,
  toggleSuspendStudent,
  getDisputes,
  resolveDispute,
  forceCancelRequest,
  getAuditLogs,
};
