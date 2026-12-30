/* ============================================================================
 * EduDesk-Web 专用（浏览器端桥接层；只叠加在 APK 演示页产物上，不改 Win / APK 工程）
 * ----------------------------------------------------------------------------
 * 页面里的 APK 微调脚本 ../_vendor/apk-shell.js 原样来自 EduDesk-Apk assets：
 *   - 它只在 window.EduShell 存在且 EduShell.pageUi()==='1' 时注入页内顶栏控件：
 *     左侧「返回」、右侧「模型 ⇄ 整页 − 100% ＋」缩放组，并隐藏全屏；
 *   - 顶栏按钮在「整页」范围时通过 EduShell.zoomIn/zoomOut/resetZoom/setZoomMode/sync
 *     请求宿主缩放；宿主再回调 window.__apkShellZoom(pct) 更新百分比。
 * Web 没有安卓宿主，所以本文件提供：
 *   1) window.EduShell 浏览器桥（pageUi=1、isPhone=0、返回=回首页/历史、整页缩放=CSS zoom）；
 *   2) APK 平板同款基准：
 *        · 触屏手机 / 触屏平板横屏：与 APK AssetServer 一致，改 viewport meta 为 width=1240 / 物理宽÷2
 *          （MatePad 2800px → 1400），根 zoom=1，由浏览器整体适屏缩放（100% = 0.8 倍观感）；
 *          这样媒体查询与 JS innerWidth 都看到 1400，不会因 CSS zoom 造成「布局 1400、视口 1120」错位；
 *        · 桌面浏览器（meta viewport 不生效）：保留根 CSS zoom 0.8 作为 100% 基准；
 *   3) 4 页「浅色 / 深色」切换按钮逻辑（localStorage['eduspace.theme']，与 4 页页面脚本同一套键）；
 *   4) 测试钩子 window.__edZoom = { step, reset, setMode, toggle, state }。
 *
 * 加载顺序：本文件在 <head> 里紧跟 theme.css（非 defer），先定义 EduShell + 主题，
 *          之后才执行页面自带脚本与 defer 的 apk-shell.js。
 * ========================================================================== */
(function () {
  'use strict';

  /* 设备形态与视口基准（对齐 APK DemoActivity.desiredDesktopVw + Catalog.tabletDesktopVw）
   * 手机：viewport width=1240，根 zoom=1；
   * 平板横屏：
   *   · 浏览器已给到足够宽视口（如华为浏览器网页缩放 80% → innerWidth=1400）时根 zoom=1；
   *   · 否则（网页缩放 100% → innerWidth=1120，华为浏览器 ArkWeb 忽略 viewport meta 的 width）
   *     不依赖 meta，改用根 CSS zoom 0.8 + html.web-tablet（web-shell.css 里补周期表两栏兜底）；
   * 平板竖屏 / 更小屏：不注入，走页面自身响应式，根 zoom=1；
   * 桌面：保留 CSS zoom 0.8（桌面浏览器忽略 meta viewport）。 */
  var viewportInfo = (function () {
    try {
      var ua = navigator.userAgent || '';
      var coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
      var sw = screen.width || 0;
      var sh = screen.height || 0;
      var shortSide = Math.min(sw, sh);
      var tabletUA = /iPad|Tablet/i.test(ua);
      var isPhone = !tabletUA && (coarse || /Android|iPhone|iPod|Mobile/i.test(ua)) && shortSide > 0 && shortSide < 600;
      // 华为浏览器（OpenHarmony / ArkWeb）UA 兼容串里带 Windows NT 10.0; Win64; x64，
      // 不能用 UA 的 Windows 字样判断桌面；改看 navigator.platform（鸿蒙上报 Linux x86_64，Windows 才是 Win32/Win64）。
      var plat = navigator.platform || '';
      var winDesktop = /^Win/i.test(plat) && !/OpenHarmony|HarmonyOS|Android|ArkWeb|HuaweiBrowser/i.test(ua);
      var isTablet = !isPhone && coarse && shortSide >= 600 && !winDesktop;
      var innerW = window.innerWidth || sw;
      var landscape = isTablet && sw > sh;
      // 目标布局宽（与 APK 平板 0.8 基准一致，MatePad 2800px → 1400）
      var want = 0;
      if (landscape) {
        var cand = Math.round(sw * (window.devicePixelRatio || 1) / 2);
        if (cand >= 1240 && cand <= 2000) want = cand;
      }
      // 华为浏览器 ArkWeb 在平板横屏忽略 viewport meta（实测静态 width=1400 仍 innerWidth=1120），
      // 所以平板横屏不改 meta：视口本身已够宽（浏览器缩放 80% → 1400）时 zoom=1；
      // 视口为 1120 时用 CSS zoom 0.8，并给 html 加 web-tablet 供页面断点兜底。
      var tabletCssZoom = landscape && want > 0 && innerW < 1240;
      var vw = isPhone ? 1240 : (landscape && want > 0 ? want : 0);
      return { phone: isPhone, tablet: isTablet, vw: vw, want: want, tabletCssZoom: tabletCssZoom, innerW: innerW };
    } catch (e) {
      return { phone: false, tablet: false, vw: 0, want: 0, tabletCssZoom: false, innerW: 0 };
    }
  })();
  var isPhone = viewportInfo.phone;
  var isTablet = viewportInfo.tablet;
  var tabletCssZoom = viewportInfo.tabletCssZoom;
  var metaVw = isPhone ? viewportInfo.vw : 0;
  var BASE_ZOOM = (isPhone || (isTablet && !tabletCssZoom)) ? 1 : 0.8;
  var rootEl = document.documentElement;
  if (isPhone) {
    rootEl.classList.add('web-vw');
    rootEl.style.zoom = '1';
    if (metaVw > 0) {
      var mv = document.querySelector('meta[name="viewport"]');
      if (mv) mv.setAttribute('content', 'width=' + metaVw);
      else {
        mv = document.createElement('meta');
        mv.setAttribute('name', 'viewport');
        mv.setAttribute('content', 'width=' + metaVw);
        (document.head || rootEl).appendChild(mv);
      }
    }
  } else if (isTablet) {
    if (tabletCssZoom) {
      rootEl.classList.add('web-tablet');
      rootEl.style.zoom = '0.8';
    } else {
      rootEl.classList.add('web-vw');
      rootEl.style.zoom = '1';
    }
  }
  try {
    window.__edWebViewport = {
      phone: isPhone,
      tablet: isTablet,
      vw: viewportInfo.vw,
      want: viewportInfo.want,
      tabletZoom: tabletCssZoom,
      innerW: viewportInfo.innerW
    };
  } catch (e) { /* 忽略 */ }
  var ZOOM_MIN = 100;
  var ZOOM_MAX = 400;
  var ZOOM_STEP = 5;
  var KEY = 'eduspace.theme';

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ========================================================================
   * 一、深浅切换（与 4 页页面自带脚本保持同一套键）
   * ====================================================================== */
  function urlTheme() {
    try {
      var q = new URLSearchParams(location.search).get('theme');
      return q === 'light' || q === 'dark' ? q : '';
    } catch (e) { return ''; }
  }
  function storedTheme() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : '';
    } catch (e) { return ''; }
  }
  function isLight() {
    return document.documentElement.classList.contains('light') ||
      (document.body && document.body.classList.contains('light')) ||
      document.documentElement.dataset.theme === 'light';
  }
  function syncKeys(t) {
    try {
      localStorage.setItem(KEY, t);
      localStorage.setItem('edudesk.crystal.theme', t);
      localStorage.setItem('molecule.bg', t);
    } catch (e) { /* 忽略隐私模式 */ }
  }
  function paint(t) {
    document.documentElement.dataset.theme = t;
    document.documentElement.classList.toggle('light', t === 'light');
    if (document.body) document.body.classList.toggle('light', t === 'light');
  }
  function notify(t) {
    try {
      window.dispatchEvent(new StorageEvent('storage', {
        key: KEY, newValue: t, oldValue: t === 'light' ? 'dark' : 'light'
      }));
    } catch (e) { /* 老浏览器没有 StorageEvent 构造器 */ }
    try {
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'ed-theme', theme: t },
        origin: location.origin,
        source: window
      }));
    } catch (e) { /* 忽略 */ }
  }
  function syncButtons() {
    var light = isLight();
    var tip = light ? '切换深色' : '切换浅色';
    var label = light ? '深色' : '浅色';
    var btns = document.querySelectorAll('[data-ed-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].title = tip;
      btns[i].setAttribute('aria-label', tip);
      var s = btns[i].querySelector('.ed-theme-label');
      if (s) s.textContent = label;
    }
  }
  function toggle() {
    var next = isLight() ? 'dark' : 'light';
    syncKeys(next);
    paint(next);
    notify(next);
    syncButtons();
  }

  (function initTheme() {
    var q = urlTheme();
    if (q) { paint(q); return; }
    var t = storedTheme() || 'light';
    syncKeys(t);
    paint(t);
  })();

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ed-theme-toggle]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    toggle();
  }, true);
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) syncButtons();
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncButtons);
  } else {
    syncButtons();
  }

  /* ========================================================================
   * 二、APK 平板 100% = 0.8 基准 + 整页缩放（浏览器用 CSS zoom 等价 WebView.zoomBy）
   * ====================================================================== */
  var hostMode = 'model';        // 'model' = 模型范围；'page' = 整页范围
  var modelSupported = false;
  var modelPct = 100;
  var modelMin = 50;
  var modelMax = 400;
  var pagePct = 100;

  function applyPageZoom(pct) {
    pagePct = clamp(Math.round(Number(pct) || ZOOM_MIN), ZOOM_MIN, ZOOM_MAX);
    document.documentElement.style.zoom = String(+(BASE_ZOOM * pagePct / 100).toFixed(4));
  }
  // 脚本在 <head> 里执行时就把基准设成显式 0.8（CSS 里也写了 html { zoom: 0.8 } 兜底）
  applyPageZoom(100);

  function pushPageZoom() {
    if (typeof window.__apkShellZoom === 'function') {
      try { window.__apkShellZoom(pagePct); } catch (e) { /* 忽略 */ }
    }
  }

  function effectiveModel() { return hostMode === 'model' && modelSupported; }

  function stepPage(inward) {
    var snapped = Math.round(pagePct / ZOOM_STEP) * ZOOM_STEP;
    var next = clamp(snapped + (inward ? ZOOM_STEP : -ZOOM_STEP), ZOOM_MIN, ZOOM_MAX);
    if (next === pagePct) return false;
    applyPageZoom(next);
    pushPageZoom();
    return true;
  }

  function hostStep(inward) {
    if (effectiveModel() && window.__apkZoom && typeof window.__apkZoom.step === 'function') {
      window.__apkZoom.step(inward ? 1 : -1);
      return;
    }
    stepPage(inward);
  }

  function hostReset() {
    if (effectiveModel() && window.__apkZoom && typeof window.__apkZoom.reset === 'function') {
      window.__apkZoom.reset();
      return;
    }
    if (pagePct === 100) {
      applyPageZoom(100);
      pushPageZoom();
      return;
    }
    applyPageZoom(100);
    pushPageZoom();
  }

  var host = {
    pageUi: function () { return '1'; },
    isPhone: function () { return isPhone ? '1' : '0'; },
    back: function () {
      var ref = '';
      try { ref = document.referrer || ''; } catch (e) {}
      var sameSite = ref && ref.indexOf(location.origin) === 0;
      if (sameSite && history.length > 1) history.back();
      else location.href = '../index.html';
    },
    topBarColor: function () { /* 浏览器没有安卓状态栏，空实现 */ },
    setZoomMode: function (m) {
      if (m !== 'model' && m !== 'page') return;
      hostMode = m;
      if (m === 'model') applyPageZoom(100);   // APK：切回模型时整页归位适屏（100% = 0.8 基准）
      pushPageZoom();
    },
    zoomState: function (m, supported, pct, minPct, maxPct) {
      if (m === 'model' || m === 'page') hostMode = m;
      modelSupported = !!supported;
      modelMin = clamp(Math.round(Number(minPct) || 50), 50, 400);
      modelMax = clamp(Math.round(Number(maxPct) || 400), modelMin, 400);
      modelPct = clamp(Math.round(Number(pct) || 100), modelMin, modelMax);
    },
    zoomOut: function () { hostStep(false); },
    zoomIn: function () { hostStep(true); },
    resetZoom: function () { hostReset(); },
    sync: function () { pushPageZoom(); }
  };
  window.EduShell = host;

  /* ========================================================================
   * 三、测试 / 调试钩子（沿用既有 CDP 验证脚本接口）
   * ====================================================================== */
  window.__edZoom = {
    step: function (dir) { hostStep(Number(dir) > 0); return this.state(); },
    reset: function () { hostReset(); return this.state(); },
    setMode: function (m) {
      if (m !== 'model' && m !== 'page') return this.state();
      if (m !== hostMode) {
        hostMode = m;
        if (m === 'model') applyPageZoom(100);
        if (typeof window.__apkZoomMode === 'function') window.__apkZoomMode(m);
        pushPageZoom();
      } else if (m === 'page') {
        pushPageZoom();
      }
      return this.state();
    },
    toggle: function () { return this.setMode(hostMode === 'model' ? 'page' : 'model'); },
    state: function () {
      var ef = effectiveModel();
      var cssZoom = Number(document.documentElement.style.zoom || BASE_ZOOM);
      return {
        mode: hostMode,
        supported: modelSupported,
        effectiveModel: ef,
        pct: ef ? modelPct : pagePct,
        min: ef ? modelMin : ZOOM_MIN,
        max: ef ? modelMax : ZOOM_MAX,
        modelPct: modelPct,
        modelMin: modelMin,
        modelMax: modelMax,
        pagePct: pagePct,
        baseZoom: BASE_ZOOM,
        phone: isPhone,
        tablet: isTablet,
        viewportVw: metaVw,
        viewportWant: viewportInfo.want,
        tabletZoom: tabletCssZoom,
        cssZoom: cssZoom
      };
    }
  };
})();
