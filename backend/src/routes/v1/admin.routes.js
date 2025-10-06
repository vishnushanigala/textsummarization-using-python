const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const {
  approveRetailer,
  rejectRetailer,
  createBaseRate,
  updateBaseRate,
  listOrders,
  listPayments,
  salesReport,
  deliveryAnalytics,
} = require('../../controllers/admin.controller');

router.post('/retailers/:id/approve', requireAuth(['admin']), approveRetailer);
router.post('/retailers/:id/reject', requireAuth(['admin']), rejectRetailer);
router.post('/base-rates', requireAuth(['admin']), createBaseRate);
router.put('/base-rates/:id', requireAuth(['admin']), updateBaseRate);
router.get('/orders', requireAuth(['admin']), listOrders);
router.get('/payments', requireAuth(['admin']), listPayments);
router.get('/reports/sales', requireAuth(['admin']), salesReport);
router.get('/analytics/delivery', requireAuth(['admin']), deliveryAnalytics);

module.exports = router;
