const express = require('express');
const session = require('express-session');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

const DB_PATH = path.join(__dirname, 'data', 'db.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ---------- helpers ----------
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf-8').digest('hex');
}
function requireLogin(req, res, next) {
  if (req.session && req.session.loggedIn) return next();
  return res.status(401).json({ error: 'Not authenticated' });
}

// ---------- middleware ----------
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'change-this-secret-in-production-please',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 hours
}));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- file upload config ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } }); // 25MB

// ================= AUTH ROUTES =================
app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });
  const db = readDB();
  const hash = sha256(password);
  if (hash === db.auth.passwordHash) {
    req.session.loggedIn = true;
    return res.json({ success: true });
  }
  return res.status(401).json({ error: 'Incorrect password' });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

app.get('/api/session', (req, res) => {
  res.json({ loggedIn: !!(req.session && req.session.loggedIn) });
});

app.post('/api/change-password', requireLogin, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const db = readDB();
  if (sha256(currentPassword || '') !== db.auth.passwordHash) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }
  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters' });
  }
  db.auth.passwordHash = sha256(newPassword);
  writeDB(db);
  res.json({ success: true });
});

// ================= PUBLIC DATA ROUTE =================
app.get('/api/data', (req, res) => {
  const db = readDB();
  const { auth, ...publicData } = db; // never expose password hash
  res.json(publicData);
});

// ================= PROTECTED DATA ROUTES =================
// Full replace of a section (used by admin dashboard forms)
app.put('/api/data/:section', requireLogin, (req, res) => {
  const { section } = req.params;
  const db = readDB();
  if (section === 'auth') return res.status(403).json({ error: 'Use /api/change-password instead' });
  db[section] = req.body;
  writeDB(db);
  res.json({ success: true, section: db[section] });
});

app.get('/api/admin/data', requireLogin, (req, res) => {
  const db = readDB();
  const { auth, ...safeData } = db; // never send password hash to the browser
  res.json(safeData);
});

// ================= FILE UPLOAD =================
app.post('/api/upload', requireLogin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ success: true, url: '/uploads/' + req.file.filename, originalName: req.file.originalname });
});

app.delete('/api/upload/:filename', requireLogin, (req, res) => {
  const filePath = path.join(UPLOADS_DIR, path.basename(req.params.filename));
  fs.unlink(filePath, (err) => {
    if (err) return res.status(404).json({ error: 'File not found' });
    res.json({ success: true });
  });
});

// ================= PAGE ROUTES =================
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.listen(PORT, () => {
  console.log(`\n  Portfolio server running!`);
  console.log(`  Open  http://localhost:${PORT}  in your browser`);
  console.log(`  Admin login at  http://localhost:${PORT}/login`);
  console.log(`  Default password: admin123  (change it from the admin dashboard!)\n`);
});
