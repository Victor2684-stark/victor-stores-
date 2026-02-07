const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer' },
  verified: { type: Boolean, default: false },
  verificationCode: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
