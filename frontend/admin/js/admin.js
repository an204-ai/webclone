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

// ==========================================
// 页面表格搜索与分类筛选
// ==========================================
function filterPagesTable() {
  const searchInput = document.getElementById('pageSearchInput');
  const catFilter = document.getElementById('pageCategoryFilter');
  const search = (searchInput ? searchInput.value : '').toLowerCase().trim();
  const category = catFilter ? catFilter.value : 'all';

  document.querySelectorAll('.page-table-row').forEach(row => {
    const rowCat = row.dataset.category || '';
    const rowName = (row.dataset.name || '').toLowerCase();

    const matchCat = (category === 'all' || rowCat === category);
    const matchSearch = (!search || rowName.includes(search));

    if (matchCat && matchSearch) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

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

