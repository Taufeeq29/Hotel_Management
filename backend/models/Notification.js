const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientRole: {
      type: String,
      enum: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'CUSTOMER', 'HOUSEKEEPING', 'ALL'],
      required: true
    },
    recipientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['Booking', 'CheckIn', 'CheckOut', 'Housekeeping', 'Payment', 'System'],
      default: 'System'
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

notificationSchema.index({ recipientRole: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
