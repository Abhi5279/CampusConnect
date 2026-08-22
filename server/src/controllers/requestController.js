const AssistanceRequest = require('../models/AssistanceRequest');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Dispute = require('../models/Dispute');
const AuditLog = require('../models/AuditLog');
const { analyzeRequestText } = require('../services/geminiService');
const { generate6DigitOtp, hashOtp, verifyOtpHash } = require('../services/otpService');
const { createNotification } = require('../services/notificationService');
const {
  serializePublicRequest,
  serializeAcceptedRequest,
  serializeRequesterRequest,
  serializeAdminRequest,
} = require('../services/privacyService');

// In-memory plain OTP store for active requester viewing (tied to request ID)
const activeOtpCodeStore = new Map();

// 1. Analyze free-text request (Stateless AI Extraction — NO DB write)
const analyzeRequest = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide free-text describing your request' });
    }

    const extraction = await analyzeRequestText(text.trim());

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_ANALYZED',
      metadata: { inputLength: text.length },
    });

    return res.json({
      success: true,
      data: extraction,
    });
  } catch (err) {
    next(err);
  }
};

// 2. Create Request (Single endpoint for AI or Manual entry — writes to DB)
const createRequest = async (req, res, next) => {
  try {
    const requesterId = req.user._id;

    // Cap active requests per student (max 3 concurrent OPEN or ACCEPTED requests)
    const activeCount = await AssistanceRequest.countDocuments({
      requesterId,
      status: { $in: ['OPEN', 'ACCEPTED', 'IN_PROGRESS'] },
    });

    if (activeCount >= 3) {
      return res.status(400).json({
        success: false,
        message: 'You have reached the maximum limit of 3 concurrent active requests. Please complete or cancel existing requests.',
      });
    }

    const {
      itemCategory,
      itemType,
      pickupZone,
      exactPickupLocation,
      destination,
      reward = 0,
      urgency = 'medium',
      riskLevel = 'LOW',
      shortDescription,
      personalInstructions = '',
      requesterContactInfo = '',
      source = 'MANUAL',
      rawAiExtraction = null,
    } = req.body;

    if (!itemCategory || !itemType || !pickupZone || !exactPickupLocation || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please fill out all required location and item fields (category, type, zone, exact location, destination)',
      });
    }

    const request = await AssistanceRequest.create({
      requesterId,
      itemCategory,
      itemType,
      publicInformation: {
        category: itemCategory,
        itemType,
        pickupZone,
        destination,
        reward: Number(reward) || 0,
        urgency: ['low', 'medium', 'high'].includes(urgency) ? urgency : 'medium',
        shortDescription: shortDescription || `${itemCategory} handoff near ${pickupZone}`,
      },
      privateInformation: {
        exactPickupLocation,
        personalInstructions,
        requesterContactInfo: requesterContactInfo || req.user.email,
      },
      destination,
      reward: Number(reward) || 0,
      urgency: ['low', 'medium', 'high'].includes(urgency) ? urgency : 'medium',
      riskLevel: ['LOW', 'MEDIUM', 'HIGH'].includes(riskLevel) ? riskLevel : 'LOW',
      status: 'OPEN',
      source: ['AI_GENERATED', 'AI_EDITED', 'MANUAL'].includes(source) ? source : 'MANUAL',
      rawAiExtraction,
      expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // Auto-expires after 48h
    });

    await AuditLog.create({
      userId: requesterId,
      action: 'REQUEST_CREATED',
      requestId: request._id,
      metadata: { source: request.source, itemCategory, reward: request.reward },
    });

    await request.populate('requesterId', 'name department year reliabilityScore email');

    return res.status(201).json({
      success: true,
      message: 'Request created successfully',
      request: serializeRequesterRequest(request),
    });
  } catch (err) {
    next(err);
  }
};

// 3. Get Public Requests Board
const getPublicRequests = async (req, res, next) => {
  try {
    const { category, urgency, riskLevel } = req.query;

    const query = { status: { $in: ['OPEN', 'PENDING_ACCEPTANCE'] } };
    if (category) query.itemCategory = category;
    if (urgency) query.urgency = urgency;
    if (riskLevel) query.riskLevel = riskLevel;

    const requests = await AssistanceRequest.find(query)
      .populate('requesterId', 'name department year reliabilityScore email')
      .populate('helperId', 'name department year reliabilityScore email')
      .populate('interestedHelpers.helperId', 'name department year reliabilityScore email')
      .sort({ createdAt: -1 });

    const serialized = requests.map(serializePublicRequest);

    return res.json({
      success: true,
      count: serialized.length,
      requests: serialized,
    });
  } catch (err) {
    next(err);
  }
};

// 4. Get Requester's Own Requests
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await AssistanceRequest.find({ requesterId: req.user._id })
      .populate('requesterId', 'name department year reliabilityScore email')
      .populate('helperId', 'name department year reliabilityScore email')
      .populate('interestedHelpers.helperId', 'name department year reliabilityScore email')
      .sort({ createdAt: -1 });

    const serialized = requests.map((doc) => {
      const rawOtp = activeOtpCodeStore.get(doc._id.toString()) || null;
      return serializeRequesterRequest(doc, rawOtp);
    });

    return res.json({
      success: true,
      requests: serialized,
    });
  } catch (err) {
    next(err);
  }
};

// 5. Get Helper's Accepted Requests
const getAcceptedRequests = async (req, res, next) => {
  try {
    const requests = await AssistanceRequest.find({
      $or: [
        { helperId: req.user._id },
        { 'interestedHelpers.helperId': req.user._id }
      ]
    })
      .populate('requesterId', 'name department year reliabilityScore email')
      .populate('helperId', 'name department year reliabilityScore email')
      .populate('interestedHelpers.helperId', 'name department year reliabilityScore email')
      .sort({ createdAt: -1 });

    const serialized = requests.map((doc) => {
      const isConfirmedHelper = doc.helperId && doc.helperId._id.toString() === req.user._id.toString();
      return isConfirmedHelper ? serializeAcceptedRequest(doc) : serializePublicRequest(doc);
    });

    return res.json({
      success: true,
      requests: serialized,
    });
  } catch (err) {
    next(err);
  }
};

// 6. Get Request Details (Progressive Disclosure)
const getRequestById = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id)
      .populate('requesterId', 'name department year reliabilityScore email')
      .populate('helperId', 'name department year reliabilityScore email')
      .populate('interestedHelpers.helperId', 'name department year reliabilityScore email');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const userIdStr = req.user._id.toString();
    const requesterIdStr = request.requesterId ? (request.requesterId._id ? request.requesterId._id.toString() : request.requesterId.toString()) : '';
    const helperIdStr = request.helperId ? (request.helperId._id ? request.helperId._id.toString() : request.helperId.toString()) : null;

    if (req.user.role === 'ADMIN') {
      return res.json({ success: true, request: serializeAdminRequest(request) });
    }

    if (userIdStr === requesterIdStr) {
      const rawOtp = activeOtpCodeStore.get(request._id.toString()) || null;
      return res.json({ success: true, request: serializeRequesterRequest(request, rawOtp) });
    }

    if (helperIdStr && userIdStr === helperIdStr) {
      return res.json({ success: true, request: serializeAcceptedRequest(request) });
    }

    // Public progressive disclosure view (private info hidden)
    return res.json({ success: true, request: serializePublicRequest(request) });
  } catch (err) {
    next(err);
  }
};

// 7. Edit Request (Requester ONLY, while status = OPEN)
const updateRequest = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.requesterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this request' });
    }

    if (request.status !== 'OPEN') {
      return res.status(400).json({
        success: false,
        message: 'Request cannot be edited once accepted or processed. Status must be OPEN.',
      });
    }

    const {
      itemCategory,
      itemType,
      pickupZone,
      exactPickupLocation,
      destination,
      reward,
      urgency,
      riskLevel,
      shortDescription,
      personalInstructions,
      requesterContactInfo,
    } = req.body;

    if (itemCategory) request.itemCategory = itemCategory;
    if (itemType) request.itemType = itemType;
    if (destination) request.destination = destination;
    if (reward !== undefined) request.reward = Number(reward);
    if (urgency) request.urgency = urgency;
    if (riskLevel) request.riskLevel = riskLevel;

    request.publicInformation = {
      category: request.itemCategory,
      itemType: request.itemType,
      pickupZone: pickupZone || request.publicInformation.pickupZone,
      destination: request.destination,
      reward: request.reward,
      urgency: request.urgency,
      shortDescription: shortDescription || request.publicInformation.shortDescription,
    };

    request.privateInformation = {
      exactPickupLocation: exactPickupLocation || request.privateInformation.exactPickupLocation,
      personalInstructions: personalInstructions !== undefined ? personalInstructions : request.privateInformation.personalInstructions,
      requesterContactInfo: requesterContactInfo || request.privateInformation.requesterContactInfo,
    };

    if (request.source === 'AI_GENERATED') {
      request.source = 'AI_EDITED';
    }

    await request.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_EDITED',
      requestId: request._id,
      metadata: { updatedFields: Object.keys(req.body) },
    });

    return res.json({
      success: true,
      message: 'Request updated successfully',
      request: serializeRequesterRequest(request, activeOtpCodeStore.get(request._id.toString())),
    });
  } catch (err) {
    next(err);
  }
};

// 8. Delete Request (Requester ONLY, while status = OPEN)
const deleteRequest = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.requesterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this request' });
    }

    if (request.status !== 'OPEN') {
      return res.status(400).json({
        success: false,
        message: 'Request cannot be deleted after a helper has accepted it. Use cancel request instead.',
      });
    }

    await request.deleteOne();

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_DELETED',
      requestId: req.params.id,
      metadata: { itemCategory: request.itemCategory },
    });

    return res.json({ success: true, message: 'Request deleted permanently' });
  } catch (err) {
    next(err);
  }
};

// 9. Accept Request (Helper offers help on an OPEN or PENDING_ACCEPTANCE request)
const acceptRequest = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id).populate('requesterId', 'email name');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Rule: Requester cannot accept their own request
    const requesterIdStr = request.requesterId._id ? request.requesterId._id.toString() : request.requesterId.toString();
    if (requesterIdStr === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot offer help on your own assistance request' });
    }

    if (!['OPEN', 'PENDING_ACCEPTANCE'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'This request is no longer open for helper offers' });
    }

    // Check if helper already offered help
    const alreadyOffered = request.interestedHelpers?.some(
      (h) => (h.helperId._id ? h.helperId._id.toString() : h.helperId.toString()) === req.user._id.toString()
    );

    if (alreadyOffered) {
      return res.status(400).json({
        success: false,
        message: 'You have already offered to help with this request. Waiting for requester confirmation.',
      });
    }

    // Add to interestedHelpers array
    request.interestedHelpers.push({
      helperId: req.user._id,
      appliedAt: new Date(),
    });

    if (request.status === 'OPEN') {
      request.status = 'PENDING_ACCEPTANCE';
    }

    await request.save();

    // Populate interested helpers for return payload
    await request.populate('interestedHelpers.helperId', 'name department year reliabilityScore email');

    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'OFFER_HELP_SUBMITTED',
      requestId: request._id,
    });

    // Send notification to requester
    await createNotification({
      userId: request.requesterId._id,
      type: 'ACCEPTANCE',
      title: 'New Helper Offer Received!',
      message: `${req.user.name} offered to help with your request (${request.itemCategory}). Open request details to accept them and unlock pickup details.`,
      userEmail: request.requesterId.email,
    });

    return res.json({
      success: true,
      message: 'Help offer submitted! Waiting for requester confirmation. Private details will unlock once confirmed.',
      request: serializePublicRequest(request),
    });
  } catch (err) {
    next(err);
  }
};

// 9b. Confirm Helper (Requester accepts a specific helper from interestedHelpers)
const confirmHelper = async (req, res, next) => {
  try {
    const { helperId } = req.body;
    if (!helperId) {
      return res.status(400).json({ success: false, message: 'Please select a helper to confirm' });
    }

    const request = await AssistanceRequest.findById(req.params.id)
      .populate('requesterId', 'email name')
      .populate('interestedHelpers.helperId', 'name email');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const requesterIdStr = request.requesterId._id ? request.requesterId._id.toString() : request.requesterId.toString();
    if (requesterIdStr !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the request creator can confirm a helper' });
    }

    if (!['OPEN', 'PENDING_ACCEPTANCE'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'Request cannot be confirmed in its current state' });
    }

    // Verify selected helper is in interestedHelpers or is a valid helper
    const targetHelper = await User.findById(helperId);
    if (!targetHelper) {
      return res.status(404).json({ success: false, message: 'Selected helper user not found' });
    }

    // Generate OTP
    const rawOtp = generate6DigitOtp();
    const otpHash = hashOtp(rawOtp);

    request.helperId = targetHelper._id;
    request.status = 'ACCEPTED';
    request.acceptedAt = new Date();
    request.otpHash = otpHash;
    request.otpExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h
    request.otpAttempts = 0;

    await request.save();

    // Store in-memory OTP mapping for requester view display
    activeOtpCodeStore.set(request._id.toString(), rawOtp);

    // Create chat conversation for requester + helper
    let conversation = await Conversation.findOne({ requestId: request._id });
    if (!conversation) {
      conversation = await Conversation.create({
        requestId: request._id,
        requesterId: request.requesterId._id,
        helperId: targetHelper._id,
        messages: [
          {
            senderId: req.user._id,
            message: `Hello ${targetHelper.name}! I have accepted your offer for ${request.itemCategory}. Let's coordinate handoff here.`,
          },
        ],
      });
    }

    // Audit logs
    await AuditLog.create({
      userId: req.user._id,
      action: 'HELPER_CONFIRMED',
      requestId: request._id,
      metadata: { confirmedHelperId: targetHelper._id },
    });
    await AuditLog.create({
      userId: targetHelper._id,
      action: 'PRIVATE_INFO_REVEALED',
      requestId: request._id,
    });
    await AuditLog.create({
      userId: request.requesterId._id,
      action: 'OTP_GENERATED',
      requestId: request._id,
    });

    // Send notifications to selected helper
    await createNotification({
      userId: targetHelper._id,
      type: 'ACCEPTANCE',
      title: 'Your Help Offer Was Accepted!',
      message: `${req.user.name} accepted your offer for ${request.itemCategory}! Private pickup details and encrypted handoff chat are now unlocked.`,
      userEmail: targetHelper.email,
    });

    await request.populate('helperId', 'name department year reliabilityScore email');

    return res.json({
      success: true,
      message: `Helper ${targetHelper.name} confirmed! Private details and handoff chat unlocked.`,
      request: serializeRequesterRequest(request, rawOtp),
      conversationId: conversation._id,
    });
  } catch (err) {
    next(err);
  }
};

// 10. Cancel Request (Allowed when status = OPEN or ACCEPTED)
const cancelRequest = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id)
      .populate('requesterId', 'email name')
      .populate('helperId', 'email name');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.requesterId._id.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this request' });
    }

    if (!['OPEN', 'ACCEPTED', 'IN_PROGRESS'].includes(request.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel request in state '${request.status}'` });
    }

    const previousStatus = request.status;
    request.status = 'CANCELLED';
    await request.save();

    activeOtpCodeStore.delete(request._id.toString());

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_CANCELLED',
      requestId: request._id,
      metadata: { previousStatus },
    });

    // Notify helper if one was assigned
    if (request.helperId) {
      await createNotification({
        userId: request.helperId._id,
        type: 'CANCELLATION',
        title: 'Assigned Request Cancelled',
        message: `The requester (${request.requesterId.name}) cancelled the request for ${request.itemCategory}.`,
        userEmail: request.helperId.email,
      });
    }

    return res.json({ success: true, message: 'Request cancelled successfully' });
  } catch (err) {
    next(err);
  }
};

// 11. Verify OTP & Complete Handoff
const verifyOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;
    if (!otp || typeof otp !== 'string') {
      return res.status(400).json({ success: false, message: 'Please provide the 6-digit OTP code' });
    }

    const request = await AssistanceRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (!['ACCEPTED', 'IN_PROGRESS'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'Request is not currently active for OTP verification' });
    }

    // Check attempts limit (max 5 attempts)
    if (request.otpAttempts >= 5) {
      await AuditLog.create({
        userId: req.user._id,
        action: 'OTP_FAILED',
        requestId: request._id,
        metadata: { reason: 'Max attempts exceeded' },
      });
      return res.status(400).json({
        success: false,
        message: 'Maximum OTP verification attempts exceeded (5). Requester must regenerate a new OTP.',
      });
    }

    // Expiry check
    if (request.otpExpiresAt && new Date() > request.otpExpiresAt) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Requester must regenerate a new OTP.' });
    }

    // Verify hash
    const isValid = verifyOtpHash(otp, request.otpHash);

    if (!isValid) {
      request.otpAttempts += 1;
      await request.save();

      await AuditLog.create({
        userId: req.user._id,
        action: 'OTP_FAILED',
        requestId: request._id,
        metadata: { attempts: request.otpAttempts },
      });

      return res.status(400).json({
        success: false,
        message: `Invalid OTP code. Attempt ${request.otpAttempts}/5.`,
      });
    }

    // Correct OTP verified! Mark request as COMPLETED
    request.status = 'COMPLETED';
    request.completedAt = new Date();
    await request.save();

    activeOtpCodeStore.delete(request._id.toString());

    // Update requester stats
    const requester = await User.findById(request.requesterId);
    if (requester) {
      requester.completedRequests += 1;
      requester.recalculateReliability();
      await requester.save();
    }

    // Update helper stats & award campus points
    const helper = await User.findById(request.helperId);
    let earnedPoints = 15;
    if (helper) {
      earnedPoints = 15 + (request.reward || 0);
      helper.successfulHandoffs += 1;
      helper.campusPoints += earnedPoints;
      helper.recalculateReliability();
      await helper.save();
    }

    // Audit logs
    await AuditLog.create({
      userId: req.user._id,
      action: 'OTP_VERIFIED',
      requestId: request._id,
    });
    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_COMPLETED',
      requestId: request._id,
      metadata: { reward: request.reward, pointsAwarded: earnedPoints },
    });

    // Send notifications to both parties
    if (requester) {
      await createNotification({
        userId: requester._id,
        type: 'SUCCESS',
        title: 'Item Handoff Completed!',
        message: `Your request for ${request.itemCategory} has been successfully completed. Thank you for using CampusConnect!`,
        userEmail: requester.email,
      });
    }

    if (helper) {
      await createNotification({
        userId: helper._id,
        type: 'SUCCESS',
        title: 'Handoff Complete & Reward Credited!',
        message: `OTP verified! You earned ${earnedPoints} Campus Points for completing the handoff.`,
        userEmail: helper.email,
      });
    }

    return res.json({
      success: true,
      message: 'OTP verified successfully! Item handoff is complete.',
      request: serializeAcceptedRequest(request),
    });
  } catch (err) {
    next(err);
  }
};

// 12. Regenerate OTP (Requester only)
const regenerateOtp = async (req, res, next) => {
  try {
    const request = await AssistanceRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.requesterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the requester can regenerate OTP' });
    }

    if (!['ACCEPTED', 'IN_PROGRESS'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'OTP can only be regenerated for active accepted requests' });
    }

    const rawOtp = generate6DigitOtp();
    const otpHash = hashOtp(rawOtp);

    request.otpHash = otpHash;
    request.otpAttempts = 0;
    request.otpExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await request.save();

    activeOtpCodeStore.set(request._id.toString(), rawOtp);

    await AuditLog.create({
      userId: req.user._id,
      action: 'OTP_GENERATED',
      requestId: request._id,
      metadata: { regenerate: true },
    });

    return res.json({
      success: true,
      message: 'New OTP generated successfully',
      otpCode: rawOtp,
    });
  } catch (err) {
    next(err);
  }
};

// 13. Raise Dispute
const raiseDispute = async (req, res, next) => {
  try {
    const { reason, description, evidence = '' } = req.body;
    if (!reason || !description) {
      return res.status(400).json({ success: false, message: 'Please provide dispute reason and detailed description' });
    }

    const request = await AssistanceRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const isRequester = request.requesterId.toString() === req.user._id.toString();
    const isHelper = request.helperId && request.helperId.toString() === req.user._id.toString();

    if (!isRequester && !isHelper && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only involved parties can raise a dispute for this request' });
    }

    request.status = 'DISPUTED';
    await request.save();

    const dispute = await Dispute.create({
      requestId: request._id,
      raisedBy: req.user._id,
      reason,
      description,
      evidence,
      status: 'OPEN',
    });

    // Increment user dispute count
    const user = await User.findById(req.user._id);
    if (user) {
      user.disputeCount += 1;
      user.recalculateReliability();
      await user.save();
    }

    await AuditLog.create({
      userId: req.user._id,
      action: 'DISPUTE_RAISED',
      requestId: request._id,
      metadata: { disputeId: dispute._id, reason },
    });

    return res.status(201).json({
      success: true,
      message: 'Dispute submitted. Campus Administrators will review the issue and contact both parties.',
      dispute,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
