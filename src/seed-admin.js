// src/seed-admin.js — ensures the admin account from .env exists.
// Exported as a function so server.js can call it automatically on every
// startup (safe — it checks first and does nothing if the account already
// exists). Can still be run manually with `npm run seed:admin` if you want.

const bcrypt = require('bcryptjs');
const db = require('./db');

function ensureAdminAccount() {
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@artisans237.cm';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme123';

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(ADMIN_EMAIL.toLowerCase());

  if (existing) {
    console.log(`Admin account already exists: ${ADMIN_EMAIL}`);
  } else {
    const hash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
    db.prepare(
      'INSERT INTO users (role, name, email, password_hash) VALUES (?,?,?,?)'
    ).run('admin', 'Administrateur', ADMIN_EMAIL.toLowerCase(), hash);
    console.log(`Admin account created: ${ADMIN_EMAIL}`);
  }
}

// Allow running directly with `npm run seed:admin` too.
if (require.main === module) {
  require('dotenv').config();
  ensureAdminAccount();
}

module.exports = { ensureAdminAccount };
