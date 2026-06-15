const express = require('express');
const router = express.Router();
const { sendMessage, getChatHistory, clearChatHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

// All chat routes are private and protected by JWT auth
router.use(protect);

router.post('/', sendMessage);
router.get('/history', getChatHistory);
router.delete('/clear', clearChatHistory);

module.exports = router;

