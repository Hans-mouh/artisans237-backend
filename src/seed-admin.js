// src/seed-admin.js — use this instead of seed.js when you're ready for REAL
// users. It creates ONLY your admin account from .env — no demo customer,
// no demo providers. Real customers and real providers then sign up
// themselves through login.html, so every account on the platform is real.

require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@artisans237.cm';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme123';

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(ADMIN_EMAIL.toLowerCase());

if (existing) {
  console.log(`Admin account already exists: ${ADMIN_EMAIL}. Nothing to do.`);
} else {
  const hash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
  db.prepare(
    'INSERT INTO users (role, name, email, password_hash) VALUES (?,?,?,?)'
  ).run('admin', 'Administrateur', ADMIN_EMAIL.toLowerCase(), hash);
  console.log(`Admin account created: ${ADMIN_EMAIL}`);
}

console.log('No demo customers or demo providers were created.');
console.log('Real customers and providers can now sign up themselves at login.html.');
