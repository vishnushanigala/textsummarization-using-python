const Product = require('../models/Product');
const Order = require('../models/Order');
const dayjs = require('dayjs');

async function listProducts(req, res, next) {
  try {
    const { category, q, minPrice, maxPrice } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (q) filter.name = { $regex: q, $options: 'i' };
    if (minPrice || maxPrice) filter.price = { };
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
    const products = await Product.find(filter).limit(100);
    res.json(products);
  } catch (e) { next(e); }
}

async function getProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (e) { next(e); }
}

async function createOrder(req, res, next) {
  try {
    const customerId = req.user.sub;
    const { items, retailerId, paymentMode = 'razorpay' } = req.body;
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'No items' });
    const products = items.map((i) => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity }));
    const totalPrice = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    const deliveryDate = dayjs().add(1, 'day').startOf('day').toDate();
    const order = await Order.create({ customerId, retailerId, products, totalPrice, paymentMode, deliveryDate });
    res.status(201).json(order);
  } catch (e) { next(e); }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Not found' });
    res.json(order);
  } catch (e) { next(e); }
}

async function myOrders(req, res, next) {
  try {
    const customerId = req.user.sub;
    const orders = await Order.find({ customerId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { next(e); }
}

module.exports = {
  listProducts,
  getProduct,
  createOrder,
  getOrder,
  myOrders,
};
