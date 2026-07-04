let DATA = {};
const ICON_OPTIONS = ['shield','code','react','book','grad','briefcase','cert','award','note','globe'];

function toast(msg, isError) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = isError ? '#f87171' : '';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}

async function checkAuthAndLoad() {
  const res = await fetch('/api/session');
  const s = await res.json();
  if (!s.loggedIn) { window.location.href = '/login'; return; }
  const dataRes = await fetch('/api/admin/data');
  DATA = await dataRes.json();
  renderTab('profile');
}

async function saveSection(section, payload) {
  const res = await fetch('/api/data/' + section, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) { toast('Saved successfully ✓'); }
  else { toast('Failed to save', true); }
}

async function uploadFile(fileInput) {
  if (!fileInput.files || !fileInput.files[0]) return null;
  const fd = new FormData();
  fd.append('file', fileInput.files[0]);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok) { toast(data.error || 'Upload failed', true); return null; }
  return data.url;
}

function esc(str) { return String(str == null ? '' : str).replace(/"/g, '&quot;'); }

// ================= TAB NAVIGATION =================
document.querySelectorAll('.admin-nav-btn[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-nav-btn[data-tab]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-heading').textContent = btn.textContent.trim().replace(/^\S+\s/, '');
    renderTab(btn.dataset.tab);
  });
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login';
});

function renderTab(tab) {
  const c = document.getElementById('content');
  const renderers = {
    profile: renderProfile, cards: renderCards, stats: renderStats, about: renderAbout,
    skills: renderSkills, projects: () => renderList('projects', 'Project', projectFields),
    services: () => renderList('services', 'Service', serviceFields),
    certifications: () => renderList('certifications', 'Certification', certFields),
    achievements: () => renderList('achievements', 'Achievement', achievementFields),
    education: () => renderList('education', 'Education', educationFields),
    notes: () => renderList('notes', 'Note', noteFields),
    contact: renderContact, security: renderSecurity
  };
  c.innerHTML = '';
  (renderers[tab] || renderProfile)();
}

// ================= PROFILE =================
function renderProfile() {
  const p = DATA.profile || {};
  const s = p.social || {};
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Hero / Profile Info</h3>
      <div class="form-grid-2">
        <div class="form-row"><label>Logo Text (e.g. MW)</label><input id="f-logoText" value="${esc(p.logoText)}"></div>
        <div class="form-row"><label>Full Name</label><input id="f-name" value="${esc(p.name)}"></div>
      </div>
      <div class="form-row"><label>Greeting Line</label><input id="f-greeting" value="${esc(p.greeting)}"></div>
      <div class="form-grid-2">
        <div class="form-row"><label>Title Line 1 (e.g. "I'm")</label><input id="f-titleLine1" value="${esc(p.titleLine1)}"></div>
        <div class="form-row"><label>Title Line 2 (Your Name, gradient)</label><input id="f-titleLine2" value="${esc(p.titleLine2)}"></div>
      </div>
      <div class="form-grid-2">
        <div class="form-row"><label>Role (green text)</label><input id="f-roleGreen" value="${esc(p.roleGreen)}"></div>
        <div class="form-row"><label>Role Suffix (e.g. "Enthusiast &")</label><input id="f-roleGreenSuffix" value="${esc(p.roleGreenSuffix)}"></div>
      </div>
      <div class="form-row"><label>Role (blue text)</label><input id="f-roleBlue" value="${esc(p.roleBlue)}"></div>
      <div class="form-row"><label>Bio</label><textarea id="f-bio">${esc(p.bio)}</textarea></div>
      <div class="form-grid-2">
        <div class="form-row"><label>Primary Button Text</label><input id="f-primaryBtnText" value="${esc(p.primaryBtnText)}"></div>
        <div class="form-row"><label>Secondary Button Text</label><input id="f-secondaryBtnText" value="${esc(p.secondaryBtnText)}"></div>
      </div>
      <div class="form-row">
        <label>Profile / Hero Image</label>
        <div class="upload-box">
          ${p.heroImage ? `<img src="${esc(p.heroImage)}">` : ''}
          <input type="file" id="f-heroImage" accept="image/*">
        </div>
      </div>
      <div class="form-row">
        <label>CV File (PDF)</label>
        <div class="upload-box">
          ${p.cvFile ? `<a href="${esc(p.cvFile)}" target="_blank">Current CV ↗</a>` : '<span style="color:var(--text-dim); font-size:0.85rem;">No CV uploaded yet</span>'}
          <input type="file" id="f-cvFile" accept="application/pdf">
        </div>
      </div>
      <h3 style="margin-top:20px;">Social Links</h3>
      <div class="form-grid-2">
        <div class="form-row"><label>GitHub URL</label><input id="f-social-github" value="${esc(s.github)}"></div>
        <div class="form-row"><label>LinkedIn URL</label><input id="f-social-linkedin" value="${esc(s.linkedin)}"></div>
      </div>
      <div class="form-grid-2">
        <div class="form-row"><label>Email (mailto:...)</label><input id="f-social-email" value="${esc(s.email)}"></div>
        <div class="form-row"><label>WhatsApp URL</label><input id="f-social-whatsapp" value="${esc(s.whatsapp)}"></div>
      </div>
      <button class="btn-save" id="save-profile">Save Profile</button>
    </div>
  `;
  document.getElementById('save-profile').addEventListener('click', async () => {
    const heroFile = document.getElementById('f-heroImage');
    const cvFileInput = document.getElementById('f-cvFile');
    let heroImage = p.heroImage, cvFile = p.cvFile;
    if (heroFile.files.length) { const url = await uploadFile(heroFile); if (url) heroImage = url; }
    if (cvFileInput.files.length) { const url = await uploadFile(cvFileInput); if (url) cvFile = url; }

    const payload = {
      logoText: val('f-logoText'), name: val('f-name'), greeting: val('f-greeting'),
      titleLine1: val('f-titleLine1'), titleLine2: val('f-titleLine2'),
      roleGreen: val('f-roleGreen'), roleGreenSuffix: val('f-roleGreenSuffix'), roleBlue: val('f-roleBlue'),
      bio: val('f-bio'), heroImage, cvFile,
      primaryBtnText: val('f-primaryBtnText'), secondaryBtnText: val('f-secondaryBtnText'),
      social: {
        github: val('f-social-github'), linkedin: val('f-social-linkedin'),
        email: val('f-social-email'), whatsapp: val('f-social-whatsapp')
      }
    };
    DATA.profile = payload;
    await saveSection('profile', payload);
    renderProfile();
  });
}
function val(id) { return document.getElementById(id).value; }

// ================= HERO CARDS (floating + side) =================
function renderCards() {
  const fc = DATA.floatingCards || [];
  const sc = DATA.sideCards || [];
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Floating Cards (bottom-left, code / list style)</h3>
      <div id="floating-list"></div>
      <button class="btn-secondary" id="add-floating">+ Add Floating Card</button>
      <div style="margin-top:16px;"><button class="btn-save" id="save-floating">Save Floating Cards</button></div>
    </div>
    <div class="panel">
      <h3>Side Cards (right side, icon + list style)</h3>
      <div id="side-list"></div>
      <button class="btn-secondary" id="add-side">+ Add Side Card</button>
      <div style="margin-top:16px;"><button class="btn-save" id="save-side">Save Side Cards</button></div>
    </div>
  `;
  renderFloatingList(fc);
  renderSideList(sc);

  document.getElementById('add-floating').addEventListener('click', () => {
    fc.push({ title: 'New Card', items: ['Item one'] });
    renderFloatingList(fc);
  });
  document.getElementById('add-side').addEventListener('click', () => {
    sc.push({ title: 'New Card', icon: 'shield', items: ['Item one'] });
    renderSideList(sc);
  });
  document.getElementById('save-floating').addEventListener('click', async () => {
    DATA.floatingCards = fc; await saveSection('floatingCards', fc);
  });
  document.getElementById('save-side').addEventListener('click', async () => {
    DATA.sideCards = sc; await saveSection('sideCards', sc);
  });
}
function renderFloatingList(fc) {
  document.getElementById('floating-list').innerHTML = fc.map((card, i) => `
    <div class="item-card">
      <div class="item-card-head"><span>Card ${i + 1}</span><button class="btn-danger" onclick="removeFloating(${i})">Delete</button></div>
      <div class="form-row"><label>Title</label><input value="${esc(card.title)}" onchange="fc_update(${i},'title',this.value)"></div>
      <div class="form-row"><label>Items (one per line) — leave blank if using code</label>
        <textarea onchange="fc_updateItems(${i}, this.value)">${esc((card.items || []).join('\n'))}</textarea>
      </div>
      <div class="form-row"><label>Or Code Snippet (used instead of items)</label>
        <textarea onchange="fc_update(${i},'code',this.value)">${esc(card.code || '')}</textarea>
      </div>
    </div>
  `).join('');
}
function renderSideList(sc) {
  document.getElementById('side-list').innerHTML = sc.map((card, i) => `
    <div class="item-card">
      <div class="item-card-head"><span>Card ${i + 1}</span><button class="btn-danger" onclick="removeSide(${i})">Delete</button></div>
      <div class="form-grid-2">
        <div class="form-row"><label>Title</label><input value="${esc(card.title)}" onchange="sc_update(${i},'title',this.value)"></div>
        <div class="form-row"><label>Icon</label>
          <select onchange="sc_update(${i},'icon',this.value)">${ICON_OPTIONS.map(ic => `<option value="${ic}" ${ic===card.icon?'selected':''}>${ic}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row"><label>Items (one per line)</label>
        <textarea onchange="sc_updateItems(${i}, this.value)">${esc((card.items || []).join('\n'))}</textarea>
      </div>
    </div>
  `).join('');
}
function fc_update(i, field, value) { DATA.floatingCards[i][field] = value; }
function fc_updateItems(i, value) { DATA.floatingCards[i].items = value.split('\n').filter(Boolean); }
function removeFloating(i) { DATA.floatingCards.splice(i, 1); renderFloatingList(DATA.floatingCards); }
function sc_update(i, field, value) { DATA.sideCards[i][field] = value; }
function sc_updateItems(i, value) { DATA.sideCards[i].items = value.split('\n').filter(Boolean); }
function removeSide(i) { DATA.sideCards.splice(i, 1); renderSideList(DATA.sideCards); }

// ================= STATS BAR =================
function renderStats() {
  const stats = DATA.stats || [];
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Bottom Stats Bar</h3>
      <div id="stats-list"></div>
      <button class="btn-secondary" id="add-stat">+ Add Stat</button>
      <div style="margin-top:16px;"><button class="btn-save" id="save-stats">Save Stats</button></div>
    </div>
  `;
  const draw = () => {
    document.getElementById('stats-list').innerHTML = stats.map((st, i) => `
      <div class="item-card">
        <div class="item-card-head"><span>Stat ${i + 1}</span><button class="btn-danger" onclick="removeStat(${i})">Delete</button></div>
        <div class="form-grid-2">
          <div class="form-row"><label>Icon</label>
            <select onchange="stat_update(${i},'icon',this.value)">${ICON_OPTIONS.map(ic => `<option value="${ic}" ${ic===st.icon?'selected':''}>${ic}</option>`).join('')}</select>
          </div>
          <div class="form-row"><label>Title</label><input value="${esc(st.title)}" onchange="stat_update(${i},'title',this.value)"></div>
        </div>
        <div class="form-row"><label>Subtitle</label><input value="${esc(st.subtitle)}" onchange="stat_update(${i},'subtitle',this.value)"></div>
      </div>
    `).join('');
  };
  draw();
  window.stat_update = (i, f, v) => { stats[i][f] = v; };
  window.removeStat = (i) => { stats.splice(i, 1); draw(); };
  document.getElementById('add-stat').addEventListener('click', () => { stats.push({ icon: 'grad', title: 'New Stat', subtitle: 'Subtitle' }); draw(); });
  document.getElementById('save-stats').addEventListener('click', async () => { DATA.stats = stats; await saveSection('stats', stats); });
}

// ================= ABOUT / CONTACT (simple heading + text) =================
function renderAbout() {
  const a = DATA.about || {};
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>About Section</h3>
      <div class="form-row"><label>Heading</label><input id="f-about-heading" value="${esc(a.heading)}"></div>
      <div class="form-row"><label>Text</label><textarea id="f-about-text" style="min-height:140px;">${esc(a.text)}</textarea></div>
      <button class="btn-save" id="save-about">Save About</button>
    </div>
  `;
  document.getElementById('save-about').addEventListener('click', async () => {
    const payload = { heading: val('f-about-heading'), text: val('f-about-text') };
    DATA.about = payload; await saveSection('about', payload);
  });
}
function renderContact() {
  const c = DATA.contact || {};
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Contact Section</h3>
      <div class="form-row"><label>Heading</label><input id="f-contact-heading" value="${esc(c.heading)}"></div>
      <div class="form-row"><label>Text</label><textarea id="f-contact-text">${esc(c.text)}</textarea></div>
      <button class="btn-save" id="save-contact">Save Contact</button>
    </div>
  `;
  document.getElementById('save-contact').addEventListener('click', async () => {
    const payload = { heading: val('f-contact-heading'), text: val('f-contact-text') };
    DATA.contact = payload; await saveSection('contact', payload);
  });
}

// ================= SKILLS =================
function renderSkills() {
  const skills = DATA.skills || [];
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Skills</h3>
      <div id="skills-list"></div>
      <button class="btn-secondary" id="add-skill">+ Add Skill</button>
      <div style="margin-top:16px;"><button class="btn-save" id="save-skills">Save Skills</button></div>
    </div>
  `;
  const draw = () => {
    document.getElementById('skills-list').innerHTML = skills.map((sk, i) => `
      <div class="item-card">
        <div class="item-card-head"><span>Skill ${i + 1}</span><button class="btn-danger" onclick="removeSkill(${i})">Delete</button></div>
        <div class="form-grid-2">
          <div class="form-row"><label>Name</label><input value="${esc(sk.name)}" onchange="skill_update(${i},'name',this.value)"></div>
          <div class="form-row"><label>Level (%)</label><input type="number" min="0" max="100" value="${esc(sk.level)}" onchange="skill_update(${i},'level',Number(this.value))"></div>
        </div>
      </div>
    `).join('');
  };
  draw();
  window.skill_update = (i, f, v) => { skills[i][f] = v; };
  window.removeSkill = (i) => { skills.splice(i, 1); draw(); };
  document.getElementById('add-skill').addEventListener('click', () => { skills.push({ name: 'New Skill', level: 50 }); draw(); });
  document.getElementById('save-skills').addEventListener('click', async () => { DATA.skills = skills; await saveSection('skills', skills); });
}

// ================= GENERIC LIST SECTIONS (projects, services, certs, achievements, education, notes) =================
function projectFields(item, i) {
  return `
    <div class="form-row"><label>Title</label><input value="${esc(item.title)}" onchange="li_update('projects',${i},'title',this.value)"></div>
    <div class="form-row"><label>Description</label><textarea onchange="li_update('projects',${i},'description',this.value)">${esc(item.description)}</textarea></div>
    <div class="form-row"><label>Live Link / GitHub Link</label><input value="${esc(item.link)}" onchange="li_update('projects',${i},'link',this.value)"></div>
    <div class="form-row"><label>Tags (comma separated)</label><input value="${esc((item.tags||[]).join(', '))}" onchange="li_updateTags(${i},this.value)"></div>
    <div class="form-row"><label>Image or Video</label>
      <div class="upload-box">
        ${item.image ? (isVideoUrl(item.image) ? `<video src="${esc(item.image)}" muted controls></video>` : `<img src="${esc(item.image)}">`) : ''}
        <input type="file" accept="image/*,video/*" onchange="li_upload('projects',${i},'image',this)">
      </div>
    </div>
  `;
}
function serviceFields(item, i) {
  return `
    <div class="form-row"><label>Title</label><input value="${esc(item.title)}" onchange="li_update('services',${i},'title',this.value)"></div>
    <div class="form-row"><label>Description</label><textarea onchange="li_update('services',${i},'description',this.value)">${esc(item.description)}</textarea></div>
    <div class="form-row"><label>Icon</label>
      <select onchange="li_update('services',${i},'icon',this.value)">${ICON_OPTIONS.map(ic => `<option value="${ic}" ${ic===item.icon?'selected':''}>${ic}</option>`).join('')}</select>
    </div>
  `;
}
function certFields(item, i) {
  return `
    <div class="form-row"><label>Title</label><input value="${esc(item.title)}" onchange="li_update('certifications',${i},'title',this.value)"></div>
    <div class="form-grid-2">
      <div class="form-row"><label>Issuer</label><input value="${esc(item.issuer)}" onchange="li_update('certifications',${i},'issuer',this.value)"></div>
      <div class="form-row"><label>Date</label><input value="${esc(item.date)}" onchange="li_update('certifications',${i},'date',this.value)"></div>
    </div>
    <div class="form-row"><label>Certificate Image / PDF</label>
      <div class="upload-box">
        ${item.file ? (isDocUrl(item.file) ? `<a href="${esc(item.file)}" target="_blank">Current File ↗</a>` : `<img src="${esc(item.file)}">`) : ''}
        <input type="file" accept="image/*,application/pdf" onchange="li_upload('certifications',${i},'file',this)">
      </div>
    </div>
  `;
}
function achievementFields(item, i) {
  return `
    <div class="form-row"><label>Title</label><input value="${esc(item.title)}" onchange="li_update('achievements',${i},'title',this.value)"></div>
    <div class="form-grid-2">
      <div class="form-row"><label>Date</label><input value="${esc(item.date)}" onchange="li_update('achievements',${i},'date',this.value)"></div>
      <div class="form-row"><label>Description</label><input value="${esc(item.description)}" onchange="li_update('achievements',${i},'description',this.value)"></div>
    </div>
    <div class="form-row"><label>Image (optional)</label>
      <div class="upload-box">
        ${item.image ? `<img src="${esc(item.image)}">` : ''}
        <input type="file" accept="image/*" onchange="li_upload('achievements',${i},'image',this)">
      </div>
    </div>
  `;
}
function educationFields(item, i) {
  return `
    <div class="form-row"><label>Degree</label><input value="${esc(item.degree)}" onchange="li_update('education',${i},'degree',this.value)"></div>
    <div class="form-grid-2">
      <div class="form-row"><label>Institute</label><input value="${esc(item.institute)}" onchange="li_update('education',${i},'institute',this.value)"></div>
      <div class="form-row"><label>Year</label><input value="${esc(item.year)}" onchange="li_update('education',${i},'year',this.value)"></div>
    </div>
  `;
}
function noteFields(item, i) {
  return `
    <div class="form-row"><label>Title</label><input value="${esc(item.title)}" onchange="li_update('notes',${i},'title',this.value)"></div>
    <div class="form-row"><label>Content</label><textarea onchange="li_update('notes',${i},'content',this.value)">${esc(item.content)}</textarea></div>
    <div class="form-row"><label>Date</label><input value="${esc(item.date)}" onchange="li_update('notes',${i},'date',this.value)"></div>
  `;
}

function isVideoUrl(url) { return /\.(mp4|webm|mov|ogg)$/i.test(url); }
function isDocUrl(url) { return /\.(pdf|docx?|pptx?|xlsx?)$/i.test(url); }

function renderList(section, label, fieldFn) {
  const items = DATA[section] || [];
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>${label}s</h3>
      <div id="list-${section}"></div>
      <button class="btn-secondary" id="add-${section}">+ Add ${label}</button>
      <div style="margin-top:16px;"><button class="btn-save" id="save-${section}">Save ${label}s</button></div>
    </div>
  `;
  const draw = () => {
    document.getElementById('list-' + section).innerHTML = items.map((item, i) => `
      <div class="item-card">
        <div class="item-card-head"><span>${label} ${i + 1}</span><button class="btn-danger" onclick="li_remove('${section}',${i})">Delete</button></div>
        ${fieldFn(item, i)}
      </div>
    `).join('');
  };
  draw();
  window['__draw_' + section] = draw;
  document.getElementById('add-' + section).addEventListener('click', () => {
    items.push(blankItem(section));
    draw();
  });
  document.getElementById('save-' + section).addEventListener('click', async () => {
    DATA[section] = items;
    await saveSection(section, items);
  });
}

function blankItem(section) {
  const templates = {
    projects: { title: 'New Project', description: '', image: '', link: '#', tags: [] },
    services: { title: 'New Service', description: '', icon: 'code' },
    certifications: { title: 'New Certificate', issuer: '', date: '', file: '' },
    achievements: { title: 'New Achievement', description: '', date: '', image: '' },
    education: { degree: 'Degree', institute: 'Institute', year: '' },
    notes: { title: 'New Note', content: '', date: new Date().toISOString().slice(0,10) }
  };
  return { id: 'id' + Date.now(), ...templates[section] };
}

function li_update(section, i, field, value) { DATA[section][i][field] = value; }
function li_updateTags(i, value) { DATA.projects[i].tags = value.split(',').map(t => t.trim()).filter(Boolean); }
function li_remove(section, i) { DATA[section].splice(i, 1); window['__draw_' + section](); }
async function li_upload(section, i, field, inputEl) {
  const url = await uploadFile(inputEl);
  if (url) { DATA[section][i][field] = url; toast('File uploaded — click Save to persist'); window['__draw_' + section](); }
}

// ================= SECURITY =================
function renderSecurity() {
  document.getElementById('content').innerHTML = `
    <div class="panel">
      <h3>Change Admin Password</h3>
      <div class="form-row"><label>Current Password</label><input type="password" id="cur-pass"></div>
      <div class="form-row"><label>New Password</label><input type="password" id="new-pass"></div>
      <div class="form-row"><label>Confirm New Password</label><input type="password" id="confirm-pass"></div>
      <button class="btn-save" id="change-pass-btn">Update Password</button>
      <p id="pass-msg" style="margin-top:12px; font-size:0.85rem;"></p>
    </div>
  `;
  document.getElementById('change-pass-btn').addEventListener('click', async () => {
    const msgEl = document.getElementById('pass-msg');
    const cur = val('cur-pass'), np = val('new-pass'), cp = val('confirm-pass');
    if (np !== cp) { msgEl.style.color = '#f87171'; msgEl.textContent = 'New passwords do not match.'; return; }
    const res = await fetch('/api/change-password', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: cur, newPassword: np })
    });
    const data = await res.json();
    if (res.ok) { msgEl.style.color = '#34d399'; msgEl.textContent = 'Password updated successfully.'; toast('Password changed ✓'); }
    else { msgEl.style.color = '#f87171'; msgEl.textContent = data.error || 'Failed to update password.'; }
  });
}

checkAuthAndLoad();
