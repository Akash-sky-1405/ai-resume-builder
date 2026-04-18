// ============================================
// server.js — Main Express Server
// ============================================
// Creates the web server, serves frontend files,
// and registers API routes for AI and config.
// ============================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');

// Create the Express application
const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// Serve frontend files from the "client" folder
app.use(express.static(path.join(__dirname, '..', 'client')));

// --- API Routes ---
app.use('/api/config', require('./routes/config'));
app.use('/api/ai', require('./routes/ai'));

// SPA fallback — serve index.html for unmatched routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

// --- Start the Server ---
const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   🚀 AI Resume Builder Server Running   ║
  ║   📍 http://localhost:${PORT}              ║
  ╚══════════════════════════════════════════╝
  `);
});
