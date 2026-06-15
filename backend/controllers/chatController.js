const ChatHistory = require('../models/ChatHistory');
const { generateSupportResponse } = require('../services/geminiService');

/**
 * @desc    Send a message to Aura AI assistant
 * @route   POST /api/chat
 * @access  Private
 */
const sendMessage = async (req, res) => {
  const { text } = req.body;
  const userId = req.user._id;

  if (!text || text.trim() === '') {
    return res.status(400).json({ success: false, message: 'Message text is required' });
  }

  try {
    // 1. Find or create user chat session
    let chat = await ChatHistory.findOne({ userId });

    if (!chat) {
      chat = new ChatHistory({
        userId,
        messages: []
      });
    }

    // 2. Extract past history to feed the AI model context
    const previousMessages = chat.messages.slice(-15); // Send the last 15 messages to preserve memory context

    // 3. Generate response using AI Service
    const botResponseText = await generateSupportResponse(previousMessages, text);

    // 4. Save both user and model message to database
    chat.messages.push({ sender: 'user', text });
    chat.messages.push({ sender: 'ai', text: botResponseText });

    // Auto-update brief summary if it's the first message exchange
    if (chat.messages.length <= 2) {
      chat.summary = text.length > 30 ? text.substring(0, 30) + '...' : text;
    }

    await chat.save();

    res.json({
      success: true,
      data: chat
    });
  } catch (error) {
    console.error('🔴 Chat Send Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's chat history session
 * @route   GET /api/chat/history
 * @access  Private
 */
const getChatHistory = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({ userId: req.user._id });
    
    if (!chat) {
      // Return empty session structure
      return res.json({
        success: true,
        data: {
          messages: [],
          summary: 'New Session'
        }
      });
    }

    res.json({
      success: true,
      data: chat
    });
  } catch (error) {
    console.error('🔴 Chat History Fetch Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Clear chat session history
 * @route   DELETE /api/chat/clear
 * @access  Private
 */
const clearChatHistory = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({ userId: req.user._id });

    if (chat) {
      chat.messages = [];
      chat.summary = 'New Session';
      await chat.save();
    }

    res.json({
      success: true,
      message: 'Chat history cleared successfully',
      data: chat || { messages: [], summary: 'New Session' }
    });
  } catch (error) {
    console.error('🔴 Clear Chat Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  clearChatHistory
};
