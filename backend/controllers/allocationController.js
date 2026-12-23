const RoomAllocation = require('../models/RoomAllocation');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const HousekeepingTask = require('../models/HousekeepingTask');
const Notification = require('../models/Notification');

// @desc    Allocate room / Check-in guest
// @route   POST /api/allocations
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const createAllocation = async (req, res, next) => {
  try {
    const { bookingId, roomId, action, notes } = req.body; // action: 'Allocate' or 'CheckIn'

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const targetRoomId = roomId || booking.room;
    const room = await Room.findById(targetRoomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (room.status === 'Occupied' || room.status === 'Dirty' || room.status === 'Under Maintenance') {
      return res.status(400).json({
        success: false,
        message: `Room ${room.roomNumber} is currently ${room.status} and cannot be allocated`
      });
    }

    const isCheckIn = action === 'CheckIn';

    if (isCheckIn) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const scheduledCheckIn = new Date(booking.checkInDate);
      scheduledCheckIn.setHours(0, 0, 0, 0);

      if (today < scheduledCheckIn) {
        return res.status(400).json({
          success: false,
          message: `Early check-in is not allowed. Guest can only check in on ${scheduledCheckIn.toLocaleDateString()}.`
        });
      }
    }

    const allocation = await RoomAllocation.create({
      booking: booking._id,
      room: room._id,
      allocatedBy: req.user._id,
      status: isCheckIn ? 'Checked In' : 'Allocated',
      checkInTime: isCheckIn ? new Date() : undefined,
      notes: notes || ''
    });

    booking.room = room._id;
    booking.status = isCheckIn ? 'Checked In' : 'Confirmed';
    await booking.save();

    room.status = isCheckIn ? 'Occupied' : 'Reserved';
    await room.save();

    const populated = await RoomAllocation.findById(allocation._id)
      .populate({
        path: 'booking',
        populate: { path: 'customer', select: 'name email phone customerId' }
      })
      .populate('room', 'roomNumber category floor status')
      .populate('allocatedBy', 'name role');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all room allocations
// @route   GET /api/allocations
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getAllocations = async (req, res, next) => {
  try {
    const allocations = await RoomAllocation.find()
      .populate({
        path: 'booking',
        populate: { path: 'customer', select: 'name email phone customerId' }
      })
      .populate('room', 'roomNumber category floor status')
      .populate('allocatedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: allocations.length, data: allocations });
  } catch (error) {
    next(error);
  }
};

// @desc    Update allocation (Check-out or Reassign)
// @route   PUT /api/allocations/:id
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const updateAllocation = async (req, res, next) => {
  try {
    const { status, notes } = req.body; // status: 'Checked In' | 'Checked Out'
    const allocation = await RoomAllocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ success: false, message: 'Allocation not found' });
    }

    const booking = await Booking.findById(allocation.booking);
    const room = await Room.findById(allocation.room);

    if (status === 'Checked In') {
      allocation.status = 'Checked In';
      allocation.checkInTime = new Date();
      if (booking) {
        booking.status = 'Checked In';
        await booking.save();
      }
      if (room) {
        room.status = 'Occupied';
        await room.save();
      }
    } else if (status === 'Checked Out') {
      allocation.status = 'Checked Out';
      allocation.checkOutTime = new Date();
      if (booking) {
        booking.status = 'Checked Out';
        await booking.save();
      }
      if (room) {
        room.status = 'Dirty';
        await room.save();

        // Automatically create a housekeeping task
        await HousekeepingTask.create({
          room: room._id,
          taskType: 'Checkout Cleaning',
          status: 'Pending',
          priority: 'High',
          notes: `Guest checked out from Booking ${booking ? booking.bookingId : ''}`
        });

        await Notification.create({
          recipientRole: 'HOUSEKEEPING',
          title: 'Room Ready for Cleaning',
          message: `Room ${room.roomNumber} is now Dirty after guest check-out.`,
          type: 'Housekeeping'
        });
      }
    }

    if (notes !== undefined) allocation.notes = notes;
    await allocation.save();

    res.json({ success: true, data: allocation });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAllocation,
  getAllocations,
  updateAllocation
};
