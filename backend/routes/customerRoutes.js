const express = require('express');
const router = express.Router();
const {
  getCustomers,
  createCustomer,
  getCustomerById,
  updateCustomer
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), getCustomers)
  .post(protect, authorize('ADMIN', 'RECEPTIONIST'), createCustomer);

router.route('/:id')
  .get(protect, getCustomerById)
  .put(protect, updateCustomer);

module.exports = router;
