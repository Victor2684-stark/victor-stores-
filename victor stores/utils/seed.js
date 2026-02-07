const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function seedAdminIfMissing() {
  const email = process.env.VICTOR_ADMIN_EMAIL;
  const password = process.env.VICTOR_ADMIN_PASSWORD;
  const name = process.env.VICTOR_ADMIN_NAME || 'Victor Peter';
  if (!email || !password) {
    console.warn('Admin credentials not set in env; skipping admin seed');
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin user already exists');
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  const admin = new User({ name, email, phone: '', password: hashed, role: 'admin', verified: true });
  await admin.save();
  console.log('Seeded admin user:', email);
}

module.exports = { seedAdminIfMissing };
