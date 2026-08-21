const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');

// Đảm bảo thư mục data tồn tại
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Đọc dữ liệu từ file JSON
function readData(filename, defaultValue) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    if (!fs.existsSync(filePath)) {
      writeData(filename, defaultValue);
      return defaultValue;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`Lỗi đọc file ${filename}:`, err);
    return defaultValue;
  }
}

// Ghi dữ liệu vào file JSON
function writeData(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`Lỗi ghi file ${filename}:`, err);
    return false;
  }
}

// Khởi tạo tài khoản Admin mặc định
const initialAdmin = {
  username: "admin",
  password: "admin123",
  jwt_secret: "gotone_sms_secret_key_2026",
  updated_at: new Date().toISOString()
};

// Database API
const db = {
  getAdmin: () => readData('admin.json', initialAdmin),
  setAdmin: (data) => writeData('admin.json', data)
};

module.exports = db;
