const Invoice = require('../models/Invoice');
const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const HotelSetting = require('../models/HotelSetting');
const { generateInvoicePDF } = require('../utils/pdfGenerator');

// @desc    Generate invoice for a booking
// @route   POST /api/invoices
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const createInvoice = async (req, res, next) => {
  try {
    const { bookingId, discountAmount = 0, additionalCharges = 0, notes = '' } = req.body;

    const booking = await Booking.findById(bookingId).populate('room');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const existingInvoice = await Invoice.findOne({ booking: booking._id });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice already exists for this booking',
        data: existingInvoice
      });
    }

    const settings = await HotelSetting.findOne();
    const taxRate = settings ? settings.taxRate : 12;

    const nights = Math.max(
      1,
      Math.ceil((new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24))
    );
    const roomCharges = booking.totalAmount;
    const subtotal = roomCharges + Number(additionalCharges) - Number(discountAmount);
    const taxAmount = Math.max(0, Number(((subtotal * taxRate) / 100).toFixed(2)));
    const totalAmount = Math.max(0, Number((subtotal + taxAmount).toFixed(2)));

    const invoice = await Invoice.create({
      booking: booking._id,
      customer: booking.customer,
      nights,
      roomCharges,
      taxAmount,
      discountAmount: Number(discountAmount),
      additionalCharges: Number(additionalCharges),
      totalAmount,
      paidAmount: 0,
      status: 'Pending',
      notes
    });

    const populated = await Invoice.findById(invoice._id)
      .populate('customer', 'name email phone customerId')
      .populate({
        path: 'booking',
        populate: { path: 'room', select: 'roomNumber category' }
      });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer) return res.json({ success: true, count: 0, data: [] });
      query.customer = customer._id;
    }

    if (status) query.status = status;

    const invoices = await Invoice.find(query)
      .populate('customer', 'name email phone customerId')
      .populate({
        path: 'booking',
        populate: { path: 'room', select: 'roomNumber category' }
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer')
      .populate({
        path: 'booking',
        populate: { path: 'room' }
      });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer || invoice.customer._id.toString() !== customer._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Download PDF invoice
// @route   GET /api/invoices/:id/pdf
// @access  Private
const downloadInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer')
      .populate({
        path: 'booking',
        populate: { path: 'room' }
      });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer || invoice.customer._id.toString() !== customer._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    const hotelSettings = await HotelSetting.findOne();
    generateInvoicePDF(invoice, hotelSettings, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById,
  downloadInvoicePDF
};
