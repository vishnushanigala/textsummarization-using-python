const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const { createRazorpayOrder, verifyRazorpayPayment } = require('../../controllers/payment.controller');

router.post('/razorpay/order', requireAuth(['customer']), createRazorpayOrder);
router.post('/razorpay/verify', requireAuth(['customer']), verifyRazorpayPayment);

module.exports = router;
