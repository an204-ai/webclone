const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const auth = require('../middlewares/auth');

const candidateDirs = [
  path.join(__dirname, '..', '..', 'frontend'),
  path.join(process.cwd(), 'frontend'),
  path.join(__dirname, '..', 'frontend')
];

let FRONTEND_DIR = candidateDirs.find(dir => fs.existsSync(path.join(dir, 'index.html'))) || path.join(__dirname, '..', '..', 'frontend');

// Allowed files to edit for security
const ALLOWED_PAGES = [
  'index.html',
  'pricing.html',
  '106-sms.html',
  'inter-sms.html',
  'five-types-sms.html',
  'sim-sms.html',
  'contact-us.html',
  'about.html',
  'sms-credit.html',
  'sms-investment.html',
  'sms-e-commerce.html',
  'sms-gaming.html',
  'sms-live-video.html',
  'sms-retail.html',
  'sms-education.html',
  'sms-game.html'
];

// POST /api/editor/save-page (Lưu trực tiếp nội dung HTML chỉnh sửa theo phong cách WordPress Visual Editor)
router.post('/save-page', auth, (req, res) => {
  try {
    const { page, html } = req.body;

    if (!page || !ALLOWED_PAGES.includes(page)) {
      return res.status(400).json({
        success: false,
        message: 'Trang không hợp lệ hoặc không được phép chỉnh sửa.'
      });
    }

    if (!html || typeof html !== 'string' || html.length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung HTML không hợp lệ hoặc rỗng.'
      });
    }

    const filePath = path.join(FRONTEND_DIR, page);

    // Tạo bản sao lưu backup trước khi ghi đè
    const backupDir = path.join(FRONTEND_DIR, '.backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    if (fs.existsSync(filePath)) {
      const backupPath = path.join(backupDir, `${page}.${Date.now()}.bak`);
      fs.copyFileSync(filePath, backupPath);
    }

    // Ghi đè file HTML trực tiếp
    fs.writeFileSync(filePath, html, 'utf-8');

    res.json({
      success: true,
      message: `Đã lưu và xuất bản trang ${page} thành công! Khách hàng truy cập sẽ thấy ngay giao diện mới.`
    });
  } catch (err) {
    console.error('Lỗi khi lưu trang HTML:', err);
    res.status(500).json({
      success: false,
      message: 'Không thể ghi file HTML trên máy chủ.',
      error: err.message
    });
  }
});

// GET /api/editor/pages (Lấy danh sách các trang được phép chỉnh sửa trực quan)
router.get('/pages', auth, (req, res) => {
  const pages = ALLOWED_PAGES.map(fileName => {
    return {
      fileName: fileName,
      url: `/${fileName}?edit=true`,
      previewUrl: `/${fileName}`,
      title: getPageTitle(fileName)
    };
  });

  res.json({ success: true, data: pages });
});

function getPageTitle(fileName) {
  const titles = {
    'index.html': 'Trang Chủ (Home Page)',
    'pricing.html': 'Bảng Giá & Gói Cước (Pricing Page)',
    '106-sms.html': 'SMS 106 Nội Địa (106 SMS)',
    'inter-sms.html': 'SMS Quốc Tế (Global SMS)',
    'five-types-sms.html': 'SMS 5 Loại Chuyên Dụng (5-Types SMS)',
    'sim-sms.html': 'SMS Thiết Bị Sim (Card SIM SMS)',
    'contact-us.html': 'Liên Hệ & Tư Vấn (Contact Us)',
    'about.html': 'Giới Thiệu Doanh Nghiệp (About Us)'
  };
  return titles[fileName] || fileName;
}

module.exports = router;
