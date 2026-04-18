// ============================================
// templates.js — Resume Template Renderers
// ============================================
// Pure functions: receive resumeData, return HTML.
// Adding a new template = adding one function here
// + one CSS block in editor.css.
// ============================================

/**
 * Render the selected template.
 * @param {string} templateName - 'modern', 'classic', or 'minimal'
 * @param {object} d - The resumeData object
 * @returns {string} HTML string
 */
function renderTemplate(templateName, d) {
  switch (templateName) {
    case 'classic': return renderClassicTemplate(d);
    case 'minimal': return renderMinimalTemplate(d);
    case 'modern':
    default: return renderModernTemplate(d);
  }
}

// =====================================
// MODERN — Sidebar layout
// =====================================
function renderModernTemplate(d) {
  const p = d.personal;
  return `
    <div class="resume-sidebar">
      <div class="resume-name">${esc(p.fullName || 'Your Name')}</div>
      <div class="resume-job-title">${esc(p.jobTitle || 'Job Title')}</div>
      <div style="margin-top:1rem;">
        ${p.email ? `<div class="resume-contact-item">📧 ${esc(p.email)}</div>` : ''}
        ${p.phone ? `<div class="resume-contact-item">📱 ${esc(p.phone)}</div>` : ''}
        ${p.location ? `<div class="resume-contact-item">📍 ${esc(p.location)}</div>` : ''}
        ${p.website ? `<div class="resume-contact-item">🔗 ${esc(p.website)}</div>` : ''}
      </div>
      ${d.skills.length ? `
        <div class="resume-section-title">Skills</div>
        <div class="resume-skills-list">
          ${d.skills.map(s => `<span class="skill-pill">${esc(s)}</span>`).join('')}
        </div>
      ` : ''}
    </div>
    <div class="resume-main">
      ${d.summary ? `
        <div class="resume-section-title">Summary</div>
        <p class="resume-summary-text">${esc(d.summary)}</p>
      ` : ''}
      ${renderEntries('Experience', d.experience, e => `
        <div class="resume-entry">
          <div class="resume-entry-header">
            <span class="resume-entry-title">${esc(e.title)}</span>
            <span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span>
          </div>
          <div class="resume-entry-subtitle">${esc(e.company)}</div>
          ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
        </div>
      `)}
      ${renderEntries('Education', d.education, e => `
        <div class="resume-entry">
          <div class="resume-entry-header">
            <span class="resume-entry-title">${esc(e.degree)}</span>
            <span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span>
          </div>
          <div class="resume-entry-subtitle">${esc(e.school)}</div>
          ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
        </div>
      `)}
      ${renderEntries('Projects', d.projects, proj => `
        <div class="resume-entry">
          <div class="resume-entry-header">
            <span class="resume-entry-title">${esc(proj.name)}</span>
            <span class="resume-entry-date">${esc(proj.tech)}</span>
          </div>
          ${proj.description ? `<div class="resume-entry-desc">${esc(proj.description)}</div>` : ''}
        </div>
      `)}
    </div>
  `;
}

// =====================================
// CLASSIC — Traditional top-down
// =====================================
function renderClassicTemplate(d) {
  const p = d.personal;
  return `
    <div class="resume-header">
      <div class="resume-name">${esc(p.fullName || 'Your Name')}</div>
      <div class="resume-job-title">${esc(p.jobTitle || 'Job Title')}</div>
      <div class="resume-contacts">
        ${p.email ? `<span>${esc(p.email)}</span>` : ''}
        ${p.phone ? `<span>${esc(p.phone)}</span>` : ''}
        ${p.location ? `<span>${esc(p.location)}</span>` : ''}
        ${p.website ? `<span>${esc(p.website)}</span>` : ''}
      </div>
    </div>
    ${d.summary ? `<div class="resume-section-title">Professional Summary</div><p class="resume-summary-text">${esc(d.summary)}</p>` : ''}
    ${renderEntries('Work Experience', d.experience, e => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(e.title)}</span><span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span></div>
        <div class="resume-entry-subtitle">${esc(e.company)}</div>
        ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
      </div>
    `)}
    ${renderEntries('Education', d.education, e => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(e.degree)}</span><span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span></div>
        <div class="resume-entry-subtitle">${esc(e.school)}</div>
        ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
      </div>
    `)}
    ${d.skills.length ? `<div class="resume-section-title">Skills</div><div class="resume-skills-list">${d.skills.map(s => `<span class="skill-pill" style="background:#f1f5f9;color:#334155;padding:0.15rem 0.5rem;border-radius:4px;font-size:0.8rem;margin:0.15rem;">${esc(s)}</span>`).join('')}</div>` : ''}
    ${renderEntries('Projects', d.projects, proj => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(proj.name)}</span><span class="resume-entry-date">${esc(proj.tech)}</span></div>
        ${proj.description ? `<div class="resume-entry-desc">${esc(proj.description)}</div>` : ''}
      </div>
    `)}
  `;
}

// =====================================
// MINIMAL — Ultra-clean
// =====================================
function renderMinimalTemplate(d) {
  const p = d.personal;
  return `
    <div class="resume-header">
      <div>
        <div class="resume-name">${esc(p.fullName || 'Your Name')}</div>
        <div class="resume-job-title">${esc(p.jobTitle || 'Job Title')}</div>
      </div>
      <div class="resume-contacts">
        ${p.email ? `<div>${esc(p.email)}</div>` : ''}
        ${p.phone ? `<div>${esc(p.phone)}</div>` : ''}
        ${p.location ? `<div>${esc(p.location)}</div>` : ''}
      </div>
    </div>
    ${d.summary ? `<div class="resume-section-title">Summary</div><p class="resume-summary-text">${esc(d.summary)}</p>` : ''}
    ${renderEntries('Experience', d.experience, e => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(e.title)}</span><span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span></div>
        <div class="resume-entry-subtitle">${esc(e.company)}</div>
        ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
      </div>
    `)}
    ${renderEntries('Education', d.education, e => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(e.degree)}</span><span class="resume-entry-date">${esc(e.startDate)}${e.endDate ? ' – ' + esc(e.endDate) : ''}</span></div>
        <div class="resume-entry-subtitle">${esc(e.school)}</div>
        ${e.description ? `<div class="resume-entry-desc">${esc(e.description)}</div>` : ''}
      </div>
    `)}
    ${d.skills.length ? `<div class="resume-section-title">Skills</div><p class="resume-summary-text">${d.skills.map(s => esc(s)).join(' • ')}</p>` : ''}
    ${renderEntries('Projects', d.projects, proj => `
      <div class="resume-entry">
        <div class="resume-entry-header"><span class="resume-entry-title">${esc(proj.name)}</span><span class="resume-entry-date">${esc(proj.tech)}</span></div>
        ${proj.description ? `<div class="resume-entry-desc">${esc(proj.description)}</div>` : ''}
      </div>
    `)}
  `;
}

// =====================================
// Shared Helpers
// =====================================

/** Render a section with entries if any exist */
function renderEntries(title, items, renderFn) {
  if (!items || items.length === 0) return '';
  return `<div class="resume-section-title">${title}</div>${items.map(renderFn).join('')}`;
}

/** Escape HTML to prevent XSS */
function esc(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
