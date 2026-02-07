const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

function sendEmail(to, subject, text) {
  if (!process.env.SMTP_HOST) return Promise.resolve();
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  return transporter.sendMail({ from: process.env.SMTP_USER, to, subject, text });
}

function sendSMS(to, text) {
  if (!process.env.TWILIO_ACCOUNT_SID) return Promise.resolve();
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  return client.messages.create({ body: text, to, from: process.env.TWILIO_WHATSAPP_FROM || process.env.TWILIO_PHONE_FROM });
}

router.post('/signup', async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email exists' });
  const hashed = await bcrypt.hash(password, 10);
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const user = new User({ name, email, phone, password: hashed, role: role || 'buyer', verificationCode: code, verified: false });
  await user.save();
  const text = `Your verification code: ${code}`;
  await Promise.all([sendEmail(email, 'Verify your account', text), phone ? sendSMS(phone, text) : Promise.resolve()]);
  res.json({ message: 'Account created. Check email or SMS for verification code.' });
});

router.post('/verify', async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'User not found' });
  if (user.verificationCode === code) {
    user.verified = true; user.verificationCode = undefined; await user.save();
    return res.json({ message: 'Verified' });
  }
  return res.status(400).json({ message: 'Invalid code' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
  if (!user.verified) return res.status(403).json({ message: 'Account not verified' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
