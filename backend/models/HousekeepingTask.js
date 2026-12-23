const mongoose = require('mongoose');

const housekeepingTaskSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    taskType: {
      type: String,
      enum: ['Checkout Cleaning', 'Daily Service', 'Deep Cleaning', 'Maintenance Check'],
      default: 'Checkout Cleaning'
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending'
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    completedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

housekeepingTaskSchema.index({ room: 1, status: 1 });
housekeepingTaskSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('HousekeepingTask', housekeepingTaskSchema);
