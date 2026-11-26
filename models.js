const mongoose = require('mongoose');
const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }, mobile: { type: String, required: true }, address: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true }));
const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true }, brand: String,
  category: { type: String, enum: ['Men', 'Women', 'Casual', 'Kids'], required: true },
  price: { type: Number, required: true }, mrp: Number, image: String, description: String,
  stock: { type: Number, default: 0 }, rating: { type: Number, default: 4 }
}, { timestamps: true }));
const Order = mongoose.model('Order', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{ product: String, name: String, price: Number, qty: Number }],
  address: String, payment: String, total: Number, status: { type: String, default: 'Placed' }
}, { timestamps: true }));
module.exports = { User, Product, Order };
