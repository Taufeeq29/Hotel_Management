const express = require('express');
const router = express.Router();
const {
  getStats,
  getRevenueAnalytics,
  getOccupancyAnalytics
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/stats', protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getStats);
router.get('/revenue', protect, authorize('ADMIN', 'MANAGER'), getRevenueAnalytics);
router.get('/occupancy', protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getOccupancyAnalytics);

module.exports = router;
