// ============================================
// firebase-config.js — Firebase Initialization
// ============================================
// Fetches Firebase config from the server and
// initializes Firebase App, Auth, and Firestore.
//
// Other scripts wait for `firebaseReady` before
// using `auth` or `db`.
// ============================================

let auth = null;
let db = null;
let _firebaseReadyResolve;
const firebaseReady = new Promise(resolve => { _firebaseReadyResolve = resolve; });

(async function initFirebase() {
  try {
    // Fetch config from our server (no hardcoded keys!)
    const response = await fetch('/api/config');
    if (!response.ok) throw new Error('Failed to fetch Firebase config');

    const firebaseConfig = await response.json();

    // Check if config is actually set
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'YOUR_FIREBASE_API_KEY') {
      console.warn('⚠️ Firebase config not set. Auth and Firestore will not work.');
      console.warn('   → Fill in your Firebase values in server/.env');
      _firebaseReadyResolve(false);
      return;
    }

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);

    // Get services
    auth = firebase.auth();
    db = firebase.firestore();

    // Set persistence so users stay logged in
    await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

    console.log('🔥 Firebase initialized successfully');
    _firebaseReadyResolve(true);

  } catch (error) {
    console.error('Firebase init failed:', error);
    _firebaseReadyResolve(false);
  }
})();
