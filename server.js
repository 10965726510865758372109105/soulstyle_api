require('dotenv').config();
const express = require('express'), mongoose = require('mongoose'), cors = require('cors'), bcrypt = require('bcryptjs');
const { User, Product, Order } = require('./models'), seed = require('./seed');
const app = express(); app.use(cors()); app.use(express.json());

const safe = u => ({ id: u._id, name: u.name, email: u.email, mobile: u.mobile, address: u.address, role: u.role });

// Looks up the user from the id the browser sends in the x-user-id header
const auth = async (req, res, next) => {
  try {
    const u = await User.findById(req.headers['x-user-id']);
    if (!u) throw new Error();
    req.user = { id: u._id, role: u.role };
    next();
  } catch { res.status(401).json({ message: 'Please log in' }); }
};
const admin = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only' });
const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ message: e.code === 11000 ? 'Email already registered' : e.message }));

// Auth
app.post('/api/auth/signup', wrap(async (req, res) => {
  const { name, email, password, mobile, address } = req.body;
  if (!name || !email || !password || !mobile || !address) throw new Error('All fields are required');
  if (password.length < 6) throw new Error('Password must be at least 6 characters');
  const u = await User.create({ name, email, mobile, address, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ user: safe(u) });
}));
app.post('/api/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) throw new Error('Wrong email or password');
  res.json({ user: safe(u) });
}));

// Products (public read, admin write)
app.get('/api/products', wrap(async (req, res) => {
  const { category, search, sort, min, max } = req.query, q = {};
  if (category && category !== 'All') q.category = category;
  if (search) q.$or = [{ name: new RegExp(search, 'i') }, { brand: new RegExp(search, 'i') }];
  if (min || max) q.price = { ...(min && { $gte: +min }), ...(max && { $lte: +max }) };
  const order = sort === 'low' ? { price: 1 } : sort === 'high' ? { price: -1 } : { createdAt: -1 };
  res.json(await Product.find(q).sort(order));
}));
app.get('/api/products/:id', wrap(async (req, res) => res.json(await Product.findById(req.params.id))));
app.post('/api/products', auth, admin, wrap(async (req, res) => res.status(201).json(await Product.create(req.body))));
app.put('/api/products/:id', auth, admin, wrap(async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))));
app.delete('/api/products/:id', auth, admin, wrap(async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }));

// Orders
app.post('/api/orders', auth, wrap(async (req, res) => {
  const { items, address, payment } = req.body; if (!items?.length) throw new Error('Cart is empty');
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  res.status(201).json(await Order.create({ user: req.user.id, items, address, payment, total }));
}));
app.get('/api/orders/mine', auth, wrap(async (req, res) => res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }))));

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('MongoDB connected'); await seed();
  app.listen(process.env.PORT, () => console.log(`API on http://localhost:${process.env.PORT}`));
}).catch(e => console.error('Mongo error:', e.message));