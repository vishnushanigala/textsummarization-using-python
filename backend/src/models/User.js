const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String },
    role: { type: String, enum: ['admin', 'retailer', 'customer'], required: true },
    passwordHash: { type: String },
    isApproved: { type: Boolean, default: false },
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
      lat: Number,
      lng: Number,
    },
    language: { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
    otp: {
      code: String,
      expiresAt: Date,
    },
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(password, salt);
};

userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash || '');
};

module.exports = mongoose.model('User', userSchema);
