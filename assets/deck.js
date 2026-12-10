/* 引玉 ideahunt · 通用全屏翻页 deck 控制器
   来自 warren-buffett 的验证实现，主题无关。
   功能：横向 scroll-snap、键盘/滚轮/触屏、底部刻度跳转、深链 #id、
        非当前页 inert、进度条、年份、触感反馈与刻度弹跳、
        页头分享按钮（系统分享面板 / 复制链接兜底）。 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 年份
  var yearNodes = document.querySelectorAll('[data-year]');
  var currentYear = String(new Date().getFullYear());
  for (var y = 0; y < yearNodes.length; y++) {
    yearNodes[y].textContent = currentYear;
  }

  // 触感反馈（移动端游戏感；减少动效或不支持时静默）
  function haptic(ms) {
    if (reduceMotion) return;
    if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
    try { navigator.vibrate(ms || 12); } catch (e) { /* ignore */ }
  }

  // ---------- 分享：转发到微信等群聊 ----------
  // 优先唤起系统分享面板（可直达微信 / QQ），不可用（如微信内置浏览器、桌面）则复制链接并提示。
  function shareUrl() {
    var canonical = document.querySelector('link[rel="canonical"]');
    return canonical ? canonical.href : window.location.origin + window.location.pathname;
  }

  var shareToastTimer = 0;
  function shareToast(message) {
    var el = document.querySelector('.share-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'share-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-on');
    window.clearTimeout(shareToastTimer);
    shareToastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  // 剪贴板 API 失败时（旧微信 WebView 等）退回 execCommand
  function legacyCopy(text) {
    try {
      var helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.cssText = 'position:fixed;top:-999px;left:-999px;opacity:0';
      document.body.appendChild(helper);
      helper.select();
      var ok = document.execCommand('copy');
      helper.remove();
      return ok;
    } catch (error) { return false; }
  }

  function copyShareLink(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function notifyCopied(ok) {
    shareToast(ok ? '链接已复制，粘贴到微信即可分享' : '复制失败，请手动复制地址栏链接');
  }

  var shareButtons = document.querySelectorAll('[data-share]');
  for (var b = 0; b < shareButtons.length; b++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var url = shareUrl();
        if (navigator.share) {
          navigator.share({ title: document.title, url: url }).catch(function (error) {
            if (error && error.name === 'AbortError') return; // 用户取消，不算失败
            copyShareLink(url).then(notifyCopied);
          });
          return;
        }
        copyShareLink(url).then(notifyCopied);
      });
    })(shareButtons[b]);
  }

  var scroller = document.querySelector('[data-deck-slides]');
  if (!scroller) return;

  var slides = Array.prototype.slice.call(scroller.querySelectorAll('[data-slide]'));
  var total = slides.length;
  if (!total) return;

  var nowEl = document.querySelector('[data-deck-now]');
  var totalEls = document.querySelectorAll('[data-deck-total]');
  var chapterEl = document.querySelector('[data-deck-chapter]');
  var barEl = document.querySelector('[data-deck-bar]');
  var ticksEl = document.querySelector('[data-deck-ticks]');
  var prevBtn = document.querySelector('[data-deck-prev]');
  var nextBtn = document.querySelector('[data-deck-next]');

  var activeIndex = 0;
  var targetIndex = -1;
  var lockTimer = 0;
  var scrollRaf = 0;
  var hashEnabled = window.location.protocol !== 'about:';
  var ticks = [];

  function pad2(value) { return String(value).padStart(2, '0'); }
  function clampIndex(index) { return Math.max(0, Math.min(total - 1, index)); }

  for (var t = 0; t < totalEls.length; t++) {
    totalEls[t].textContent = String(total);
  }

  // 底部刻度
  if (ticksEl) {
    for (var i = 0; i < total; i++) {
      (function (index) {
        var tick = document.createElement('button');
        tick.type = 'button';
        tick.className = 'deck-nav__tick';
        tick.setAttribute('aria-label', '第 ' + (index + 1) + ' 页：' + (slides[index].getAttribute('data-chapter') || ''));
        tick.addEventListener('click', function () {
          haptic(10);
          goTo(index);
        });
        ticksEl.appendChild(tick);
        ticks.push(tick);
      })(i);
    }
  }

  function popTick(index) {
    if (!ticks[index]) return;
    var el = ticks[index];
    el.classList.remove('is-pop');
    // 强制重排以重启动画
    void el.offsetWidth;
    el.classList.add('is-pop');
    window.setTimeout(function () { el.classList.remove('is-pop'); }, 380);
  }

  function updateUI(index) {
    var slide = slides[index];
    if (chapterEl) chapterEl.textContent = slide.getAttribute('data-chapter') || '';
    if (nowEl) nowEl.textContent = pad2(index + 1);
    if (barEl) barEl.style.setProperty('--deck-progress', String((index + 1) / total));

    for (var k = 0; k < ticks.length; k++) {
      if (k === index) ticks[k].setAttribute('aria-current', 'true');
      else ticks[k].removeAttribute('aria-current');
    }

    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === total - 1;
  }

  function setActive(index) {
    index = clampIndex(index);
    var changed = index !== activeIndex;
    activeIndex = index;

    for (var k = 0; k < total; k++) {
      var slide = slides[k];
      var isActive = k === index;
      slide.classList.toggle('is-active', isActive);
      if ('inert' in slide) slide.inert = !isActive;
    }

    slides[index].scrollTop = 0;
    updateUI(index);
    if (changed) popTick(index);

    if (hashEnabled) {
      try { window.history.replaceState(null, '', '#' + slides[index].id); }
      catch (error) { /* file:// 等可能禁止改历史 */ }
    }
  }

  function indexFromScroll() {
    var width = scroller.clientWidth || 1;
    return clampIndex(Math.round(scroller.scrollLeft / width));
  }

  function goTo(index, options) {
    options = options || {};
    index = clampIndex(index);
    var left = index * (scroller.clientWidth || 0);

    targetIndex = index;
    if (lockTimer) window.clearTimeout(lockTimer);

    if (options.instant || reduceMotion) {
      scroller.scrollLeft = left;
    } else {
      scroller.scrollTo({ left: left, behavior: 'smooth' });
    }

    setActive(index);

    lockTimer = window.setTimeout(function () {
      targetIndex = -1;
      var index2 = indexFromScroll();
      if (index2 !== activeIndex) setActive(index2);
    }, 720);
  }

  function next() { haptic(12); goTo(activeIndex + 1); }
  function prev() { haptic(12); goTo(activeIndex - 1); }

  // 滚动同步
  scroller.addEventListener('scroll', function () {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      if (targetIndex >= 0) return;
      var index = indexFromScroll();
      if (index !== activeIndex) setActive(index);
    });
  }, { passive: true });

  if ('onscrollend' in window) {
    scroller.addEventListener('scrollend', function () { targetIndex = -1; });
  }

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // 键盘
  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    var key = event.key;
    var tag = event.target && event.target.tagName;
    var interactive = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A';

    if (key === 'Home') { event.preventDefault(); goTo(0); return; }
    if (key === 'End') { event.preventDefault(); goTo(total - 1); return; }

    if (key === 'ArrowRight' || key === 'PageDown' || key === ' ' || key === 'Spacebar') {
      if ((key === ' ' || key === 'Spacebar') && interactive) return;
      event.preventDefault(); next(); return;
    }
    if (key === 'ArrowLeft' || key === 'PageUp') {
      if (key === 'PageUp' && interactive) return;
      event.preventDefault(); prev(); return;
    }

    // 上下键：当前页可纵向滚动时先滚内容，否则翻页
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      var slide = slides[activeIndex];
      var maxScroll = slide.scrollHeight - slide.clientHeight;
      if (maxScroll > 4) {
        var step = slide.clientHeight * 0.6;
        var down = key === 'ArrowDown';
        var atEdge = down ? slide.scrollTop >= maxScroll - 2 : slide.scrollTop <= 2;
        if (!atEdge) {
          event.preventDefault();
          slide.scrollBy({ top: down ? step : -step, behavior: reduceMotion ? 'auto' : 'smooth' });
          return;
        }
      }
      event.preventDefault();
      if (key === 'ArrowDown') next(); else prev();
    }
  });

  // 滚轮/触控板 → 翻页；页内可滚时优先滚内容
  var wheelAcc = 0;
  var wheelLock = 0;
  scroller.addEventListener('wheel', function (event) {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    var slide = slides[activeIndex];
    var maxScroll = slide.scrollHeight - slide.clientHeight;
    if (maxScroll > 4) {
      var atTop = slide.scrollTop <= 0;
      var atBottom = slide.scrollTop >= maxScroll - 1;
      if ((event.deltaY > 0 && !atBottom) || (event.deltaY < 0 && !atTop)) return;
    }

    event.preventDefault();

    var now = Date.now();
    if (now < wheelLock) return;

    wheelAcc += event.deltaY;
    if (Math.abs(wheelAcc) < 26) return;

    var direction = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    wheelLock = now + 620;
    goTo(activeIndex + direction);
  }, { passive: false });

  // 站内锚点 → 交给翻页器
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    if (!id) return;

    var index = -1;
    for (var k = 0; k < total; k++) {
      if (slides[k].id === id) { index = k; break; }
    }
    if (index < 0) return;

    event.preventDefault();
    goTo(index);
    if (event.detail !== 0) haptic(10);
  });

  // 尺寸变化：重新对齐当前页
  var lastWidth = scroller.clientWidth;
  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(function () {
      resizeRaf = 0;
      var width = scroller.clientWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      goTo(activeIndex, { instant: true });
    });
  });

  // 浏览器前进/后退或地址栏改 hash → 翻到对应页
  function indexFromHash() {
    var id = window.location.hash.slice(1);
    if (!id) return -1;
    for (var h = 0; h < total; h++) {
      if (slides[h].id === id) return h;
    }
    return -1;
  }
  window.addEventListener('hashchange', function () {
    var idx = indexFromHash();
    if (idx >= 0 && idx !== activeIndex) goTo(idx);
  });

  // 初始页：支持 #slide-id 深链（等首帧布局完成再滚动，避免 clientWidth=0）
  var startIndex = indexFromHash();
  if (startIndex < 0) startIndex = 0;

  setActive(startIndex);
  updateUI(startIndex);
  if (startIndex > 0) {
    window.requestAnimationFrame(function () {
      scroller.scrollLeft = startIndex * (scroller.clientWidth || 0);
      window.requestAnimationFrame(function () {
        var expected = startIndex * (scroller.clientWidth || 0);
        if (Math.abs(scroller.scrollLeft - expected) > 2) {
          scroller.scrollLeft = expected;
        }
      });
    });
  }
})();
