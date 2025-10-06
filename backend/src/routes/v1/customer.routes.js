const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const {
  listProducts,
  getProduct,
  createOrder,
  getOrder,
  myOrders,
} = require('../../controllers/customer.controller');

router.get('/products', listProducts);
router.get('/products/:id', getProduct);
router.post('/orders', requireAuth(['customer']), createOrder);
router.get('/orders/:id', requireAuth(['customer']), getOrder);
router.get('/orders', requireAuth(['customer']), myOrders);

module.exports = router;
