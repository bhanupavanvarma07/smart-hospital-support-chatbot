const express = require('express');
const router = express.Router();
const { registerUser, loginUser, forgotPassword, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public auth routes
router.post('/signup', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);

// Private profile route
router.get('/me', protect, getMe);

module.exports = router;
