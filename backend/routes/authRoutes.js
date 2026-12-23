const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  getUsers,
  createStaff,
  toggleUserStatus
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/users', protect, authorize('ADMIN', 'MANAGER'), getUsers);
router.post('/users', protect, authorize('ADMIN'), createStaff);
router.patch('/users/:id/status', protect, authorize('ADMIN'), toggleUserStatus);

module.exports = router;
