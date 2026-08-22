const mongoose = require('mongoose');

const assistanceRequestSchema = new mongoose.Schema(
  {
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    helperId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    interestedHelpers: [
      {
        helperId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        appliedAt: { type: Date, default: Date.now },
      },
    ],
    itemCategory: { type: String, required: true, trim: true },
    itemType: { type: String, required: true, trim: true },
    publicInformation: {
      category: { type: String, required: true },
      itemType: { type: String, required: true },
      pickupZone: { type: String, required: true },
      destination: { type: String, required: true },
      reward: { type: Number, default: 0 },
      urgency: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
      shortDescription: { type: String, required: true },
    },
    privateInformation: {
      exactPickupLocation: { type: String, required: true },
      personalInstructions: { type: String, default: '' },
      requesterContactInfo: { type: String, default: '' },
    },
    destination: { type: String, required: true },
    reward: { type: Number, default: 0 },
    urgency: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
    status: {
      type: String,
      enum: ['OPEN', 'PENDING_ACCEPTANCE', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'DISPUTED', 'CANCELLED', 'EXPIRED'],
      default: 'OPEN',
      index: true,
    },
    source: {
      type: String,
      enum: ['AI_GENERATED', 'AI_EDITED', 'MANUAL'],
      required: true,
    },
    rawAiExtraction: { type: Object, default: null },
    otpHash: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },
    acceptedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssistanceRequest', assistanceRequestSchema);
