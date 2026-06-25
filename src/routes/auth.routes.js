// src/routes/auth.routes.js — signup and login for customers and providers.
// Issues a JWT on success; the front-end stores it and sends it back as
// "Authorization: Bearer <token>" on requests that need to know who's logged in.

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { role, name, email, password, phone, trade, quartier, price, bio } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Nom, email, mot de passe et rôle sont requis.' });
  }
  if (!['customer', 'provider'].includes(role)) {
    return res.status(400).json({ error: 'Rôle invalide.' });
  }
  if (role === 'provider' && (!trade || !quartier)) {
    return res.status(400).json({ error: 'Métier et quartier sont requis pour un professionnel.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(
    'INSERT INTO users (role, name, email, password_hash, phone) VALUES (?,?,?,?,?)'
  ).run(role, name, email.toLowerCase(), hash, phone || null);

  const userId = info.lastInsertRowid;

  if (role === 'provider') {
    db.prepare(
      'INSERT INTO provider_profiles (user_id, trade, quartier, price, bio) VALUES (?,?,?,?,?)'
    ).run(userId, trade, quartier, price || 'À définir', bio || '');
  }

  const user = { id: userId, role, name, email };
  res.status(201).json({ token: signToken(user), user });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const safeUser = { id: user.id, role: user.role, name: user.name, email: user.email };
  res.json({ token: signToken(safeUser), user: safeUser });
});

module.exports = router;
