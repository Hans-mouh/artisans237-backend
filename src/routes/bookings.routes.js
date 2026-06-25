// src/routes/bookings.routes.js — the booking/request flow between a
// customer and a provider.

const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/bookings — a logged-in customer requests a service
router.post('/', requireAuth, requireRole('customer'), (req, res) => {
  const { providerId, date, time, address, description, amount } = req.body;

  if (!providerId || !address || !description) {
    return res.status(400).json({ error: 'providerId, address et description sont requis.' });
  }

  const provider = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'provider'").get(providerId);
  if (!provider) return res.status(404).json({ error: 'Professionnel introuvable.' });

  const info = db.prepare(`
    INSERT INTO bookings (provider_id, customer_id, date, time, address, description, amount)
    VALUES (?,?,?,?,?,?,?)
  `).run(providerId, req.user.id, date || null, time || null, address, description, amount || 0);

  res.status(201).json({ id: info.lastInsertRowid, status: 'pending' });
});

// GET /api/bookings/me — bookings for the logged-in user
// (as a customer: requests they sent. As a provider: requests they received.)
router.get('/me', requireAuth, (req, res) => {
  let rows;
  if (req.user.role === 'provider') {
    rows = db.prepare(`
      SELECT b.*, c.name AS customer_name
      FROM bookings b JOIN users c ON c.id = b.customer_id
      WHERE b.provider_id = ?
      ORDER BY b.created_at DESC
    `).all(req.user.id);
  } else {
    rows = db.prepare(`
      SELECT b.*, p.name AS provider_name
      FROM bookings b JOIN users p ON p.id = b.provider_id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
    `).all(req.user.id);
  }
  res.json(rows);
});

// PATCH /api/bookings/:id/status — provider accepts/declines a request they received
router.patch('/:id/status', requireAuth, requireRole('provider'), (req, res) => {
  const { status } = req.body;
  if (!['accepted', 'declined'].includes(status)) {
    return res.status(400).json({ error: "status doit être 'accepted' ou 'declined'." });
  }

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Demande introuvable.' });
  if (booking.provider_id !== req.user.id) {
    return res.status(403).json({ error: "Cette demande ne vous appartient pas." });
  }

  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true, status });
});

module.exports = router;
