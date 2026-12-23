const express = require('express');
const router = express.Router();
const {
  createInvoice,
  getInvoices,
  getInvoiceById,
  downloadInvoicePDF
} = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getInvoices)
  .post(protect, authorize('ADMIN', 'MANAGER', 'RECEPTIONIST'), createInvoice);

router.get('/:id', protect, getInvoiceById);
router.get('/:id/pdf', protect, downloadInvoicePDF);

module.exports = router;
