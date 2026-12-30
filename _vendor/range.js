/* ============================================================================
   EduDesk · 统一滑块进度着色（配合 range.css）
   ----------------------------------------------------------------------------
   Chromium/WebView2 的原生 range 没有「已填充轨道」伪元素；range.css 用
   --range-pct 在轨道上画主题色进度。本脚本把任意 input[type=range] 的当前值
   换算成 --range-pct（百分比），并自动覆盖动态插入的滑块。
   站点只需在引用 range.css 后加一行 <script src="../_vendor/range.js"></script>。
   ========================================================================== */
(function () {
  'use strict';
  function sync(el) {
    if (!el || el.type !== 'range') return;
    var min = parseFloat(el.min);
    var max = parseFloat(el.max);
    var val = parseFloat(el.value);
    if (!isFinite(min)) min = 0;
    if (!isFinite(max)) max = 100;
    if (!isFinite(val)) val = min;
    var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    pct = Math.max(0, Math.min(100, pct));
    el.style.setProperty('--range-pct', pct.toFixed(2) + '%');
  }
  function syncAll(root) {
    var list = (root || document).querySelectorAll('input[type=range]');
    for (var i = 0; i < list.length; i++) sync(list[i]);
  }
  document.addEventListener('input', function (e) {
    if (e.target && e.target.type === 'range') sync(e.target);
  }, true);
  document.addEventListener('change', function (e) {
    if (e.target && e.target.type === 'range') sync(e.target);
  }, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { syncAll(); });
  } else {
    syncAll();
  }
  if (window.MutationObserver) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches && n.matches('input[type=range]')) sync(n);
          if (n.querySelectorAll) n.querySelectorAll('input[type=range]').forEach(sync);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  window.EdRangeSync = syncAll;
})();