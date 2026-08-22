const Conversation = require('../models/Conversation');
const AssistanceRequest = require('../models/AssistanceRequest');
const { createNotification } = require('../services/notificationService');

// Get conversation for a request
const getConversationByRequestId = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const request = await AssistanceRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Associated request not found' });
    }

    const userIdStr = req.user._id.toString();
    const requesterIdStr = request.requesterId.toString();
    const helperIdStr = request.helperId ? request.helperId.toString() : null;

    if (req.user.role !== 'ADMIN' && userIdStr !== requesterIdStr && userIdStr !== helperIdStr) {
      return res.status(403).json({ success: false, message: 'Access denied to this private request conversation' });
    }

    let conversation = await Conversation.findOne({ requestId }).populate('messages.senderId', 'name email role');

    if (!conversation) {
      if (!helperIdStr) {
        return res.status(400).json({ success: false, message: 'Conversation will be initialized once a helper accepts the request' });
      }

      conversation = await Conversation.create({
        requestId,
        requesterId: request.requesterId,
        helperId: request.helperId,
        messages: [],
      });
    }

    return res.json({
      success: true,
      conversation,
    });
  } catch (err) {
    next(err);
  }
};

// Post a new message to conversation
const sendMessage = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
    }

    const request = await AssistanceRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Associated request not found' });
    }

    const userIdStr = req.user._id.toString();
    const requesterIdStr = request.requesterId.toString();
    const helperIdStr = request.helperId ? request.helperId.toString() : null;

    if (req.user.role !== 'ADMIN' && userIdStr !== requesterIdStr && userIdStr !== helperIdStr) {
      return res.status(403).json({ success: false, message: 'Not authorized to send messages in this conversation' });
    }

    let conversation = await Conversation.findOne({ requestId });
    if (!conversation) {
      conversation = await Conversation.create({
        requestId,
        requesterId: request.requesterId,
        helperId: request.helperId,
        messages: [],
      });
    }

    const newMessage = {
      senderId: req.user._id,
      message: message.trim(),
      read: false,
      createdAt: new Date(),
    };

    conversation.messages.push(newMessage);
    await conversation.save();

    await conversation.populate('messages.senderId', 'name email role');

    // Send notification to recipient
    const recipientId = userIdStr === requesterIdStr ? helperIdStr : requesterIdStr;
    if (recipientId) {
      await createNotification({
        userId: recipientId,
        type: 'CHAT_MESSAGE',
        title: 'New Chat Message',
        message: `${req.user.name}: "${message.length > 50 ? message.slice(0, 50) + '...' : message}"`,
      });
    }

    return res.json({
      success: true,
      message: 'Message sent successfully',
      conversation,
      newMessage: conversation.messages[conversation.messages.length - 1],
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getConversationByRequestId,
  sendMessage,
};
