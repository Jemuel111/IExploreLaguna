// backend/server.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const routes  = require('./routes/index');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── MIDDLEWARE ─────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── ROUTES ─────────────────────────────────────────────────
app.use('/api', routes);

// ── HEALTH CHECK ───────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    system:  'IExplore Laguna API',
    version: '1.0.0',
    status:  'running',
  });
});

// ── 404 HANDLER ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ── START ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`IExplore Laguna API running on http://localhost:${PORT}`);
});
