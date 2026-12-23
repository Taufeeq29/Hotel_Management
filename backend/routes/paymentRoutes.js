const express = require('express');
const router = express.Router();
const {
  recordPayment,
  getPayments,
  getPaymentById
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getPayments)
  .post(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), recordPayment);

router.get('/:id', protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getPaymentById);

module.exports = router;
