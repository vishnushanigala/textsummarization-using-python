const Product = require('../models/Product');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');

async function createProduct(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const payload = { ...req.body, retailerId, approvedByAdmin: true };
    const product = await Product.create(payload);
    res.status(201).json(product);
  } catch (e) { next(e); }
}

async function updateProduct(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const { id } = req.params;
    const product = await Product.findOneAndUpdate({ _id: id, retailerId }, req.body, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (e) { next(e); }
}

async function deleteProduct(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const { id } = req.params;
    const product = await Product.findOneAndDelete({ _id: id, retailerId });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
}

async function listOrders(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const orders = await Order.find({ retailerId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { next(e); }
}

async function scheduleDelivery(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const { orderIds, route } = req.body;
    const delivery = await Delivery.create({ retailerId, orderIds, optimizedRoute: route, status: 'scheduled' });
    await Order.updateMany({ _id: { $in: orderIds } }, { status: 'accepted', routeId: delivery._id });
    res.status(201).json(delivery);
  } catch (e) { next(e); }
}

async function listDeliveries(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const deliveries = await Delivery.find({ retailerId }).sort({ createdAt: -1 });
    res.json(deliveries);
  } catch (e) { next(e); }
}

async function updateDeliveryStatus(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const { id } = req.params;
    const { status } = req.body;
    const delivery = await Delivery.findOneAndUpdate({ _id: id, retailerId }, { status }, { new: true });
    if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
    res.json(delivery);
  } catch (e) { next(e); }
}

async function earnings(req, res, next) {
  try {
    const retailerId = req.user.sub;
    const result = await Order.aggregate([
      { $match: { retailerId: require('mongoose').Types.ObjectId.createFromHexString(retailerId), paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    ]);
    res.json(result[0] || { total: 0, count: 0 });
  } catch (e) { next(e); }
}

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  scheduleDelivery,
  listDeliveries,
  updateDeliveryStatus,
  earnings,
};
