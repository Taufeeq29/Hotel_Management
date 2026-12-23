const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  updateTaskStatus
} = require('../controllers/housekeepingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/tasks')
  .get(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'), getTasks)
  .post(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), createTask);

router.patch('/tasks/:id/status', protect, authorize('ADMIN', 'MANAGER', 'HOUSEKEEPING'), updateTaskStatus);

module.exports = router;
