/**
 * GoTone SMS - 网站管理后台 JavaScript
 * 管理页面列表、在线可视化编辑与管理员账户认证
 */

const API_BASE = window.location.origin;

// 校验登录 Token
const token = localStorage.getItem('gotone_admin_token');
if (!token && !window.location.pathname.includes('login.html')) {
  window.location.href = 'login.html';
}

// 提示消息弹窗
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================
// 切换 TAB 视图 (SWITCH TABS)
// ==========================================
function switchTab(tabId) {
  // 隐藏所有 tab-pane
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.remove('active');
  });

  // 激活对应 tab-pane
  const targetPane = document.getElementById(`tab-${tabId}`);
  if (targetPane) {
    targetPane.classList.add('active');
  }

  // 更新 sidebar active 样式
  document.querySelectorAll('.sidebar-nav .nav-item, .sidebar-nav .nav-subitem').forEach(item => {
    item.classList.remove('active');
    if (item.style) {
      item.style.background = '';
      item.style.borderLeft = '';
      item.style.color = '';
    }
  });

  if (tabId === 'live-editor') {
    const navLive = document.getElementById('navLiveEditor');
    if (navLive) {
      navLive.classList.add('active');
      navLive.style.background = 'rgba(37, 99, 235, 0.12)';
      navLive.style.borderLeft = '3px solid #2563eb';
      navLive.style.color = '#1d4ed8';
    }
  } else {
    // Nếu vào tab con của Account
    const subItem = document.querySelector(`.nav-subitem[data-tab="${tabId}"]`);
    if (subItem) {
      subItem.classList.add('active');
    }
    // Mở dropdown
    const dropdown = document.getElementById('navAccountDropdown');
    if (dropdown) {
      dropdown.classList.add('open');
    }
  }

  // Tải dữ liệu tương ứng nếu là tab tài khoản
  if (tabId === 'account-info') {
    fetchAccountProfile();
  }
}

let currentSelectedLang = 'zh';

// ==========================================
// ĐỔI NGÔN NGỮ BẢNG TRANG & LỌC DỮ LIỆU
// ==========================================
function changeAdminLang(lang, btnEl) {
  currentSelectedLang = lang;

  document.querySelectorAll('.btn-lang-filter').forEach(btn => {
    btn.style.background = 'transparent';
    btn.style.color = '#475569';
    btn.style.boxShadow = 'none';
    btn.classList.remove('active');
  });

  if (btnEl) {
    btnEl.style.background = '#ffffff';
    btnEl.style.color = '#0f172a';
    btnEl.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
    btnEl.classList.add('active');
  }

  fetchPagesTable(lang);
}

// Lấy danh sách trang động theo ngôn ngữ từ API
async function fetchPagesTable(lang = 'zh') {
  const tbody = document.getElementById('pagesTableBody');
  if (!tbody) return;

  try {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 30px; color: #64748b;">
          <span>正在加载页面列表...</span>
        </td>
      </tr>
    `;

    const res = await fetch(`${API_BASE}/api/editor/pages?lang=${lang}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (data && data.success && data.data) {
      if (data.data.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 30px; color: #94a3b8;">
              暂无匹配页面。
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = data.data.map((p, idx) => `
        <tr class="page-table-row" data-lang="${p.lang}" data-name="${p.title} ${p.fileName}">
          <td style="text-align: center; color: #94a3b8; font-weight: 600;">${idx + 1}</td>
          <td>
            <div>
              <strong style="color: #0f172a; font-size: 14px; display: block;">${p.title}</strong>
              <span style="font-size: 11.5px; color: #64748b;">${p.flag} ${p.langLabel}</span>
            </div>
          </td>
          <td style="text-align: center;">
            <code style="background: #f1f5f9; color: #2563eb; padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">${p.fileName}</code>
          </td>
          <td style="text-align: center;">
            <span class="badge-category" style="background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
              ${p.flag} ${p.langLabel}
            </span>
          </td>
          <td style="color: #64748b; font-size: 12px; line-height: 1.5;">
            ${p.desc || '支持直接点击修改页面文字、链接与价格'}
          </td>
          <td style="text-align: center; white-space: nowrap;">
            <a href="${p.url}" target="_blank" class="btn-action-edit" style="display: inline-flex; align-items: center; gap: 5px; background: #2563eb; color: #fff; padding: 6px 12px; border-radius: 6px; text-decoration: none; font-size: 12px; font-weight: 600; box-shadow: 0 2px 4px rgba(37,99,235,0.2);">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              ${p.editBtnText || '可视化编辑'}
            </a>
            <a href="${p.previewUrl}" target="_blank" class="btn-action-view" style="display: inline-flex; align-items: center; gap: 4px; background: #fff; color: #475569; border: 1px solid #cbd5e1; padding: 6px 10px; border-radius: 6px; text-decoration: none; font-size: 12px; font-weight: 600; margin-left: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              ${p.viewBtnText || '预览'}
            </a>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('加载页面列表失败:', err);
    showToast('无法从服务器加载页面列表', 'error');
  }
}

// ==========================================
// 页面表格搜索
// ==========================================
function filterPagesTable() {
  const searchInput = document.getElementById('pageSearchInput');
  const search = (searchInput ? searchInput.value : '').toLowerCase().trim();

  document.querySelectorAll('.page-table-row').forEach(row => {
    const rowName = (row.dataset.name || '').toLowerCase();
    const matchSearch = (!search || rowName.includes(search));

    if (matchSearch) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// Khởi chạy nạp bảng khi vào trang
document.addEventListener('DOMContentLoaded', () => {
  fetchPagesTable('zh');
});

// ==========================================
// 账户管理功能 (AUTH API)
// ==========================================

// 1. 获取当前登录账户信息 (GET /api/auth/me)
async function fetchAccountProfile() {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await res.json();
    if (res.ok && data.success && data.user) {
      const infoUserEl = document.getElementById('infoUsernameText');
      const adminUserEl = document.getElementById('adminUserName');
      if (infoUserEl) infoUserEl.textContent = data.user.username;
      if (adminUserEl) adminUserEl.textContent = data.user.username;
    }
  } catch (err) {
    console.error('获取账户信息失败:', err);
  }
}

// 2. 提交修改密码与用户名 (POST /api/auth/change-password)
async function submitChangePassword() {
  const newUsername = document.getElementById('accNewUsername').value.trim();
  const currentPassword = document.getElementById('accCurrentPassword').value;
  const newPassword = document.getElementById('accNewPassword').value;
  const confirmPassword = document.getElementById('accConfirmPassword').value;
  const btnSubmit = document.getElementById('btnSubmitChangePass');

  if (!currentPassword || !newPassword) {
    showToast('请输入当前密码和新密码！', 'error');
    return;
  }

  if (newPassword !== confirmPassword) {
    showToast('两次输入的新密码不一致，请重新检查！', 'error');
    return;
  }

  if (newPassword.length < 5) {
    showToast('新密码长度不能少于 5 位字符！', 'error');
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.innerHTML = '<span>正在保存中...</span>';

  try {
    const res = await fetch(`${API_BASE}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        currentPassword,
        newPassword,
        newUsername: newUsername || undefined
      })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      showToast(data.message || '密码修改成功！', 'success');
      alert(`🎉 ${data.message || '密码修改成功！下次登录请使用新密码。'}`);

      // Cập nhật lại UI tên đăng nhập
      if (newUsername) {
        const adminUserEl = document.getElementById('adminUserName');
        const infoUserEl = document.getElementById('infoUsernameText');
        if (adminUserEl) adminUserEl.textContent = newUsername;
        if (infoUserEl) infoUserEl.textContent = newUsername;
      }

      // Reset form
      document.getElementById('changePasswordForm').reset();
    } else {
      showToast(data.message || '修改密码失败，请检查当前密码是否正确！', 'error');
    }
  } catch (err) {
    showToast('网络连接失败，请检查后端服务！', 'error');
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
      保存并更新凭证
    `;
  }
}

// 3. 安全退出登录 (LOGOUT)
function logoutAdmin() {
  if (confirm('确定要退出 GoTone SMS 管理后台吗？')) {
    localStorage.removeItem('gotone_admin_token');
    localStorage.removeItem('gotone_admin_user');
    window.location.href = 'login.html';
  }
}

// ==========================================
// MOBILE DRAWER TOGGLE (MỞ/ĐÓNG SIDEBAR TRÊN MOBILE)
// ==========================================
function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('adminSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar || !backdrop) return;

  const isOpen = typeof open === 'boolean' ? open : !sidebar.classList.contains('mobile-open');

  if (isOpen) {
    sidebar.classList.add('mobile-open');
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    sidebar.classList.remove('mobile-open');
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ==========================================
// DOM 初始化与事件绑定
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Đọc user từ localStorage
  const user = JSON.parse(localStorage.getItem('gotone_admin_user') || '{}');
  if (user.username) {
    const adminUserEl = document.getElementById('adminUserName');
    if (adminUserEl) adminUserEl.textContent = user.username;
    const infoUserEl = document.getElementById('infoUsernameText');
    if (infoUserEl) infoUserEl.textContent = user.username;
  }

  // Mobile Sidebar Toggle Events
  document.getElementById('btnToggleMobileSidebar')?.addEventListener('click', () => toggleMobileSidebar(true));
  document.getElementById('btnCloseSidebar')?.addEventListener('click', () => toggleMobileSidebar(false));
  document.getElementById('sidebarBackdrop')?.addEventListener('click', () => toggleMobileSidebar(false));

  // Click tab Live Editor chính
  document.getElementById('navLiveEditor')?.addEventListener('click', () => {
    switchTab('live-editor');
    if (window.innerWidth <= 992) toggleMobileSidebar(false);
  });

  // Toggle Dropdown Account
  const dropdown = document.getElementById('navAccountDropdown');
  const toggleBtn = document.getElementById('btnToggleAccountMenu');

  toggleBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (dropdown) {
      dropdown.classList.toggle('open');
    }
  });

  // Click các mục con trong Submenu Account
  document.querySelectorAll('.nav-subitem').forEach(subItem => {
    subItem.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = subItem.dataset.tab;
      if (targetTab) {
        switchTab(targetTab);
        if (window.innerWidth <= 992) toggleMobileSidebar(false);
      }
    });
  });

  // Nút đăng xuất ở sidebar footer
  document.getElementById('btnLogout')?.addEventListener('click', logoutAdmin);
});

