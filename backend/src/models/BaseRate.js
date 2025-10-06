const mongoose = require('mongoose');

const baseRateSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true },
    category: { type: String, enum: ['fertilizers', 'pesticides', 'seeds'], required: true },
    basePrice: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BaseRate', baseRateSchema);
