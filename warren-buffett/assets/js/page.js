(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 年份：页脚 fallback 写死 2026，JS 可用时更新。
  var yearNodes = document.querySelectorAll('[data-year]');
  var currentYear = String(new Date().getFullYear());
  for (var y = 0; y < yearNodes.length; y++) {
    yearNodes[y].textContent = currentYear;
  }

  // 章节 HUD：只做视觉提示，真实章节入口在页面底部的章节索引。
  var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));
  var hudNow = document.querySelector('[data-chapter-now]');
  var hudAll = document.querySelector('[data-chapter-all]');
  var hudBar = document.querySelector('[data-chapter-bar]');
  var hudName = document.querySelector('[data-chapter-name]');

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function setChapter(index) {
    if (!chapters.length || !hudNow || !hudBar) return;
    var safeIndex = Math.max(0, Math.min(chapters.length - 1, index));
    hudNow.textContent = pad2(safeIndex + 1);
    hudBar.style.setProperty('--progress', String((safeIndex + 1) / chapters.length));
    if (hudName) {
      hudName.textContent = chapters[safeIndex].getAttribute('data-chapter') || '';
    }
  }

  if (chapters.length && hudAll) {
    hudAll.textContent = pad2(chapters.length);
    setChapter(0);

    if ('IntersectionObserver' in window) {
      var hudObserver = new IntersectionObserver(function (entries) {
        var bestIndex = -1;
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          var index = chapters.indexOf(entries[i].target);
          if (index > bestIndex) bestIndex = index;
        }
        if (bestIndex >= 0) setChapter(bestIndex);
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

      for (var c = 0; c < chapters.length; c++) {
        hudObserver.observe(chapters[c]);
      }
    }
  }

  // 章节揭示：每章最多 2—3 个层次；没有 JS / 减少动效时直接显示。
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  function showAllReveals() {
    for (var r = 0; r < revealNodes.length; r++) {
      revealNodes[r].classList.add('is-in');
    }
  }

  if (revealNodes.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      showAllReveals();
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          entries[i].target.classList.add('is-in');
          revealObserver.unobserve(entries[i].target);
        }
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });

      for (var q = 0; q < revealNodes.length; q++) {
        revealObserver.observe(revealNodes[q]);
      }

      // 兜底：任何情况下内容不能长期留白。
      window.setTimeout(showAllReveals, 3000);
    }
  }

  // 复利曲线：进入视口时绘制；减少动效时直接显示终态。
  var chart = document.querySelector('[data-chart]');

  function drawChart() {
    if (chart) chart.classList.add('is-drawn');
  }

  if (chart) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      drawChart();
    } else {
      var chartObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          drawChart();
          chartObserver.disconnect();
        }
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });

      chartObserver.observe(chart);
      window.setTimeout(drawChart, 3000);
    }
  }

  // 可选触感反馈：只对指针点击生效，键盘点击与减少动效不震动。
  if ('vibrate' in navigator) {
    var hapticNodes = document.querySelectorAll('[data-haptic]');
    for (var h = 0; h < hapticNodes.length; h++) {
      hapticNodes[h].addEventListener('click', function (event) {
        if (reduceMotion || event.detail === 0) return;
        try {
          navigator.vibrate(10);
        } catch (error) {
          // 不支持震动时静默忽略。
        }
      });
    }
  }

  // 给内联兜底脚本一个完成标记。
  window.__buffettReady = true;
})();
