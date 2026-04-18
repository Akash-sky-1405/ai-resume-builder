// ============================================
// firestore-service.js — Firestore CRUD Layer
// ============================================
// All Firestore reads/writes go through this file.
// Data model: users/{uid}/resumes/{resumeId}
//
// Usage:
//   await FirestoreService.save(userId, resumeId, data);
//   const resume = await FirestoreService.load(userId, resumeId);
//   const list = await FirestoreService.list(userId);
// ============================================

const FirestoreService = {

  /**
   * Create a new resume document. Returns the generated ID.
   */
  async create(userId, resumeData) {
    if (!db) throw new Error('Firestore not initialized');

    const docRef = await db
      .collection('users').doc(userId)
      .collection('resumes')
      .add({
        ...resumeData,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

    return docRef.id;
  },

  /**
   * Save (overwrite) a resume document by ID.
   */
  async save(userId, resumeId, resumeData) {
    if (!db) throw new Error('Firestore not initialized');

    await db
      .collection('users').doc(userId)
      .collection('resumes').doc(resumeId)
      .set({
        ...resumeData,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
  },

  /**
   * Load a single resume by ID.
   */
  async load(userId, resumeId) {
    if (!db) throw new Error('Firestore not initialized');

    const doc = await db
      .collection('users').doc(userId)
      .collection('resumes').doc(resumeId)
      .get();

    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  },

  /**
   * List all resumes for a user (ordered by updatedAt).
   */
  async list(userId) {
    if (!db) throw new Error('Firestore not initialized');

    const snapshot = await db
      .collection('users').doc(userId)
      .collection('resumes')
      .orderBy('updatedAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  /**
   * Delete a resume by ID.
   */
  async remove(userId, resumeId) {
    if (!db) throw new Error('Firestore not initialized');

    await db
      .collection('users').doc(userId)
      .collection('resumes').doc(resumeId)
      .delete();
  },

  /**
   * Create or update a user profile document.
   */
  async upsertUserProfile(userId, profileData) {
    if (!db) throw new Error('Firestore not initialized');

    await db.collection('users').doc(userId).set({
      ...profileData,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  },
};
