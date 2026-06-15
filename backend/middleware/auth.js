const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - ensure user is authenticated
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_token_for_smart_hospital_123!');

      // Get user from the token (exclude password)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error('🔴 JWT Auth Middleware Error:', error.message);
      res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Restrict route to primary admin only
const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin' && req.user.email === 'admin@smarthospital.com') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied: Only the designated primary administrator is authorized to access administrative console resources.' });
  }
};

module.exports = {
  protect,
  authorizeAdmin
};
