const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true
    },
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0.01, 'Amount must be greater than 0']
    },
    method: {
      type: String,
      enum: ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Other'],
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Partially Paid', 'Paid', 'Refunded'],
      default: 'Paid'
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    paidAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ invoice: 1 });

paymentSchema.pre('save', async function () {
  if (!this.transactionId) {
    const random = Math.floor(100000 + Math.random() * 900000);
    this.transactionId = `TXN-${Date.now().toString().slice(-5)}-${random}`;
  }
});

module.exports = mongoose.model('Payment', paymentSchema);
