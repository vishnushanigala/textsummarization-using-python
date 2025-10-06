const express = require('express');

const authRoutes = require('./v1/auth.routes');
const adminRoutes = require('./v1/admin.routes');
const retailerRoutes = require('./v1/retailer.routes');
const customerRoutes = require('./v1/customer.routes');
const productRoutes = require('./v1/product.routes');
const orderRoutes = require('./v1/order.routes');
const paymentRoutes = require('./v1/payment.routes');
const deliveryRoutes = require('./v1/delivery.routes');

const router = express.Router();

router.use('/v1/auth', authRoutes);
router.use('/v1/admin', adminRoutes);
router.use('/v1/retailer', retailerRoutes);
router.use('/v1/customer', customerRoutes);
router.use('/v1/products', productRoutes);
router.use('/v1/orders', orderRoutes);
router.use('/v1/payments', paymentRoutes);
router.use('/v1/deliveries', deliveryRoutes);

module.exports = router;
