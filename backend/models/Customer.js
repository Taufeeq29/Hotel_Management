const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    customerId: {
      type: String,
      unique: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Customer email is required'],
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    address: {
      type: String,
      trim: true,
      default: ''
    },
    idDocumentType: {
      type: String,
      enum: ['Passport', 'National ID', 'Driving License', 'Other', ''],
      default: ''
    },
    idDocumentNumber: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

customerSchema.index({ email: 1 });
customerSchema.index({ customerId: 1 });

customerSchema.pre('save', async function () {
  if (!this.customerId) {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    this.customerId = `CUST-${randomNum}`;
  }
});

module.exports = mongoose.model('Customer', customerSchema);
