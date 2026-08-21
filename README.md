# 🚀 GoTone SMS - Hướng Dẫn Cài Đặt & Sử Dụng

## 📌 1. Chạy trên máy tính cá nhân (Localhost)

### Yêu cầu:
* Đã cài đặt **Node.js** (Khuyên dùng bản v18 trở lên).

### Các bước thực hiện:
1. Mở cửa sổ dòng lệnh (Terminal / Command Prompt / PowerShell) tại thư mục dự án:
   ```bash
   cd backend
   ```
2. Cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```
3. Khởi chạy máy chủ:
   ```bash
   node server.js
   ```
4. Mở trình duyệt và truy cập:
   * **Trang chủ (Gốc):** [http://localhost:3000/](http://localhost:3000/)
   * **Trang Quản trị CMS:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🌐 2. Cách chạy và triển khai Website

### Cách 1: Chạy trực tiếp bằng Node.js (Cách truyền thống)
Mở Terminal tại thư mục dự án và chạy:
```bash
cd backend
npm install
node server.js
```
*(Nếu chạy trên VPS muốn chạy ngầm 24/7 có thể dùng: `npm install -g pm2 && pm2 start server.js --name "gotone-app"`)*

---

### Cách 2: Chạy bằng Docker Compose (Tùy chọn)
Chỉ cần gõ **1 lệnh duy nhất** tại thư mục gốc:
```bash
docker compose up -d --build
```
* **Xem log hoạt động:** `docker compose logs -f`
* **Khởi động lại:** `docker compose restart`
* **Dừng container:** `docker compose down`

---

## 🔑 3. Tài khoản Quản trị & Đăng nhập

* **Đường dẫn trang web:** [http://localhost:3000/](http://localhost:3000/) (hoặc tên miền của bạn)
* **Đường dẫn đăng nhập Admin:** [http://localhost:3000/admin](http://localhost:3000/admin)
* **Tài khoản mặc định:** `admin`
* **Mật khẩu mặc định:** `admin123`

---

## 🎨 4. Hướng dẫn Chỉnh sửa nội dung trang (Live Editor)

1. **Cách 1 (Từ Admin):** Đăng nhập vào Admin -> Chọn tab ngôn ngữ (`🇨🇳 简体中文`, `🇻🇳 越南语`, `🇬🇧 英语`) -> Bấm nút **"可视化编辑 / Chỉnh sửa Live"** bên cạnh trang cần sửa.
2. **Cách 2 (Trực tiếp trên web):** Mở bất kỳ trang web nào và thêm đuôi `?edit=true` vào cuối URL (ví dụ: `http://localhost:3000/vi/index.html?edit=true`).
3. **Thao tác sửa:**
   * Click chuột trực tiếp vào bất kỳ dòng chữ, tiêu đề, bảng giá nào để sửa nội dung.
   * Click vào nút hoặc link để thay đổi đường dẫn URL.
   * Sau khi sửa xong, bấm nút xanh **"Lưu & Xuất bản (Publish)"** ở thanh trên cùng để lưu lại trực tiếp.

---

## 📁 5. Cấu trúc thư mục dự án

```
webclone/
├── backend/                  # Mã nguồn máy chủ Node.js & API
│   ├── src/
│   │   ├── routes/editor.js  # API lưu & đọc danh sách trang
│   │   └── middlewares/auth.js # Xác thực bảo mật JWT
│   ├── server.js             # File khởi chạy máy chủ chính
│   └── package.json
├── frontend/                 # Giao diện website
│   ├── index.html            # Trang chủ Tiếng Trung gốc
│   ├── vi/                   # Thư mục các trang Tiếng Việt (/vi/...)
│   ├── en/                   # Thư mục các trang Tiếng Anh (/en/...)
│   ├── admin/                # Giao diện Quản trị CMS (/admin)
├── Dockerfile                # File đóng gói môi trường Docker
├── docker-compose.yml        # Cấu hình khởi chạy Docker 1-lệnh
└── README.md                 # Hướng dẫn cài đặt & sử dụng
```
