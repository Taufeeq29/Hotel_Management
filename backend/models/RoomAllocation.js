const mongoose = require('mongoose');

const roomAllocationSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true
    },
    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    allocatedAt: {
      type: Date,
      default: Date.now
    },
    checkInTime: {
      type: Date
    },
    checkOutTime: {
      type: Date
    },
    status: {
      type: String,
      enum: ['Allocated', 'Checked In', 'Checked Out', 'Reassigned'],
      default: 'Allocated'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

roomAllocationSchema.index({ booking: 1 });
roomAllocationSchema.index({ room: 1, status: 1 });

module.exports = mongoose.model('RoomAllocation', roomAllocationSchema);
