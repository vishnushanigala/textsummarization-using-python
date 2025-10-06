const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    retailerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    products: { type: [orderItemSchema], required: true },
    totalPrice: { type: Number, required: true },
    paymentMode: { type: String, enum: ['razorpay'], default: 'razorpay' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    status: { type: String, enum: ['pending', 'accepted', 'dispatched', 'delivered', 'cancelled'], default: 'pending' },
    deliveryDate: { type: Date, required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery' },
    razorpay: {
      orderId: String,
      paymentId: String,
      signature: String,
    },
    deliveryEtaMinutes: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
