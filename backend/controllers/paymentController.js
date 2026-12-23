const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Notification = require('../models/Notification');

// @desc    Record a manual payment transaction
// @route   POST /api/payments
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const recordPayment = async (req, res, next) => {
  try {
    const { invoiceId, amount, method, notes } = req.body;

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (invoice.status === 'Paid') {
      return res.status(400).json({ success: false, message: 'Invoice is already fully paid' });
    }

    const payAmount = Number(amount);
    if (isNaN(payAmount) || payAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount' });
    }

    const remaining = Number((invoice.totalAmount - invoice.paidAmount).toFixed(2));
    if (payAmount > remaining) {
      return res.status(400).json({
        success: false,
        message: `Payment amount ($${payAmount}) exceeds remaining balance ($${remaining})`
      });
    }

    const newPaidTotal = invoice.paidAmount + payAmount;
    const isFullyPaid = newPaidTotal >= invoice.totalAmount;

    const payment = await Payment.create({
      invoice: invoice._id,
      booking: invoice.booking,
      customer: invoice.customer,
      amount: payAmount,
      method,
      status: isFullyPaid ? 'Paid' : 'Partially Paid',
      recordedBy: req.user._id,
      notes: notes || ''
    });

    invoice.paidAmount = newPaidTotal;
    invoice.status = isFullyPaid ? 'Paid' : 'Partially Paid';
    await invoice.save();

    await Notification.create({
      recipientRole: 'ADMIN',
      title: 'Payment Recorded',
      message: `Manual payment of $${payAmount.toFixed(2)} (${method}) recorded for Invoice ${invoice.invoiceNumber}`,
      type: 'Payment'
    });

    const populated = await Payment.findById(payment._id)
      .populate('invoice', 'invoiceNumber totalAmount paidAmount status')
      .populate('customer', 'name email customerId')
      .populate('recordedBy', 'name role');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('invoice', 'invoiceNumber totalAmount status')
      .populate('customer', 'name email customerId')
      .populate('recordedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('invoice')
      .populate('customer')
      .populate('recordedBy', 'name role');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordPayment,
  getPayments,
  getPaymentById
};
