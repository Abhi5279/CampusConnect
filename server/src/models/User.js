const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    registerNumber: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    year: { type: String, required: true, trim: true },
    role: { type: String, enum: ['ADMIN', 'STUDENT'], default: 'STUDENT' },
    status: {
      type: String,
      enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'],
      default: 'PENDING_APPROVAL',
    },
    campusPoints: { type: Number, default: 50 },
    completedRequests: { type: Number, default: 0 },
    successfulHandoffs: { type: Number, default: 0 },
    disputeCount: { type: Number, default: 0 },
    reliabilityScore: { type: Number, default: 100 }, // Percentage e.g. 100%
  },
  { timestamps: true }
);

// Method to recalculate reliability score
userSchema.methods.recalculateReliability = function () {
  const total = this.completedRequests + this.disputeCount;
  if (total === 0) {
    this.reliabilityScore = 100;
  } else {
    this.reliabilityScore = Math.round((this.completedRequests / total) * 100);
  }
};

module.exports = mongoose.model('User', userSchema);
