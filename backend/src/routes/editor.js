const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const auth = require('../middlewares/auth');

const candidateDirs = [
  path.join(__dirname, '..', '..', '..', 'frontend'),
  path.join(__dirname, '..', '..', 'frontend'),
  path.join(process.cwd(), '..', 'frontend'),
  path.join(process.cwd(), 'frontend')
];

let FRONTEND_DIR = candidateDirs.find(dir => fs.existsSync(path.join(dir, 'index.html'))) || path.join(__dirname, '..', '..', '..', 'frontend');
console.log(`[Editor Path] Using FRONTEND_DIR: ${FRONTEND_DIR}`);

// Allowed base file names
const ALLOWED_BASE_PAGES = [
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

function isAllowedPage(pagePath) {
  if (!pagePath || typeof pagePath !== 'string') return false;
  const clean = pagePath.replace(/^(vi\/|en\/)/, '');
  return ALLOWED_BASE_PAGES.includes(clean);
}

// POST /api/editor/save-page (Lưu trực tiếp nội dung trang HTML độc lập)
router.post('/save-page', auth, (req, res) => {
  try {
    const { page, html } = req.body;

    if (!page || !isAllowedPage(page)) {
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

    // Đảm bảo thư mục cha tồn tại
    const fileParentDir = path.dirname(filePath);
    if (!fs.existsSync(fileParentDir)) {
      fs.mkdirSync(fileParentDir, { recursive: true });
    }

    // Ghi đè file HTML trực tiếp
    fs.writeFileSync(filePath, html, 'utf-8');

    let successMsg = `页面 ${page} 已成功保存并更新发布！`;
    if (page.startsWith('vi/')) {
      successMsg = `Trang ${page} đã được lưu và xuất bản thành công!`;
    } else if (page.startsWith('en/')) {
      successMsg = `Page ${page} has been saved and published successfully!`;
    }

    res.json({
      success: true,
      message: successMsg
    });
  } catch (err) {
    console.error('Lỗi khi lưu trang HTML:', err);
    let errMsg = '无法在服务器上写入页面文件。';
    if (req.body && req.body.page) {
      if (req.body.page.startsWith('vi/')) errMsg = 'Không thể ghi file trên máy chủ.';
      if (req.body.page.startsWith('en/')) errMsg = 'Unable to write file on server.';
    }
    res.status(500).json({
      success: false,
      message: errMsg,
      error: err.message
    });
  }
});

// GET /api/editor/pages (Lấy danh sách các trang theo ngôn ngữ được chọn)
router.get('/pages', auth, (req, res) => {
  const lang = req.query.lang || 'zh'; // zh, vi, en
  let pages = [];

  ALLOWED_BASE_PAGES.forEach(fileName => {
    if (lang === 'zh') {
      pages.push({
        fileName: fileName,
        lang: 'zh',
        langLabel: '中文',
        flag: '🇨🇳',
        url: `/${fileName}?edit=true`,
        previewUrl: `/${fileName}`,
        title: getPageTitle(fileName, 'zh'),
        desc: getPageDesc(fileName, 'zh'),
        editBtnText: '可视化编辑',
        viewBtnText: '预览'
      });
    } else if (lang === 'vi') {
      pages.push({
        fileName: `vi/${fileName}`,
        lang: 'vi',
        langLabel: '越南语',
        flag: '🇻🇳',
        url: `/vi/${fileName}?edit=true`,
        previewUrl: `/vi/${fileName}`,
        title: getPageTitle(fileName, 'vi'),
        desc: getPageDesc(fileName, 'vi'),
        editBtnText: 'Chỉnh sửa Live',
        viewBtnText: 'Xem'
      });
    } else if (lang === 'en') {
      pages.push({
        fileName: `en/${fileName}`,
        lang: 'en',
        langLabel: '英语',
        flag: '🇬🇧',
        url: `/en/${fileName}?edit=true`,
        previewUrl: `/en/${fileName}`,
        title: getPageTitle(fileName, 'en'),
        desc: getPageDesc(fileName, 'en'),
        editBtnText: 'Live Edit',
        viewBtnText: 'View'
      });
    }
  });

  res.json({ success: true, data: pages });
});

function getPageTitle(fileName, lang = 'zh') {
  const titles = {
    zh: {
      'index.html': '网站官方首页',
      'pricing.html': '覆盖范围 & 定价',
      '106-sms.html': '国内短信 (标准106通道)',
      'inter-sms.html': '国际短信 (全球覆盖)',
      'five-types-sms.html': '五类专用短信通道',
      'sim-sms.html': '实卡/虚卡设备发信',
      'contact-us.html': '联系我们 & 客服咨询',
      'about.html': '关于我们 & 企业介绍',
      'sms-credit.html': '金融信贷行业解决方案',
      'sms-investment.html': '投资理财行业解决方案',
      'sms-e-commerce.html': '电商物流行业解决方案',
      'sms-gaming.html': '体育棋牌行业解决方案',
      'sms-live-video.html': '娱乐直播行业解决方案',
      'sms-retail.html': '零售餐饮行业解决方案',
      'sms-education.html': '在线教育行业解决方案',
      'sms-game.html': '游戏行业解决方案'
    },
    vi: {
      'index.html': 'Trang Chủ Website',
      'pricing.html': 'Độ Phủ & Bảng Giá',
      '106-sms.html': 'SMS 106 Nội Địa',
      'inter-sms.html': 'SMS Quốc Tế',
      'five-types-sms.html': 'SMS 5 Loại Chuyên Dụng',
      'sim-sms.html': 'SMS Thiết Bị Sim Card',
      'contact-us.html': 'Liên Hệ & Tư Vấn',
      'about.html': 'Về Chúng Tôi',
      'sms-credit.html': 'Giải Pháp Tài Chính & Tín Dụng',
      'sms-investment.html': 'Giải Pháp Đầu Tư & Tài Chính',
      'sms-e-commerce.html': 'Giải Pháp TMĐT & Logistics',
      'sms-gaming.html': 'Giải Pháp Thể Thao & Game Bài',
      'sms-live-video.html': 'Giải Pháp Livestream & Giải Trí',
      'sms-retail.html': 'Giải Pháp Bán Lẻ & Ẩm Thực',
      'sms-education.html': 'Giải Pháp Giáo Dục Online',
      'sms-game.html': 'Giải Pháp Ngành Game'
    },
    en: {
      'index.html': 'Official Home Page',
      'pricing.html': 'Coverage & Pricing',
      '106-sms.html': '106 Domestic SMS',
      'inter-sms.html': 'International SMS',
      'five-types-sms.html': '5-Type Dedicated SMS',
      'sim-sms.html': 'SIM Card Device SMS',
      'contact-us.html': 'Contact Us & Support',
      'about.html': 'About Us & Company',
      'sms-credit.html': 'Financial Credit Solutions',
      'sms-investment.html': 'Investment & Wealth Solutions',
      'sms-e-commerce.html': 'E-commerce & Logistics Solutions',
      'sms-gaming.html': 'Sports & Gaming Solutions',
      'sms-live-video.html': 'Live Stream & Entertainment',
      'sms-retail.html': 'Retail & Dining Solutions',
      'sms-education.html': 'Online Education Solutions',
      'sms-game.html': 'Gaming Industry Solutions'
    }
  };
  return (titles[lang] && titles[lang][fileName]) || fileName;
}

function getPageDesc(fileName, lang = 'zh') {
  const descs = {
    zh: {
      'index.html': 'GoTone SMS 官方主页，展示平台优势、核心通道与品牌指标',
      'pricing.html': '展示 5 大短信套餐方案以及全球 200+ 国家详细费率表',
      '106-sms.html': '三网合一优质106通道，适合验证码、通知及会员营销',
      'inter-sms.html': '覆盖全球200多个国家和地区，免审快速下发',
      'five-types-sms.html': '五类专用特殊通道，支持内容灵活、高到达率',
      'sim-sms.html': '真实机房设备与实卡发送，适合大批量精准推广',
      'contact-us.html': 'Telegram、WhatsApp、在线咨询等多渠道客服支持',
      'about.html': '展示公司发展历程、技术团队与全球基础设施实力',
      'sms-credit.html': '金融催收、授信通知、风控预警短信群发解决方案',
      'sms-investment.html': '股票、理财、证券投顾获客短信群发方案',
      'sms-e-commerce.html': '电商大促、物流通知、订单提醒短信营销方案',
      'sms-gaming.html': '赛事通知、活动召回、充值提醒短信群发方案',
      'sms-live-video.html': '开播提醒、粉丝互动、主播私域运营短信方案',
      'sms-retail.html': '餐饮到店、会员生日关怀、积分兑换短信推广',
      'sms-education.html': '在线课程开课提醒、学员回访、招生活动通知',
      'sms-game.html': '新服开启、版本更新、老玩家回归短信召回方案'
    },
    vi: {
      'index.html': 'Trang chủ GoTone SMS, hiển thị ưu thế nền tảng, kênh kết nối và thông số',
      'pricing.html': 'Bảng giá 5 gói cước SMS và biểu phí chi tiết cho hơn 200+ quốc gia',
      '106-sms.html': 'Kênh 106 chuẩn 3 nhà mạng, phù hợp gửi OTP, thông báo và marketing',
      'inter-sms.html': 'Phủ sóng toàn cầu 200+ quốc gia, gửi tin nhanh chóng không cần KYC',
      'five-types-sms.html': 'Kênh 5 loại chuyên dụng, hỗ trợ nội dung linh hoạt với tỷ lệ nhận cao',
      'sim-sms.html': 'Gửi tin qua hệ thống Sim Card vật lý và Sim ảo đa trung tâm',
      'contact-us.html': 'Hỗ trợ khách hàng đa kênh: Telegram, WhatsApp và trực tuyến',
      'about.html': 'Giới thiệu lịch sử hình thành, đội ngũ kỹ thuật và hạ tầng viễn thông',
      'sms-credit.html': 'Giải pháp tin nhắn SMS cho ngành tài chính, tín dụng và cho vay',
      'sms-investment.html': 'Giải pháp SMS tìm kiếm khách hàng ngành chứng khoán, đầu tư',
      'sms-e-commerce.html': 'Giải pháp SMS marketing cho sàn TMĐT, thông báo vận chuyển',
      'sms-gaming.html': 'Giải pháp SMS gửi thông báo sự kiện, giải đấu thể thao & game bài',
      'sms-live-video.html': 'Giải pháp SMS nhắc lịch livestream, tương tác người hâm mộ',
      'sms-retail.html': 'Giải pháp SMS chăm sóc khách hàng bán lẻ, F&B và tích điểm',
      'sms-education.html': 'Giải pháp SMS nhắc lịch học, tuyển sinh và đào tạo trực tuyến',
      'sms-game.html': 'Giải pháp SMS thông báo mở server mới, cập nhật game và giữ chân người chơi'
    },
    en: {
      'index.html': 'GoTone SMS official homepage, featuring platform highlights and core routes',
      'pricing.html': '5 SMS packages and detailed coverage rate cards for 200+ countries',
      '106-sms.html': 'Premium 106 domestic route for OTP verification and notifications',
      'inter-sms.html': 'Global SMS coverage across 200+ countries with fast delivery',
      'five-types-sms.html': 'Dedicated 5-type routes with flexible content handling',
      'sim-sms.html': 'Physical and virtual SIM card bulk SMS dispatch solution',
      'contact-us.html': 'Multi-channel support via Telegram, WhatsApp, and live chat',
      'about.html': 'Company history, engineering expertise, and global infrastructure',
      'sms-credit.html': 'SMS solutions for consumer credit, loan alerts, and risk notices',
      'sms-investment.html': 'SMS customer acquisition solutions for wealth and investments',
      'sms-e-commerce.html': 'SMS marketing and logistics notification solutions for e-commerce',
      'sms-gaming.html': 'SMS match alerts and retention solutions for sports and gaming',
      'sms-live-video.html': 'Live streaming broadcast reminders and audience engagement',
      'sms-retail.html': 'Customer loyalty, store promotions, and rewards SMS solutions',
      'sms-education.html': 'Online course reminders, student onboarding, and admissions',
      'sms-game.html': 'New server launch, version updates, and player recall solutions'
    }
  };
  return (descs[lang] && descs[lang][fileName]) || '';
}

module.exports = router;
