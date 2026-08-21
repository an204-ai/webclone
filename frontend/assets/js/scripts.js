!(function (NioApp) {
  "use strict";

  /* Custom Menu (sidebar/header) */
  let nav = {
    classes: {
      main: 'nk-nav',
      item: 'nk-nav-item',
      link: 'nk-nav-link',
      toggle: 'nk-nav-toggle',
      sub: 'nk-nav-sub',
      subparent: 'has-sub',
      active: 'active',
      current: 'current-page'
    },
  };

  NioApp.Dropdown = {
    load: function (elm, subparent) {
      let parent = elm.parentElement;
      if (!parent.classList.contains(subparent)) {
        parent.classList.add(subparent);
      }
    },
    toggle: function (elm, active) {
      let parent = elm.parentElement;
      let nextelm = elm.nextElementSibling;
      let speed = nextelm.children.length > 5 ? 400 + nextelm.children.length * 10 : 400;
      if (!parent.classList.contains(active)) {
        parent.classList.add(active);
        NioApp.SlideDown(nextelm, speed);
      } else {
        parent.classList.remove(active);
        NioApp.SlideUp(nextelm, speed);
      }
    },
    closeSiblings: function (elm, active, subparent, submenu) {
      let parent = elm.parentElement;
      let siblings = parent.parentElement.children;
      Array.from(siblings).forEach(item => {
        if (item !== parent) {
          item.classList.remove(active);
          if (item.classList.contains(subparent)) {
            let subitem = item.querySelectorAll(`.${submenu}`);
            subitem.forEach(child => {
              child.parentElement.classList.remove(active);
              NioApp.SlideUp(child, 400);
            })
          }
        }
      });
    }
  }

  NioApp.Dropdown.header = function (selector) {
    const elm = document.querySelectorAll(selector);
    let active = nav.classes.active;
    let subparent = nav.classes.subparent;
    let submenu = nav.classes.sub;
    let navbarCollapse = NioApp.body.dataset.navbarCollapse ? NioApp.body.dataset.navbarCollapse : NioApp.Break.lg;
    elm.forEach(item => {
      NioApp.Dropdown.load(item, subparent);
      item.addEventListener("click", function (e) {
        e.preventDefault();
        if (NioApp.Win.width < eval(`NioApp.Break.${navbarCollapse}`)) {
          NioApp.Dropdown.toggle(item, active);
          NioApp.Dropdown.closeSiblings(item, active, subparent, submenu);
        }
      });
    })
  }

  /* Custom NavBar */
  let navbar = {
    classes: {
      base: 'nk-navbar',
      toggle: 'navbar-toggle',
      toggleActive: 'active',
      active: 'navbar-active',
      overlay: 'navbar-overlay',
      body: 'navbar-shown',
    },
    break: {
      main: NioApp.body.dataset.navbarCollapse ? eval(`NioApp.Break.${NioApp.body.dataset.navbarCollapse}`) : NioApp.Break.lg,
    }
  };

  NioApp.Navbar = {
    show: function (toggle, target) {
      toggle.forEach(toggleItem => {
        toggleItem.classList.add(navbar.classes.toggleActive);
      })
      target.classList.add(navbar.classes.active);
      NioApp.body.classList.add(navbar.classes.body);
      let overalyTemplate = `<div class='${navbar.classes.overlay}'></div>`
      target.insertAdjacentHTML('beforebegin', overalyTemplate);
    },
    hide: function (toggle, target) {
      toggle.forEach(toggleItem => {
        toggleItem.classList.remove(navbar.classes.toggleActive);
      })
      target.classList.remove(navbar.classes.active);
      NioApp.body.classList.remove(navbar.classes.body);
      let overlay = document.querySelector(`.${navbar.classes.overlay}`);
      setTimeout(() => {
        overlay && overlay.remove();
      }, 400);
    },
    mobile: function (target) {
      if (navbar.break.main < NioApp.Win.width) {
        target.classList.remove('navbar-mobile');
      } else {
        setTimeout(() => {
          target.classList.add('navbar-mobile');
        }, 500);
      }
    },
    sticky: function (target) {
      let elem = document.querySelectorAll(target);
      if (elem.length > 0) {
        elem.forEach(item => {
          let _item_offset = item.offsetTop;
          window.addEventListener("scroll", function () {
            if (window.scrollY > _item_offset) {
              item.classList.add('has-fixed');
            } else {
              item.classList.remove('has-fixed');
            }
          });
        });
      }
    }
  }

  NioApp.Navbar.init = function () {
    let targetSl = document.querySelector(`.${navbar.classes.base}`);
    let toggleSl = document.querySelectorAll(`.${navbar.classes.toggle}`);
    toggleSl.forEach(item => {
      NioApp.Navbar.mobile(targetSl);
      item.addEventListener("click", function (e) {
        e.preventDefault();
        if (navbar.break.main > NioApp.Win.width) {
          if (!targetSl.classList.contains(navbar.classes.active)) {
            NioApp.Navbar.show(toggleSl, targetSl);
          } else {
            NioApp.Navbar.hide(toggleSl, targetSl);
          }
        }
      });

      window.addEventListener("resize", function (e) {
        if (navbar.break.main < NioApp.Win.width) {
          NioApp.Navbar.hide(toggleSl, targetSl);
        }
        NioApp.Navbar.mobile(targetSl);
      });

      document.addEventListener("mouseup", function (e) {
        if (e.target.closest(`.${navbar.classes.base}`) === null) {
          NioApp.Navbar.hide(toggleSl, targetSl);
        }
      });
    })

    // Vô hiệu hóa sticky fixed header để header không trôi theo che nội dung
    // NioApp.Navbar.sticky('.nk-header .nk-header-main');
  }


  /* Add some class to current link */
  NioApp.CurrentLink = function (selector, parent, submenu, base, active, intoView) {
    let elm = document.querySelectorAll(selector);
    let currentURL = document.location.href,
      removeHash = currentURL.substring(0, (currentURL.indexOf("#") == -1) ? currentURL.length : currentURL.indexOf("#")),
      removeQuery = removeHash.substring(0, (removeHash.indexOf("?") == -1) ? removeHash.length : removeHash.indexOf("?")),
      fileName = removeQuery;

    elm.forEach(function (item) {
      var selfLink = item.getAttribute('href');
      if (fileName.match(selfLink)) {
        let parents = NioApp.getParents(item, `.${base}`, parent);
        parents.forEach(parentElemets => {
          parentElemets.classList.add(...active);
          let subItem = parentElemets.querySelector(`.${submenu}`);
          subItem !== null && (subItem.style.display = "block")
        })
        intoView && item.scrollIntoView({ block: "end" })
      } else {
        item.parentElement.classList.remove(...active);
      }
    })
  }


  /* Swiper slider */
  NioApp.Addons.swiperCarousel = function (selector) {
    let elem = document.querySelectorAll(selector);
    if (elem.length > 0) {
      elem.forEach(item => {
        let $this = item;
        let _breakpoints = $this.dataset.breakpoints ? JSON.parse($this.dataset.breakpoints) : null;
        let _autoplay = $this.dataset.autoplay ? JSON.parse($this.dataset.autoplay) : false;
        let _loop = $this.dataset.loop ? JSON.parse($this.dataset.loop) : false;
        let _centeredSlides = $this.dataset.centeredslides ? JSON.parse($this.dataset.centeredslides) : false;
        let _slidesPerView = $this.dataset.slidesperview ? $this.dataset.slidesperview : '';
        let _speed = $this.dataset.speed ? parseInt($this.dataset.speed) : 900;
        let _spaceBetween = $this.dataset.spaceBetween ? parseInt($this.dataset.spaceBetween) : 0;
        let _effect = $this.dataset.effect ? $this.dataset.effect : 'slide';
        const swiper = new Swiper($this, {
          // Optional parameters
          centeredSlides: _centeredSlides,
          slidesPerView: _slidesPerView,
          loop: _loop,
          speed: _speed,
          autoplay: _autoplay,
          spaceBetween: _spaceBetween,
          effect: _effect,
          // Pagination
          pagination: {
            el: $this.querySelectorAll(".swiper-pagination")[0],
            type: 'bullets',
            clickable: true,
          },
          // Navigation
          navigation: {
            prevEl: $this.querySelectorAll(".swiper-button-prev")[0],
            nextEl: $this.querySelectorAll(".swiper-button-next")[0],
            clickable: true,
          },
          breakpoints: _breakpoints,
        });

      });
    }
  }

  /* Swiper Slider */
  NioApp.Addons.parallax = function (selector) {
    let elem = document.querySelectorAll(selector);
    if (elem.length > 0) {
      elem.forEach(item => {
        let _background = item.dataset.background ? !(JSON.parse(item.dataset.background)) : true;
        let _delay = item.dataset.delay ? parseInt(item.dataset.delay) : 0;
        let _scale = item.dataset.scale ? parseFloat(item.dataset.scale) : 1.4;
        let _orientation = item.dataset.orientation ? item.dataset.orientation : 'down';
        let _transition = item.dataset.transition ? item.dataset.transition : 'cubic-bezier(0,0,0,1)';
        new simpleParallax(item, {
          delay: _delay,
          orientation: _orientation,
          scale: _scale,
          overflow: _background,
          transition: _transition
        });
      });
    }
  }

  /* Aos - Animation */
  NioApp.Addons.aos = function () {
    AOS.init({
      disable: false,
      startEvent: 'DOMContentLoaded',
      initClassName: 'aos-init',
      animatedClassName: 'aos-animate',
      useClassNames: false,
      disableMutationObserver: false,
      debounceDelay: 50,
      throttleDelay: 60,
      offset: 180,
      delay: 0,
      duration: 900,
      easing: 'ease',
      once: true,
      mirror: false,
      anchorPlacement: 'top-bottom'
    });
  }


  /* Pricing table */
  NioApp.Custom.priceToggle = function (toggleSelector, targetSelector) {
    let toggleElem = document.querySelectorAll(toggleSelector);
    let parentElem = document.querySelectorAll(targetSelector);

    if (toggleElem) {
      toggleElem.forEach(elem => {
        elem.addEventListener('click', function () {
          parentElem.forEach(item => {
            item.classList.toggle('is-active');
          })
        })
      })
    }
  }


  /* Character Counter for Text Areas */
  NioApp.Custom.characterCounter = function (textareaSelector, countCelector, countMaxCelector, submitBtnSelector) {
    let textareaElem = document.getElementById(textareaSelector);
    let countElem = document.getElementById(countCelector);
    let countMaxElem = document.getElementById(countMaxCelector);
    let submitBtn = document.getElementById(submitBtnSelector);

    let maxNumOfChars;
    if (countMaxElem !== null) {
      maxNumOfChars = countMaxElem.dataset.charMax;
      countMaxElem.innerHTML = maxNumOfChars;
    }

    let minNumOfChars = 0;

    const countCharacter = () => {
      let numOfEnteredChars = textareaElem.value.length;
      let counter = minNumOfChars + numOfEnteredChars;
      countElem.textContent = counter;
      submitBtn.disabled = false;

      if (counter > maxNumOfChars) {
        countElem.style.color = "red";
        submitBtn.disabled = true;
      } else if (counter > 240) {
        countElem.style.color = "orange";
      } else if (counter == minNumOfChars) {
        countElem.style.color = "#8094ae";
      } else {
        countElem.style.color = "#2a3962";
      }
    }

    if (textareaElem !== null) {
      textareaElem.addEventListener("input", countCharacter);
    }
  }


  /* Show hide password */
  NioApp.Custom.showHidePassword = function (selector) {
    let elem = document.querySelectorAll(selector);
    if (elem) {
      elem.forEach(item => {
        item.addEventListener("click", function (e) {
          e.preventDefault();
          let target = document.getElementById(item.getAttribute("href"));

          if (target.type == "password") {
            target.type = "text";
            item.classList.add("is-shown");
          } else {
            target.type = "password";
            item.classList.remove("is-shown");
          }
        });

      });
    }
  }


  /* Back To Top Button */
  NioApp.Custom.backToTop = function (selector) {
    let elem = document.querySelector(selector)
    window.addEventListener("scroll", () => {
      if (window.scrollY > 60) {
        elem.classList.add("active")
      } else {
        elem.classList.remove("active")
      }
    })
  }



  /* Pristinejs - Form Validation */
  NioApp.Addons.pristine = function (elem, live) {

    let pristine = new Pristine(elem, {
      classTo: 'form-control-wrap',
      errorClass: 'nk-error',
      successClass: 'nk-sucess',
      errorTextParent: 'form-control-wrap',
      errorTextTag: 'span',
      errorTextClass: 'nk-message nk-message-error'
    }, live);

    return pristine;
  }


  /* Scroll Carousel Wbesite */
  NioApp.Addons.scrollTexts = function (selector, margin = 12, dir = 'ltr') {
    if (document.querySelector(selector)) {
      return new ScrollCarousel(selector, {
        speed: 8,
        margin: margin,
        smartSpeed: true,
        autoplay: true,
        direction: dir,
      });
    }
  }


  /* Bootstrap Toast */

  NioApp.Addons.toast = function (varient, msg) {
    let varientType = varient === 'success' ? ' nk-toast-success'
      : varient === 'warning' ? ' nk-toast-warning'
        : varient === 'error' ? ' nk-toast-error'
          : '';

    let varientIcon = varient === 'success' ? 'check'
      : varient === 'error' ? 'alert-circle-fill'
        : varient === 'warning' ? 'alert-fill'
          : 'info-i';
    let varientText = varient === 'success' ? 'Success'
      : varient === 'error' ? 'Error'
        : varient === 'warning' ? 'Warning'
          : 'info-i';


    let toastContainer =
      `
    <div class="nk-toast ${varientType} toast show animate animate-slide-right animate-duration-12 position-fixed m-3 border-0" role="alert" aria-live="assertive" aria-atomic="true" id="toastContainer" >
      <div>
        <span class="nk-toast-icon">
          <em class="icon ni ni-${varientIcon}"></em>
        </span>
      </div>
      <div class="nk-toast-info">
        <h6 class="m-0">
          ${varientText}
        </h6>
        <p>${msg}
      </div>
        <button type="button" class="nk-toast-btn" data-bs-dismiss="toast" aria-label="Close">
          <em class="icon ni ni-cross"></em>
        </button>
      </div>
    `;

    NioApp.body.insertAdjacentHTML('beforeend', toastContainer);

    setTimeout(() => document.getElementById('toastContainer').remove(), 6000)
  }



  /* Form Submission */
  NioApp.Custom.submitForm = function (selector) {
    let elm = document.querySelectorAll(selector);
    if (elm) {
      elm.forEach(item => {
        let formValidate = NioApp.Addons.pristine(item, false)
        item.addEventListener('submit', function (e) {
          e.preventDefault();
          let valid = formValidate.validate();

          if (valid) {
            let data = new FormData(item);
            const payload = {
              full_name: data.get('user-name') || data.get('name') || '',
              email: data.get('user-email') || data.get('email') || '',
              phone: data.get('user-phone') || data.get('phone') || '',
              telegram: data.get('user-telegram') || data.get('telegram') || '',
              company: data.get('user-company') || data.get('company') || '',
              service_interest: data.get('services') || data.get('service') || 'SMS Toàn Cầu',
              target_country: data.get('country') || 'Toàn cầu',
              monthly_volume: data.get('volume') || 'Tùy chọn',
              message: data.get('user-message') || data.get('message') || ''
            };

            const submitBtn = item.querySelector('button[type="submit"]') || item.querySelector('#submit-btn');
            const origBtnText = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
              submitBtn.disabled = true;
              submitBtn.textContent = 'Đang gửi...';
            }

            fetch('/api/contacts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(res => {
              if (res && res.success) {
                NioApp.Addons.toast("success", res.message || "Gửi yêu cầu thành công!");
                item.reset();
              } else {
                NioApp.Addons.toast("error", (res && res.message) || "Có lỗi xảy ra, vui lòng thử lại.");
              }
            })
            .catch(() => {
              NioApp.Addons.toast("error", "Lỗi kết nối máy chủ.");
            })
            .finally(() => {
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = origBtnText;
              }
            });
          }
        });
      })
    }
  }

  /* Bootstrap Tooltip */
  NioApp.Custom.tooltip = function (selector) {
    const tooltipTriggerList = document.querySelectorAll(selector)
    const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl))
  }

  /* Get Current Year  */
  NioApp.Custom.currentYear = function (selector) {
    let year = document.querySelector(selector);
    year.textContent = new Date().getFullYear();
  }


  /* Preloader */
  NioApp.Custom.preLoader = function (selector) {

    let preloaderElement = document.querySelector(selector);

    if (preloaderElement) {
      preloaderElement.classList.add('hide');
    }

  };


  /* Custom Scripts init */
  NioApp.Custom.init = function () {
    NioApp.Custom.preLoader('.preloader');
    NioApp.Navbar.init();
    NioApp.Addons.aos();
    NioApp.Addons.swiperCarousel('.swiper-init');
    NioApp.Addons.parallax('.parallax-init');
    NioApp.Dropdown.header(`.${nav.classes.toggle} `);
    NioApp.Custom.backToTop('.scroll-top');
    NioApp.Custom.priceToggle('.price-toggle-input', '.nk-pricing');
    NioApp.Custom.characterCounter("textarea-box", "char-count", "char-max", "submit-btn");
    NioApp.Custom.showHidePassword(".password-toggle");
    NioApp.Custom.submitForm('.form-submit-init');
    NioApp.Custom.currentYear('#currentYear');
    NioApp.Addons.scrollTexts('.texts-animation-coaching', 12);
    NioApp.Addons.scrollTexts('.texts-animation-scroll', 28);
    NioApp.Addons.scrollTexts('.texts-animation-scroll-left', 28);
    NioApp.Addons.scrollTexts('.texts-animation-scroll-right', 28, 'rtl');
  }

  // Initial by default
  /////////////////////////////
  NioApp.init = function () {
    NioApp.winLoad(NioApp.Custom.init);
  }

  NioApp.init();
  return NioApp;
})(NioApp);

if (typeof $crisp !== 'undefined' && Array.isArray($crisp)) {
  $crisp.push(['do', 'chat:open']);
}