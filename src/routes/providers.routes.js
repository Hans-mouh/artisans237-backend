// src/routes/providers.routes.js — public browsing of registered providers
// (used by browse.html) plus a provider editing their own profile.

const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/providers?trade=plomberie&quartier=Bastos
// Public — no login needed. Powers the "browse services" page.
router.get('/', (req, res) => {
  const { trade, quartier } = req.query;

  let sql = `
    SELECT u.id, u.name, u.phone, p.trade, p.quartier, p.price, p.bio, p.rating, p.verified
    FROM provider_profiles p
    JOIN users u ON u.id = p.user_id
    WHERE 1=1
  `;
  const params = [];

  if (trade) { sql += ' AND p.trade = ?'; params.push(trade); }
  if (quartier) { sql += ' AND p.quartier = ?'; params.push(quartier); }

  sql += ' ORDER BY p.rating DESC';

  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

// GET /api/providers/:id — single provider's public profile
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT u.id, u.name, u.phone, p.trade, p.quartier, p.price, p.bio, p.rating, p.verified
    FROM provider_profiles p
    JOIN users u ON u.id = p.user_id
    WHERE u.id = ?
  `).get(req.params.id);

  if (!row) return res.status(404).json({ error: 'Professionnel introuvable.' });
  res.json(row);
});

// GET /api/providers/me — the logged-in provider fetches their own profile
router.get('/me', requireAuth, requireRole('provider'), (req, res) => {
  const row = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, p.trade, p.quartier, p.price, p.bio, p.rating
    FROM provider_profiles p JOIN users u ON u.id = p.user_id
    WHERE u.id = ?
  `).get(req.user.id);

  if (!row) return res.status(404).json({ error: 'Profil introuvable.' });
  res.json(row);
});

// PATCH /api/providers/me — the logged-in provider updates their own profile
router.patch('/me', requireAuth, requireRole('provider'), (req, res) => {
  const { trade, quartier, price, bio, phone } = req.body;

  db.prepare(`
    UPDATE provider_profiles SET trade = ?, quartier = ?, price = ?, bio = ?
    WHERE user_id = ?
  `).run(trade, quartier, price, bio, req.user.id);

  if (phone !== undefined) {
    db.prepare('UPDATE users SET phone = ? WHERE id = ?').run(phone, req.user.id);
  }

  res.json({ ok: true });
});

module.exports = router;
