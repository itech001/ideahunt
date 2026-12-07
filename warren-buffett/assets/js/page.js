(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 年份：页脚 fallback 写死 2026，JS 可用时更新。
  var yearNodes = document.querySelectorAll('[data-year]');
  var currentYear = String(new Date().getFullYear());
  for (var y = 0; y < yearNodes.length; y++) {
    yearNodes[y].textContent = currentYear;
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

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function clampIndex(index) {
    return Math.max(0, Math.min(total - 1, index));
  }

  for (var t = 0; t < totalEls.length; t++) {
    totalEls[t].textContent = String(total);
  }

  // 底部刻度：每页一枚，可直接跳转。
  var ticks = [];
  if (ticksEl) {
    for (var i = 0; i < total; i++) {
      (function (index) {
        var tick = document.createElement('button');
        tick.type = 'button';
        tick.className = 'deck-nav__tick';
        tick.setAttribute('aria-label', '第 ' + (index + 1) + ' 页：' + (slides[index].getAttribute('data-chapter') || ''));
        tick.addEventListener('click', function () {
          goTo(index);
        });
        ticksEl.appendChild(tick);
        ticks.push(tick);
      })(i);
    }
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
    activeIndex = index;

    for (var k = 0; k < total; k++) {
      var slide = slides[k];
      var isActive = k === index;
      slide.classList.toggle('is-active', isActive);
      // 非当前页移出焦点顺序，避免 Tab 走进屏幕外的内容。
      if ('inert' in slide) slide.inert = !isActive;
    }

    slides[index].scrollTop = 0;
    updateUI(index);

    if (hashEnabled) {
      try {
        window.history.replaceState(null, '', '#' + slides[index].id);
      } catch (error) {
        // file:// 等环境可能禁止改历史，忽略即可。
      }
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

  function next() {
    goTo(activeIndex + 1);
  }

  function prev() {
    goTo(activeIndex - 1);
  }

  // 滚动同步：以滚动位置为准，标签与刻度跟随。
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
    scroller.addEventListener('scrollend', function () {
      targetIndex = -1;
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // 键盘：方向键 / PageUp·Down / Home·End / 空格。
  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    var key = event.key;
    var tag = event.target && event.target.tagName;
    var interactive = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A';

    if (key === 'Home') {
      event.preventDefault();
      goTo(0);
      return;
    }

    if (key === 'End') {
      event.preventDefault();
      goTo(total - 1);
      return;
    }

    if (key === 'ArrowRight' || key === 'PageDown' || key === ' ' || key === 'Spacebar') {
      if ((key === ' ' || key === 'Spacebar') && interactive) return;
      event.preventDefault();
      next();
      return;
    }

    if (key === 'ArrowLeft' || key === 'PageUp') {
      if (key === 'PageUp' && interactive) return;
      event.preventDefault();
      prev();
      return;
    }

    // 上下键：当前页内容超出一屏时先纵向滚动，否则翻页。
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
      if (key === 'ArrowDown') next();
      else prev();
    }
  });

  // 鼠标滚轮 / 触控板纵向滚动 → 翻页；页面内部可滚动时优先滚动内容。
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

  // 站内锚点：统一交给翻页器，保持“一页一屏”。
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    if (!id) return;

    var index = -1;
    for (var k = 0; k < total; k++) {
      if (slides[k].id === id) {
        index = k;
        break;
      }
    }
    if (index < 0) return;

    event.preventDefault();
    goTo(index);

    // 可选触感反馈：键盘点击与减少动效不震动。
    if ('vibrate' in navigator && !reduceMotion && event.detail !== 0) {
      try {
        navigator.vibrate(10);
      } catch (error) {
        // 不支持震动时静默忽略。
      }
    }
  });

  // 窗口尺寸变化：保持当前页对齐。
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

  // 初始页：支持 #slide-id 深链。
  var startIndex = 0;
  if (window.location.hash.length > 1) {
    var hashId = window.location.hash.slice(1);
    for (var s = 0; s < total; s++) {
      if (slides[s].id === hashId) {
        startIndex = s;
        break;
      }
    }
  }

  setActive(startIndex);
  if (startIndex > 0) {
    scroller.scrollLeft = startIndex * (scroller.clientWidth || 0);
  }
  updateUI(startIndex);
})();
