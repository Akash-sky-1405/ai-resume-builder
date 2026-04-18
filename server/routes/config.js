// ============================================
// routes/config.js — Serve Firebase Config
// ============================================
// Returns the Firebase public config to the frontend
// so we never hardcode API keys in client JS files.
//
// Endpoint: GET /api/config
// ============================================

const express = require('express');
const router = express.Router();
const config = require('../config');

router.get('/', (req, res) => {
  // Only send the public Firebase config values
  // These are NOT secret — they are the same values
  // you'd paste into a <script> tag in the Firebase docs.
  res.json({
    apiKey: config.FIREBASE_API_KEY,
    authDomain: config.FIREBASE_AUTH_DOMAIN,
    projectId: config.FIREBASE_PROJECT_ID,
    storageBucket: config.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: config.FIREBASE_MESSAGING_SENDER_ID,
    appId: config.FIREBASE_APP_ID,
    measurementId: config.FIREBASE_MEASUREMENT_ID,
  });
});

module.exports = router;
