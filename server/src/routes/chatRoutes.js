const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getConversationByRequestId, sendMessage } = require('../controllers/chatController');

router.get('/:requestId', protect, getConversationByRequestId);
router.post('/:requestId/messages', protect, sendMessage);

module.exports = router;
