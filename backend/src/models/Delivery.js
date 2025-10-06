const mongoose = require('mongoose');

const waypointSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    etaMinutes: { type: Number },
    sequence: { type: Number },
  },
  { _id: false }
);

const deliverySchema = new mongoose.Schema(
  {
    retailerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    optimizedRoute: { type: [waypointSchema], default: [] },
    totalDistanceKm: { type: Number },
    estimatedTimeMinutes: { type: Number },
    status: { type: String, enum: ['pending', 'scheduled', 'dispatched', 'completed'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Delivery', deliverySchema);
