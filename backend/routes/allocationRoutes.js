const express = require('express');
const router = express.Router();
const {
  createAllocation,
  getAllocations,
  updateAllocation
} = require('../controllers/allocationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getAllocations)
  .post(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), createAllocation);

router.put('/:id', protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), updateAllocation);

module.exports = router;
