const express = require('express');
const router = express.Router();
const {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getBookings)
  .post(protect, createBooking);

router.route('/:id')
  .get(protect, getBookingById)
  .put(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), updateBooking);

router.patch('/:id/cancel', protect, cancelBooking);

module.exports = router;
