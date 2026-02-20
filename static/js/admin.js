/* ── Portfolio Admin Dashboard ──────────────────────────────────────────────── */

const API = '/api/admin';
let token = localStorage.getItem('portfolio_admin_token') || '';

// ── Auth helpers ────────────────────────────────────────────────────────────

async function apiFetch(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 401) { doLogout(); return null; }
  return res;
}

async function apiJSON(path, opts = {}) {
  const res = await apiFetch(path, opts);
  if (!res || !res.ok) return null;
  return res.json();
}

function doLogout() {
  token = '';
  localStorage.removeItem('portfolio_admin_token');
  document.getElementById('app').classList.remove('visible');
  document.getElementById('login-screen').style.display = 'flex';
}

// ── Login ───────────────────────────────────────────────────────────────────

document.getElementById('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const errEl = document.getElementById('login-error');
  errEl.classList.remove('show');
  const btn = e.target.querySelector('button');
  btn.disabled = true; btn.textContent = 'Signing in...';

  const res = await fetch(`${API}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: document.getElementById('login-user').value,
      password: document.getElementById('login-pass').value,
    }),
  });

  btn.disabled = false; btn.textContent = 'Sign In';
  if (!res.ok) { errEl.classList.add('show'); return; }
  const data = await res.json();
  token = data.access_token;
  localStorage.setItem('portfolio_admin_token', token);
  initApp();
});

// ── App Init ────────────────────────────────────────────────────────────────

function initApp() {
  const user = document.getElementById('login-user').value || 'admin';
  document.getElementById('sidebar-user').textContent = user;
  document.getElementById('topbar-admin').textContent = user;
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').classList.add('visible');
  loadDashboard();
  loadPortfolioForm();
}

if (token) {
  document.getElementById('login-screen').style.display = 'none';
  initApp();
}

document.getElementById('logout-btn').onclick = doLogout;

// ── Navigation ──────────────────────────────────────────────────────────────

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    const section = item.dataset.section;
    document.querySelectorAll('.section-page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${section}`).classList.add('active');
    document.getElementById('topbar-title').textContent = item.textContent.trim();
    loadSection(section);
  });
});

function loadSection(section) {
  switch (section) {
    case 'dashboard': loadDashboard(); break;
    case 'portfolio': loadPortfolioForm(); break;
    case 'projects': loadProjects(); break;
    case 'skills': loadSkills(); break;
    case 'certificates': loadCertificates(); break;
    case 'education': loadEducation(); break;
    case 'services': loadServices(); break;
    case 'gallery': loadGallery(); break;
    case 'messages': loadMessages(); break;
    case 'sections': loadSections(); break;
  }
}

// ── Toast ───────────────────────────────────────────────────────────────────

function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = type === 'success' ? '✓ ' + msg : '✗ ' + msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ── Modal helpers ────────────────────────────────────────────────────────────

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});
document.querySelectorAll('.modal-backdrop').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); });
});

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ── Image preview helper ─────────────────────────────────────────────────────

function setupImagePreview(inputId, previewId) {
  document.getElementById(inputId).addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const preview = document.getElementById(previewId);
    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
  });
}
setupImagePreview('pm-image', 'pm-image-preview');
setupImagePreview('cm-image', 'cm-image-preview');
setupImagePreview('ph-file', 'ph-preview');

// ── Tags input ───────────────────────────────────────────────────────────────

let pmTags = [];

function renderTags() {
  const container = document.getElementById('pm-tags-container');
  const input = document.getElementById('pm-tag-input');
  container.querySelectorAll('.tag-chip').forEach(c => c.remove());
  pmTags.forEach((tag, i) => {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.innerHTML = `${tag}<button type="button" onclick="removeTag(${i})">×</button>`;
    container.insertBefore(chip, input);
  });
}
window.removeTag = function(i) { pmTags.splice(i, 1); renderTags(); };

document.getElementById('pm-tag-input').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const val = e.target.value.trim().replace(/,$/, '');
    if (val && !pmTags.includes(val)) { pmTags.push(val); renderTags(); }
    e.target.value = '';
  }
});

// ── Dashboard ────────────────────────────────────────────────────────────────

async function loadDashboard() {
  const [projects, skills, certs, messages] = await Promise.all([
    apiJSON(`${API}/projects`),
    apiJSON(`${API}/skills`),
    apiJSON(`${API}/certificates`),
    apiJSON(`${API}/messages`),
  ]);
  if (!projects) return;

  document.getElementById('ds-projects').textContent = projects.length;
  document.getElementById('ds-skills').textContent = skills?.length || 0;
  document.getElementById('ds-certs').textContent = certs?.length || 0;
  document.getElementById('ds-msgs').textContent = messages?.length || 0;

  const unread = (messages || []).filter(m => !m.is_read).length;
  const badge = document.getElementById('msg-badge');
  if (unread > 0) { badge.textContent = unread; badge.style.display = 'inline'; }
  else badge.style.display = 'none';

  const tbody = document.getElementById('dash-messages');
  tbody.innerHTML = (messages || []).slice(0, 5).map(m => `
    <tr class="${m.is_read ? '' : 'unread-row'}">
      <td>${m.name}</td><td>${m.email}</td><td>${m.subject || '—'}</td>
      <td>${fmtDate(m.created_at)}</td>
      <td><span class="badge ${m.is_read ? 'badge-success' : 'badge-warning'}">${m.is_read ? 'Read' : 'New'}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted)">No messages yet</td></tr>';
}

// ── Portfolio Form ────────────────────────────────────────────────────────────

let currentRoles = [];

async function loadPortfolioForm() {
  const res = await fetch('/api/data');
  if (!res.ok) return;
  const data = await res.json();
  const p = data.portfolio;
  if (!p) return;

  document.getElementById('pf-name').value = p.name || '';
  document.getElementById('pf-title').value = p.title || '';
  document.getElementById('pf-tagline').value = p.tagline || '';
  document.getElementById('pf-bio').value = p.bio || '';
  document.getElementById('pf-email').value = p.email || '';
  document.getElementById('pf-phone').value = p.phone || '';
  document.getElementById('pf-location').value = p.location || '';
  document.getElementById('pf-github').value = p.github || '';
  document.getElementById('pf-linkedin').value = p.linkedin || '';
  document.getElementById('pf-twitter').value = p.twitter || '';
  document.getElementById('pf-exp').value = p.years_experience || 0;
  document.getElementById('pf-projects').value = p.projects_count || 0;
  document.getElementById('pf-clients').value = p.clients_count || 0;
  currentRoles = p.role_titles || [];
  renderRoleList();

  if (p.profile_photo) {
    const prev = document.getElementById('profile-photo-preview');
    prev.innerHTML = `<img src="/${p.profile_photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;
  }
}

function renderRoleList() {
  const list = document.getElementById('role-list');
  list.innerHTML = currentRoles.map((r, i) => `
    <div class="role-item">
      <input type="text" value="${r}" data-role-idx="${i}" placeholder="AI/ML Developer" onchange="currentRoles[${i}]=this.value" />
      <button type="button" class="btn btn-danger btn-sm" onclick="currentRoles.splice(${i},1);renderRoleList()">✕</button>
    </div>
  `).join('');
}
document.getElementById('add-role-btn').onclick = () => { currentRoles.push(''); renderRoleList(); };

document.getElementById('save-portfolio-btn').onclick = async () => {
  const body = {
    name: document.getElementById('pf-name').value,
    title: document.getElementById('pf-title').value,
    tagline: document.getElementById('pf-tagline').value,
    bio: document.getElementById('pf-bio').value,
    email: document.getElementById('pf-email').value,
    phone: document.getElementById('pf-phone').value,
    location: document.getElementById('pf-location').value,
    github: document.getElementById('pf-github').value,
    linkedin: document.getElementById('pf-linkedin').value,
    twitter: document.getElementById('pf-twitter').value,
    years_experience: parseInt(document.getElementById('pf-exp').value) || 0,
    projects_count: parseInt(document.getElementById('pf-projects').value) || 0,
    clients_count: parseInt(document.getElementById('pf-clients').value) || 0,
    role_titles: currentRoles.filter(Boolean),
  };
  const res = await apiFetch(`${API}/portfolio`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res && res.ok) toast('Portfolio saved!');
  else toast('Save failed', 'error');
};

// Profile photo upload
document.getElementById('profile-photo-input').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  const res = await apiFetch(`${API}/portfolio/photo`, { method: 'POST', body: fd });
  if (res && res.ok) {
    toast('Photo uploaded!');
    const prev = document.getElementById('profile-photo-preview');
    prev.innerHTML = `<img src="${URL.createObjectURL(file)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;
  } else toast('Upload failed', 'error');
});

// ── Projects ──────────────────────────────────────────────────────────────────

async function loadProjects() {
  const data = await apiJSON(`${API}/projects`);
  if (!data) return;
  const tbody = document.getElementById('projects-table');
  tbody.innerHTML = data.map(p => `
    <tr>
      <td>${p.image_path ? `<img src="/${p.image_path}" class="thumb" />` : '—'}</td>
      <td><strong>${p.title}</strong></td>
      <td>${(p.tech_stack || []).slice(0,3).join(', ')}</td>
      <td>${p.featured ? '<span class="badge badge-primary">Yes</span>' : '—'}</td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="editProject(${JSON.stringify(p).replace(/"/g,'&quot;')})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProject(${p.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted)">No projects yet</td></tr>';
}

document.getElementById('add-project-btn').onclick = () => {
  document.getElementById('project-modal-title').textContent = 'Add Project';
  document.getElementById('project-form').reset();
  document.getElementById('pm-id').value = '';
  pmTags = [];
  renderTags();
  document.getElementById('pm-image-preview').style.display = 'none';
  openModal('project-modal');
};

window.editProject = function(p) {
  document.getElementById('project-modal-title').textContent = 'Edit Project';
  document.getElementById('pm-id').value = p.id;
  document.getElementById('pm-title').value = p.title;
  document.getElementById('pm-desc').value = p.description;
  document.getElementById('pm-github').value = p.github_url;
  document.getElementById('pm-live').value = p.live_url;
  document.getElementById('pm-video').value = p.video_url;
  document.getElementById('pm-order').value = p.order;
  document.getElementById('pm-featured').checked = p.featured;
  pmTags = [...(p.tech_stack || [])];
  renderTags();
  if (p.image_path) {
    const prev = document.getElementById('pm-image-preview');
    prev.src = '/' + p.image_path;
    prev.style.display = 'block';
  }
  openModal('project-modal');
};

document.getElementById('save-project-btn').onclick = async () => {
  const id = document.getElementById('pm-id').value;
  const fd = new FormData();
  fd.append('title', document.getElementById('pm-title').value);
  fd.append('description', document.getElementById('pm-desc').value);
  fd.append('tech_stack', JSON.stringify(pmTags));
  fd.append('github_url', document.getElementById('pm-github').value);
  fd.append('live_url', document.getElementById('pm-live').value);
  fd.append('video_url', document.getElementById('pm-video').value);
  fd.append('order', document.getElementById('pm-order').value);
  fd.append('featured', document.getElementById('pm-featured').checked);
  const imgFile = document.getElementById('pm-image').files[0];
  if (imgFile) fd.append('image', imgFile);

  const url = id ? `${API}/projects/${id}` : `${API}/projects`;
  const res = await apiFetch(url, { method: id ? 'PUT' : 'POST', body: fd });
  if (res && res.ok) { toast(id ? 'Project updated!' : 'Project added!'); closeModal('project-modal'); loadProjects(); }
  else toast('Save failed', 'error');
};

window.deleteProject = async function(id) {
  if (!confirm('Delete this project?')) return;
  const res = await apiFetch(`${API}/projects/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Project deleted!'); loadProjects(); }
  else toast('Delete failed', 'error');
};

// ── Skills ────────────────────────────────────────────────────────────────────

async function loadSkills() {
  const data = await apiJSON(`${API}/skills`);
  if (!data) return;
  const tbody = document.getElementById('skills-table');
  tbody.innerHTML = data.map(s => `
    <tr>
      <td style="font-size:1.3rem">${s.icon || '—'}</td>
      <td><strong>${s.name}</strong></td>
      <td><span class="badge badge-primary">${s.category}</span></td>
      <td>
        <div class="skill-bar-wrap">
          <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${s.level}%"></div></div>
          <span class="skill-pct">${s.level}%</span>
        </div>
      </td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="editSkill(${JSON.stringify(s).replace(/"/g,'&quot;')})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteSkill(${s.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted)">No skills yet</td></tr>';
}

document.getElementById('add-skill-btn').onclick = () => {
  document.getElementById('skill-modal-title').textContent = 'Add Skill';
  document.getElementById('skill-form').reset();
  document.getElementById('sm-id').value = '';
  document.getElementById('sm-level').value = 80;
  document.getElementById('sm-level-display').textContent = '80';
  openModal('skill-modal');
};

window.editSkill = function(s) {
  document.getElementById('skill-modal-title').textContent = 'Edit Skill';
  document.getElementById('sm-id').value = s.id;
  document.getElementById('sm-name').value = s.name;
  document.getElementById('sm-icon').value = s.icon;
  document.getElementById('sm-category').value = s.category;
  document.getElementById('sm-level').value = s.level;
  document.getElementById('sm-level-display').textContent = s.level;
  openModal('skill-modal');
};

document.getElementById('save-skill-btn').onclick = async () => {
  const id = document.getElementById('sm-id').value;
  const body = {
    name: document.getElementById('sm-name').value,
    icon: document.getElementById('sm-icon').value,
    category: document.getElementById('sm-category').value,
    level: parseInt(document.getElementById('sm-level').value),
  };
  const url = id ? `${API}/skills/${id}` : `${API}/skills`;
  const res = await apiFetch(url, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res && res.ok) { toast(id ? 'Skill updated!' : 'Skill added!'); closeModal('skill-modal'); loadSkills(); }
  else toast('Save failed', 'error');
};

window.deleteSkill = async function(id) {
  if (!confirm('Delete this skill?')) return;
  const res = await apiFetch(`${API}/skills/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Skill deleted!'); loadSkills(); }
  else toast('Delete failed', 'error');
};

// ── Certificates ──────────────────────────────────────────────────────────────

async function loadCertificates() {
  const data = await apiJSON(`${API}/certificates`);
  if (!data) return;
  const tbody = document.getElementById('certs-table');
  tbody.innerHTML = data.map(c => `
    <tr>
      <td>${c.image_path ? `<img src="/${c.image_path}" class="thumb" />` : '🏆'}</td>
      <td><strong>${c.title}</strong></td>
      <td>${c.issuer}</td>
      <td>${c.issue_date}</td>
      <td><span class="badge badge-accent">${c.category}</span></td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="editCert(${JSON.stringify(c).replace(/"/g,'&quot;')})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCert(${c.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted)">No certificates yet</td></tr>';
}

document.getElementById('add-cert-btn').onclick = () => {
  document.getElementById('cert-modal-title').textContent = 'Add Certificate';
  document.getElementById('cert-form').reset();
  document.getElementById('cm-id').value = '';
  document.getElementById('cm-image-preview').style.display = 'none';
  openModal('cert-modal');
};

window.editCert = function(c) {
  document.getElementById('cert-modal-title').textContent = 'Edit Certificate';
  document.getElementById('cm-id').value = c.id;
  document.getElementById('cm-title').value = c.title;
  document.getElementById('cm-issuer').value = c.issuer;
  document.getElementById('cm-date').value = c.issue_date;
  document.getElementById('cm-category').value = c.category;
  if (c.image_path) {
    document.getElementById('cm-image-preview').src = '/' + c.image_path;
    document.getElementById('cm-image-preview').style.display = 'block';
  }
  openModal('cert-modal');
};

document.getElementById('save-cert-btn').onclick = async () => {
  const id = document.getElementById('cm-id').value;
  const fd = new FormData();
  fd.append('title', document.getElementById('cm-title').value);
  fd.append('issuer', document.getElementById('cm-issuer').value);
  fd.append('issue_date', document.getElementById('cm-date').value);
  fd.append('category', document.getElementById('cm-category').value);
  const img = document.getElementById('cm-image').files[0];
  const pdf = document.getElementById('cm-pdf').files[0];
  if (img) fd.append('image', img);
  if (pdf) fd.append('pdf', pdf);

  const url = id ? `${API}/certificates/${id}` : `${API}/certificates`;
  const res = await apiFetch(url, { method: id ? 'PUT' : 'POST', body: fd });
  if (res && res.ok) { toast(id ? 'Certificate updated!' : 'Certificate added!'); closeModal('cert-modal'); loadCertificates(); }
  else toast('Save failed', 'error');
};

window.deleteCert = async function(id) {
  if (!confirm('Delete this certificate?')) return;
  const res = await apiFetch(`${API}/certificates/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Certificate deleted!'); loadCertificates(); }
  else toast('Delete failed', 'error');
};

// ── Education ─────────────────────────────────────────────────────────────────

async function loadEducation() {
  const data = await apiJSON(`${API}/education`);
  if (!data) return;
  const tbody = document.getElementById('edu-table');
  tbody.innerHTML = data.map(e => `
    <tr>
      <td><strong>${e.degree}</strong></td>
      <td>${e.institution}</td>
      <td>${e.year_start} – ${e.year_end || 'Present'}</td>
      <td><span class="badge badge-success">${e.grade}</span></td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="editEdu(${JSON.stringify(e).replace(/"/g,'&quot;')})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEdu(${e.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted)">No entries yet</td></tr>';
}

document.getElementById('add-edu-btn').onclick = () => {
  document.getElementById('edu-modal-title').textContent = 'Add Education';
  document.getElementById('edu-form').reset();
  document.getElementById('em-id').value = '';
  openModal('edu-modal');
};

window.editEdu = function(e) {
  document.getElementById('edu-modal-title').textContent = 'Edit Education';
  document.getElementById('em-id').value = e.id;
  document.getElementById('em-degree').value = e.degree;
  document.getElementById('em-institution').value = e.institution;
  document.getElementById('em-year-start').value = e.year_start;
  document.getElementById('em-year-end').value = e.year_end;
  document.getElementById('em-grade').value = e.grade;
  document.getElementById('em-desc').value = e.description;
  openModal('edu-modal');
};

document.getElementById('save-edu-btn').onclick = async () => {
  const id = document.getElementById('em-id').value;
  const fd = new FormData();
  fd.append('degree', document.getElementById('em-degree').value);
  fd.append('institution', document.getElementById('em-institution').value);
  fd.append('year_start', document.getElementById('em-year-start').value || 0);
  fd.append('year_end', document.getElementById('em-year-end').value || 0);
  fd.append('grade', document.getElementById('em-grade').value);
  fd.append('description', document.getElementById('em-desc').value);
  const ms = document.getElementById('em-marksheet').files[0];
  if (ms) fd.append('marksheet', ms);

  const url = id ? `${API}/education/${id}` : `${API}/education`;
  const res = await apiFetch(url, { method: id ? 'PUT' : 'POST', body: fd });
  if (res && res.ok) { toast(id ? 'Entry updated!' : 'Entry added!'); closeModal('edu-modal'); loadEducation(); }
  else toast('Save failed', 'error');
};

window.deleteEdu = async function(id) {
  if (!confirm('Delete this entry?')) return;
  const res = await apiFetch(`${API}/education/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Entry deleted!'); loadEducation(); }
  else toast('Delete failed', 'error');
};

// ── Services ──────────────────────────────────────────────────────────────────

let svmFeatures = [];

function renderSvmFeatures() {
  const list = document.getElementById('svm-features-list');
  list.innerHTML = svmFeatures.map((f, i) => `
    <div class="feature-item">
      <input type="text" value="${f}" data-fi="${i}" placeholder="Feature description" onchange="svmFeatures[${i}]=this.value" />
      <button type="button" class="btn btn-danger btn-sm" onclick="svmFeatures.splice(${i},1);renderSvmFeatures()">✕</button>
    </div>
  `).join('');
}
document.getElementById('add-svm-feature').onclick = () => { svmFeatures.push(''); renderSvmFeatures(); };

async function loadServices() {
  const data = await apiJSON(`${API}/services`);
  if (!data) return;
  const tbody = document.getElementById('services-table');
  tbody.innerHTML = data.map(s => `
    <tr>
      <td style="font-size:1.4rem">${s.icon || '—'}</td>
      <td><strong>${s.title}</strong></td>
      <td>${s.price_label}</td>
      <td>${s.featured ? '<span class="badge badge-primary">Yes</span>' : '—'}</td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="editService(${JSON.stringify(s).replace(/"/g,'&quot;')})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteService(${s.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted)">No services yet</td></tr>';
}

document.getElementById('add-service-btn').onclick = () => {
  document.getElementById('service-modal-title').textContent = 'Add Service';
  document.getElementById('service-form').reset();
  document.getElementById('svm-id').value = '';
  svmFeatures = [];
  renderSvmFeatures();
  openModal('service-modal');
};

window.editService = function(s) {
  document.getElementById('service-modal-title').textContent = 'Edit Service';
  document.getElementById('svm-id').value = s.id;
  document.getElementById('svm-title').value = s.title;
  document.getElementById('svm-icon').value = s.icon;
  document.getElementById('svm-desc').value = s.description;
  document.getElementById('svm-price').value = s.price_label;
  document.getElementById('svm-featured').checked = s.featured;
  svmFeatures = [...(s.features || [])];
  renderSvmFeatures();
  openModal('service-modal');
};

document.getElementById('save-service-btn').onclick = async () => {
  const id = document.getElementById('svm-id').value;
  const body = {
    title: document.getElementById('svm-title').value,
    icon: document.getElementById('svm-icon').value,
    description: document.getElementById('svm-desc').value,
    price_label: document.getElementById('svm-price').value,
    featured: document.getElementById('svm-featured').checked,
    features: svmFeatures.filter(Boolean),
  };
  const url = id ? `${API}/services/${id}` : `${API}/services`;
  const res = await apiFetch(url, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res && res.ok) { toast(id ? 'Service updated!' : 'Service added!'); closeModal('service-modal'); loadServices(); }
  else toast('Save failed', 'error');
};

window.deleteService = async function(id) {
  if (!confirm('Delete this service?')) return;
  const res = await apiFetch(`${API}/services/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Service deleted!'); loadServices(); }
  else toast('Delete failed', 'error');
};

// ── Gallery ───────────────────────────────────────────────────────────────────

async function loadGallery() {
  const data = await apiJSON(`${API}/photos`);
  if (!data) return;
  const tbody = document.getElementById('gallery-table');
  tbody.innerHTML = data.map(p => `
    <tr>
      <td><img src="/${p.path}" class="thumb" /></td>
      <td>${p.caption || '—'}</td>
      <td>${p.category || '—'}</td>
      <td class="td-actions">
        <button class="btn btn-danger btn-sm" onclick="deletePhoto(${p.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--muted)">No photos yet</td></tr>';
}

document.getElementById('add-photo-btn').onclick = () => {
  document.getElementById('photo-form').reset();
  document.getElementById('ph-preview').style.display = 'none';
  openModal('photo-modal');
};

document.getElementById('save-photo-btn').onclick = async () => {
  const fd = new FormData();
  const file = document.getElementById('ph-file').files[0];
  if (!file) { toast('Please select a photo', 'error'); return; }
  fd.append('file', file);
  fd.append('caption', document.getElementById('ph-caption').value);
  fd.append('category', document.getElementById('ph-category').value);

  const res = await apiFetch(`${API}/photos`, { method: 'POST', body: fd });
  if (res && res.ok) { toast('Photo uploaded!'); closeModal('photo-modal'); loadGallery(); }
  else toast('Upload failed', 'error');
};

window.deletePhoto = async function(id) {
  if (!confirm('Delete this photo?')) return;
  const res = await apiFetch(`${API}/photos/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Photo deleted!'); loadGallery(); }
  else toast('Delete failed', 'error');
};

// ── Resume ────────────────────────────────────────────────────────────────────

document.getElementById('resume-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  const status = document.getElementById('resume-status');
  status.textContent = 'Uploading...';
  const res = await apiFetch(`${API}/resume`, { method: 'POST', body: fd });
  if (res && res.ok) {
    toast('Resume uploaded!');
    status.textContent = `✓ Current: ${file.name}`;
  } else {
    toast('Upload failed', 'error');
    status.textContent = 'Upload failed';
  }
});

// ── Messages ──────────────────────────────────────────────────────────────────

async function loadMessages() {
  const data = await apiJSON(`${API}/messages`);
  if (!data) return;
  const unread = data.filter(m => !m.is_read).length;
  const badge = document.getElementById('msg-badge');
  if (unread > 0) { badge.textContent = unread; badge.style.display = 'inline'; }
  else badge.style.display = 'none';

  const tbody = document.getElementById('messages-table');
  tbody.innerHTML = data.map(m => `
    <tr class="${m.is_read ? '' : 'unread-row'}">
      <td><strong>${m.name}</strong></td>
      <td>${m.email}</td>
      <td>${m.subject || '—'}</td>
      <td>${fmtDate(m.created_at)}</td>
      <td><span class="badge ${m.is_read ? 'badge-success' : 'badge-warning'}">${m.is_read ? 'Read' : 'New'}</span></td>
      <td class="td-actions">
        <button class="btn btn-ghost btn-sm" onclick="viewMessage(${JSON.stringify(m).replace(/"/g,'&quot;')})">View</button>
        ${!m.is_read ? `<button class="btn btn-success btn-sm" onclick="markRead(${m.id})">Mark Read</button>` : ''}
        <button class="btn btn-danger btn-sm" onclick="deleteMessage(${m.id})">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted)">No messages yet</td></tr>';
}

window.viewMessage = async function(m) {
  document.getElementById('msg-from').textContent = m.name;
  document.getElementById('msg-email-link').textContent = m.email;
  document.getElementById('msg-email-link').href = `mailto:${m.email}`;
  document.getElementById('msg-subject').textContent = m.subject || '—';
  document.getElementById('msg-date').textContent = fmtDate(m.created_at);
  document.getElementById('msg-body').textContent = m.body;
  document.getElementById('msg-reply-link').href = `mailto:${m.email}?subject=Re: ${m.subject || ''}`;
  openModal('msg-modal');
  if (!m.is_read) { await markRead(m.id); loadMessages(); }
};

window.markRead = async function(id) {
  const res = await apiFetch(`${API}/messages/${id}/read`, { method: 'PATCH' });
  if (res && res.ok) { loadMessages(); }
};

window.deleteMessage = async function(id) {
  if (!confirm('Delete this message?')) return;
  const res = await apiFetch(`${API}/messages/${id}`, { method: 'DELETE' });
  if (res && res.ok) { toast('Message deleted!'); loadMessages(); }
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtDate(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return iso; }
}

// ── Theme Studio ──────────────────────────────────────────────────────────────

const TEMPLATES = {
  beige: {
    name: 'Warm Beige', emoji: '🍂',
    colors: { bg:'#faf7f2', bgSoft:'#f0e8da', primary:'#7c5c3a', accent:'#b5845a', text:'#2d1f14', muted:'#8b7265', border:'#ddd0c2' }
  },
  midnight: {
    name: 'Midnight', emoji: '🌙',
    colors: { bg:'#0d1117', bgSoft:'#161b22', primary:'#58a6ff', accent:'#79c0ff', text:'#e6edf3', muted:'#8b949e', border:'#30363d' }
  },
  ocean: {
    name: 'Ocean', emoji: '🌊',
    colors: { bg:'#f0f9ff', bgSoft:'#e0f2fe', primary:'#0284c7', accent:'#06b6d4', text:'#0c4a6e', muted:'#0369a1', border:'#bae6fd' }
  },
  forest: {
    name: 'Forest', emoji: '🌿',
    colors: { bg:'#f0fdf4', bgSoft:'#dcfce7', primary:'#166534', accent:'#16a34a', text:'#052e16', muted:'#15803d', border:'#bbf7d0' }
  },
  lavender: {
    name: 'Lavender', emoji: '💜',
    colors: { bg:'#faf5ff', bgSoft:'#f3e8ff', primary:'#7c3aed', accent:'#a855f7', text:'#3b0764', muted:'#7e22ce', border:'#e9d5ff' }
  },
  classic: {
    name: 'Classic', emoji: '🖤',
    colors: { bg:'#ffffff', bgSoft:'#f8fafc', primary:'#1e293b', accent:'#3b82f6', text:'#0f172a', muted:'#64748b', border:'#e2e8f0' }
  },
};

const FONTS = [
  'Inter', 'Poppins', 'Raleway', 'Playfair Display',
  'Space Grotesk', 'DM Sans', 'Nunito', 'Lora',
  'Montserrat', 'Source Sans 3',
];

let currentTheme = {};

async function loadThemeStudio() {
  const data = await apiJSON(`${API}/theme`);
  if (!data) return;
  currentTheme = { ...data };
  populateTemplateGrid();
  populateFontSelects();
  bindColorInputs();
  applyToInputs(currentTheme);
  bindCardStyles();
  sendPreview();
}

function populateTemplateGrid() {
  const grid = document.getElementById('template-grid');
  grid.innerHTML = Object.entries(TEMPLATES).map(([key, t]) => `
    <div class="template-card ${currentTheme.template === key ? 'active' : ''}" data-tpl="${key}" onclick="applyTemplate('${key}')">
      <div class="template-swatch">
        <span class="swatch-q" style="background:${t.colors.bg}"></span>
        <span class="swatch-q" style="background:${t.colors.primary}"></span>
        <span class="swatch-q" style="background:${t.colors.bgSoft}"></span>
        <span class="swatch-q" style="background:${t.colors.accent}"></span>
      </div>
      <div class="template-label">${t.emoji} ${t.name}</div>
    </div>
  `).join('');
}

window.applyTemplate = function(key) {
  const t = TEMPLATES[key];
  if (!t) return;
  currentTheme.template   = key;
  currentTheme.color_bg       = t.colors.bg;
  currentTheme.color_bg_soft  = t.colors.bgSoft;
  currentTheme.color_primary  = t.colors.primary;
  currentTheme.color_accent   = t.colors.accent;
  currentTheme.color_text     = t.colors.text;
  currentTheme.color_muted    = t.colors.muted;
  currentTheme.color_border   = t.colors.border;
  applyToInputs(currentTheme);
  populateTemplateGrid();
  sendPreview();
};

function populateFontSelects() {
  ['tc-font-heading','tc-font-body'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = FONTS.map(f =>
      `<option value="${f}" ${currentTheme[id === 'tc-font-heading' ? 'font_heading' : 'font_body'] === f ? 'selected' : ''}>${f}</option>`
    ).join('');
    sel.addEventListener('change', () => {
      currentTheme[id === 'tc-font-heading' ? 'font_heading' : 'font_body'] = sel.value;
      sendPreview();
    });
  });
}

const COLOR_MAP = [
  ['tc-bg',       'tc-bg-hex',      'color_bg'],
  ['tc-bg-soft',  'tc-bg-soft-hex', 'color_bg_soft'],
  ['tc-primary',  'tc-primary-hex', 'color_primary'],
  ['tc-accent',   'tc-accent-hex',  'color_accent'],
  ['tc-text',     'tc-text-hex',    'color_text'],
  ['tc-muted',    'tc-muted-hex',   'color_muted'],
  ['tc-border',   'tc-border-hex',  'color_border'],
];

function applyToInputs(theme) {
  COLOR_MAP.forEach(([picId, hexId, key]) => {
    const val = theme[key] || '#000000';
    document.getElementById(picId).value = val;
    document.getElementById(hexId).value = val;
  });
  const radPx = parseInt(theme.card_radius) || 14;
  document.getElementById('tc-radius').value = radPx;
  document.getElementById('radius-display').textContent = radPx + 'px';
}

function bindColorInputs() {
  COLOR_MAP.forEach(([picId, hexId, key]) => {
    const pic = document.getElementById(picId);
    const hex = document.getElementById(hexId);
    pic.addEventListener('input', () => {
      hex.value = pic.value;
      currentTheme[key] = pic.value;
      currentTheme.template = 'custom';
      populateTemplateGrid();
      sendPreview();
    });
    hex.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hex.value)) {
        pic.value = hex.value;
        currentTheme[key] = hex.value;
        currentTheme.template = 'custom';
        populateTemplateGrid();
        sendPreview();
      }
    });
  });
}

function bindCardStyles() {
  document.querySelectorAll('.card-style-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.card-style-opt').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      currentTheme.card_style = opt.dataset.style;
      sendPreview();
    });
    if (opt.dataset.style === (currentTheme.card_style || 'glass')) opt.classList.add('active');
  });
  document.getElementById('tc-radius').addEventListener('input', () => {
    currentTheme.card_radius = document.getElementById('tc-radius').value + 'px';
    sendPreview();
  });
}

function sendPreview() {
  const iframe = document.getElementById('preview-iframe');
  try {
    iframe.contentWindow.postMessage({ type: 'theme-preview', theme: currentTheme }, '*');
  } catch(e) {}
}

// Preview size toggle
document.querySelectorAll('.preview-size-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preview-size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const wrap = document.getElementById('preview-frame-wrap');
    wrap.classList.toggle('tablet-mode', btn.dataset.size === 'tablet');
  });
});

// Reload preview when navigating to theme section
document.querySelector('[data-section="theme"]').addEventListener('click', () => {
  setTimeout(() => {
    loadThemeStudio();
  }, 100);
});

// Save
document.getElementById('save-theme-btn').addEventListener('click', async () => {
  const body = {
    template:      currentTheme.template,
    color_bg:      currentTheme.color_bg,
    color_bg_soft: currentTheme.color_bg_soft,
    color_primary: currentTheme.color_primary,
    color_accent:  currentTheme.color_accent,
    color_text:    currentTheme.color_text,
    color_muted:   currentTheme.color_muted,
    color_border:  currentTheme.color_border,
    font_heading:  currentTheme.font_heading,
    font_body:     currentTheme.font_body,
    card_radius:   currentTheme.card_radius,
    card_style:    currentTheme.card_style,
  };
  const res = await apiFetch(`${API}/theme`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res && res.ok) {
    toast('Theme saved! Portfolio updated.');
    // Reload the preview to confirm saved state
    document.getElementById('preview-iframe').src = '/';
  } else {
    toast('Save failed', 'error');
  }
});

// Reset
document.getElementById('reset-theme-btn').addEventListener('click', () => {
  applyTemplate('beige');
  toast('Reset to Warm Beige default');
});

// ── Sections Manager ──────────────────────────────────────────────────────────

let sectionsData = [];
let sectionsSortable = null;

async function loadSections() {
  const data = await apiJSON(`${API}/sections`);
  if (!data) return;
  sectionsData = data;
  renderSectionsUI();
}

function renderSectionsUI() {
  const sortableEl  = document.getElementById('sections-sortable');
  const deletedEl   = document.getElementById('sections-deleted-list');
  const deletedPanel = document.getElementById('deleted-sections-panel');

  const active  = sectionsData.filter(s => !s.deleted).sort((a, b) => a.order - b.order);
  const deleted = sectionsData.filter(s => s.deleted);

  sortableEl.innerHTML = active.map(s => `
    <li class="section-item${!s.visible ? ' hidden-section' : ''}" data-id="${s.id}">
      <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
      <span class="section-icon-badge">${s.icon}</span>
      <span class="section-label-text">${s.label}</span>
      <div class="section-actions">
        <button class="btn-toggle-vis${!s.visible ? ' is-hidden' : ''}"
          title="${s.visible ? 'Click to hide section' : 'Click to show section'}"
          onclick="toggleSecVis(${s.id})">
          ${s.visible ? '👁' : '🚫'}
        </button>
        <button class="btn-delete-sec" title="${s.deletable ? 'Remove from portfolio' : 'Core section — cannot be deleted'}"
          ${!s.deletable ? 'disabled' : ''} onclick="deleteSec(${s.id})">
          🗑
        </button>
      </div>
    </li>
  `).join('') || '<li style="padding:16px;color:var(--muted);text-align:center">All sections removed</li>';

  if (deleted.length) {
    deletedEl.innerHTML = deleted.map(s => `
      <li class="section-item deleted-item" data-id="${s.id}">
        <span class="drag-handle" style="visibility:hidden">⋮⋮</span>
        <span class="section-icon-badge">${s.icon}</span>
        <span class="section-label-text">${s.label}</span>
        <div class="section-actions">
          <button class="btn-restore-sec" onclick="restoreSec(${s.id})" title="Restore section">↩ Restore</button>
        </div>
      </li>
    `).join('');
    deletedPanel.style.display = '';
  } else {
    deletedEl.innerHTML = '';
    deletedPanel.style.display = 'none';
  }

  // Re-init SortableJS
  if (sectionsSortable) sectionsSortable.destroy();
  sectionsSortable = new Sortable(sortableEl, {
    handle: '.drag-handle',
    animation: 150,
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
  });
}

window.toggleSecVis = async function(id) {
  const res = await apiFetch(`${API}/sections/${id}/toggle`, { method: 'PATCH' });
  if (!res || !res.ok) { toast('Toggle failed', 'error'); return; }
  const updated = await res.json();
  const idx = sectionsData.findIndex(s => s.id === id);
  if (idx !== -1) sectionsData[idx] = updated;
  renderSectionsUI();
  toast(updated.visible ? `"${updated.label}" is now visible` : `"${updated.label}" hidden`);
};

window.deleteSec = async function(id) {
  const sec = sectionsData.find(s => s.id === id);
  if (!confirm(`Remove the "${sec?.label}" section from your portfolio? You can restore it later.`)) return;
  const res = await apiFetch(`${API}/sections/${id}/delete`, { method: 'PATCH' });
  if (!res || !res.ok) { toast('Failed to remove section', 'error'); return; }
  const idx = sectionsData.findIndex(s => s.id === id);
  if (idx !== -1) { sectionsData[idx].deleted = true; sectionsData[idx].visible = false; }
  renderSectionsUI();
  toast(`"${sec?.label}" removed from portfolio`);
};

window.restoreSec = async function(id) {
  const res = await apiFetch(`${API}/sections/${id}/restore`, { method: 'PATCH' });
  if (!res || !res.ok) { toast('Restore failed', 'error'); return; }
  const updated = await res.json();
  const idx = sectionsData.findIndex(s => s.id === id);
  if (idx !== -1) sectionsData[idx] = updated;
  renderSectionsUI();
  toast(`"${updated.label}" restored!`);
};

document.getElementById('save-sections-order-btn').addEventListener('click', async () => {
  const items = document.querySelectorAll('#sections-sortable .section-item');
  const orderData = [...items].map((el, i) => ({
    id: parseInt(el.dataset.id),
    order: i + 1,
  }));
  const res = await apiFetch(`${API}/sections/reorder`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  if (res && res.ok) {
    orderData.forEach(item => {
      const sec = sectionsData.find(s => s.id === item.id);
      if (sec) sec.order = item.order;
    });
    toast('Section order saved! Reload portfolio to see changes.');
  } else {
    toast('Save failed', 'error');
  }
});
