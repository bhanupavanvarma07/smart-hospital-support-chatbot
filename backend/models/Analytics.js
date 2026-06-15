const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now
  },
  activeUsersCount: {
    type: Number,
    default: 0
  },
  ticketsByStatus: {
    open: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    resolved: { type: Number, default: 0 },
    closed: { type: Number, default: 0 }
  },
  aiChatCount: {
    type: Number,
    default: 0
  },
  responseAvgTimeMs: {
    type: Number,
    default: 250 // Baseline in ms
  }
});

module.exports = mongoose.model('Analytics', AnalyticsSchema);
