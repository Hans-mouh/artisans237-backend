// src/routes/admin.routes.js — this is what replaces the old in-memory,
// per-tab admin password from the front-end prototype. The admin account is
// a real row in the users table (created by `npm run seed` from your .env
// credentials), so logging in via POST /api/auth/login with the admin email
// works from any device, and stays logged in via the JWT it returns.

const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS n FROM bookings').get().n;
  const pending = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'").get().n;
  const accepted = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'accepted'").get().n;
  const revenue = db.prepare("SELECT COALESCE(SUM(amount),0) AS total FROM bookings WHERE status = 'accepted'").get().total;
  const providerCount = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'provider'").get().n;

  res.json({ total, pending, accepted, revenue, providerCount });
});

// GET /api/admin/transactions
router.get('/transactions', (req, res) => {
  const rows = db.prepare(`
    SELECT b.id, b.date, b.time, b.address, b.description, b.amount, b.status,
           c.name AS customer_name, p.name AS provider_name, pp.trade
    FROM bookings b
    JOIN users c ON c.id = b.customer_id
    JOIN users p ON p.id = b.provider_id
    LEFT JOIN provider_profiles pp ON pp.user_id = p.id
    ORDER BY b.created_at DESC
  `).all();
  res.json(rows);
});

// GET /api/admin/providers
router.get('/providers', (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, p.trade, p.quartier, p.rating, p.verified
    FROM provider_profiles p JOIN users u ON u.id = p.user_id
    ORDER BY u.name
  `).all();
  res.json(rows);
});

module.exports = router;
