// ============================================
// auth-guard.js — Shared Auth Protection
// ============================================
// Include this on any page that requires login.
// It waits for Firebase to initialize, then checks
// if the user is signed in. If not, redirects
// to login.html.
//
// Usage in other scripts:
//   const user = await requireAuth();
// ============================================

/**
 * Wait for Firebase auth state to resolve and return the user.
 * If not authenticated, redirects to login.html.
 * Shows a loading overlay while waiting.
 * @returns {Promise<firebase.User>} The authenticated user
 */
async function requireAuth() {
  // Show loading state
  showAuthLoading(true);

  // Wait for Firebase to be ready
  const ok = await firebaseReady;

  if (!ok || !auth) {
    console.warn('Firebase not configured — skipping auth guard');
    showAuthLoading(false);
    return null;
  }

  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe(); // Only need the first result
      showAuthLoading(false);

      if (!user) {
        window.location.href = 'login.html';
        return;
      }

      resolve(user);
    });
  });
}

/**
 * Get the current user without redirecting.
 * Returns null if not logged in or Firebase isn't ready.
 */
async function getCurrentUser() {
  const ok = await firebaseReady;
  if (!ok || !auth) return null;

  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

/**
 * Show/hide a loading overlay while auth resolves.
 */
function showAuthLoading(show) {
  let overlay = document.getElementById('authLoadingOverlay');

  if (show) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'authLoadingOverlay';
      overlay.style.cssText = `
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(10, 15, 30, 0.95);
        display: flex; align-items: center; justify-content: center;
        flex-direction: column; gap: 1rem;
        font-family: 'Inter', sans-serif; color: #94a3b8;
      `;
      overlay.innerHTML = `
        <div style="width:36px;height:36px;border:3px solid rgba(99,102,241,0.2);border-top-color:#6366f1;border-radius:50%;animation:spin 0.8s linear infinite;"></div>
        <span>Loading...</span>
        <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
      `;
      document.body.appendChild(overlay);
    }
  } else if (overlay) {
    overlay.remove();
  }
}
