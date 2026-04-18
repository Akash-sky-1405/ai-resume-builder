// ============================================
// dashboard.js — Dashboard (Firestore-based)
// ============================================
// Uses auth-guard for login check, and
// FirestoreService for all resume CRUD.
// Falls back to localStorage if Firebase
// is not configured.
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  lucide.createIcons();

  // --- Auth check ---
  const user = await requireAuth();

  // --- Display greeting ---
  const greeting = document.getElementById('userGreeting');
  if (user) {
    greeting.textContent = `Hello, ${user.displayName || user.email}!`;
  } else {
    greeting.textContent = 'Hello, User!';
  }

  // --- Load resumes ---
  await loadResumes(user);

  // --- Logout ---
  document.getElementById('btnLogout').addEventListener('click', async () => {
    try {
      if (auth) await auth.signOut();
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    localStorage.removeItem('resumeAI_data');
    window.location.href = 'login.html';
  });

  // --- New Resume button ---
  setupNewResumeButton(user);
});

// =====================================
// LOAD RESUMES
// =====================================
async function loadResumes(user) {
  const cardsContainer = document.getElementById('resumeCards');
  const emptyState = document.getElementById('dashboardEmpty');

  let resumes = [];

  // Try Firestore first
  if (user && db) {
    try {
      resumes = await FirestoreService.list(user.uid);
    } catch (e) {
      console.warn('Could not load from Firestore:', e);
    }
  }

  // Fallback to localStorage if no Firestore resumes
  if (resumes.length === 0) {
    const localData = localStorage.getItem('resumeAI_data');
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        resumes = [{ id: 'local', ...parsed }];
      } catch (e) { /* ignore */ }
    }
  }

  if (resumes.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  resumes.forEach(resume => {
    const card = createResumeCard(resume);
    cardsContainer.appendChild(card);
  });

  lucide.createIcons();
}

// =====================================
// CREATE RESUME CARD
// =====================================
function createResumeCard(data) {
  const card = document.createElement('div');
  card.className = 'resume-card';

  const name = data.personal?.fullName || 'Unnamed';
  const title = data.title || 'Untitled Resume';
  const updatedAt = data.updatedAt
    ? (data.updatedAt.toDate ? data.updatedAt.toDate().toLocaleDateString() : new Date(data.updatedAt).toLocaleDateString())
    : 'Recently';

  card.innerHTML = `
    <div class="resume-card-preview">
      <div class="resume-mini-preview">
        <div style="font-size:14pt;font-weight:800;margin-bottom:4px;">${escapeHtml(name)}</div>
        <div style="font-size:9pt;color:#64748b;margin-bottom:12px;">${escapeHtml(data.personal?.jobTitle || '')}</div>
        ${data.summary ? `<div style="font-size:8pt;color:#334155;margin-bottom:8px;">${escapeHtml(data.summary.substring(0, 150))}...</div>` : ''}
        ${data.skills?.length ? `<div style="font-size:7pt;color:#64748b;">${data.skills.slice(0, 5).map(s => escapeHtml(s)).join(' • ')}</div>` : ''}
      </div>
    </div>
    <div class="resume-card-info">
      <div class="resume-card-title">${escapeHtml(title)}</div>
      <div class="resume-card-date">Updated: ${updatedAt}</div>
      <div class="resume-card-actions">
        <button class="btn btn-primary btn-sm" onclick="openResume('${data.id}')">
          <i data-lucide="pencil"></i> Edit
        </button>
        <button class="btn btn-outline btn-sm" onclick="duplicateResume('${data.id}')">
          <i data-lucide="copy"></i> Duplicate
        </button>
        <button class="btn btn-ghost btn-sm" onclick="deleteResumeFromDashboard('${data.id}')" style="color:var(--danger);">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </div>
  `;

  return card;
}

// =====================================
// RESUME ACTIONS
// =====================================
function openResume(id) {
  if (id === 'local') {
    window.location.href = 'editor.html';
  } else {
    window.location.href = `editor.html?id=${id}`;
  }
}

async function duplicateResume(id) {
  const user = await getCurrentUser();
  if (!user || !db) return;

  try {
    let data;
    if (id === 'local') {
      data = JSON.parse(localStorage.getItem('resumeAI_data'));
    } else {
      data = await FirestoreService.load(user.uid, id);
    }

    if (data) {
      delete data.id;
      data.title = (data.title || 'Resume') + ' (Copy)';
      await FirestoreService.create(user.uid, data);
      location.reload();
    }
  } catch (e) {
    console.error('Duplicate failed:', e);
    alert('Could not duplicate resume.');
  }
}

async function deleteResumeFromDashboard(id) {
  if (!confirm('Are you sure you want to delete this resume?')) return;

  const user = await getCurrentUser();

  if (id === 'local') {
    localStorage.removeItem('resumeAI_data');
    location.reload();
    return;
  }

  if (!user || !db) return;

  try {
    await FirestoreService.remove(user.uid, id);
    location.reload();
  } catch (e) {
    console.error('Delete failed:', e);
    alert('Could not delete resume.');
  }
}

// =====================================
// NEW RESUME
// =====================================
function setupNewResumeButton(user) {
  // Override the default "New Resume" link to create a Firestore doc
  const newResumeCard = document.getElementById('newResumeCard');
  if (!newResumeCard) return;

  newResumeCard.addEventListener('click', async (e) => {
    if (user && db) {
      e.preventDefault();
      try {
        const newId = await FirestoreService.create(user.uid, {
          title: 'Untitled Resume',
          personal: { fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '' },
          summary: '',
          experience: [],
          education: [],
          skills: [],
          projects: [],
        });
        window.location.href = `editor.html?id=${newId}`;
      } catch (err) {
        console.error('Could not create resume:', err);
        window.location.href = 'editor.html';
      }
    }
    // If no Firebase, the default <a href> takes them to editor.html
  });
}

// =====================================
// HELPERS
// =====================================
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
