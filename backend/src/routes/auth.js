const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db/database');

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.getAdmin();

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
  }

  if (username === admin.username && password === admin.password) {
    const token = jwt.sign(
      { username: admin.username, role: 'admin' },
      admin.jwt_secret || 'gotone_sms_secret_key_2026',
      { expiresIn: '7d' }
    );
    return res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      token,
      user: { username: admin.username, role: 'Quản Trị Viên' }
    });
  }

  return res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
  }

  const token = authHeader.split(' ')[1];
  const admin = db.getAdmin();

  try {
    const decoded = jwt.verify(token, admin.jwt_secret || 'gotone_sms_secret_key_2026');
    return res.json({
      success: true,
      user: { username: decoded.username, role: 'Quản Trị Viên' }
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Phiên đăng nhập đã hết hạn.' });
  }
});

// POST /api/auth/change-password
router.post('/change-password', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Yêu cầu đăng nhập.' });
  }

  const token = authHeader.split(' ')[1];
  const admin = db.getAdmin();

  try {
    jwt.verify(token, admin.jwt_secret || 'gotone_sms_secret_key_2026');
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Phiên đăng nhập không hợp lệ.' });
  }

  const { currentPassword, newPassword, newUsername } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đủ mật khẩu hiện tại và mật khẩu mới.' });
  }

  if (currentPassword !== admin.password) {
    return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác.' });
  }

  admin.password = newPassword;
  if (newUsername && newUsername.trim()) {
    admin.username = newUsername.trim();
  }
  admin.updated_at = new Date().toISOString();
  db.setAdmin(admin);

  return res.json({ success: true, message: 'Đổi mật khẩu quản trị thành công!' });
});

module.exports = router;
