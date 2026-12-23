const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Room category is required'],
      enum: ['Standard', 'Deluxe', 'Suite', 'Premium']
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [10, 'Capacity cannot exceed 10']
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative']
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
      trim: true
    },
    images: {
      type: [String],
      default: []
    },
    facilities: {
      type: [String],
      default: []
    },
    floor: {
      type: Number,
      required: [true, 'Floor number is required'],
      min: [1, 'Floor must be at least 1']
    },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Occupied', 'Dirty', 'Under Maintenance'],
      default: 'Available'
    }
  },
  { timestamps: true }
);

roomSchema.index({ roomNumber: 1 });
roomSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model('Room', roomSchema);
