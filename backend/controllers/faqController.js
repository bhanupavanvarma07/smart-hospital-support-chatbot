const FAQ = require('../models/FAQ');

/**
 * @desc    Get all FAQs (with optional category filter or keyword search)
 * @route   GET /api/faqs
 * @access  Public
 */
const getFAQs = async (req, res) => {
  const { category, search } = req.query;
  let query = {};

  if (category) {
    query.category = category;
  }

  if (search) {
    // Basic text search on question and answer fields
    query.$or = [
      { question: { $regex: search, $options: 'i' } },
      { answer: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const faqs = await FAQ.find(query).sort({ category: 1, question: 1 });
    res.json({
      success: true,
      data: faqs
    });
  } catch (error) {
    console.error('🔴 FAQs Fetch Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Create a new FAQ entry
 * @route   POST /api/faqs
 * @access  Private/Admin
 */
const createFAQ = async (req, res) => {
  const { question, answer, category } = req.body;

  if (!question || !answer || !category) {
    return res.status(400).json({ success: false, message: 'Question, answer and category are required' });
  }

  try {
    const faq = await FAQ.create({ question, answer, category });
    res.status(201).json({
      success: true,
      data: faq
    });
  } catch (error) {
    console.error('🔴 FAQ Creation Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete an FAQ entry
 * @route   DELETE /api/faqs/:id
 * @access  Private/Admin
 */
const deleteFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ entry not found' });
    }

    await faq.deleteOne();
    res.json({
      success: true,
      message: 'FAQ entry deleted successfully'
    });
  } catch (error) {
    console.error('🔴 FAQ Deletion Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Seed utility to initialize common FAQs if collection is empty
const seedDefaultFAQs = async () => {
  try {
    const count = await FAQ.countDocuments();
    if (count === 0) {
      const defaultFAQs = [
        {
          question: 'What are the main visiting hours for general inpatient wards?',
          answer: 'General inpatient wards welcome visitors daily between 4:00 PM and 7:00 PM. We request a maximum of two visitors per bedside at any time to support patient recovery.',
          category: 'General'
        },
        {
          question: 'How do I schedule an outpatient specialist appointment?',
          answer: 'You can book an appointment online via our patient portal, call the scheduling hub at (555) 019-2834 (Monday-Saturday, 8 AM - 4 PM), or visit the lobby registration desk in person.',
          category: 'Appointments'
        },
        {
          question: 'Which health insurance providers does Smart Hospital accept?',
          answer: 'We accept most major commercial insurance providers, including Blue Cross Blue Shield, Aetna, Cigna, UnitedHealthcare, and regional health programs. Co-payments are collected prior to consultations.',
          category: 'Billing'
        },
        {
          question: 'Where is the 24/7 prescription pickup pharmacy located?',
          answer: 'The 24/7 smart pharmacy is located on the Ground Floor, immediately to the right of the main Emergency entrance. Safe parking bays are located outside for rapid pickup.',
          category: 'Pharmacy'
        },
        {
          question: 'What should I do in case of a severe medical emergency?',
          answer: 'For active emergencies, including chest discomfort, breathing difficulties, or acute injuries, please call 911 or visit our 24/7 Emergency Care Center on the Ground Floor directly.',
          category: 'Emergency'
        },
        {
          question: 'Are digital medical records accessible online?',
          answer: 'Yes! All laboratory diagnostics, specialist reports, and discharge summaries are securely logged inside your Patient Portal. Navigate to the dashboard or file a ticket under "Medical Records" for recovery assistance.',
          category: 'General'
        }
      ];

      await FAQ.insertMany(defaultFAQs);
      console.log('🟢 FAQ Collection seeded successfully with standard support topics.');
    }
  } catch (err) {
    console.error('🔴 Failed to seed default FAQs:', err.message);
  }
};

module.exports = {
  getFAQs,
  createFAQ,
  deleteFAQ,
  seedDefaultFAQs
};
