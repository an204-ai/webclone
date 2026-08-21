const jwt = require('jsonwebtoken');
const db = require('../db/database');

module.exports = function authMiddleware(req, res, next) {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query && req.query.token) {
    // Hỗ trợ token qua query string cho các tác vụ tải file (export csv)
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Yêu cầu quyền Quản Trị Viên (Admin). Vui lòng đăng nhập.'
    });
  }

  const admin = db.getAdmin();
  try {
    const decoded = jwt.verify(token, admin.jwt_secret || 'gotone_sms_secret_key_2026');
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.'
    });
  }
};
