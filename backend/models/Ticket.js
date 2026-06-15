const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a ticket title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a details description'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Billing', 'Medical records', 'Appointment', 'Technical', 'General'],
      required: [true, 'Please select a category']
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium'
    },
    status: {
      type: String,
      enum: ['Open', 'In-Progress', 'Resolved', 'Closed'],
      default: 'Open'
    },
    resolution: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Ticket', TicketSchema);
