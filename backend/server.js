const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./src/routes/auth');
const editorRoutes = require('./src/routes/editor');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/editor', editorRoutes);

// Tìm kiếm đường dẫn thư mục frontend chuẩn xác (Chắc chắn phải có file index.html)
const candidateDirs = [
  path.join(__dirname, '..', 'frontend'),
  path.join(process.cwd(), 'frontend'),
  path.join(__dirname, 'frontend')
];

let FRONTEND_DIR = candidateDirs.find(dir => fs.existsSync(path.join(dir, 'index.html'))) || path.join(__dirname, '..', 'frontend');

console.log(`[Frontend Path] Serving static files from: ${FRONTEND_DIR}`);

app.use('/admin', express.static(path.join(FRONTEND_DIR, 'admin')));
app.use(express.static(FRONTEND_DIR));

// Admin routes fallback
app.get('/admin', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'admin', 'index.html'));
});
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'admin', 'login.html'));
});

// Multi-language subdirectory routes (/vi, /en)
app.use('/vi/assets', express.static(path.join(FRONTEND_DIR, 'assets')));
app.use('/vi/images', express.static(path.join(FRONTEND_DIR, 'images')));
app.use('/vi', express.static(path.join(FRONTEND_DIR, 'vi')));

app.use('/en/assets', express.static(path.join(FRONTEND_DIR, 'assets')));
app.use('/en/images', express.static(path.join(FRONTEND_DIR, 'images')));
app.use('/en', express.static(path.join(FRONTEND_DIR, 'en')));

app.get('/vi', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'vi', 'index.html'));
});
app.get('/vi/:page', (req, res, next) => {
  const pageName = req.params.page;
  const filePathWithHtml = path.join(FRONTEND_DIR, 'vi', `${pageName}.html`);
  const filePathDirect = path.join(FRONTEND_DIR, 'vi', pageName);

  if (fs.existsSync(filePathWithHtml)) {
    return res.sendFile(filePathWithHtml);
  } else if (fs.existsSync(filePathDirect)) {
    return res.sendFile(filePathDirect);
  }
  next();
});

app.get('/en', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'en', 'index.html'));
});
app.get('/en/:page', (req, res, next) => {
  const pageName = req.params.page;
  const filePathWithHtml = path.join(FRONTEND_DIR, 'en', `${pageName}.html`);
  const filePathDirect = path.join(FRONTEND_DIR, 'en', pageName);

  if (fs.existsSync(filePathWithHtml)) {
    return res.sendFile(filePathWithHtml);
  } else if (fs.existsSync(filePathDirect)) {
    return res.sendFile(filePathDirect);
  }
  next();
});

// Website pages fallback (Default - Chinese)
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// Phục vụ tất cả các trang HTML khác nếu truy cập không có đuôi .html
app.get('/:page', (req, res, next) => {
  const pageName = req.params.page;
  const filePathWithHtml = path.join(FRONTEND_DIR, `${pageName}.html`);
  const filePathDirect = path.join(FRONTEND_DIR, pageName);

  if (fs.existsSync(filePathWithHtml)) {
    return res.sendFile(filePathWithHtml);
  } else if (fs.existsSync(filePathDirect)) {
    return res.sendFile(filePathDirect);
  }
  next();
});

// Start Server trên 0.0.0.0 (Bắt buộc cho Render, Heroku, Railway...)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  GoTone SMS Website & Live Visual Page Editor`);
  console.log(`  - Server listening on: 0.0.0.0:${PORT}`);
  console.log(`  - Website:     http://localhost:${PORT}`);
  console.log(`  - Live Editor: http://localhost:${PORT}/pricing.html?edit=true`);
  console.log(`  - CMS Admin:   http://localhost:${PORT}/admin`);
  console.log(`====================================================`);
});
