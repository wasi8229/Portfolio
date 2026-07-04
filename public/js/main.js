const ICONS = {
  shield: '🛡️', code: '💻', react: '⚛️', book: '📘', grad: '🎓',
  briefcase: '💼', github: '🐙', linkedin: '💼', email: '✉️', whatsapp: '💬',
  cert: '📜', award: '🏆', note: '📝', globe: '🌐'
};

function iconOrEmoji(key) { return ICONS[key] || '✨'; }

async function loadData() {
  try {
    const res = await fetch('/api/data');
    const data = await res.json();
    render(data);
  } catch (e) {
    console.error('Failed to load portfolio data', e);
  }
}

function render(data) {
  const p = data.profile || {};
  document.title = p.name ? `${p.name} — Portfolio` : 'Portfolio';

  setText('logo-badge', p.logoText || 'MW');
  setText('nav-name', p.name || '');
  setText('footer-name', p.name || '');
  setText('greeting', p.greeting || '');
  setText('title-line1', p.titleLine1 || '');
  setText('title-line2', p.titleLine2 || '');
  setText('role-green', p.roleGreen || '');
  setText('role-green-suffix', ' ' + (p.roleGreenSuffix || ''));
  setText('role-blue', ' ' + (p.roleBlue || ''));
  setText('hero-bio', p.bio || '');

  const heroPhoto = document.getElementById('hero-photo');
  if (heroPhoto && p.heroImage) heroPhoto.src = p.heroImage;

  const primaryBtn = document.getElementById('primary-btn');
  if (primaryBtn) primaryBtn.textContent = (p.primaryBtnText || 'View My Work') + ' →';
  const secondaryBtn = document.getElementById('secondary-btn');
  if (secondaryBtn) secondaryBtn.textContent = (p.secondaryBtnText || "Let's Connect") + ' ➤';

  const cvBtn = document.getElementById('cv-btn');
  if (cvBtn) {
    if (p.cvFile) { cvBtn.href = p.cvFile; cvBtn.style.display = 'inline-flex'; cvBtn.setAttribute('download',''); }
    else cvBtn.style.display = 'none';
  }

  renderSocial('hero-social', p.social);
  renderSocial('contact-social', p.social);

  renderFloatingCards(data.floatingCards || []);
  renderSideCards(data.sideCards || []);
  renderStats(data.stats || []);

  setText('about-text', (data.about || {}).text || '');
  const aboutHeading = document.querySelector('#about .section-title');
  if (aboutHeading && data.about && data.about.heading) {
    aboutHeading.innerHTML = data.about.heading.replace(/(\w+)$/, '<span class="gradient-text">$1</span>');
  }

  renderSkills(data.skills || []);
  renderCards('projects-grid', data.projects || [], 'project');
  renderCards('services-grid', data.services || [], 'service');
  renderCards('certifications-grid', data.certifications || [], 'certification');
  renderCards('achievements-grid', data.achievements || [], 'achievement');
  renderCards('notes-grid', data.notes || [], 'note');
  renderEducation(data.education || []);

  setText('contact-text', (data.contact || {}).text || '');
  if (data.contact && data.contact.heading) {
    document.getElementById('contact-heading').innerHTML =
      data.contact.heading.replace(/(\w+)$/, '<span class="gradient-text">$1</span>');
  }

  document.getElementById('year').textContent = new Date().getFullYear();

  setTimeout(revealOnLoad, 100);
  setTimeout(animateSkillBars, 300);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function renderSocial(containerId, social) {
  const el = document.getElementById(containerId);
  if (!el || !social) return;
  const map = { github: '🐙', linkedin: '💼', email: '✉️', whatsapp: '💬' };
  el.innerHTML = Object.entries(social)
    .filter(([, url]) => url)
    .map(([key, url]) => `<a href="${escapeAttr(url)}" target="_blank" rel="noopener">${map[key] || '🔗'}</a>`)
    .join('');
}

function renderFloatingCards(cards) {
  cards.forEach((card, i) => {
    const el = document.getElementById('floating-card-' + i);
    if (!el) return;
    let inner = `<div class="fc-title">${escapeHtml(card.title || '')}</div>`;
    if (card.code) {
      inner += `<pre>${escapeHtml(card.code)}</pre>`;
    } else if (card.items) {
      inner += `<ul>${card.items.map(it => `<li>${escapeHtml(it)}</li>`).join('')}</ul>`;
    }
    el.innerHTML = inner;
  });
}

function renderSideCards(cards) {
  cards.forEach((card, i) => {
    const el = document.getElementById('side-card-' + i);
    if (!el) return;
    el.innerHTML = `
      <div class="sc-icon">${iconOrEmoji(card.icon)}</div>
      <div class="sc-title">${escapeHtml(card.title || '')}</div>
      <ul>${(card.items || []).map(it => `<li>${escapeHtml(it)}</li>`).join('')}</ul>
    `;
  });
}

function renderStats(stats) {
  const el = document.getElementById('stats-bar');
  if (!el) return;
  el.innerHTML = stats.map(s => `
    <div class="stat-item">
      <div class="stat-icon">${iconOrEmoji(s.icon)}</div>
      <div>
        <div class="stat-title">${escapeHtml(s.title || '')}</div>
        <div class="stat-sub">${escapeHtml(s.subtitle || '')}</div>
      </div>
    </div>
  `).join('');
}

function renderSkills(skills) {
  const el = document.getElementById('skills-grid');
  if (!el) return;
  el.innerHTML = skills.map(s => `
    <div class="skill-item reveal">
      <div class="skill-top"><span>${escapeHtml(s.name)}</span><span>${s.level}%</span></div>
      <div class="skill-bar-bg"><div class="skill-bar-fill" data-level="${s.level}"></div></div>
    </div>
  `).join('');
}

function animateSkillBars() {
  document.querySelectorAll('.skill-bar-fill').forEach(bar => {
    bar.style.width = bar.dataset.level + '%';
  });
}

function renderCards(containerId, items, type) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!items.length) { el.innerHTML = `<p class="section-text">Nothing added yet.</p>`; return; }

  el.innerHTML = items.map(item => {
    let media = '';
    if (type === 'project' || type === 'achievement') {
      if (item.image) media = isVideo(item.image) ? `<video src="${escapeAttr(item.image)}" muted loop autoplay playsinline></video>` : `<img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.title)}">`;
    }
    if (type === 'certification' && item.file && !isDoc(item.file)) {
      media = `<img src="${escapeAttr(item.file)}" alt="${escapeAttr(item.title)}">`;
    }

    let body = `<div class="info-card-body">`;
    if (type === 'certification') {
      body += `<span class="meta">${escapeHtml(item.issuer || '')} ${item.date ? '· ' + escapeHtml(item.date) : ''}</span>`;
    }
    if (type === 'achievement' && item.date) body += `<span class="meta">${escapeHtml(item.date)}</span>`;
    if (type === 'note' && item.date) body += `<span class="meta">${escapeHtml(item.date)}</span>`;

    body += `<h3>${escapeHtml(item.title || '')}</h3>`;
    if (item.description) body += `<p>${escapeHtml(item.description)}</p>`;
    if (item.content) body += `<p>${escapeHtml(item.content)}</p>`;

    if (type === 'project' && item.tags && item.tags.length) {
      body += `<div class="tags">${item.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`;
    }
    if (type === 'project' && item.link && item.link !== '#') {
      body += `<a class="card-link" href="${escapeAttr(item.link)}" target="_blank" rel="noopener">View Project →</a>`;
    }
    if (type === 'certification' && item.file && isDoc(item.file)) {
      body += `<a class="doc-link" href="${escapeAttr(item.file)}" target="_blank" rel="noopener">📄 View Certificate File</a>`;
    }
    body += `</div>`;

    return `<div class="info-card reveal">${media}${body}</div>`;
  }).join('');
}

function renderEducation(items) {
  const el = document.getElementById('education-timeline');
  if (!el) return;
  el.innerHTML = items.map(e => `
    <div class="timeline-item reveal">
      <h3>${escapeHtml(e.degree || '')}</h3>
      <div class="t-meta">${escapeHtml(e.institute || '')} ${e.year ? '· ' + escapeHtml(e.year) : ''}</div>
    </div>
  `).join('');
}

function isVideo(url) { return /\.(mp4|webm|mov|ogg)$/i.test(url); }
function isDoc(url) { return /\.(pdf|docx?|pptx?|xlsx?)$/i.test(url); }

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function escapeAttr(str) { return escapeHtml(str); }

// Scroll reveal
function revealOnLoad() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.querySelector && entry.target.querySelector('.skill-bar-fill')) {
          animateSkillBars();
        }
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Mobile nav toggle
document.getElementById('hamburger')?.addEventListener('click', () => {
  document.getElementById('nav-links').classList.toggle('open');
});

// Highlight active nav link on scroll
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 140;
    if (window.scrollY >= top) current = sec.id;
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});

// Simple mouse-based 3D tilt for floating/side cards and photo
document.addEventListener('mousemove', (e) => {
  const els = document.querySelectorAll('[data-tilt], .tilt-3d');
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
  els.forEach(el => {
    el.style.transform = `rotateY(${dx * 6}deg) rotateX(${-dy * 6}deg)`;
  });
});

// Admin gear button: send straight to /admin if already logged in
(async function setupAdminButton() {
  const btn = document.getElementById('admin-btn');
  if (!btn) return;
  try {
    const res = await fetch('/api/session');
    const s = await res.json();
    if (s.loggedIn) btn.href = '/admin';
  } catch (e) { /* ignore */ }
})();

loadData();
