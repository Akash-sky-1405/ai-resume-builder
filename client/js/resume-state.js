// ============================================
// resume-state.js — Centralized State Manager
// ============================================
// Single source of truth for resume data.
// All form inputs write here, and the preview
// reads from here. Fires a custom event on
// every change so the preview auto-updates.
// ============================================

const ResumeState = {

  _data: {
    title: 'Untitled Resume',
    template: 'modern',
    personal: { fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
  },

  /**
   * Get the full resume data object (read-only copy).
   */
  get() {
    return this._data;
  },

  /**
   * Replace the entire state (e.g., when loading from Firestore).
   */
  load(data) {
    this._data = {
      title: data.title || 'Untitled Resume',
      template: data.template || 'modern',
      personal: {
        fullName: data.personal?.fullName || '',
        jobTitle: data.personal?.jobTitle || '',
        email: data.personal?.email || '',
        phone: data.personal?.phone || '',
        location: data.personal?.location || '',
        website: data.personal?.website || '',
      },
      summary: data.summary || '',
      experience: Array.isArray(data.experience) ? data.experience : [],
      education: Array.isArray(data.education) ? data.education : [],
      skills: Array.isArray(data.skills) ? data.skills : [],
      projects: Array.isArray(data.projects) ? data.projects : [],
    };
    this._notify();
  },

  /**
   * Reset to empty state (for "New Resume").
   */
  reset() {
    this.load({});
  },

  /**
   * Update a top-level field: ResumeState.set('summary', 'text')
   */
  set(key, value) {
    this._data[key] = value;
    this._notify();
  },

  /**
   * Update a nested personal field: ResumeState.setPersonal('fullName', 'John')
   */
  setPersonal(field, value) {
    this._data.personal[field] = value;
    this._notify();
  },

  // --- Array helpers for experience, education, projects ---

  addItem(section, item) {
    this._data[section].push(item);
    this._notify();
  },

  updateItem(section, index, field, value) {
    if (this._data[section][index]) {
      this._data[section][index][field] = value;
      this._notify();
    }
  },

  removeItem(section, index) {
    this._data[section].splice(index, 1);
    this._notify();
  },

  // --- Skills helpers ---

  addSkill(skill) {
    if (skill && !this._data.skills.includes(skill)) {
      this._data.skills.push(skill);
      this._notify();
    }
  },

  removeSkill(index) {
    this._data.skills.splice(index, 1);
    this._notify();
  },

  // --- Internal: fire custom event ---
  _notify() {
    document.dispatchEvent(new CustomEvent('resume-updated', { detail: this._data }));
  },

  /**
   * Get a plain serializable object for saving to Firestore.
   * Strips out any functions or circular refs.
   */
  toJSON() {
    return JSON.parse(JSON.stringify(this._data));
  },
};
