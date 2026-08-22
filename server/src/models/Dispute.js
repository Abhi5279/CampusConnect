const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'AssistanceRequest', required: true },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true },
    description: { type: String, required: true },
    evidence: { type: String, default: '' },
    status: {
      type: String,
      enum: ['OPEN', 'RESOLVED_REQUESTER_FAVOR', 'RESOLVED_HELPER_FAVOR', 'DISMISSED'],
      default: 'OPEN',
    },
    adminDecision: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Dispute', disputeSchema);
