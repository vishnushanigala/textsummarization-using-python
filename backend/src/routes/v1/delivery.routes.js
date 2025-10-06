const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const { optimizeRoute, getDelivery } = require('../../controllers/delivery.controller');

router.post('/optimize', requireAuth(['retailer']), optimizeRoute);
router.get('/:id', requireAuth(['retailer', 'customer', 'admin']), getDelivery);

module.exports = router;
