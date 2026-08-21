const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./src/routes/auth');
const editorRoutes = require('./src/routes/editor');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// API Routes duy nhất cho trình chỉnh sửa trực tiếp & xác thực
app.use('/api/auth', authRoutes);
app.use('/api/editor', editorRoutes);

// Serve Static Frontend Files (Tương thích cả local và khi deploy Render)
const fs = require('fs');
let FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
if (!fs.existsSync(FRONTEND_DIR)) {
  FRONTEND_DIR = path.join(__dirname, 'frontend');
}

app.use('/admin', express.static(path.join(FRONTEND_DIR, 'admin')));
app.use(express.static(FRONTEND_DIR));

// Admin routes fallback
app.get('/admin', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'admin', 'index.html'));
});
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'admin', 'login.html'));
});

// Website pages fallback
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  GoTone SMS Website & Live Visual Page Editor`);
  console.log(`  - Website:     http://localhost:${PORT}`);
  console.log(`  - Live Editor: http://localhost:${PORT}/pricing.html?edit=true`);
  console.log(`  - CMS Admin:   http://localhost:${PORT}/admin`);
  console.log(`====================================================`);
});
