const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

router.use(auth);
router.use(isAdmin);

router.get('/stats', async (req, res) => {
  const users = await User.countDocuments();
  const products = await Product.countDocuments();
  const orders = await Order.countDocuments();
  res.json({ users, products, orders });
});

router.get('/users', async (req, res) => { res.json(await User.find().select('-password')); });
router.get('/products', async (req, res) => { res.json(await Product.find().populate('seller','name email')); });
router.get('/orders', async (req, res) => { res.json(await Order.find().populate('buyer','name email').populate('items.product')); });

router.post('/orders/:id/status', async (req, res) => {
  const { status } = req.body; const o = await Order.findById(req.params.id); if (!o) return res.status(404).json({ message: 'Not found' }); o.status = status; await o.save(); res.json(o);
});

module.exports = router;
