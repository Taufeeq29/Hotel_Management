const Room = require('../models/Room');
const Booking = require('../models/Booking');

// @desc    Get all rooms with filtering, sorting, pagination
// @route   GET /api/rooms
// @access  Public
const getRooms = async (req, res, next) => {
  try {
    const { category, status, floor, search, minPrice, maxPrice, page = 1, limit = 50 } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (floor) query.floor = Number(floor);
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { roomNumber: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Room.countDocuments(query);
    const rooms = await Room.find(query)
      .sort({ roomNumber: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: rooms.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a room
// @route   POST /api/rooms
// @access  Private (ADMIN)
const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a room
// @route   PUT /api/rooms/:id
// @access  Private (ADMIN, MANAGER, RECEPTIONIST, HOUSEKEEPING)
const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Prevent invalid status transitions for Housekeeping
    if (req.user.role === 'HOUSEKEEPING') {
      const allowedStatuses = ['Available', 'Dirty', 'Under Maintenance'];
      if (req.body.status && !allowedStatuses.includes(req.body.status)) {
        return res.status(403).json({
          success: false,
          message: 'Housekeeping can only mark rooms as Available (Clean), Dirty, or Under Maintenance'
        });
      }
      room.status = req.body.status || room.status;
      await room.save();
      return res.json({ success: true, data: room });
    }

    const updatedRoom = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.json({ success: true, data: updatedRoom });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private (ADMIN)
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    if (room.status === 'Occupied' || room.status === 'Reserved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a room that is currently Occupied or Reserved'
      });
    }
    await room.deleteOne();
    res.json({ success: true, message: 'Room removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Check room availability for given dates
// @route   GET /api/rooms/availability
// @access  Public
const checkAvailability = async (req, res, next) => {
  try {
    const { checkInDate, checkOutDate, category, guests } = req.query;

    if (!checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide checkInDate and checkOutDate'
      });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkIn >= checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Find bookings that overlap with the requested dates
    const overlappingBookings = await Booking.find({
      status: { $in: ['Pending', 'Confirmed', 'Checked In'] },
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn }
    }).select('room');

    const bookedRoomIds = overlappingBookings.map((b) => b.room);

    const roomQuery = {
      _id: { $nin: bookedRoomIds },
      status: { $ne: 'Under Maintenance' }
    };

    if (category) roomQuery.category = category;
    if (guests) roomQuery.capacity = { $gte: Number(guests) };

    const availableRooms = await Room.find(roomQuery).sort({ pricePerNight: 1 });

    res.json({
      success: true,
      count: availableRooms.length,
      data: availableRooms
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  checkAvailability
};
