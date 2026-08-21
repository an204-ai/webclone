/**
 * GoTone SMS - Client Form & Interaction Handler
 */

(function () {
  const API_BASE = window.location.origin;

  // Xử lý Gửi Form Liên Hệ trên trang contact-us.html và toàn website
  function initContactFormHandler() {
    const contactForms = document.querySelectorAll('form.form-submit-init, form[action*="contact"], #contactForm, .contact-form');

    contactForms.forEach(form => {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        e.stopPropagation();

        const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('button');
        const origBtnText = submitBtn ? submitBtn.innerHTML : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = '提交中... / Đang gửi...';
        }

        const nameInput = form.querySelector('input[name="user-name"], input[name="name"], input[name="full_name"]');
        const emailInput = form.querySelector('input[name="user-email"], input[name="email"], input[type="email"]');
        const phoneInput = form.querySelector('input[name="user-phone"], input[name="phone"], input[name="tel"]');
        const telegramInput = form.querySelector('input[name="user-telegram"], input[name="telegram"]');
        const companyInput = form.querySelector('input[name="user-company"], input[name="company"]');
        const serviceInput = form.querySelector('select[name="services"], select[name="service"], select[name="user-service"]');
        const msgInput = form.querySelector('textarea[name="user-message"], textarea[name="message"], textarea');

        const payload = {
          full_name: (nameInput ? nameInput.value : '') || '客户咨询',
          email: emailInput ? emailInput.value : '',
          phone: phoneInput ? phoneInput.value : '',
          telegram: telegramInput ? telegramInput.value : '',
          company: companyInput ? companyInput.value : '',
          service_interest: (serviceInput ? serviceInput.value : '') || '国内/国际短信',
          target_country: 'Toàn cầu',
          monthly_volume: 'Tùy chọn',
          message: msgInput ? msgInput.value : ''
        };

        if (!payload.full_name || (!payload.email && !payload.phone && !payload.telegram)) {
          alert('请至少提供您的联系方式（电话、Telegram 或 邮箱）！\nVui lòng cung cấp ít nhất 1 phương thức liên lạc.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origBtnText;
          }
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/api/contacts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          const data = await res.json();
          if (data && data.success) {
            alert(data.message || '感谢您的咨询！我们的商务经理将在15分钟内与您取得联系。\nGửi yêu cầu thành công!');
            form.reset();
          } else {
            alert((data && data.message) || '提交失败，请稍后重试。');
          }
        } catch (err) {
          alert('网络连接错误，请稍后重试。\nKhông thể kết nối tới máy chủ.');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origBtnText;
          }
        }
      });
    });
  }

  // Tự động kích hoạt khi DOM tải xong
  document.addEventListener('DOMContentLoaded', () => {
    initContactFormHandler();
  });
})();
