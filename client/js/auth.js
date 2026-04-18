// ============================================
// auth.js — Login / Signup Logic
// ============================================
// Handles:
// 1. Tab switching (login / signup)
// 2. Email/Password authentication
// 3. Google Sign-In
// 4. Password strength meter
// 5. Creates user profile in Firestore on signup
// 6. Redirects logged-in users to dashboard
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  lucide.createIcons();

  // Wait for Firebase to initialize
  const firebaseOk = await firebaseReady;

  // --- ELEMENT REFERENCES ---
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const tabIndicator = document.getElementById('tabIndicator');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const authMessage = document.getElementById('authMessage');
  const googleSignInBtn = document.getElementById('googleSignInBtn');
  const signupPassword = document.getElementById('signupPassword');
  const strengthFill = document.getElementById('strengthFill');
  const strengthText = document.getElementById('strengthText');

  // =====================================
  // 1. TAB SWITCHING
  // =====================================
  loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabIndicator.style.transform = 'translateX(0)';
    hideMessage();
  });

  signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    tabIndicator.style.transform = 'translateX(100%)';
    hideMessage();
  });

  if (window.location.hash === '#signup') {
    signupTab.click();
  }

  // =====================================
  // 2. PASSWORD VISIBILITY TOGGLE
  // =====================================
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      const icon = btn.querySelector('i');

      if (input.type === 'password') {
        input.type = 'text';
        icon.setAttribute('data-lucide', 'eye-off');
      } else {
        input.type = 'password';
        icon.setAttribute('data-lucide', 'eye');
      }
      lucide.createIcons();
    });
  });

  // =====================================
  // 3. PASSWORD STRENGTH METER
  // =====================================
  signupPassword.addEventListener('input', (e) => {
    const password = e.target.value;
    const result = checkPasswordStrength(password);
    strengthFill.style.width = result.percent + '%';
    strengthFill.style.background = result.color;
    strengthText.textContent = result.label;
    strengthText.style.color = result.color;
  });

  function checkPasswordStrength(password) {
    let score = 0;
    if (password.length === 0) return { percent: 0, color: '', label: '' };
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
      { percent: 20, color: '#ef4444', label: 'Weak' },
      { percent: 40, color: '#f97316', label: 'Fair' },
      { percent: 60, color: '#eab308', label: 'Good' },
      { percent: 80, color: '#22c55e', label: 'Strong' },
      { percent: 100, color: '#10b981', label: 'Very Strong' },
    ];

    return levels[Math.min(score, levels.length) - 1] || levels[0];
  }

  // =====================================
  // 4. LOGIN WITH EMAIL/PASSWORD
  // =====================================
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage();

    if (!firebaseOk || !auth) {
      showMessage('Firebase is not configured. Please set up your .env file.', 'error');
      return;
    }

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const submitBtn = document.getElementById('loginSubmitBtn');

    setLoading(submitBtn, true);

    try {
      await auth.signInWithEmailAndPassword(email, password);
      showMessage('Login successful! Redirecting...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    } catch (error) {
      showMessage(getFirebaseErrorMessage(error.code), 'error');
    } finally {
      setLoading(submitBtn, false);
    }
  });

  // =====================================
  // 5. SIGNUP WITH EMAIL/PASSWORD
  // =====================================
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage();

    if (!firebaseOk || !auth) {
      showMessage('Firebase is not configured. Please set up your .env file.', 'error');
      return;
    }

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    const submitBtn = document.getElementById('signupSubmitBtn');

    if (password !== confirm) {
      showMessage('Passwords do not match.', 'error');
      return;
    }

    setLoading(submitBtn, true);

    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      await userCredential.user.updateProfile({ displayName: name });

      // Create user profile in Firestore
      if (db) {
        try {
          await FirestoreService.upsertUserProfile(userCredential.user.uid, {
            displayName: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          });
        } catch (profileErr) {
          console.warn('Could not create user profile:', profileErr);
        }
      }

      showMessage('Account created! Redirecting...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    } catch (error) {
      showMessage(getFirebaseErrorMessage(error.code), 'error');
    } finally {
      setLoading(submitBtn, false);
    }
  });

  // =====================================
  // 6. GOOGLE SIGN-IN
  // =====================================
  googleSignInBtn.addEventListener('click', async () => {
    hideMessage();

    if (!firebaseOk || !auth) {
      showMessage('Firebase is not configured. Please set up your .env file.', 'error');
      return;
    }

    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);

      // Create/update user profile in Firestore
      if (db && result.user) {
        try {
          await FirestoreService.upsertUserProfile(result.user.uid, {
            displayName: result.user.displayName || '',
            email: result.user.email || '',
            photoURL: result.user.photoURL || '',
          });
        } catch (profileErr) {
          console.warn('Could not update user profile:', profileErr);
        }
      }

      showMessage('Signed in with Google! Redirecting...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        showMessage(getFirebaseErrorMessage(error.code), 'error');
      }
    }
  });

  // =====================================
  // 7. AUTO-REDIRECT IF ALREADY LOGGED IN
  // =====================================
  if (firebaseOk && auth) {
    auth.onAuthStateChanged((user) => {
      if (user) {
        window.location.href = 'dashboard.html';
      }
    });
  }

  // =====================================
  // HELPERS
  // =====================================
  function showMessage(text, type) {
    authMessage.textContent = text;
    authMessage.className = 'auth-message ' + type;
    authMessage.style.display = 'block';
  }

  function hideMessage() {
    authMessage.style.display = 'none';
  }

  function setLoading(button, loading) {
    const text = button.querySelector('.btn-text');
    const loader = button.querySelector('.btn-loader');
    if (loading) {
      text.style.opacity = '0';
      loader.style.display = 'flex';
      button.disabled = true;
    } else {
      text.style.opacity = '1';
      loader.style.display = 'none';
      button.disabled = false;
    }
  }

  function getFirebaseErrorMessage(errorCode) {
    const messages = {
      'auth/user-not-found': 'No account found with this email.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/email-already-in-use': 'This email is already registered. Try logging in.',
      'auth/weak-password': 'Password should be at least 6 characters.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/too-many-requests': 'Too many attempts. Please wait a moment.',
      'auth/network-request-failed': 'Network error. Check your internet connection.',
      'auth/invalid-credential': 'Invalid email or password. Please try again.',
    };
    return messages[errorCode] || 'Something went wrong. Please try again.';
  }
});
