// ============================================
// editor.js — Resume Editor (Refactored)
// ============================================
// This is now a slim orchestrator that wires together:
//   - resume-state.js    (data)
//   - templates.js        (preview rendering)
//   - ai-service.js       (AI calls)
//   - firestore-service.js (cloud save/load)
//   - auth-guard.js       (auth check)
//
// ~350 lines vs the original ~741.
// ============================================

let currentUser = null;
let currentResumeId = null;
let autoSaveTimer = null;
let cloudSaveTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
  lucide.createIcons();

  // --- Auth check ---
  currentUser = await requireAuth();

  // --- Get resume ID from URL ---
  const params = new URLSearchParams(window.location.search);
  currentResumeId = params.get('id');

  // --- Load resume data ---
  await loadResumeData();

  // --- Initialize all UI handlers ---
  initSectionPills();
  initPersonalForm();
  initSummaryForm();
  initSkillsInput();
  initExperienceButtons();
  initEducationButtons();
  initProjectButtons();
  initTemplateSwitcher();
  initPDFDownload();
  initAISummary();
  initCloudSave();
  renderAllItems();

  // --- Listen for state changes → re-render preview ---
  document.addEventListener('resume-updated', () => {
    renderPreview();
    triggerAutoSave();
  });

  renderPreview();
});

// =====================================
// LOAD & SAVE
// =====================================
async function loadResumeData() {
  // Try loading from Firestore first
  if (currentUser && currentResumeId && db) {
    try {
      const data = await FirestoreService.load(currentUser.uid, currentResumeId);
      if (data) {
        ResumeState.load(data);
        return;
      }
    } catch (e) {
      console.warn('Could not load from Firestore:', e);
    }
  }

  // Fallback: load from localStorage
  const saved = localStorage.getItem('resumeAI_data');
  if (saved) {
    try {
      ResumeState.load(JSON.parse(saved));
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
    }
  }
}

function triggerAutoSave() {
  clearTimeout(autoSaveTimer);
  const status = document.getElementById('saveStatus');
  status.innerHTML = '<i data-lucide="loader"></i><span>Saving...</span>';
  lucide.createIcons();

  autoSaveTimer = setTimeout(() => {
    // Always save to localStorage as offline fallback
    localStorage.setItem('resumeAI_data', JSON.stringify(ResumeState.toJSON()));

    // Debounce cloud save (3s after last change)
    scheduleCloudSave();

    status.innerHTML = '<i data-lucide="check-circle"></i><span>Saved</span>';
    lucide.createIcons();
  }, 800);
}

function scheduleCloudSave() {
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(async () => {
    if (currentUser && currentResumeId && db) {
      try {
        await FirestoreService.save(currentUser.uid, currentResumeId, ResumeState.toJSON());
      } catch (e) {
        console.warn('Cloud save failed:', e);
      }
    }
  }, 2000);
}

function initCloudSave() {
  const btn = document.getElementById('btnSaveCloud');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;"></div> Saving...';

    try {
      if (currentUser && db) {
        if (!currentResumeId) {
          // First save — create new document
          currentResumeId = await FirestoreService.create(currentUser.uid, ResumeState.toJSON());
          // Update URL without reload
          const newUrl = `editor.html?id=${currentResumeId}`;
          window.history.replaceState({}, '', newUrl);
        } else {
          await FirestoreService.save(currentUser.uid, currentResumeId, ResumeState.toJSON());
        }
      }

      // Also save to localStorage
      localStorage.setItem('resumeAI_data', JSON.stringify(ResumeState.toJSON()));

      btn.innerHTML = '<i data-lucide="check"></i> Saved!';
      lucide.createIcons();
      setTimeout(() => {
        btn.innerHTML = '<i data-lucide="cloud"></i> Save';
        lucide.createIcons();
        btn.disabled = false;
      }, 1500);

    } catch (e) {
      console.error('Save failed:', e);
      btn.innerHTML = '<i data-lucide="alert-circle"></i> Error';
      lucide.createIcons();
      btn.disabled = false;
    }
  });
}

// =====================================
// SECTION PILLS
// =====================================
function initSectionPills() {
  const pills = document.querySelectorAll('.pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const name = pill.getAttribute('data-section');
      document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
      document.getElementById('section-' + name).classList.add('active');
    });
  });
}

// =====================================
// PERSONAL INFO
// =====================================
function initPersonalForm() {
  const fields = ['fullName', 'jobTitle', 'email', 'phone', 'location', 'website'];
  fields.forEach(field => {
    const input = document.getElementById(field);
    if (!input) return;
    input.value = ResumeState.get().personal[field] || '';
    input.addEventListener('input', () => ResumeState.setPersonal(field, input.value));
  });

  const titleInput = document.getElementById('resumeTitle');
  titleInput.value = ResumeState.get().title;
  titleInput.addEventListener('input', () => ResumeState.set('title', titleInput.value));
}

// =====================================
// SUMMARY
// =====================================
function initSummaryForm() {
  const textarea = document.getElementById('summary');
  const counter = document.getElementById('summaryCount');
  textarea.value = ResumeState.get().summary || '';
  counter.textContent = textarea.value.length;

  textarea.addEventListener('input', () => {
    ResumeState.set('summary', textarea.value);
    counter.textContent = textarea.value.length;
  });
}

// =====================================
// SKILLS
// =====================================
function initSkillsInput() {
  const input = document.getElementById('skillInput');
  renderSkillTags();

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const skill = input.value.trim();
      if (skill) {
        ResumeState.addSkill(skill);
        input.value = '';
        renderSkillTags();
      }
    }
  });

  document.querySelectorAll('.skill-suggestion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ResumeState.addSkill(btn.getAttribute('data-skill'));
      renderSkillTags();
    });
  });
}

function renderSkillTags() {
  const container = document.getElementById('skillsTags');
  container.innerHTML = '';
  ResumeState.get().skills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className = 'skill-tag';
    tag.innerHTML = `${esc(skill)}<button class="remove-skill" onclick="removeSkill(${i})"><i data-lucide="x"></i></button>`;
    container.appendChild(tag);
  });
  lucide.createIcons();
}

function removeSkill(index) {
  ResumeState.removeSkill(index);
  renderSkillTags();
}

// =====================================
// EXPERIENCE
// =====================================
function initExperienceButtons() {
  document.getElementById('btnAddExperience').addEventListener('click', addExperience);
}

function addExperience() {
  ResumeState.addItem('experience', { title: '', company: '', startDate: '', endDate: '', description: '' });
  renderExperienceItems();
}

function renderExperienceItems() {
  const list = document.getElementById('experienceList');
  const empty = document.getElementById('experienceEmpty');
  const data = ResumeState.get();
  list.innerHTML = '';

  if (data.experience.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  data.experience.forEach((exp, i) => {
    list.innerHTML += createRepeatingItem('experience', i, exp.title || 'New Position', exp.company || 'Company', `
      <div class="form-grid">
        <div class="form-group"><label>Job Title *</label><input type="text" value="${esc(exp.title)}" placeholder="Software Engineer" oninput="updateExperience(${i},'title',this.value)"></div>
        <div class="form-group"><label>Company *</label><input type="text" value="${esc(exp.company)}" placeholder="Google Inc." oninput="updateExperience(${i},'company',this.value)"></div>
        <div class="form-group"><label>Start Date</label><input type="text" value="${esc(exp.startDate)}" placeholder="Jan 2022" oninput="updateExperience(${i},'startDate',this.value)"></div>
        <div class="form-group"><label>End Date</label><input type="text" value="${esc(exp.endDate)}" placeholder="Present" oninput="updateExperience(${i},'endDate',this.value)"></div>
      </div>
      <div class="form-group" style="margin-top:1rem;">
        <label>Description / Key Achievements</label>
        <textarea rows="3" placeholder="Led a team of 5 engineers..." oninput="updateExperience(${i},'description',this.value)">${esc(exp.description)}</textarea>
        <button class="btn btn-ai btn-sm" style="margin-top:0.5rem;" onclick="improveDescription('experience',${i})">
          <i data-lucide="sparkles"></i> Improve with AI
        </button>
      </div>
    `);
  });
  lucide.createIcons();
}

function updateExperience(index, field, value) {
  ResumeState.updateItem('experience', index, field, value);
  const item = document.querySelectorAll('#experienceList .repeating-item')[index];
  if (item) {
    item.querySelector('.item-title').textContent = ResumeState.get().experience[index].title || 'New Position';
    item.querySelector('.item-subtitle').textContent = ResumeState.get().experience[index].company || 'Company';
  }
}

function deleteExperience(index) {
  ResumeState.removeItem('experience', index);
  renderExperienceItems();
}

// =====================================
// EDUCATION
// =====================================
function initEducationButtons() {
  document.getElementById('btnAddEducation').addEventListener('click', addEducation);
}

function addEducation() {
  ResumeState.addItem('education', { degree: '', school: '', startDate: '', endDate: '', description: '' });
  renderEducationItems();
}

function renderEducationItems() {
  const list = document.getElementById('educationList');
  const empty = document.getElementById('educationEmpty');
  const data = ResumeState.get();
  list.innerHTML = '';

  if (data.education.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  data.education.forEach((edu, i) => {
    list.innerHTML += createRepeatingItem('education', i, edu.degree || 'New Degree', edu.school || 'School', `
      <div class="form-grid">
        <div class="form-group"><label>Degree *</label><input type="text" value="${esc(edu.degree)}" placeholder="B.S. Computer Science" oninput="updateEducation(${i},'degree',this.value)"></div>
        <div class="form-group"><label>School / University *</label><input type="text" value="${esc(edu.school)}" placeholder="MIT" oninput="updateEducation(${i},'school',this.value)"></div>
        <div class="form-group"><label>Start Date</label><input type="text" value="${esc(edu.startDate)}" placeholder="2018" oninput="updateEducation(${i},'startDate',this.value)"></div>
        <div class="form-group"><label>End Date</label><input type="text" value="${esc(edu.endDate)}" placeholder="2022" oninput="updateEducation(${i},'endDate',this.value)"></div>
      </div>
      <div class="form-group" style="margin-top:1rem;">
        <label>Additional Details</label>
        <textarea rows="2" placeholder="GPA: 3.8, Dean's List" oninput="updateEducation(${i},'description',this.value)">${esc(edu.description)}</textarea>
      </div>
    `);
  });
  lucide.createIcons();
}

function updateEducation(index, field, value) {
  ResumeState.updateItem('education', index, field, value);
  const item = document.querySelectorAll('#educationList .repeating-item')[index];
  if (item) {
    item.querySelector('.item-title').textContent = ResumeState.get().education[index].degree || 'New Degree';
    item.querySelector('.item-subtitle').textContent = ResumeState.get().education[index].school || 'School';
  }
}

function deleteEducation(index) {
  ResumeState.removeItem('education', index);
  renderEducationItems();
}

// =====================================
// PROJECTS
// =====================================
function initProjectButtons() {
  document.getElementById('btnAddProject').addEventListener('click', addProject);
}

function addProject() {
  ResumeState.addItem('projects', { name: '', tech: '', description: '', link: '' });
  renderProjectItems();
}

function renderProjectItems() {
  const list = document.getElementById('projectList');
  const empty = document.getElementById('projectsEmpty');
  const data = ResumeState.get();
  list.innerHTML = '';

  if (data.projects.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  data.projects.forEach((proj, i) => {
    list.innerHTML += createRepeatingItem('project', i, proj.name || 'New Project', proj.tech || 'Technologies', `
      <div class="form-grid">
        <div class="form-group"><label>Project Name *</label><input type="text" value="${esc(proj.name)}" placeholder="AI Resume Builder" oninput="updateProject(${i},'name',this.value)"></div>
        <div class="form-group"><label>Technologies</label><input type="text" value="${esc(proj.tech)}" placeholder="React, Node.js" oninput="updateProject(${i},'tech',this.value)"></div>
        <div class="form-group"><label>Link (optional)</label><input type="url" value="${esc(proj.link)}" placeholder="https://github.com/..." oninput="updateProject(${i},'link',this.value)"></div>
      </div>
      <div class="form-group" style="margin-top:1rem;">
        <label>Description</label>
        <textarea rows="3" placeholder="Built a full-stack web app..." oninput="updateProject(${i},'description',this.value)">${esc(proj.description)}</textarea>
        <button class="btn btn-ai btn-sm" style="margin-top:0.5rem;" onclick="improveDescription('projects',${i})">
          <i data-lucide="sparkles"></i> Improve with AI
        </button>
      </div>
    `);
  });
  lucide.createIcons();
}

function updateProject(index, field, value) {
  ResumeState.updateItem('projects', index, field, value);
  const item = document.querySelectorAll('#projectList .repeating-item')[index];
  if (item) {
    item.querySelector('.item-title').textContent = ResumeState.get().projects[index].name || 'New Project';
    item.querySelector('.item-subtitle').textContent = ResumeState.get().projects[index].tech || 'Technologies';
  }
}

function deleteProject(index) {
  ResumeState.removeItem('projects', index);
  renderProjectItems();
}

// =====================================
// REPEATING ITEM HELPERS
// =====================================
function createRepeatingItem(type, index, title, subtitle, bodyHTML) {
  const deleteFunc = type === 'experience' ? 'deleteExperience' : type === 'education' ? 'deleteEducation' : 'deleteProject';
  return `
    <div class="repeating-item">
      <div class="item-header" onclick="toggleItemBody(this)">
        <div class="item-header-left">
          <span class="item-drag"><i data-lucide="grip-vertical"></i></span>
          <div>
            <div class="item-title">${esc(title)}</div>
            <div class="item-subtitle">${esc(subtitle)}</div>
          </div>
        </div>
        <div class="item-actions">
          <button class="item-action-btn" onclick="event.stopPropagation(); toggleItemBody(this.closest('.repeating-item').querySelector('.item-header'))">
            <i data-lucide="chevron-down"></i>
          </button>
          <button class="item-action-btn delete" onclick="event.stopPropagation(); ${deleteFunc}(${index})">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
      <div class="item-body open">${bodyHTML}</div>
    </div>
  `;
}

function toggleItemBody(headerEl) {
  headerEl.nextElementSibling.classList.toggle('open');
}

function renderAllItems() {
  renderExperienceItems();
  renderEducationItems();
  renderProjectItems();
}

// =====================================
// TEMPLATE SWITCHER
// =====================================
function initTemplateSwitcher() {
  document.querySelectorAll('.tmpl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tmpl-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      ResumeState.set('template', btn.getAttribute('data-template'));
    });
  });
}

// =====================================
// LIVE PREVIEW
// =====================================
function renderPreview() {
  const container = document.getElementById('resumePreview');
  const d = ResumeState.get();
  const p = d.personal;

  const hasData = p.fullName || p.jobTitle || d.summary || d.experience.length || d.education.length || d.skills.length || d.projects.length;

  if (!hasData) {
    container.innerHTML = '<div class="preview-placeholder"><i data-lucide="eye"></i><p>Start typing to see your resume preview</p></div>';
    container.className = 'resume-page';
    lucide.createIcons();
    return;
  }

  const tmpl = d.template || 'modern';
  container.className = `resume-page resume-${tmpl}`;
  container.innerHTML = renderTemplate(tmpl, d);
}

// =====================================
// PDF DOWNLOAD
// =====================================
function initPDFDownload() {
  document.getElementById('btnDownloadPDF').addEventListener('click', downloadPDF);
}

function downloadPDF() {
  const element = document.getElementById('resumePreview');
  const btn = document.getElementById('btnDownloadPDF');
  const originalTransform = element.style.transform;

  element.style.transform = 'none';
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px;"></div> Generating...';

  html2pdf().set({
    margin: 0,
    filename: (ResumeState.get().title || 'resume') + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  }).from(element).save().then(() => {
    element.style.transform = originalTransform;
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="download"></i> Download PDF';
    lucide.createIcons();
  });
}

// =====================================
// AI SUMMARY
// =====================================
function initAISummary() {
  document.getElementById('btnGenerateSummary').addEventListener('click', generateAISummary);
}

async function generateAISummary() {
  const btn = document.getElementById('btnGenerateSummary');
  const textarea = document.getElementById('summary');
  const counter = document.getElementById('summaryCount');

  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;"></div> Generating...';

  try {
    const summary = await AIService.generateSummary(ResumeState.get());
    textarea.value = summary;
    ResumeState.set('summary', summary);
    counter.textContent = summary.length;
  } catch (error) {
    console.error('AI generation failed:', error);
    const d = ResumeState.get();
    const fallback = `Results-driven ${d.personal.jobTitle || 'professional'} with a passion for delivering high-quality work. ${d.skills.slice(0, 4).join(', ') ? 'Skilled in ' + d.skills.slice(0, 4).join(', ') + '. ' : ''}Seeking to leverage expertise and experience to drive impactful results.`;
    textarea.value = fallback;
    ResumeState.set('summary', fallback);
    counter.textContent = fallback.length;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="sparkles"></i> Generate with AI';
    lucide.createIcons();
  }
}

// =====================================
// AI IMPROVE DESCRIPTION (for experience/projects)
// =====================================
async function improveDescription(section, index) {
  const data = ResumeState.get();
  const item = data[section][index];
  const text = item.description;

  if (!text || text.trim().length < 5) {
    alert('Please write a description first (at least a few words), then click Improve.');
    return;
  }

  // Find the button and show loading
  const allItems = document.querySelectorAll(`#${section === 'experience' ? 'experienceList' : 'projectList'} .repeating-item`);
  const btn = allItems[index]?.querySelector('.btn-ai');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;"></div> Improving...';
  }

  try {
    const improved = await AIService.improveText(text, data.personal.jobTitle, section);
    ResumeState.updateItem(section, index, 'description', improved);

    // Update the textarea in the DOM
    const textarea = allItems[index]?.querySelector('textarea');
    if (textarea) textarea.value = improved;

  } catch (error) {
    console.error('AI improve failed:', error);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i data-lucide="sparkles"></i> Improve with AI';
      lucide.createIcons();
    }
  }
}
