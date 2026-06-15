const express = require('express');
const router = express.Router();
const { getFAQs, createFAQ, deleteFAQ } = require('../controllers/faqController');
const { protect, authorizeAdmin } = require('../middleware/auth');

// Public FAQ listing
router.get('/', getFAQs);

// Admin-only FAQ management
router.post('/', protect, authorizeAdmin, createFAQ);
router.delete('/:id', protect, authorizeAdmin, deleteFAQ);

module.exports = router;
