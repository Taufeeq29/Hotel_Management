const express = require('express');
const router = express.Router();
const {
  getSettings,
  updateSettings,
  getNotifications,
  markNotificationRead
} = require('../controllers/settingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getSettings)
  .put(protect, authorize('ADMIN'), updateSettings);

router.get('/notifications', protect, getNotifications);
router.patch('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;
