const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-')); }
});
const upload = multer({ storage });

router.get('/', async (req, res) => {
  const q = req.query.q || '';
  const cat = req.query.category;
  const filter = { $text: { $search: q } };
  if (!q) delete filter.$text;
  if (cat) filter.category = cat;
  const products = await Product.find(filter).limit(50).sort({ createdAt: -1 });
  res.json(products);
});

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id).populate('seller', 'name email phone');
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

router.post('/', auth, upload.array('images', 6), async (req, res) => {
  if (req.user.role !== 'seller' && req.user.role !== 'admin') return res.status(403).json({ message: 'Sellers only' });
  const { title, description, price, category, stock } = req.body;
  const images = (req.files || []).map(f => '/uploads/' + path.basename(f.path));
  const product = new Product({ title, description, price, category, stock: stock || 1, images, seller: req.user._id });
  await product.save();
  res.json(product);
});

module.exports = router;
