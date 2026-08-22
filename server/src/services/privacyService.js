/**
 * Explicit Privacy DTO Serializers for CampusConnect
 */

// Serializes a request for public listing (hides exact location, personal instructions, contact info, raw AI data, OTP)
const serializePublicRequest = (reqDoc) => {
  const req = reqDoc.toObject ? reqDoc.toObject() : reqDoc;
  const requester = req.requesterId && typeof req.requesterId === 'object' ? req.requesterId : null;
  const requesterIdVal = requester ? requester._id : req.requesterId;
  const helperVal = req.helperId && typeof req.helperId === 'object' ? req.helperId : null;
  const helperIdVal = helperVal ? helperVal._id : req.helperId;

  return {
    id: req._id,
    _id: req._id,
    requesterId: requesterIdVal,
    helperId: helperIdVal,
    itemCategory: req.itemCategory,
    itemType: req.itemType,
    pickupZone: req.publicInformation?.pickupZone || '',
    destination: req.destination || req.publicInformation?.destination || '',
    reward: req.reward || 0,
    urgency: req.urgency || 'medium',
    riskLevel: req.riskLevel || 'LOW',
    shortDescription: req.publicInformation?.shortDescription || `${req.itemCategory} handoff request`,
    status: req.status,
    source: req.source,
    createdAt: req.createdAt,
    requester: requester
      ? {
          id: requester._id,
          _id: requester._id,
          name: requester.name,
          department: requester.department,
          year: requester.year,
          reliabilityScore: requester.reliabilityScore,
          email: requester.email,
        }
      : null,
    helper: helperVal
      ? {
          id: helperVal._id,
          _id: helperVal._id,
          name: helperVal.name,
          department: helperVal.department,
          year: helperVal.year,
          reliabilityScore: helperVal.reliabilityScore,
          email: helperVal.email,
        }
      : null,
    interestedHelpers: (req.interestedHelpers || []).map((h) => {
      const hUser = h.helperId && typeof h.helperId === 'object' ? h.helperId : null;
      return {
        _id: h._id,
        helperId: hUser ? hUser._id : h.helperId,
        appliedAt: h.appliedAt,
        helper: hUser
          ? {
              id: hUser._id,
              _id: hUser._id,
              name: hUser.name,
              department: hUser.department,
              year: hUser.year,
              reliabilityScore: hUser.reliabilityScore,
              email: hUser.email,
            }
          : null,
      };
    }),
  };
};

// Serializes a request for the accepted helper (reveals private pickup details & contact info, but hides raw AI extraction & OTP hash)
const serializeAcceptedRequest = (reqDoc) => {
  const req = reqDoc.toObject ? reqDoc.toObject() : reqDoc;
  const publicData = serializePublicRequest(reqDoc);
  const requester = req.requesterId && typeof req.requesterId === 'object' ? req.requesterId : null;

  // Only expose private details if status is ACCEPTED, IN_PROGRESS, or COMPLETED
  const isConfirmedState = ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(req.status);

  return {
    ...publicData,
    privateInformation: isConfirmedState
      ? {
          exactPickupLocation: req.privateInformation?.exactPickupLocation || '',
          personalInstructions: req.privateInformation?.personalInstructions || '',
          requesterContactInfo: req.privateInformation?.requesterContactInfo || (requester ? requester.email : ''),
        }
      : null,
    acceptedAt: req.acceptedAt,
    completedAt: req.completedAt,
  };
};

// Serializes a request for the requester themselves (includes full details, raw AI extraction, etc.)
const serializeRequesterRequest = (reqDoc, rawOtpCode = null) => {
  const req = reqDoc.toObject ? reqDoc.toObject() : reqDoc;
  const publicData = serializePublicRequest(reqDoc);
  const requester = req.requesterId && typeof req.requesterId === 'object' ? req.requesterId : null;

  return {
    ...publicData,
    privateInformation: {
      exactPickupLocation: req.privateInformation?.exactPickupLocation || '',
      personalInstructions: req.privateInformation?.personalInstructions || '',
      requesterContactInfo: req.privateInformation?.requesterContactInfo || (requester ? requester.email : ''),
    },
    rawAiExtraction: req.rawAiExtraction || null,
    otpCode: rawOtpCode, // Shown to requester for verification
    otpAttempts: req.otpAttempts || 0,
    otpExpiresAt: req.otpExpiresAt || null,
    acceptedAt: req.acceptedAt,
    completedAt: req.completedAt,
  };
};

// Serializes user profile for safe public/student consumption
const serializeUserProfile = (userDoc) => {
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    registerNumber: user.registerNumber,
    department: user.department,
    year: user.year,
    role: user.role,
    status: user.status,
    campusPoints: user.campusPoints || 0,
    completedRequests: user.completedRequests || 0,
    successfulHandoffs: user.successfulHandoffs || 0,
    disputeCount: user.disputeCount || 0,
    reliabilityScore: user.reliabilityScore !== undefined ? user.reliabilityScore : 100,
    createdAt: user.createdAt,
  };
};

// Admin serializer (full transparency)
const serializeAdminRequest = (reqDoc) => {
  const req = reqDoc.toObject ? reqDoc.toObject() : reqDoc;
  return {
    ...req,
    id: req._id,
  };
};

module.exports = {
  serializePublicRequest,
  serializeAcceptedRequest,
  serializeRequesterRequest,
  serializeUserProfile,
  serializeAdminRequest,
};
