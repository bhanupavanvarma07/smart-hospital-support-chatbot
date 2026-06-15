const mongoose = require('mongoose');

const FAQSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Please provide the FAQ question'],
      unique: true,
      trim: true
    },
    answer: {
      type: String,
      required: [true, 'Please provide the FAQ answer'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Appointments', 'Billing', 'Emergency', 'Pharmacy', 'General'],
      required: [true, 'Please provide a category']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('FAQ', FAQSchema);
