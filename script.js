/* ==========================================================================
   acxcdkgj · 个人主页脚本（原生 JavaScript，无依赖）
   功能：主题切换 / 移动端菜单 / 页头状态 / 滚动高亮 / 滚动显现 /
         终端打字机 / 截图切换与灯箱 / 数字滚动 / 页脚年份 / 留言表单
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ---------- 1. 主题切换 ---------- */
  var themeToggle = $('#theme-toggle');
  var themeMeta = doc.querySelector('meta[name="theme-color"]');
  var THEME_COLORS = { light: '#f5f2ec', dark: '#0f0d15' };

  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', THEME_COLORS[theme]);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
      themeToggle.setAttribute('title', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    }
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (e) {}
    }
  }

  applyTheme(getTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  // 用户没有手动选过主题时，跟随系统设置变化
  if (window.matchMedia) {
    var colorQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) {}
      if (saved !== 'light' && saved !== 'dark') applyTheme(e.matches ? 'dark' : 'light', false);
    };
    if (colorQuery.addEventListener) colorQuery.addEventListener('change', onSystemChange);
    else if (colorQuery.addListener) colorQuery.addListener(onSystemChange);
  }

  /* ---------- 2. 移动端菜单 ---------- */
  var menuToggle = $('#menu-toggle');
  var siteNav = $('#site-nav');

  function setMenu(open) {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    doc.body.classList.toggle('menu-open', open);
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      setMenu(!siteNav.classList.contains('is-open'));
    });
    $$('a', siteNav).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) setMenu(false);
    });
  }

  /* ---------- 3. 页头滚动状态 + 顶部阅读进度条 ---------- */
  var header = $('#site-header');
  var scrollProgress = $('.scroll-progress');
  var ticking = false;

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (scrollProgress) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      scrollProgress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  window.addEventListener('resize', updateHeader);
  updateHeader();

  /* ---------- 4. 滚动高亮当前导航 ---------- */
  var navLinks = $$('.nav-link[data-nav]');
  var sections = navLinks.map(function (link) {
    return doc.getElementById(link.getAttribute('data-nav'));
  }).filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute('data-nav') === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      // 取当前视口里最靠上的被观察分区
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) { setActive(sections[i].id); return; }
      }
      // 都不在视口内：滑到底部时高亮最后一个，否则清空
      var atBottom = window.innerHeight + window.scrollY >= doc.body.offsetHeight - 4;
      if (atBottom) setActive(sections[sections.length - 1].id);
      else if (window.scrollY < window.innerHeight * 0.5) setActive('');
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 4b. 文档页目录高亮 ---------- */
  var tocLinks = $$('.toc-link[data-toc]');
  var tocSections = [];
  var tocSeen = {};
  tocLinks.forEach(function (link) {
    var id = link.getAttribute('data-toc');
    if (tocSeen[id]) return;
    var sec = doc.getElementById(id);
    if (sec) { tocSeen[id] = true; tocSections.push(sec); }
  });

  function setTocActive(id) {
    tocLinks.forEach(function (link) {
      var on = link.getAttribute('data-toc') === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  if (tocLinks.length) {
    if (tocSections.length) setTocActive(tocSections[0].id);

    if ('IntersectionObserver' in window && tocSections.length) {
      var tocVisible = {};
      var tocSpy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          tocVisible[entry.target.id] = entry.isIntersecting;
        });
        for (var i = 0; i < tocSections.length; i++) {
          if (tocVisible[tocSections[i].id]) { setTocActive(tocSections[i].id); return; }
        }
        // 都不在视口带内：滑到底部时高亮最后一节，其余情况保持原状
        var atBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
        if (atBottom) setTocActive(tocSections[tocSections.length - 1].id);
      }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });
      tocSections.forEach(function (s) { tocSpy.observe(s); });
    }

    // 移动端折叠目录：点击条目后自动收起，避免占着正文位置
    $$('.toc-mobile .toc-link').forEach(function (link) {
      link.addEventListener('click', function () {
        var box = link.closest && link.closest('details');
        if (box) box.open = false;
      });
    });
  }

  /* ---------- 4c. 表格容器可聚焦滚动 ---------- */
  $$('.doc-table-wrap').forEach(function (wrap) {
    var cap = $('caption', wrap);
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('aria-label', cap ? cap.textContent.trim() : '数据表格');
  });

  /* ---------- 5. 滚动显现 ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Math.min(i * 70, 210);
        window.setTimeout(function () { el.classList.add('is-in'); }, delay);
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 6. 终端打字机 ---------- */
  var terminalBody = $('#terminal-body');
  if (terminalBody) {
    var lines = $$('.t-line', terminalBody);
    var typedLines = lines.filter(function (l) { return l.hasAttribute('data-type'); });

    var runTypewriter = function () {
      // 先把输出行的文字记下来，并清空
      typedLines.forEach(function (line) {
        line.setAttribute('data-text', line.textContent);
        line.textContent = '';
      });

      var index = 0;
      var typeLine = function (line, done) {
        var text = line.getAttribute('data-text') || '';
        var i = 0;
        line.classList.add('is-typing');
        var timer = window.setInterval(function () {
          i += 1;
          line.textContent = text.slice(0, i);
          if (i >= text.length) {
            window.clearInterval(timer);
            line.classList.remove('is-typing');
            done();
          }
        }, 26);
        if (text.length === 0) { window.clearInterval(timer); line.classList.remove('is-typing'); done(); }
      };

      var next = function () {
        if (index >= lines.length) return;
        var line = lines[index];
        index += 1;
        line.classList.remove('is-queued');
        line.classList.add('is-shown');
        if (line.hasAttribute('data-type')) {
          window.setTimeout(function () { typeLine(line, function () { window.setTimeout(next, 140); }); }, 120);
        } else {
          window.setTimeout(next, 360);
        }
      };
      next();
    };

    var startWhenVisible = function () {
      // 打字前先藏起所有行，避免闪烁
      lines.forEach(function (line) { line.classList.add('is-queued'); });

      var run = function () { runTypewriter(); };

      if ('IntersectionObserver' in window) {
        var starter = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { obs.disconnect(); window.setTimeout(run, 450); }
          });
        }, { threshold: 0.25 });
        starter.observe(terminalBody);
      } else {
        run();
      }
    };

    if (!reduceMotion) startWhenVisible();
  }

  /* ---------- 7. 首页数字滚动 ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var duration = 900;
    var start = null;
    var step = function (ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  var countEls = $$('.stat-num[data-count]');
  if (countEls.length && !reduceMotion) {
    countEls.forEach(function (el) { el.textContent = '0'; });
    if ('IntersectionObserver' in window) {
      var counter = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countUp(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      countEls.forEach(function (el) { counter.observe(el); });
    } else {
      countEls.forEach(countUp);
    }
  }

  /* ---------- 8. 项目截图切换与灯箱 ---------- */
  var shotMain = $('#shot-main');
  var shotCaption = $('#shot-caption');
  var shotOpen = $('#shot-open');
  var lightbox = $('#lightbox');
  var lightboxImg = $('#lightbox-img');
  var lightboxCaption = $('#lightbox-caption');
  var lightboxClose = $('#lightbox-close');

  function showShot(src, alt, caption, thumb) {
    if (!shotMain) return;
    shotMain.classList.add('is-swapping');
    var loader = new Image();
    loader.onload = function () {
      shotMain.src = src;
      if (alt) shotMain.alt = alt;
      if (shotCaption) shotCaption.textContent = caption || '';
      shotMain.classList.remove('is-swapping');
    };
    loader.onerror = function () {
      shotMain.src = src;
      if (alt) shotMain.alt = alt;
      if (shotCaption) shotCaption.textContent = caption || '';
      shotMain.classList.remove('is-swapping');
    };
    loader.src = src;

    if (thumb) {
      $$('.thumb').forEach(function (t) {
        var on = t === thumb;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  $$('.thumb').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      showShot(
        thumb.getAttribute('data-src'),
        thumb.getAttribute('data-alt'),
        thumb.getAttribute('data-caption'),
        thumb
      );
    });
  });

  function openLightbox() {
    if (!lightbox || !shotMain) return;
    if (typeof lightbox.showModal !== 'function') {
      window.open(shotMain.currentSrc || shotMain.src, '_blank', 'noopener');
      return;
    }
    lightboxImg.src = shotMain.currentSrc || shotMain.src;
    lightboxImg.alt = shotMain.alt;
    lightboxCaption.textContent = shotCaption ? shotCaption.textContent : '';
    lightbox.showModal();
    doc.body.classList.add('menu-open');
  }
  function closeLightbox() {
    if (lightbox && lightbox.open) lightbox.close();
  }

  if (shotOpen) shotOpen.addEventListener('click', openLightbox);
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      // 点到对话框外部（::backdrop）时关闭
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', function () {
      doc.body.classList.remove('menu-open');
      if (shotOpen) shotOpen.focus();
    });
  }

  /* ---------- 9. 首页终端轻微视差（仅精确指针 + 允许动效时） ---------- */
  var hero = $('.hero');
  var heroVisual = $('.hero-visual');
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (hero && heroVisual && finePointer && !reduceMotion) {
    var rafId = null;
    var tx = 0, ty = 0;
    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / rect.width - 0.5;   // -0.5 ~ 0.5
      var relY = (e.clientY - rect.top) / rect.height - 0.5;
      tx = relX * -10;
      ty = relY * -8;
      if (!rafId) {
        rafId = window.requestAnimationFrame(function () {
          heroVisual.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
          rafId = null;
        });
      }
    });
    hero.addEventListener('pointerleave', function () {
      heroVisual.style.transform = '';
    });
  }

  /* ---------- 10. 页脚年份 + 新年主题年份 ---------- */
  var yearNow = String(new Date().getFullYear());
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = yearNow;
  if (root.getAttribute('data-season') === 'newyear') {
    // 除夕只换祝福语；元旦带上年份
    var isEve = root.getAttribute('data-season-mode') === 'eve';
    var greetingEmoji = $('[data-newyear-emoji]');
    var greetingText = $('[data-newyear-text]');
    if (greetingEmoji) greetingEmoji.textContent = isEve ? '🧧' : '🎉';
    if (greetingText) greetingText.textContent = isEve ? '除夕快乐' : yearNow + ' 新年快乐';
  }

  /* ---------- 11. 联系表单（Web3Forms，邮箱等配置见 README） ---------- */
  var contactForm = $('#contact-form');
  if (contactForm) {
    var contactKeyInput = contactForm.querySelector('input[name="access_key"]');
    var contactKey = contactKeyInput ? contactKeyInput.value.trim() : '';
    var contactStatus = $('#contact-status');
    var contactSubmit = contactForm.querySelector('button[type="submit"]');

    // 只有填入了有效的 Access Key 才显示表单，否则保持隐藏（只留邮件链接）
    var KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (KEY_RE.test(contactKey)) {
      contactForm.hidden = false;
      contactForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (contactForm.classList.contains('is-sending')) return;

        var payload = {};
        $$('input, textarea', contactForm).forEach(function (field) {
          if (!field.name) return;
          payload[field.name] = field.type === 'checkbox' ? (field.checked ? 'on' : '') : field.value;
        });

        contactForm.classList.add('is-sending');
        if (contactSubmit) contactSubmit.disabled = true;
        if (contactStatus) {
          contactStatus.className = 'contact-status';
          contactStatus.textContent = '';
        }

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok || !data.success) throw new Error(data.message || 'submit failed');
            return data;
          });
        }).then(function () {
          contactForm.reset();
          if (contactStatus) {
            contactStatus.className = 'contact-status is-ok';
            contactStatus.textContent = '留言已发送，谢谢你！';
          }
        }).catch(function () {
          if (contactStatus) {
            contactStatus.className = 'contact-status is-err';
            contactStatus.textContent = '发送失败了，可以稍后再试，或者直接发封邮件给我。';
          }
        }).then(function () {
          contactForm.classList.remove('is-sending');
          if (contactSubmit) contactSubmit.disabled = false;
        });
      });
    }
  }
})();