const Customer = require('../models/Customer');
const Booking = require('../models/Booking');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Customer.countDocuments(query);
    const customers = await Customer.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: customers.length,
      total,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a customer (by Receptionist/Admin)
// @route   POST /api/customers
// @access  Private (ADMIN, RECEPTIONIST)
const createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, address, idDocumentType, idDocumentNumber } = req.body;
    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Customer with this email already exists' });
    }
    const customer = await Customer.create({
      name,
      email,
      phone,
      address,
      idDocumentType,
      idDocumentNumber
    });
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single customer with booking history
// @route   GET /api/customers/:id
// @access  Private (ADMIN, MANAGER, RECEPTIONIST, or own CUSTOMER)
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (req.user.role === 'CUSTOMER' && customer.user?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this customer' });
    }

    const bookings = await Booking.find({ customer: customer._id })
      .populate('room', 'roomNumber category pricePerNight')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { customer, bookings }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private (ADMIN, RECEPTIONIST, or own CUSTOMER)
const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (req.user.role === 'CUSTOMER' && customer.user?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updated = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  createCustomer,
  getCustomerById,
  updateCustomer
};
