const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const query = {};

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer) {
        return res.json({ success: true, count: 0, total: 0, data: [] });
      }
      query.customer = customer._id;
    }

    if (status) query.status = status;
    if (search) {
      query.bookingId = { $regex: search, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('customer', 'name email phone customerId')
      .populate('room', 'roomNumber category pricePerNight floor status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: bookings.length,
      total,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer')
      .populate('room');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer || booking.customer._id.toString() !== customer._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new booking (with double-booking prevention)
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const { roomId, customerId, checkInDate, checkOutDate, guests, specialRequests } = req.body;

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkIn >= checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Invalid check-in or check-out dates'
      });
    }

    if (checkIn < todayStart) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past'
      });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (room.status === 'Under Maintenance') {
      return res.status(400).json({ success: false, message: 'Room is currently under maintenance' });
    }

    if (guests > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Room capacity is ${room.capacity} guests`
      });
    }

    // Prevent overlapping bookings
    const overlapping = await Booking.findOne({
      room: room._id,
      status: { $in: ['Pending', 'Confirmed', 'Checked In'] },
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn }
    });

    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: 'Room is already booked for the selected dates'
      });
    }

    // Determine customer
    let targetCustomerId = customerId;
    if (req.user.role === 'CUSTOMER') {
      let customer = await Customer.findOne({ user: req.user._id });
      if (!customer) {
        customer = await Customer.create({
          user: req.user._id,
          name: req.user.name,
          email: req.user.email,
          phone: req.user.phone || 'N/A'
        });
      }
      targetCustomerId = customer._id;
    } else if (!targetCustomerId) {
      return res.status(400).json({ success: false, message: 'Customer ID is required' });
    }

    const nights = Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      customer: targetCustomerId,
      room: room._id,
      roomCategory: room.category,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guests,
      totalAmount,
      status: req.user.role === 'CUSTOMER' ? 'Pending' : 'Confirmed',
      specialRequests,
      createdBy: req.user._id
    });

    // If confirmed immediately by staff, mark room Reserved if currently Available
    if (booking.status === 'Confirmed' && room.status === 'Available') {
      room.status = 'Reserved';
      await room.save();
    }

    await Notification.create({
      recipientRole: 'RECEPTIONIST',
      title: 'New Reservation',
      message: `Booking ${booking.bookingId} created for Room ${room.roomNumber}`,
      type: 'Booking'
    });

    const populated = await Booking.findById(booking._id)
      .populate('customer', 'name email phone customerId')
      .populate('room', 'roomNumber category pricePerNight');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status or details
// @route   PUT /api/bookings/:id
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const { status, specialRequests } = req.body;
    if (status) {
      booking.status = status;
      if (status === 'Confirmed') {
        await Room.findByIdAndUpdate(booking.room, { status: 'Reserved' });
      }
    }
    if (specialRequests !== undefined) booking.specialRequests = specialRequests;

    await booking.save();
    const updated = await Booking.findById(booking._id)
      .populate('customer', 'name email phone customerId')
      .populate('room', 'roomNumber category pricePerNight');

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ user: req.user._id });
      if (!customer || booking.customer.toString() !== customer._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    if (['Checked In', 'Checked Out', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a booking that is already ${booking.status}`
      });
    }

    booking.status = 'Cancelled';
    await booking.save();

    const room = await Room.findById(booking.room);
    if (room && room.status === 'Reserved') {
      room.status = 'Available';
      await room.save();
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking
};
