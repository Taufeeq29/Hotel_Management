const express = require('express');
const router = express.Router();
const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  checkAvailability
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/availability', checkAvailability);
router.route('/')
  .get(getRooms)
  .post(protect, authorize('ADMIN'), createRoom);

router.route('/:id')
  .get(getRoomById)
  .put(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'), updateRoom)
  .delete(protect, authorize('ADMIN'), deleteRoom);

module.exports = router;
