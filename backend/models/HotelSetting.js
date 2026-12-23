const mongoose = require('mongoose');

const hotelSettingSchema = new mongoose.Schema(
  {
    hotelName: {
      type: String,
      default: 'Barveen Rooms and Hotels'
    },
    tagline: {
      type: String,
      default: 'Timeless Luxury & Unmatched Hospitality'
    },
    address: {
      type: String,
      default: '100 Royal Boulevard, Downtown District'
    },
    phone: {
      type: String,
      default: '+1 (555) 234-5678'
    },
    email: {
      type: String,
      default: 'concierge@grandaurelia.com'
    },
    taxRate: {
      type: Number,
      default: 12 // 12% default tax
    },
    currency: {
      type: String,
      default: 'USD'
    },
    checkInTime: {
      type: String,
      default: '14:00'
    },
    checkOutTime: {
      type: String,
      default: '11:00'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('HotelSetting', hotelSettingSchema);
