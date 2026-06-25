// server.js — entry point. Run with: npm start  (or npm run dev for auto-reload)

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { ensureAdminAccount } = require('./src/seed-admin');
const authRoutes = require('./src/routes/auth.routes');
const providerRoutes = require('./src/routes/providers.routes');
const bookingRoutes = require('./src/routes/bookings.routes');
const adminRoutes = require('./src/routes/admin.routes');

// Makes sure the admin account from your environment variables exists —
// runs every time the server starts, does nothing if it's already there.
// This is what replaces needing Render's paid Shell feature.
ensureAdminAccount();

const app = express();

app.use(cors());          // allows your front-end pages (on a different origin/port) to call this API
app.use(express.json());  // parses JSON request bodies

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

// Basic error handler — catches anything thrown in routes above.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Artisans237 API running on http://localhost:${PORT}`);
});
