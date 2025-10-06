const User = require('../models/User');
const BaseRate = require('../models/BaseRate');
const Order = require('../models/Order');

async function approveRetailer(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isApproved: true }, { new: true });
    if (!user) return res.status(404).json({ error: 'Retailer not found' });
    res.json({ message: 'Retailer approved', user: { id: user._id, name: user.name } });
  } catch (e) { next(e); }
}

async function rejectRetailer(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isApproved: false }, { new: true });
    if (!user) return res.status(404).json({ error: 'Retailer not found' });
    res.json({ message: 'Retailer rejected' });
  } catch (e) { next(e); }
}

async function createBaseRate(req, res, next) {
  try {
    const rate = await BaseRate.create(req.body);
    res.status(201).json(rate);
  } catch (e) { next(e); }
}

async function updateBaseRate(req, res, next) {
  try {
    const { id } = req.params;
    const rate = await BaseRate.findByIdAndUpdate(id, req.body, { new: true });
    if (!rate) return res.status(404).json({ error: 'Rate not found' });
    res.json(rate);
  } catch (e) { next(e); }
}

async function listOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { next(e); }
}

async function listPayments(req, res, next) {
  try {
    const orders = await Order.find({ paymentStatus: 'paid' }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { next(e); }
}

async function salesReport(req, res, next) {
  try {
    const { period = 'daily' } = req.query;
    const groupId = period === 'monthly' ? { $month: '$createdAt' } : { $dayOfYear: '$createdAt' };
    const report = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: groupId, total: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(report);
  } catch (e) { next(e); }
}

async function deliveryAnalytics(_req, res, next) {
  try {
    // Placeholder; will aggregate from Delivery later
    res.json({ totalDistanceKm: 0, estimatedTimeMinutes: 0, fuelSavedLiters: 0 });
  } catch (e) { next(e); }
}

module.exports = {
  approveRetailer,
  rejectRetailer,
  createBaseRate,
  updateBaseRate,
  listOrders,
  listPayments,
  salesReport,
  deliveryAnalytics,
};
