const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const twilio = require('twilio');

async function sendWhatsAppMessage(body) {
  if (!process.env.TWILIO_ACCOUNT_SID) return;
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  const from = process.env.TWILIO_WHATSAPP_FROM;
  const to = process.env.VICTOR_WHATSAPP_NUMBER;
  if (!from || !to) return;
  await client.messages.create({ from, to, body });
}

router.post('/', auth, async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!items || !items.length) return res.status(400).json({ message: 'No items' });
  const populatedItems = [];
  let total = 0;
  for (const it of items) {
    const p = await Product.findById(it.product);
    if (!p) return res.status(400).json({ message: 'Invalid product ' + it.product });
    const price = p.price;
    populatedItems.push({ product: p._id, quantity: it.quantity || 1, price });
    total += price * (it.quantity || 1);
  }
  const order = new Order({ buyer: req.user._id, items: populatedItems, total, shippingAddress });
  await order.save();

  const message = `New order #${order._id}\nBuyer: ${req.user.name} (${req.user.email} ${req.user.phone || ''})\nTotal: ${total}\nItems:\n` +
    populatedItems.map(i => `- ${i.product} x${i.quantity} @ ${i.price}`).join('\n');
  try { await sendWhatsAppMessage(message); } catch (e) { console.error('WhatsApp send failed', e); }

  res.json(order);
});

module.exports = router;
