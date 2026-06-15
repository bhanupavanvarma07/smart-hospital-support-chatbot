const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, deleteUser, getDashboardAnalytics } = require('../controllers/adminController');
const { protect, authorizeAdmin } = require('../middleware/auth');

// Secure all admin routes
router.use(protect);
router.use(authorizeAdmin);

// User Management
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserRole);
router.delete('/users/:id', deleteUser);

// Dashboard Analytics
router.get('/analytics', getDashboardAnalytics);

module.exports = router;
