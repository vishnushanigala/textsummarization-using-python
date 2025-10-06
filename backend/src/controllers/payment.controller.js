const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

const razorpayInstance = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function createRazorpayOrder(req, res, next) {
  try {
    const { orderId } = req.body; // our internal order id
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const instance = razorpayInstance();
    const rpOrder = await instance.orders.create({
      amount: Math.round(order.totalPrice * 100),
      currency: 'INR',
      receipt: `order_${order._id}`,
      payment_capture: 1,
    });
    order.razorpay = { orderId: rpOrder.id };
    await order.save();
    res.json({ orderId: rpOrder.id, amount: rpOrder.amount, currency: rpOrder.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) { next(e); }
}

async function verifyRazorpayPayment(req, res, next) {
  try {
    const { orderId, razorpayPaymentId, razorpaySignature } = req.body; // our orderId is internal
    const order = await Order.findById(orderId);
    if (!order || !order.razorpay?.orderId) return res.status(400).json({ error: 'Invalid verification' });

    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${order.razorpay.orderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (generatedSignature !== razorpaySignature) {
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(400).json({ error: 'Signature mismatch' });
    }

    order.paymentStatus = 'paid';
    order.razorpay.paymentId = razorpayPaymentId;
    order.razorpay.signature = razorpaySignature;
    await order.save();

    res.json({ success: true });
  } catch (e) { next(e); }
}

module.exports = { createRazorpayOrder, verifyRazorpayPayment };
