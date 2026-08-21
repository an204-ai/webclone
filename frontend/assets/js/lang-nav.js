/**
 * GoTone SMS - Language Switcher Navigation Component
 * Directly links between / (zh), /vi/ (Vietnamese), and /en/ (English)
 */

(function () {
  'use strict';

  const FLAGS = {
    vi: `<svg class="lang-flag-svg" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#da251d"/><polygon points="15,4 16.85,9.7 22.84,9.7 18,13.22 19.85,18.92 15,15.4 10.15,18.92 12,13.22 7.16,9.7 13.15,9.7" fill="#ff0"/></svg>`,
    zh: `<svg class="lang-flag-svg" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#de2910"/><polygon points="5,2 5.9,4.8 8.9,4.8 6.5,6.5 7.4,9.3 5,7.6 2.6,9.3 3.5,6.5 1.1,4.8 4.1,4.8" fill="#ffde00"/><polygon points="10,2 10.3,2.9 11.2,2.9 10.5,3.4 10.8,4.3 10,3.8 9.2,4.3 9.5,3.4 8.8,2.9 9.7,2.9" fill="#ffde00"/><polygon points="12,4 12.3,4.9 13.2,4.9 12.5,5.4 12.8,6.3 12,5.8 11.2,6.3 11.5,5.4 10.8,4.9 11.7,4.9" fill="#ffde00"/><polygon points="12,7 12.3,7.9 13.2,7.9 12.5,8.4 12.8,9.3 12,8.8 11.2,9.3 11.5,8.4 10.8,7.9 11.7,7.9" fill="#ffde00"/><polygon points="10,9 10.3,9.9 11.2,9.9 10.5,10.4 10.8,11.3 10,10.8 9.2,11.3 9.5,10.4 8.8,9.9 9.7,9.9" fill="#ffde00"/></svg>`,
    en: `<svg class="lang-flag-svg" viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>`
  };

  const ICONS = {
    chevron: `<svg class="lang-chevron-svg" viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>`,
    check: `<svg class="lang-check-svg" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    globe: `<svg class="lang-mobile-globe" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`
  };

  const LANGUAGES = {
    'vi': { code: 'vi', name: 'Tiếng Việt', shortName: 'Tiếng Việt', flag: FLAGS.vi, prefix: '/vi/' },
    'zh': { code: 'zh', name: '中文 (简体)', shortName: '中文', flag: FLAGS.zh, prefix: '/' },
    'en': { code: 'en', name: 'English', shortName: 'English', flag: FLAGS.en, prefix: '/en/' }
  };

  // Detect current language & relative page path
  function getPageInfo() {
    let pathname = window.location.pathname || '/';
    let currentLang = 'zh';

    if (pathname.startsWith('/vi/') || pathname === '/vi') {
      currentLang = 'vi';
      pathname = pathname.replace(/^\/vi\/?/, '');
    } else if (pathname.startsWith('/en/') || pathname === '/en') {
      currentLang = 'en';
      pathname = pathname.replace(/^\/en\/?/, '');
    } else {
      pathname = pathname.replace(/^\//, '');
    }

    if (!pathname || pathname === '' || pathname === '/') {
      pathname = 'index.html';
    }

    return { currentLang, pageName: pathname };
  }

  function getLanguageUrl(langKey, pageName) {
    const lang = LANGUAGES[langKey];
    if (!lang) return '/';
    if (langKey === 'zh') {
      return '/' + pageName;
    }
    return lang.prefix + pageName;
  }

  function initLangNav() {
    // Xóa bỏ tất cả instance cũ (nếu có tồn tại từ trước hoặc do lưu nhầm vào file)
    document.querySelectorAll('#gotoneLangNav, .lang-nav-wrap, .lang-nav-mobile, li.lang-nav-host-item').forEach(el => el.remove());

    const { currentLang, pageName } = getPageInfo();
    const currentLangData = LANGUAGES[currentLang] || LANGUAGES['zh'];

    // 1. Create Desktop Language Dropdown
    const desktopWrap = document.createElement('div');
    desktopWrap.className = 'lang-nav-wrap';
    desktopWrap.id = 'gotoneLangNav';

    desktopWrap.innerHTML = `
      <button type="button" class="lang-nav-btn" id="langNavBtn" aria-label="Select Language" aria-expanded="false">
        <span>${currentLangData.flag}</span>
        <span class="lang-label">${currentLangData.shortName}</span>
        ${ICONS.chevron}
      </button>
      <ul class="lang-nav-dropdown" id="langNavDropdown">
        ${Object.keys(LANGUAGES).map(key => {
          const item = LANGUAGES[key];
          const isSelected = key === currentLang ? 'is-selected' : '';
          const targetUrl = getLanguageUrl(key, pageName);
          return `
            <li>
              <a href="${targetUrl}" class="lang-nav-item ${isSelected}" data-lang="${key}">
                <div class="lang-nav-left">
                  ${item.flag}
                  <span class="lang-nav-name">${item.name}</span>
                </div>
                ${ICONS.check}
              </a>
            </li>
          `;
        }).join('')}
      </ul>
    `;

    // Dropdown toggle
    const btn = desktopWrap.querySelector('#langNavBtn');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = desktopWrap.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    document.addEventListener('click', (e) => {
      if (!desktopWrap.contains(e.target)) {
        desktopWrap.classList.remove('is-open');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });

    // Mount Desktop into header
    const headerActionList = document.querySelector('.nk-header-action .nk-btn-group');
    if (headerActionList) {
      const li = document.createElement('li');
      li.className = 'd-none d-sm-inline-block lang-nav-host-item';
      li.appendChild(desktopWrap);
      headerActionList.insertBefore(li, headerActionList.firstChild);
    } else {
      const headerWrap = document.querySelector('.nk-header-wrap');
      if (headerWrap) headerWrap.appendChild(desktopWrap);
    }

    // 2. Create Mobile Drawer Switcher
    const mobileWrap = document.createElement('div');
    mobileWrap.className = 'lang-nav-mobile';
    mobileWrap.innerHTML = `
      <div class="lang-mobile-heading">
        ${ICONS.globe}
        <span>Ngôn ngữ / 语言 / Language</span>
      </div>
      <div class="lang-mobile-grid">
        ${Object.keys(LANGUAGES).map(key => {
          const item = LANGUAGES[key];
          const isSelected = key === currentLang ? 'is-selected' : '';
          const targetUrl = getLanguageUrl(key, pageName);
          return `
            <a href="${targetUrl}" class="lang-mobile-link ${isSelected}" data-lang="${key}">
              ${item.flag}
              <span>${item.shortName}</span>
            </a>
          `;
        }).join('')}
      </div>
    `;

    const mobileContainer = document.querySelector('.nk-navbar-btn');
    if (mobileContainer) {
      mobileContainer.insertBefore(mobileWrap, mobileContainer.firstChild);
    } else {
      const nav = document.querySelector('.nk-navbar > div') || document.querySelector('.nk-navbar');
      if (nav) nav.appendChild(mobileWrap);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangNav);
  } else {
    initLangNav();
  }
})();
