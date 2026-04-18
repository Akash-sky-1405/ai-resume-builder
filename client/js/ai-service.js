// ============================================
// ai-service.js — AI API Client
// ============================================
// Wraps all AI-related fetch calls.
// Each function handles loading state and errors.
// ============================================

const AIService = {

  /**
   * Generate a professional summary from resume data.
   * @param {object} resumeData - The full resume state
   * @returns {Promise<string>} The generated summary text
   */
  async generateSummary(resumeData) {
    const response = await fetch('/api/ai/generate-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: resumeData.personal.fullName,
        jobTitle: resumeData.personal.jobTitle,
        experience: resumeData.experience,
        education: resumeData.education,
        skills: resumeData.skills,
      }),
    });

    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.summary || '';
  },

  /**
   * Improve a text description using the STAR method.
   * @param {string} text - The text to improve
   * @param {string} jobTitle - The target job title for context
   * @param {string} [context] - Extra context (e.g., 'experience description')
   * @returns {Promise<string>} The improved text
   */
  async improveText(text, jobTitle, context) {
    const response = await fetch('/api/ai/improve-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, jobTitle, context }),
    });

    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.improved || text;
  },

  /**
   * Fix grammar and tone of text.
   * @param {string} text - The text to fix
   * @returns {Promise<{fixed: string, changes: string[]}>}
   */
  async fixGrammar(text) {
    const response = await fetch('/api/ai/fix-grammar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return {
      fixed: data.fixed || text,
      changes: data.changes || [],
    };
  },
};
