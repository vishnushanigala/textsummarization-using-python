const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const {
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  scheduleDelivery,
  listDeliveries,
  updateDeliveryStatus,
  earnings,
} = require('../../controllers/retailer.controller');

router.post('/products', requireAuth(['retailer']), createProduct);
router.put('/products/:id', requireAuth(['retailer']), updateProduct);
router.delete('/products/:id', requireAuth(['retailer']), deleteProduct);
router.get('/orders', requireAuth(['retailer']), listOrders);
router.post('/deliveries/schedule', requireAuth(['retailer']), scheduleDelivery);
router.get('/deliveries', requireAuth(['retailer']), listDeliveries);
router.put('/deliveries/:id/status', requireAuth(['retailer']), updateDeliveryStatus);
router.get('/earnings', requireAuth(['retailer']), earnings);

module.exports = router;
