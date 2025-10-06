const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const { createOrder, getOrder, myOrders } = require('../../controllers/customer.controller');

router.post('/', requireAuth(['customer']), createOrder);
router.get('/:id', requireAuth(['customer']), getOrder);
router.get('/', requireAuth(['customer']), myOrders);

module.exports = router;
