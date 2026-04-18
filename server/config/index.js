// ============================================
// config/index.js — Centralized Server Config
// ============================================
// Reads all environment variables and provides defaults.
// Add new env vars here, then reference config.VAR_NAME
// in any server file.
// ============================================

require('dotenv').config();

module.exports = {
  // Server
  PORT: process.env.PORT ? Number(process.env.PORT) : 3000,

  // Gemini AI
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',

  // Firebase (public config — safe to send to the client)
  FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || '',
  FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN || '',
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
  FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || '',
  FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || '',
  FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID || '',
};
