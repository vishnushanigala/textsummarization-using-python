const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { type: String, enum: ['fertilizers', 'pesticides', 'seeds'], required: true },
    stock: { type: Number, default: 0 },
    imageUrl: { type: String },
    retailerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approvedByAdmin: { type: Boolean, default: false },
    baseRateId: { type: mongoose.Schema.Types.ObjectId, ref: 'BaseRate' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
