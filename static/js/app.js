/* ── Portfolio SPA — app.js ─────────────────────────────────────────────── */

const API = '/api/data';
let galleryPhotos = [];
let galleryIndex  = 0;

// ── Load & render all data ──────────────────────────────────────────────────

async function loadPortfolio() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();

    if (data.portfolio) renderPortfolio(data.portfolio);
    renderSkills(data.skills        || []);
    renderProjects(data.projects    || []);
    renderCertificates(data.certificates || []);
    renderEducation(data.education  || []);
    renderServices(data.services    || []);
    renderGallery(data.photos       || []);

    // Apply section visibility and order from admin config
    if (data.sections?.length) applySectionConfig(data.sections);
  } catch (e) {
    console.error('Portfolio load error:', e);
  }
}

// ── Section config — hide/show/reorder sections ──────────────────────────────

function applySectionConfig(sections) {
  if (!sections || !sections.length) return;

  // Sort all by configured order
  const sorted = [...sections].sort((a, b) => a.order - b.order);

  // Apply visibility to each section element + corresponding nav link
  sorted.forEach(sec => {
    const el = document.getElementById(sec.section_key);
    if (!el) return;
    const hidden = sec.deleted || !sec.visible;
    el.style.display = hidden ? 'none' : '';

    // Hide/show matching nav link
    const navLink = document.querySelector(`#nav-links a[href="#${sec.section_key}"]`);
    if (navLink && navLink.parentElement) {
      navLink.parentElement.style.display = hidden ? 'none' : '';
    }
  });

  // Reorder section elements in DOM (insert after navbar, in configured order)
  const navbar = document.getElementById('navbar');
  if (!navbar || !navbar.parentNode) return;
  const parent = navbar.parentNode;

  // Only reorder non-deleted sections
  const active = sorted.filter(s => !s.deleted);
  let insertRef = navbar;
  active.forEach(sec => {
    const el = document.getElementById(sec.section_key);
    if (!el) return;
    // Insert el right after insertRef
    const nextSibling = insertRef.nextSibling;
    if (el !== nextSibling) {
      parent.insertBefore(el, nextSibling);
    }
    insertRef = el;
  });
}

// ── Portfolio / Hero / About ────────────────────────────────────────────────

function renderPortfolio(p) {
  // Metadata
  const initials = makeInitials(p.name);
  document.getElementById('nav-logo').textContent  = initials;
  document.getElementById('footer-logo').textContent = initials;
  document.title = `${p.name} — ${p.title}`;
  document.getElementById('footer-copy').textContent =
    `© ${new Date().getFullYear()} ${p.name}. All rights reserved.`;

  // Hero
  document.getElementById('hero-name').innerHTML = formatName(p.name);
  document.getElementById('hero-tagline').textContent = p.tagline || '';
  if (p.role_titles?.length) startTypewriter(p.role_titles);
  if (!p.resume_path) document.getElementById('resume-btn').style.display = 'none';

  // About
  document.getElementById('about-name').textContent = p.name;
  document.getElementById('about-bio').textContent  = p.bio;

  // Stats
  animateCounter('stat-projects', p.projects_count || 0, '+');
  animateCounter('stat-clients',  p.clients_count  || 0, '+');

  if (!p.years_experience) {
    document.getElementById('stat-exp').textContent = 'Fresher';
    document.getElementById('exp-num').textContent  = '✦';
  } else {
    animateCounter('stat-exp', p.years_experience, '+');
    document.getElementById('exp-num').textContent = p.years_experience + '+';
    const expBadgeSpan = document.querySelector('.about-badge span');
    if (expBadgeSpan) expBadgeSpan.textContent = 'Years Experience';
  }

  // Profile photo
  if (p.profile_photo) {
    document.getElementById('about-photo-container').innerHTML =
      `<img class="about-photo" src="/${p.profile_photo}" alt="${p.name}" />`;
  }

  // Contact
  document.getElementById('contact-email').textContent    = p.email    || '—';
  document.getElementById('contact-phone').textContent    = p.phone    || '—';
  document.getElementById('contact-location').textContent = p.location || '—';

  // Social links
  const socials = document.getElementById('contact-socials');
  socials.innerHTML = '';
  if (p.github)   socials.innerHTML += `<a href="${p.github}"   target="_blank" class="social-link" title="GitHub">🐙</a>`;
  if (p.linkedin) socials.innerHTML += `<a href="${p.linkedin}" target="_blank" class="social-link" title="LinkedIn">💼</a>`;
  if (p.twitter)  socials.innerHTML += `<a href="${p.twitter}"  target="_blank" class="social-link" title="Twitter">🐦</a>`;
  if (p.website)  socials.innerHTML += `<a href="${p.website}"  target="_blank" class="social-link" title="Website">🌐</a>`;
}

function makeInitials(name) {
  if (!name) return 'N.O.';
  return name.split(' ').filter(Boolean).map(w => w[0]).join('.') + '.';
}

function formatName(name) {
  if (!name) return 'Portfolio';
  const parts = name.split(' ');
  return `<span>${parts[0]}</span> ${parts.slice(1).join(' ')}`;
}

// ── Typewriter ──────────────────────────────────────────────────────────────

function startTypewriter(roles) {
  const el = document.getElementById('typewriter');
  let ri = 0, ci = 0, deleting = false;

  function tick() {
    const role = roles[ri % roles.length];
    if (!deleting) {
      el.textContent = role.slice(0, ++ci);
      if (ci === role.length) { deleting = true; setTimeout(tick, 2000); return; }
    } else {
      el.textContent = role.slice(0, --ci);
      if (ci === 0) { deleting = false; ri++; setTimeout(tick, 400); return; }
    }
    setTimeout(tick, deleting ? 55 : 95);
  }
  tick();
}

// ── Counter animation ───────────────────────────────────────────────────────

function animateCounter(id, target, suffix = '') {
  const el = document.getElementById(id);
  if (!el || !target) { if (el) el.textContent = target + suffix; return; }
  let current = 0;
  const step = Math.ceil(target / 45);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current + suffix;
    if (current >= target) clearInterval(timer);
  }, 35);
}

// ── Skills ──────────────────────────────────────────────────────────────────

function renderSkills(skills) {
  const tabs = document.getElementById('skills-tabs');
  const grid = document.getElementById('skills-grid');
  if (!skills.length) {
    grid.innerHTML = '<p style="color:var(--muted);text-align:center">No skills added yet.</p>';
    return;
  }
  const categories = ['All', ...new Set(skills.map(s => s.category))];

  tabs.innerHTML = categories.map((c, i) =>
    `<button class="skills-tab${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`
  ).join('');

  function renderCat(cat) {
    const list = cat === 'All' ? skills : skills.filter(s => s.category === cat);
    grid.innerHTML = list.map((s, i) => `
      <div class="card skill-card reveal" style="transition-delay:${i * 40}ms">
        <div class="skill-header">
          <div class="skill-name">
            <span class="skill-icon">${s.icon || '⚙️'}</span>${s.name}
          </div>
          <div class="skill-pct">${s.level}%</div>
        </div>
        <div class="skill-bar">
          <div class="skill-fill" data-level="${s.level}"></div>
        </div>
      </div>
    `).join('');

    requestAnimationFrame(() => {
      document.querySelectorAll('.skill-fill').forEach(el => {
        el.style.width = el.dataset.level + '%';
      });
      setupReveal();
    });
  }

  renderCat('All');
  tabs.addEventListener('click', e => {
    const btn = e.target.closest('.skills-tab');
    if (!btn) return;
    tabs.querySelectorAll('.skills-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCat(btn.dataset.cat);
  });
}

// ── Projects ────────────────────────────────────────────────────────────────

function renderProjects(projects) {
  const grid   = document.getElementById('projects-grid');
  const filter = document.getElementById('projects-filter');

  function renderFiltered(type) {
    const list = type === 'featured'
      ? projects.filter(p => p.featured)
      : projects;

    if (!list.length) {
      grid.innerHTML = '<p style="color:var(--muted);text-align:center;grid-column:1/-1">No projects yet.</p>';
      return;
    }

    grid.innerHTML = list.map((p, i) => `
      <div class="card project-card reveal" style="transition-delay:${i * 80}ms">
        <div class="project-img">
          ${p.image_path
            ? `<img src="/${p.image_path}" alt="${p.title}" />`
            : '🚀'}
        </div>
        <div class="project-body">
          <div class="project-tags">
            ${(p.tech_stack || []).slice(0, 4).map(t => `<span class="tech-tag">${t}</span>`).join('')}
            ${p.featured ? '<span class="featured-badge">Featured</span>' : ''}
          </div>
          <div class="project-title">${p.title}</div>
          <div class="project-desc">${p.description}</div>
          <div class="project-links">
            ${p.github_url ? `<a href="${p.github_url}" target="_blank" class="project-link">⬥ GitHub</a>` : ''}
            ${p.live_url   ? `<a href="${p.live_url}"   target="_blank" class="project-link project-link-filled">↗ View</a>` : ''}
            ${p.video_url  ? `<button class="project-link" onclick="openVideo('${p.video_url}')">▶ Demo</button>` : ''}
          </div>
        </div>
      </div>
    `).join('');
    setupReveal();
  }

  renderFiltered('all');
  filter.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filter.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderFiltered(btn.dataset.filter);
  });
}

// ── Certificates ────────────────────────────────────────────────────────────

function renderCertificates(certs) {
  const grid = document.getElementById('certs-grid');
  if (!certs.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;max-width:600px;margin:0 auto;padding:48px 24px">
        <div style="font-size:2.5rem;margin-bottom:20px">🔨</div>
        <p style="font-size:1.15rem;font-weight:800;color:var(--text);margin-bottom:12px;line-height:1.5">
          Currently focused on hands-on system building<br>and real-world AI deployments.
        </p>
        <p style="color:var(--muted);font-size:0.95rem;line-height:1.8;margin-bottom:24px">
          Strong engineers show projects — not badge collections.
        </p>
        <a href="#projects" class="btn btn-primary">View My Projects →</a>
      </div>`;
    return;
  }
  grid.innerHTML = certs.map(c => `
    <div class="card cert-card" onclick="openLightboxFromCert('${c.image_path}','${c.pdf_path}','${c.title}')">
      <div class="cert-img-wrap">
        <div class="cert-img">
          ${c.image_path ? `<img src="/${c.image_path}" alt="${c.title}" />` : '🏆'}
        </div>
        <div class="cert-overlay">
          <span>🔍 View Certificate</span>
          ${c.pdf_path ? '<span>📄 PDF Available</span>' : ''}
        </div>
      </div>
      <div class="cert-body">
        <div class="cert-title">${c.title}</div>
        <div class="cert-issuer">${c.issuer}</div>
        <div class="cert-date">${c.issue_date}</div>
      </div>
    </div>
  `).join('');
}

// ── Education ───────────────────────────────────────────────────────────────

function renderEducation(edu) {
  const timeline = document.getElementById('education-timeline');
  if (!edu.length) {
    timeline.innerHTML = '<p style="color:var(--muted);text-align:center">No education entries yet.</p>';
    return;
  }
  timeline.innerHTML = edu.map((e, i) => `
    <div class="timeline-item reveal" style="transition-delay:${i * 120}ms">
      <div class="timeline-dot">${edu.length - i}</div>
      <div class="card timeline-card">
        <div class="timeline-year">${e.year_start} – ${e.year_end || 'Present'}</div>
        <div class="timeline-degree">${e.degree}</div>
        <div class="timeline-inst">${e.institution}</div>
        ${e.grade ? `<span class="timeline-grade">🎓 ${e.grade}</span>` : ''}
        <div class="timeline-desc">${e.description}</div>
        ${e.marksheet_path
          ? `<a href="/${e.marksheet_path}" target="_blank" class="marksheet-link">📄 View Marksheet</a>`
          : ''}
      </div>
    </div>
  `).join('');
  setupReveal();
}

// ── Services ────────────────────────────────────────────────────────────────

function renderServices(services) {
  const grid = document.getElementById('services-grid');
  if (!services.length) {
    grid.innerHTML = '<p style="color:var(--muted);text-align:center">No services listed yet.</p>';
    return;
  }
  grid.innerHTML = services.map((s, i) => `
    <div class="card service-card${s.featured ? ' featured' : ''} reveal" style="transition-delay:${i * 80}ms">
      ${s.featured ? '<div class="featured-ribbon">Popular</div>' : ''}
      <span class="service-icon">${s.icon || '⚙️'}</span>
      <div class="service-title">${s.title}</div>
      <div class="service-desc">${s.description}</div>
      <div class="service-price">${s.price_label}</div>
      <ul class="service-features">
        ${(s.features || []).map(f => `<li>${f}</li>`).join('')}
      </ul>
      <a href="#contact" class="btn btn-primary">Get in Touch</a>
    </div>
  `).join('');
  setupReveal();
}

// ── Gallery & Lightbox ──────────────────────────────────────────────────────

function renderGallery(photos) {
  const grid = document.getElementById('gallery-grid');
  galleryPhotos = photos;
  if (!photos.length) {
    grid.innerHTML = '<div class="gallery-placeholder">📷</div>';
    return;
  }
  grid.innerHTML = photos.map((p, i) => `
    <div class="gallery-item" onclick="openLightbox(${i})">
      <img src="/${p.path}" alt="${p.caption}" loading="lazy" />
      ${p.caption ? `<div class="gallery-caption">${p.caption}</div>` : ''}
    </div>
  `).join('');
}

function openLightbox(index) {
  galleryIndex = index;
  const p = galleryPhotos[index];
  document.getElementById('lightbox-img').src     = '/' + p.path;
  document.getElementById('lightbox-caption').textContent = p.caption || '';
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openLightboxFromCert(imgPath, pdfPath, title) {
  if (imgPath) {
    document.getElementById('lightbox-img').src = '/' + imgPath;
    document.getElementById('lightbox-caption').textContent = title;
    document.getElementById('lightbox').classList.add('open');
    document.body.style.overflow = 'hidden';
  } else if (pdfPath) {
    window.open('/' + pdfPath, '_blank');
  }
}

document.getElementById('lightbox-close').onclick = closeLightbox;
document.getElementById('lightbox').onclick = e => { if (e.target === e.currentTarget) closeLightbox(); };
document.getElementById('lightbox-prev').onclick = () => {
  if (galleryPhotos.length) openLightbox((galleryIndex - 1 + galleryPhotos.length) % galleryPhotos.length);
};
document.getElementById('lightbox-next').onclick = () => {
  if (galleryPhotos.length) openLightbox((galleryIndex + 1) % galleryPhotos.length);
};

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

// ── Video Modal ─────────────────────────────────────────────────────────────

window.openVideo = function(url) {
  document.getElementById('video-iframe').src = toEmbedUrl(url);
  document.getElementById('video-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
};
document.getElementById('video-modal-close').onclick = closeVideo;
document.getElementById('video-modal').onclick = e => { if (e.target === e.currentTarget) closeVideo(); };
function closeVideo() {
  document.getElementById('video-modal').classList.remove('open');
  document.getElementById('video-iframe').src = '';
  document.body.style.overflow = '';
}
function toEmbedUrl(url) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  return yt ? `https://www.youtube.com/embed/${yt[1]}?autoplay=1` : url;
}

// ── Contact form ────────────────────────────────────────────────────────────

document.getElementById('contact-form').addEventListener('submit', async e => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Sending...';
  status.className = '';
  status.style.display = 'none';

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:    document.getElementById('c-name').value,
        email:   document.getElementById('c-email').value,
        subject: document.getElementById('c-subject').value,
        body:    document.getElementById('c-message').value,
      }),
    });
    if (!res.ok) throw new Error();
    status.textContent = '✓ Message sent! I\'ll get back to you soon.';
    status.className   = 'success';
    e.target.reset();
  } catch {
    status.textContent = '✗ Something went wrong. Please try again.';
    status.className   = 'error';
  } finally {
    status.style.display = 'block';
    btn.disabled = false;
    btn.textContent = 'Send Message →';
  }
});

// ── Scroll interactions ─────────────────────────────────────────────────────

const progressBar = document.getElementById('scroll-progress');
const backToTop   = document.getElementById('back-to-top');
const navbar      = document.getElementById('navbar');
const navLinks    = document.querySelectorAll('.nav-links a');
const allSections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const docH    = document.documentElement.scrollHeight - window.innerHeight;

  // Progress bar
  progressBar.style.width = (scrollY / docH * 100) + '%';

  // Navbar shadow
  navbar.classList.toggle('scrolled', scrollY > 20);

  // Back to top
  backToTop.classList.toggle('visible', scrollY > 400);

  // Active nav link
  let current = '';
  allSections.forEach(s => {
    if (scrollY >= s.offsetTop - 100) current = s.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });

backToTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

// ── Keyboard shortcuts ──────────────────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeVideo();
  }
  if (document.getElementById('lightbox').classList.contains('open')) {
    if (e.key === 'ArrowLeft')  document.getElementById('lightbox-prev').click();
    if (e.key === 'ArrowRight') document.getElementById('lightbox-next').click();
  }
});

// ── Hamburger ───────────────────────────────────────────────────────────────

document.getElementById('hamburger').onclick = () => {
  document.getElementById('nav-links').classList.toggle('open');
};
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => document.getElementById('nav-links').classList.remove('open'));
});

// ── Dark mode ───────────────────────────────────────────────────────────────

const themeBtn = document.getElementById('theme-toggle');
setTheme(localStorage.getItem('theme') || 'light');

themeBtn.addEventListener('click', () => {
  setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme', t);
  themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
}

// ── Intersection Observer (reveal) ──────────────────────────────────────────

function setupReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    if (!el.classList.contains('visible')) observer.observe(el);
  });
}

// ── Init ────────────────────────────────────────────────────────────────────

loadPortfolio().then(() => {
  setupReveal();
  // Re-run reveal after a short delay so any reordered sections are measured correctly
  setTimeout(setupReveal, 150);
});
