/**
 * GoTone SMS - 网页在线可视化实时编辑器 (Visual Live Editor)
 * 允许管理员直接在真实网页界面上点击修改文字、价格、链接，并一键发布
 */

(function () {
  const API_BASE = window.location.origin;

  // Lấy đường dẫn trang hiện tại (bao gồm cả tiền tố vi/ hoặc en/)
  function getCurrentPageName() {
    let pathName = window.location.pathname;
    if (pathName.startsWith('/vi/')) {
      let f = pathName.replace(/^\/vi\/?/, '');
      return `vi/${f || 'index.html'}`;
    } else if (pathName.startsWith('/en/')) {
      let f = pathName.replace(/^\/en\/?/, '');
      return `en/${f || 'index.html'}`;
    }
    let f = pathName.substring(pathName.lastIndexOf('/') + 1);
    if (!f || f === '') f = 'index.html';
    return f;
  }

  const currentPage = getCurrentPageName();
  const isVi = currentPage.startsWith('vi/');
  const isEn = currentPage.startsWith('en/');
  const currentLang = isVi ? 'vi' : (isEn ? 'en' : 'zh');

  const i18n = {
    zh: {
      brand: 'GoTone 在线可视化编辑器',
      langBadge: '🇨🇳 简体中文',
      editing: '正在编辑: ',
      ready: '已就绪 (可直接点击文字修改)',
      unsaved: '有未保存的修改',
      saved: '页面已保存并发布！',
      saving: '正在发布页面...',
      editModeOn: '编辑模式 (开启)',
      editModeOff: '预览模式 (只读)',
      publishBtn: '保存并直接发布 (Publish)',
      cmsBtn: '管理后台',
      logoutBtn: '退出',
      hideBtnTitle: '隐藏工具条',
      restoreBtn: '重新展开编辑条',
      logoutConfirm: '确定要退出管理员登录吗？退出后将关闭编辑模式并恢复为普通访客状态。',
      logoutSuccess: '您已安全退出登录，当前已切换为普通访客模式！',
      saveSuccess: '🎉 页面内容已成功保存并直接更新发布！',
      saveFailed: '❌ 发布失败: ',
      netError: '❌ 网络连接错误，无法连接至服务器。',
      storageLogout: '⚠️ 检测到您已在其他页面退出管理员登录，已自动关闭在线编辑模式并恢复为普通访客视角！',
      noAuth: '⚠️ 您尚未登录管理员账号或登录已过期，无权进行页面编辑！已恢复为普通访客模式。'
    },
    vi: {
      brand: 'GoTone Trình Chỉnh Sửa Trực Quan',
      langBadge: '🇻🇳 Tiếng Việt',
      editing: 'Đang chỉnh sửa: ',
      ready: 'Sẵn sàng (Click để sửa nội dung & giá)',
      unsaved: 'Có thay đổi chưa lưu',
      saved: 'Trang đã được lưu & xuất bản!',
      saving: 'Đang lưu & xuất bản trang...',
      editModeOn: 'Chế độ sửa (Bật)',
      editModeOff: 'Chế độ xem (Chỉ đọc)',
      publishBtn: 'Lưu & Xuất bản (Publish)',
      cmsBtn: 'Quản trị CMS',
      logoutBtn: 'Đăng xuất',
      hideBtnTitle: 'Ẩn thanh công cụ',
      restoreBtn: 'Mở lại thanh chỉnh sửa',
      logoutConfirm: 'Bạn có chắc muốn đăng xuất? Sau khi đăng xuất, trang sẽ chuyển về chế độ khách thông thường.',
      logoutSuccess: 'Bạn đã đăng xuất an toàn!',
      saveSuccess: '🎉 Nội dung trang đã được lưu và cập nhật xuất bản thành công!',
      saveFailed: '❌ Lưu trang thất bại: ',
      netError: '❌ Lỗi kết nối mạng, không thể kết nối đến máy chủ.',
      storageLogout: '⚠️ Phát hiện bạn đã đăng xuất ở tab khác, đã tự động đóng chế độ chỉnh sửa!',
      noAuth: '⚠️ Bạn chưa đăng nhập quyền quản trị hoặc phiên đăng nhập đã hết hạn!'
    },
    en: {
      brand: 'GoTone Visual Live Editor',
      langBadge: '🇬🇧 English',
      editing: 'Editing: ',
      ready: 'Ready (Click text to edit)',
      unsaved: 'Unsaved changes',
      saved: 'Page saved & published!',
      saving: 'Publishing page...',
      editModeOn: 'Edit Mode (On)',
      editModeOff: 'Preview Mode (Read-only)',
      publishBtn: 'Save & Publish',
      cmsBtn: 'Admin CMS',
      logoutBtn: 'Logout',
      hideBtnTitle: 'Hide Toolbar',
      restoreBtn: 'Expand Editor Toolbar',
      logoutConfirm: 'Are you sure you want to log out? Exiting will return the page to normal visitor mode.',
      logoutSuccess: 'You have safely logged out!',
      saveSuccess: '🎉 Page content has been saved and published live successfully!',
      saveFailed: '❌ Publish failed: ',
      netError: '❌ Network connection error, unable to connect to server.',
      storageLogout: '⚠️ You have logged out in another tab. Live editor has been closed.',
      noAuth: '⚠️ You are not logged in as administrator or your session has expired!'
    }
  };

  const t = i18n[currentLang];

  const urlParams = new URLSearchParams(window.location.search);
  const isEditParam = urlParams.get('edit') === 'true';

  // 检查管理员登录 Token
  function getAdminToken() {
    return localStorage.getItem('gotone_admin_token');
  }

  // 清除 URL 中的 ?edit=true 属性
  function cleanEditUrlParam() {
    if (window.location.search.includes('edit=')) {
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
    }
  }

  // 弹出提示框 (Toast)
  function showLiveToast(message, type = 'info') {
    let toast = document.getElementById('live-editor-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'live-editor-toast';
      document.body.appendChild(toast);
    }
    toast.className = `live-toast live-toast-${type} show`;
    toast.textContent = message;

    setTimeout(() => {
      toast.className = 'live-toast';
    }, 4000);
  }

  // Nếu có tham số ?edit=true nhưng KHÔNG CÓ TOKEN (hoặc đã đăng xuất)
  if (!getAdminToken()) {
    if (isEditParam) {
      cleanEditUrlParam();
      alert(t.noAuth);
    }
    return; // Dừng hoàn toàn, không nạp Live Editor
  }

  let isEditing = true;
  let isDirty = false;

  // Inject CSS cho Live Editor
  function injectEditorStyles() {
    let style = document.getElementById('live-editor-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'live-editor-styles';
      document.head.appendChild(style);
    }
    style.textContent = `
      body.has-live-editor {
        padding-top: 50px !important;
      }
      #wp-live-editor-bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 50px;
        background: #0f172a;
        color: #ffffff;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        font-family: 'Plus Jakarta Sans', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 13px;
        box-shadow: 0 2px 14px rgba(0,0,0,0.35);
        border-bottom: 1px solid #1e293b;
      }
      #wp-live-editor-bar.editor-hidden {
        display: none !important;
      }
      #wp-live-editor-bar .bar-left, #wp-live-editor-bar .bar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      #wp-live-editor-bar .bar-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        color: #60a5fa;
        font-size: 14px;
        letter-spacing: -0.2px;
      }
      #wp-live-editor-bar .bar-brand-badge {
        background: #2563eb;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 12px;
      }
      #wp-live-editor-bar .bar-page-name {
        background: #1e293b;
        color: #94a3b8;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
      }
      #wp-live-editor-bar .bar-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 8px;
        font-weight: 600;
        font-size: 12px;
        border: none;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.2s ease;
        line-height: 1;
      }
      #wp-live-editor-bar .bar-btn-edit {
        background: #3b82f6;
        color: #ffffff;
      }
      #wp-live-editor-bar .bar-btn-edit.active {
        background: #2563eb;
        box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.4);
      }
      #wp-live-editor-bar .bar-btn-publish {
        background: #10b981;
        color: #ffffff;
        box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
      }
      #wp-live-editor-bar .bar-btn-publish:hover {
        background: #059669;
      }
      #wp-live-editor-bar .bar-btn-cms {
        background: #334155;
        color: #e2e8f0;
      }
      #wp-live-editor-bar .bar-btn-cms:hover {
        background: #475569;
        color: #ffffff;
      }
      #wp-live-editor-bar .bar-btn-logout {
        background: rgba(239, 68, 68, 0.2);
        color: #fca5a5;
        border: 1px solid rgba(239, 68, 68, 0.3);
      }
      #wp-live-editor-bar .bar-btn-logout:hover {
        background: #ef4444;
        color: #ffffff;
      }
      #wp-live-editor-bar .bar-status-saved {
        font-size: 11px;
        color: #10b981;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      #wp-live-editor-bar .bar-status-unsaved {
        font-size: 11px;
        color: #f59e0b;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      /* Hover & Focus state khi đang bật chế độ Edit: Chữ chuyển thành màu đen rõ nét */
      body.live-editing-active [contenteditable="true"]:hover {
        outline: 2px dashed #2563eb !important;
        outline-offset: 3px !important;
        cursor: text !important;
        background-color: rgba(255, 255, 255, 0.9) !important;
        color: #000000 !important;
        border-radius: 4px !important;
      }
      body.live-editing-active [contenteditable="true"]:hover * {
        color: #000000 !important;
      }
      body.live-editing-active [contenteditable="true"]:focus {
        outline: 2px solid #2563eb !important;
        outline-offset: 3px !important;
        background-color: #ffffff !important;
        color: #000000 !important;
        border-radius: 4px !important;
      }
      body.live-editing-active [contenteditable="true"]:focus * {
        color: #000000 !important;
      }

      /* Nút mở lại thanh Live Editor ở góc màn hình khi bị ẩn */
      #live-editor-restore-btn {
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: #2563eb;
        color: #ffffff;
        border: none;
        padding: 10px 18px;
        border-radius: 30px;
        box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        z-index: 999999;
        display: none;
        align-items: center;
        gap: 8px;
        font-family: inherit;
        transition: transform 0.2s ease, background 0.2s ease;
      }
      #live-editor-restore-btn.editor-visible {
        display: inline-flex !important;
      }
      #live-editor-restore-btn:hover {
        background: #1d4ed8;
        transform: translateY(-2px);
      }

      /* Link edit tooltip */
      #live-editor-link-popover {
        position: absolute;
        background: #0f172a;
        color: white;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 1000000;
        display: none;
        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        align-items: center;
        gap: 8px;
      }
      #live-editor-link-popover input {
        background: #1e293b;
        border: 1px solid #334155;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        width: 200px;
        outline: none;
      }
      #live-editor-link-popover button {
        background: #10b981;
        color: white;
        border: none;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
      }

      /* Toast notification */
      .live-toast {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: #0f172a;
        color: white;
        padding: 10px 20px;
        border-radius: 30px;
        font-size: 13px;
        font-weight: 600;
        z-index: 10000000;
        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        opacity: 0;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        pointer-events: none;
      }
      .live-toast.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
      }
      .live-toast-error {
        background: #ef4444;
      }
      .live-toast-success {
        background: #10b981;
      }

      /* Responsive Mobile & Tablet */
      @media (max-width: 991px) {
        #wp-live-editor-bar {
          height: 48px;
          padding: 0 10px;
          gap: 8px;
          overflow-x: auto;
          overflow-y: hidden;
          white-space: nowrap;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        #wp-live-editor-bar::-webkit-scrollbar {
          display: none;
        }
        #wp-live-editor-bar .bar-left,
        #wp-live-editor-bar .bar-right {
          gap: 6px;
          flex-shrink: 0;
        }
        #wp-live-editor-bar .bar-btn {
          padding: 6px 10px;
          font-size: 11.5px;
          gap: 4px;
          white-space: nowrap;
        }
      }

      @media (max-width: 640px) {
        #wp-live-editor-bar {
          height: 46px;
          padding: 0 8px;
        }
        body.has-live-editor {
          padding-top: 46px !important;
        }
        #wp-live-editor-bar .bar-brand span:not(.bar-brand-badge) {
          display: none;
        }
        #wp-live-editor-bar .bar-page-name {
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          padding: 3px 6px;
          font-size: 11px;
        }
        #wp-live-editor-bar #editorSaveStatus {
          display: none;
        }
        #wp-live-editor-bar .bar-btn {
          padding: 5px 8px;
          font-size: 11px;
        }
        #live-editor-restore-btn {
          bottom: 16px;
          right: 16px;
          padding: 8px 14px;
          font-size: 12px;
        }
      }
    `;
  }

  // Gỡ bỏ hoàn toàn Live Editor khi đăng xuất
  function teardownLiveEditor() {
    // Xóa thanh bar
    const bar = document.getElementById('wp-live-editor-bar');
    if (bar) bar.remove();

    // Xóa nút restore
    const restoreBtn = document.getElementById('live-editor-restore-btn');
    if (restoreBtn) restoreBtn.remove();

    // Xóa popover link
    const popover = document.getElementById('live-editor-link-popover');
    if (popover) popover.remove();

    // Xóa style
    const styles = document.getElementById('live-editor-styles');
    if (styles) styles.remove();

    // Tắt contenteditable trên tất cả các thẻ
    setElementsEditable(false);

    // Gỡ class trên body
    document.body.classList.remove('has-live-editor');
    document.body.classList.remove('live-editing-active');

    // Xóa ?edit=true trên URL
    cleanEditUrlParam();
  }

  // Tạo thanh công cụ WordPress Top Admin Bar
  function renderLiveEditorBar() {
    if (document.getElementById('wp-live-editor-bar')) return;

    document.body.classList.add('has-live-editor');

    let langBadge = '🇨🇳 简体中文';
    if (currentPage.startsWith('vi/')) langBadge = '🇻🇳 越南语';
    if (currentPage.startsWith('en/')) langBadge = '🇬🇧 英语';

    const bar = document.createElement('div');
    bar.id = 'wp-live-editor-bar';
    bar.innerHTML = `
      <div class="bar-left">
        <div class="bar-brand">
          <div class="bar-brand-badge">G</div>
          <span>${t.brand}</span>
        </div>
        <span class="bar-page-name">${t.editing}<strong>${currentPage}</strong></span>
        <span style="background: rgba(37,99,235,0.25); color: #93c5fd; padding: 3px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 600;">${t.langBadge}</span>
        <span id="editorSaveStatus" class="bar-status-saved">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
          ${t.ready}
        </span>
      </div>

      <div class="bar-right">
        <button id="btnToggleEdit" class="bar-btn bar-btn-edit active">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          <span id="btnToggleEditText">${t.editModeOn}</span>
        </button>

        <button id="btnPublishPage" class="bar-btn bar-btn-publish">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
          ${t.publishBtn}
        </button>

        <a href="/admin" class="bar-btn bar-btn-cms" title="${t.cmsBtn}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
          ${t.cmsBtn}
        </a>

        <button id="btnBarLogout" class="bar-btn bar-btn-logout" title="${t.logoutBtn}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          ${t.logoutBtn}
        </button>

        <button id="btnCloseBar" class="bar-btn bar-btn-cms" title="${t.hideBtnTitle}" style="padding: 7px 10px; font-size: 14px; font-weight: 700;">✕</button>
      </div>
    `;

    document.body.prepend(bar);

    // Tạo nút restore nhỏ ở góc màn hình khi ẩn
    let restoreBtn = document.getElementById('live-editor-restore-btn');
    if (!restoreBtn) {
      restoreBtn = document.createElement('button');
      restoreBtn.id = 'live-editor-restore-btn';
      restoreBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        ${t.restoreBtn}
      `;
      document.body.appendChild(restoreBtn);

      restoreBtn.addEventListener('click', () => {
        bar.classList.remove('editor-hidden');
        restoreBtn.classList.remove('editor-visible');
        document.body.classList.add('has-live-editor');
        toggleEditMode(true);
      });
    }

    // Bind sự kiện nút trên Bar
    document.getElementById('btnToggleEdit').addEventListener('click', () => toggleEditMode());
    document.getElementById('btnPublishPage').addEventListener('click', publishCurrentPage);
    document.getElementById('btnCloseBar').addEventListener('click', () => {
      bar.classList.add('editor-hidden');
      document.body.classList.remove('has-live-editor');
      restoreBtn.classList.add('editor-visible');
      setElementsEditable(false);
    });

    // Nút đăng xuất ngay trên thanh Live Editor
    document.getElementById('btnBarLogout').addEventListener('click', () => {
      if (confirm(t.logoutConfirm)) {
        localStorage.removeItem('gotone_admin_token');
        localStorage.removeItem('gotone_admin_user');
        teardownLiveEditor();
        alert(t.logoutSuccess);
      }
    });
  }

  // Bật/Tắt chế độ chỉnh sửa
  function toggleEditMode(forceState) {
    if (typeof forceState === 'boolean') {
      isEditing = forceState;
    } else {
      isEditing = !isEditing;
    }

    const btn = document.getElementById('btnToggleEdit');
    const btnText = document.getElementById('btnToggleEditText');

    if (isEditing) {
      if (btn) btn.classList.add('active');
      if (btnText) btnText.textContent = t.editModeOn;
      setElementsEditable(true);
    } else {
      if (btn) btn.classList.remove('active');
      if (btnText) btnText.textContent = t.editModeOff;
      setElementsEditable(false);
    }
  }

  // Gán contenteditable cho các thẻ trên trang
  function setElementsEditable(enable) {
    if (enable) {
      document.body.classList.add('live-editing-active');
    } else {
      document.body.classList.remove('live-editing-active');
    }

    // Các thẻ cho phép sửa văn bản trực tiếp
    const editableSelectors = `
      h1, h2, h3, h4, h5, h6,
      p, span, strong, em, b, i,
      a, button, li, th, td,
      .amount, .lead, .title, .sub-title, .caption,
      .nk-block-text, .nk-block-title, .badge
    `;

    document.querySelectorAll(editableSelectors).forEach(el => {
      // Không gán cho thanh Admin Bar, Popover, Restore Button, Language Nav Dropdown
      if (
        el.closest('#wp-live-editor-bar') ||
        el.closest('#live-editor-link-popover') ||
        el.closest('#live-editor-restore-btn') ||
        el.closest('#gotoneLangNav') ||
        el.closest('.lang-nav-wrap') ||
        el.closest('.lang-nav-mobile') ||
        el.closest('.lang-nav-host-item') ||
        el.closest('#langNavBtn') ||
        el.closest('#langNavDropdown')
      ) return;

      if (enable) {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');

        // Bắt sự kiện gõ chữ
        el.addEventListener('input', markAsUnsaved);

        // Chặn nhảy trang với thẻ A khi đang click sửa text
        if (el.tagName === 'A') {
          el.addEventListener('click', handleLinkClick);
        }
      } else {
        el.removeAttribute('contenteditable');
        el.removeAttribute('spellcheck');
        if (el.tagName === 'A') {
          el.removeEventListener('click', handleLinkClick);
        }
      }
    });
  }

  function markAsUnsaved() {
    isDirty = true;
    const statusEl = document.getElementById('editorSaveStatus');
    if (statusEl) {
      statusEl.className = 'bar-status-unsaved';
      statusEl.innerHTML = `
        <span style="display:inline-block; width:6px; height:6px; background:#f59e0b; border-radius:50%;"></span>
        ${t.unsaved}
      `;
    }
  }

  function handleLinkClick(e) {
    if (!isEditing) return;
    if (this.closest('#gotoneLangNav') || this.closest('.lang-nav-wrap') || this.closest('.lang-nav-mobile') || this.closest('.lang-nav-host-item')) {
      return; // Không chặn các link chuyển đổi ngôn ngữ
    }
    e.preventDefault();
    e.stopPropagation();
    showLinkPopover(this);
  }

  // Popover sửa Link URL
  let currentEditingLink = null;
  function showLinkPopover(linkEl) {
    currentEditingLink = linkEl;
    let popover = document.getElementById('live-editor-link-popover');
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'live-editor-link-popover';
      popover.innerHTML = `
        <span>🔗 Link:</span>
        <input type="text" id="popoverLinkInput" placeholder="https://... 或 page.html">
        <button id="btnSavePopoverLink">OK</button>
        <button id="btnClosePopoverLink" style="background:#475569;">✕</button>
      `;
      document.body.appendChild(popover);

      document.getElementById('btnSavePopoverLink').addEventListener('click', () => {
        if (currentEditingLink) {
          currentEditingLink.href = document.getElementById('popoverLinkInput').value;
          markAsUnsaved();
          popover.style.display = 'none';
        }
      });

      document.getElementById('btnClosePopoverLink').addEventListener('click', () => {
        popover.style.display = 'none';
      });
    }

    const rect = linkEl.getBoundingClientRect();
    popover.style.display = 'flex';
    popover.style.top = `${window.scrollY + rect.bottom + 6}px`;
    popover.style.left = `${window.scrollX + rect.left}px`;
    document.getElementById('popoverLinkInput').value = linkEl.getAttribute('href') || '';
    document.getElementById('popoverLinkInput').focus();
  }

  // Gửi toàn bộ mã HTML đã sửa lên Backend để lưu trực tiếp
  async function publishCurrentPage() {
    const token = getAdminToken();
    if (!token) {
      alert(t.noAuth);
      teardownLiveEditor();
      return;
    }

    const publishBtn = document.getElementById('btnPublishPage');
    const origText = publishBtn.innerHTML;

    try {
      publishBtn.disabled = true;
      publishBtn.innerHTML = `
        <svg style="animation: spin 1s linear infinite;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
        ${t.saving}
      `;

      // Tạo bản sao sạch của document để lưu
      const cloneDoc = document.documentElement.cloneNode(true);

      // Loại bỏ các thành phần động được JS chèn vào DOM (Live Editor Bar, Lang Nav...)
      cloneDoc.querySelectorAll('#wp-live-editor-bar, #live-editor-restore-btn, #live-editor-link-popover, #live-editor-styles, #live-editor-toast, #gotoneLangNav, .lang-nav-wrap, .lang-nav-mobile, li.lang-nav-host-item').forEach(el => el.remove());

      // Loại bỏ contenteditable và class live-editing-active, has-live-editor
      const cloneBody = cloneDoc.querySelector('body');
      if (cloneBody) {
        cloneBody.classList.remove('live-editing-active');
        cloneBody.classList.remove('has-live-editor');
      }

      cloneDoc.querySelectorAll('[contenteditable]').forEach(el => {
        el.removeAttribute('contenteditable');
        el.removeAttribute('spellcheck');
      });

      // Tạo chuỗi HTML đầy đủ
      const fullHtml = '<!DOCTYPE html>\n<html' + (document.documentElement.getAttribute('lang') ? ` lang="${document.documentElement.getAttribute('lang')}"` : '') + '>\n' + cloneDoc.innerHTML + '\n</html>';

      const res = await fetch(`${API_BASE}/api/editor/save-page`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          page: currentPage,
          html: fullHtml
        })
      });

      const data = await res.json();

      if (data && data.success) {
        isDirty = false;
        const statusEl = document.getElementById('editorSaveStatus');
        if (statusEl) {
          statusEl.className = 'bar-status-saved';
          statusEl.innerHTML = `
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            ${t.saved}
          `;
        }
        alert(data.message || t.saveSuccess);
      } else {
        alert(`${t.saveFailed}${(data && data.message) || t.noAuth}`);
        if (res.status === 401) {
          teardownLiveEditor();
        }
      }
    } catch (err) {
      alert(t.netError);
    } finally {
      publishBtn.disabled = false;
      publishBtn.innerHTML = origText;
    }
  }

  // Lắng nghe sự kiện đăng xuất liên Tab (Khi Admin bấm Đăng xuất ở tab khác)
  window.addEventListener('storage', (e) => {
    if (e.key === 'gotone_admin_token' && !e.newValue) {
      teardownLiveEditor();
      alert(t.storageLogout);
    }
  });

  // Khởi chạy Live Editor ngay khi trang sẵn sàng
  function initLiveEditor() {
    injectEditorStyles();
    renderLiveEditorBar();
    setElementsEditable(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLiveEditor);
  } else {
    initLiveEditor();
  }
})();
