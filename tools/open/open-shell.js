/* ============================================================================
 * EduDesk-open 专用（仅在线版注入，不改 Win 主工程）
 * 一、4 个演示页顶栏的深浅切换；
 * 二、APK 平板演示页同款缩放组：[模型 ⇄ 整页] − 100% ＋
 *     （移植自 EduDesk-Apk/web-overrides/_vendor/apk-shell.js：
 *      · 模型（默认）：只缩放预览区模型，向页面模型画布派发原生 wheel，走各页自带缩放；
 *        晶体立体 50–400% / 线稿 SVG 50–400%、分子 50–400%、周期表立体 62–210%、知识库导图；
 *        当前视图无模型可缩（周期表分类/电子/电离能/电负性、知识库卡片）时自动退回整页缩放；
 *      · 整页：浏览器端用 CSS zoom 缩放整个页面，100–400%（只放大不缩小），步进 5%；
 *      · 切换到模型时整页缩放归位 100%。）
 * ========================================================================== */
(function () {
  'use strict';

  /* ========================================================================
   * 一、深浅切换
   * ====================================================================== */
  var KEY = 'eduspace.theme';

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

  /* 首屏对齐：入口页（或其它页）切过的主题带到本页；无记录时按 UI 规范默认浅色，
     并把晶体/分子页私有键同步为站点主题（在页面自己的启动脚本之前执行）。 */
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

  /* ========================================================================
   * 二、APK 平板顶栏同款缩放组（模型 ⇄ 整页 − 100% ＋）
   * ====================================================================== */
  var SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICON = {
    minus: SVG_OPEN + '<path d="M5 12h14"/></svg>',
    plus: SVG_OPEN + '<path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    box: SVG_OPEN + '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>' +
      '<path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    page: SVG_OPEN + '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/>' +
      '<rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>'
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function isVisible(el) {
    if (!el || !el.offsetWidth || !el.offsetHeight) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    return !el.closest('[hidden]');
  }

  function pickCanvas(selector, excludeId) {
    var list = document.querySelectorAll(selector);
    var best = null, area = 0;
    for (var i = 0; i < list.length; i++) {
      var cv = list[i];
      if (excludeId && cv.id === excludeId) continue;
      if (!isVisible(cv)) continue;
      var a = cv.offsetWidth * cv.offsetHeight;
      if (a > area) { area = a; best = cv; }
    }
    return best;
  }

  /** 向画布派发原生 wheel 事件：等价桌面端鼠标滚轮，走页面自己的缩放处理器 */
  function fireWheel(el, deltaY) {
    var r = el.getBoundingClientRect();
    var ev = new WheelEvent('wheel', {
      deltaY: deltaY,
      deltaMode: 0,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
      bubbles: true,
      cancelable: true
    });
    el.dispatchEvent(ev);
  }

  var page = (function () {
    var p = (location.pathname || '').toLowerCase();
    if (p.indexOf('/crystal-lab/') >= 0) return 'crystal';
    if (p.indexOf('/molecule/') >= 0) return 'molecule';
    if (p.indexOf('/ptable/') >= 0) return 'ptable';
    if (p.indexOf('/knowledge/') >= 0) return 'knowledge';
    return '';
  })();

  /* ---------- 晶体结构：lab.js 滚轮改 orbit.dist（deltaY > 0 拉近相机） ---------- */
  var crystalFactor = 1;
  var CRYSTAL_WHEEL_K = 0.01 * Math.log(0.95);

  function crystalCanvas() {
    if (document.body && document.body.classList.contains('mode-line')) return null;
    return pickCanvas('#view canvas', null);
  }
  function crystalLineDoc() {
    if (!document.body || !document.body.classList.contains('mode-line')) return null;
    var f = document.getElementById('lineFrame');
    if (!f) return null;
    try { return f.contentDocument || (f.contentWindow && f.contentWindow.document) || null; } catch (e) { return null; }
  }
  function crystalLineSvg() {
    var d = crystalLineDoc();
    if (!d) return null;
    return d.querySelector('#stage svg');
  }
  var crystalLineEl = null;
  function crystalLineSet(target) {
    var svg = crystalLineSvg();
    if (!svg) return;
    target = clamp(target, 0.5, 4);
    if (Math.abs(target - crystalFactor) < 0.0005) return;
    svg.style.transformOrigin = '50% 50%';
    svg.style.willChange = 'transform';
    svg.style.transform = 'scale(' + target.toFixed(4) + ')';
    crystalLineEl = svg;
    crystalFactor = target;
  }
  function crystalSet(target) {
    if (document.body && document.body.classList.contains('mode-line')) {
      crystalLineSet(target);
      return;
    }
    var cv = crystalCanvas();
    if (!cv) return;
    target = clamp(target, 0.5, 4);
    if (Math.abs(target - crystalFactor) < 0.0005) return;
    var ratio = target / crystalFactor;
    var dy = -Math.log(ratio) / CRYSTAL_WHEEL_K;
    fireWheel(cv, dy);
    crystalFactor = target;
  }

  /* ---------- 三维分子：三套画布滚轮都按 deltaY 符号缩放（<0 拉近） ---------- */
  var molNotches = 0;
  var MOL_MIN_NOTCHES = -9;
  var MOL_MAX_NOTCHES = 18;
  var MOL_LN_STEP = Math.log(1.08);

  function molCanvas() {
    return pickCanvas('#view canvas', 'obPlot');
  }
  function molApplyNotches(n) {
    var cv = molCanvas();
    if (!cv) return;
    n = clamp(Math.round(n), MOL_MIN_NOTCHES, MOL_MAX_NOTCHES);
    if (n === molNotches) return;
    var diff = n - molNotches;
    for (var i = 0; i < Math.abs(diff); i++) fireWheel(cv, diff > 0 ? -1 : 1);
    molNotches = n;
  }
  function molFactor() { return Math.pow(1.08, molNotches); }
  function molSetFactor(target) {
    if (!molCanvas()) return;
    target = clamp(target, 0.5, 4);
    var want = Math.round(Math.log(target) / MOL_LN_STEP);
    molApplyNotches(want);
  }
  function molStep(inward) {
    var cur = molFactor();
    var target = clamp(cur * (inward ? 1.25 : 1 / 1.25), 0.5, 4);
    var want = Math.round(Math.log(target) / MOL_LN_STEP);
    if (inward && want <= molNotches) want = Math.min(MOL_MAX_NOTCHES, molNotches + 1);
    if (!inward && want >= molNotches) want = Math.max(MOL_MIN_NOTCHES, molNotches - 1);
    molApplyNotches(want);
  }

  /* ---------- 元素周期表：p3d.js 滚轮改 view.zoom，页面自身范围 [0.62, 2.1] ---------- */
  var p3dFactor = 1;
  var P3D_MIN_FACTOR = 0.62;
  var P3D_MAX_FACTOR = 2.1;

  function p3dCanvas() {
    var wrap = document.getElementById('p3dWrap');
    var cv = document.getElementById('p3dCanvas');
    if (!document.body.classList.contains('view-3d')) return null;
    if (!wrap || wrap.hidden || !cv || !isVisible(cv)) return null;
    return cv;
  }
  function p3dSet(target) {
    var cv = p3dCanvas();
    if (!cv) return;
    target = clamp(target, P3D_MIN_FACTOR, P3D_MAX_FACTOR);
    if (Math.abs(target - p3dFactor) < 0.0005) return;
    var ratio = target / p3dFactor;
    var dy = -Math.log(ratio) / 0.0012;
    fireWheel(cv, dy);
    p3dFactor = target;
  }

  /* ---------- 知识库：kb.js 导图 SVG（自己已有缩放条 / 滚轮，k 范围 [0.25, 2.6]） ---------- */
  var kbBaseK = 0;
  var kbPctCache = 100;
  var KB_MIN_K = 0.25;
  var KB_MAX_K = 2.6;

  function kbLabelK() {
    var el = document.getElementById('kbZoomVal');
    if (!el) return 0;
    var v = parseFloat(el.textContent);
    return (isFinite(v) && v > 0) ? v / 100 : 0;
  }
  function kbMapSvg() {
    var wrap = document.getElementById('kbMapWrap');
    var svg = document.getElementById('kbMap');
    if (!wrap || wrap.hidden || !svg || !svg.clientWidth) return null;
    return svg;
  }
  function kbReady() {
    return !!kbMapSvg() && kbLabelK() > 0;
  }
  function kbCaptureBase() {
    var k = kbLabelK();
    if (k > 0) { kbBaseK = k; kbPctCache = 100; }
  }
  function kbMinPct() {
    if (!kbBaseK) return 50;
    return clamp(Math.round(100 * Math.max(KB_MIN_K, kbBaseK * 0.5) / kbBaseK), 50, 400);
  }
  function kbPct() {
    var k = kbLabelK();
    if (!k || !kbBaseK) return kbPctCache;
    kbPctCache = clamp(Math.round(100 * k / kbBaseK), kbMinPct(), 400);
    return kbPctCache;
  }
  function kbFactor() {
    var k = kbLabelK();
    return (k && kbBaseK) ? k / kbBaseK : 1;
  }
  function kbSetFactor(target) {
    var svg = kbMapSvg();
    if (!svg) return;
    if (!kbBaseK) kbCaptureBase();
    var curK = kbLabelK();
    if (!curK || !kbBaseK) return;
    var minK = Math.max(KB_MIN_K, kbBaseK * 0.5);
    var maxK = Math.min(KB_MAX_K, kbBaseK * 4);
    var wantK = clamp(kbBaseK * target, minK, maxK);
    var remaining = wantK / curK;
    var guard = 0;
    while (Math.abs(remaining - 1) > 0.003 && guard++ < 4) {
      var step = clamp(remaining, 0.5, 2);
      fireWheel(svg, -Math.log(step) / 0.0016);
      remaining /= step;
    }
    kbPct();
  }
  function kbStep(inward) {
    if (!kbMapSvg()) return;
    if (!kbBaseK) kbCaptureBase();
    kbSetFactor(kbFactor() * (inward ? 1.25 : 1 / 1.25));
  }

  var adapter = {
    id: page,
    supported: function () {
      if (page === 'crystal') return !!crystalCanvas() || !!crystalLineSvg();
      if (page === 'molecule') return !!molCanvas();
      if (page === 'ptable') return !!p3dCanvas();
      if (page === 'knowledge') return kbReady();
      return false;
    },
    pct: function () {
      if (page === 'crystal') return clamp(Math.round(crystalFactor * 100), 50, 400);
      if (page === 'molecule') return clamp(Math.round(100 * molFactor()), 50, 400);
      if (page === 'ptable') return clamp(Math.round(p3dFactor * 100), Math.round(P3D_MIN_FACTOR * 100), Math.round(P3D_MAX_FACTOR * 100));
      if (page === 'knowledge') return kbPct();
      return 100;
    },
    minPct: function () {
      if (page === 'ptable') return Math.round(P3D_MIN_FACTOR * 100);
      if (page === 'knowledge') return kbMinPct();
      return 50;
    },
    maxPct: function () {
      if (page === 'ptable') return Math.round(P3D_MAX_FACTOR * 100);
      return 400;
    },
    step: function (inward) {
      if (!this.supported()) return false;
      if (page === 'crystal') crystalSet(crystalFactor * (inward ? 1.25 : 1 / 1.25));
      else if (page === 'molecule') molStep(inward);
      else if (page === 'ptable') p3dSet(p3dFactor * (inward ? 1.25 : 1 / 1.25));
      else if (page === 'knowledge') kbStep(inward);
      return true;
    },
    pinch: function (ratio) {
      if (!this.supported() || !isFinite(ratio) || ratio <= 0) return false;
      if (page === 'crystal') crystalSet(crystalFactor * ratio);
      else if (page === 'molecule') molSetFactor(molFactor() * ratio);
      else if (page === 'ptable') p3dSet(p3dFactor * ratio);
      else if (page === 'knowledge') kbSetFactor(kbFactor() * ratio);
      return true;
    },
    reset: function () {
      if (!this.supported()) return false;
      if (page === 'crystal') crystalSet(1);
      else if (page === 'molecule') molApplyNotches(0);
      else if (page === 'ptable') p3dSet(1);
      else if (page === 'knowledge') {
        var btn = document.getElementById('kbFit');
        if (btn) {
          btn.click();
          kbCaptureBase();
        }
      }
      return true;
    },
    toggle: function () {
      if (!this.supported()) return;
      var pct = this.pct();
      if (pct > 108 || pct < 92) {
        if (page === 'crystal') crystalSet(2);
        else if (page === 'molecule') molSetFactor(2);
        else if (page === 'ptable') p3dSet(2);
        else if (page === 'knowledge') kbSetFactor(2);
      } else {
        this.reset();
      }
    }
  };

  function resetCrystalFactor() {
    crystalFactor = 1;
    if (crystalLineEl) {
      try { crystalLineEl.style.transform = ''; } catch (e) {}
      crystalLineEl = null;
    }
  }
  function resetMolNotches() { molNotches = 0; }

  function bindCrystalLineFrame() {
    var d = crystalLineDoc();
    if (!d || d.__apkZoomBound) return;
    d.__apkZoomBound = true;
    d.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && (t.closest('#sampleList') || t.closest('#btnReset') ||
          t.closest('#sampleSel') || t.closest('#cuSaved'))) {
        resetCrystalFactor();
        scheduleReport();
      }
    }, true);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.apk-shell-zoom')) return;
    if (page === 'crystal') {
      if (t.closest('#actReset') || t.closest('#crystalMode') || t.closest('#groups') || t.closest('#mods')) {
        resetCrystalFactor(); scheduleReport();
      }
    } else if (page === 'molecule') {
      if (t.closest('#reset') || t.closest('#scene button') || t.closest('#list') || t.closest('#listShape') ||
          t.closest('#listOrb') || t.closest('#shSubTabs') || t.closest('#orbSubTabs')) {
        resetMolNotches(); scheduleReport();
      }
    } else if (page === 'ptable') {
      if (t.closest('#p3dResetView')) { p3dFactor = 1; scheduleReport(); }
    } else if (page === 'knowledge') {
      if (t.closest('#kbFit')) {
        setTimeout(function () { kbCaptureBase(); scheduleReport(); }, 0);
      } else if (t.closest('#kbSideList') || t.closest('#kbStage .seg button') || t.closest('#kbStage .kb-tabs button')) {
        setTimeout(function () { kbCaptureBase(); scheduleReport(); }, 120);
      } else if (t.closest('#kbZoomIn') || t.closest('#kbZoomOut')) {
        scheduleReport();
      }
    }
  }, true);

  /* ---------- 缩放状态 ---------- */
  var mode = 'model';       // 'model' = 模型；'page' = 整页
  var pagePct = 100;        // 整页缩放百分比（100–400）
  var lastLogState = '';

  function effectiveModel() { return mode === 'model' && adapter.supported(); }
  function curPct() { return effectiveModel() ? adapter.pct() : pagePct; }
  function curMin() { return effectiveModel() ? adapter.minPct() : 100; }
  function curMax() { return effectiveModel() ? adapter.maxPct() : 400; }

  /** 浏览器端整页缩放：CSS zoom（与入口导航页同一口径）；100% 清空样式 */
  function applyPageZoom(p) {
    var z = Math.round(p) / 100;
    document.documentElement.style.zoom = (z === 1) ? '' : String(z);
  }

  var reportScheduled = false;
  function reportNow() {
    reportScheduled = false;
    updateUI();
    var supported = adapter.supported();
    var pct = adapter.pct();
    var minPct = adapter.minPct();
    var maxPct = adapter.maxPct();
    var key = mode + '|' + (supported ? 1 : 0) + '|' + pct + '|' + minPct + '|' + maxPct + '|' + pagePct;
    if (key !== lastLogState) {
      lastLogState = key;
      console.log('[ed-zoom] state mode=' + mode + ' supported=' + supported + ' pct=' + pct +
        ' min=' + minPct + ' max=' + maxPct + ' pagePct=' + pagePct);
    }
  }
  function scheduleReport() {
    if (reportScheduled) return;
    reportScheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(reportNow); else setTimeout(reportNow, 16);
  }

  /* ---------- 顶栏控件 ---------- */
  var pctBtn = null;
  var minusBtn = null;
  var plusBtn = null;
  var scopeEl = null;
  var optModel = null;
  var optPage = null;
  var suppressClickUntil = 0;

  function updateUI() {
    if (!pctBtn) return;
    var pct = curPct();
    var min = curMin();
    var max = curMax();
    pctBtn.textContent = pct + '%';
    pctBtn.classList.toggle('is-zoomed', pct !== 100);
    pctBtn.setAttribute('aria-label', '当前缩放 ' + pct + '%，点击恢复适屏');
    if (minusBtn) minusBtn.disabled = pct <= min;
    if (plusBtn) plusBtn.disabled = pct >= max;
    if (scopeEl) {
      var isModel = mode === 'model';
      scopeEl.classList.toggle('is-page', !isModel);
      scopeEl.setAttribute('aria-checked', isModel ? 'false' : 'true');
      var tip = isModel ? '缩放范围：模型（仅缩放预览区模型），左右滑动切换为整页'
        : '缩放范围：整页（缩放整个页面），左右滑动切换为模型';
      scopeEl.setAttribute('aria-label', tip);
      scopeEl.title = tip;
      if (optModel) {
        optModel.classList.toggle('is-on', isModel);
        optModel.setAttribute('aria-pressed', isModel ? 'true' : 'false');
      }
      if (optPage) {
        optPage.classList.toggle('is-on', !isModel);
        optPage.setAttribute('aria-pressed', !isModel ? 'true' : 'false');
      }
    }
  }

  function mkBtn(cls, title, aria, html) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.title = title;
    b.setAttribute('aria-label', aria);
    b.innerHTML = html;
    return b;
  }

  function pageStep(inward) {
    var snapped = Math.round(pagePct / 5) * 5;
    var next = clamp(snapped + (inward ? 5 : -5), 100, 400);
    if (next === pagePct) return;
    pagePct = next;
    applyPageZoom(pagePct);
    updateUI();
  }
  function onStep(inward) {
    if (effectiveModel()) {
      adapter.step(inward);
      reportNow();
    } else {
      pageStep(inward);
      updateUI();
    }
  }
  function onReset() {
    if (effectiveModel()) {
      adapter.reset();
      reportNow();
    } else {
      pagePct = 100;
      applyPageZoom(100);
      updateUI();
    }
  }
  function setMode(next) {
    if (next !== 'model' && next !== 'page') return;
    if (mode === next) return;
    mode = next;
    if (mode === 'model') {
      pagePct = 100;
      applyPageZoom(100);
    }
    updateUI();
    scheduleReport();
  }

  function initUi() {
    var header = document.querySelector('header');
    if (!header || header.querySelector('.apk-shell-zoom')) return;

    // 缩放组：[模型 ⇄ 整页 滑动开关] − 百分比 ＋，贴顶栏最右（页面原有按钮之后）
    var zoom = document.createElement('div');
    zoom.className = 'apk-shell-zoom';
    zoom.setAttribute('role', 'group');
    zoom.setAttribute('aria-label', '缩放');

    scopeEl = document.createElement('div');
    scopeEl.className = 'apk-shell-zscope';
    scopeEl.setAttribute('role', 'switch');
    scopeEl.setAttribute('aria-checked', 'false');
    scopeEl.setAttribute('aria-label', '缩放范围：模型（仅缩放预览区模型），左右滑动切换为整页');
    var thumb = document.createElement('span');
    thumb.className = 'apk-shell-zscope-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    scopeEl.appendChild(thumb);

    optModel = mkBtn('apk-shell-zopt is-on', '缩放范围：模型（仅缩放预览区模型）', '缩放范围：模型（仅缩放预览区模型）',
      '<span class="apk-shell-zopt-ico">' + ICON.box + '</span><span class="apk-shell-zopt-txt">模型</span>');
    optModel.setAttribute('data-mode', 'model');
    optPage = mkBtn('apk-shell-zopt', '缩放范围：整页（缩放整个页面）', '缩放范围：整页（缩放整个页面）',
      '<span class="apk-shell-zopt-ico">' + ICON.page + '</span><span class="apk-shell-zopt-txt">整页</span>');
    optPage.setAttribute('data-mode', 'page');
    [optModel, optPage].forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (Date.now() < suppressClickUntil) return;
        setMode(b.getAttribute('data-mode'));
      });
      scopeEl.appendChild(b);
    });
    // 滑动切换：开关上横向滑动 ≥14px 按方向切档（左=模型、右=整页）
    var swipeX = null;
    scopeEl.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      if (e.isPrimary === false) return;
      swipeX = e.clientX;
      try { scopeEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    function endSwipe(e) {
      if (swipeX === null) return;
      var dx = e.clientX - swipeX;
      swipeX = null;
      try {
        if (scopeEl.hasPointerCapture && scopeEl.hasPointerCapture(e.pointerId)) {
          scopeEl.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
      if (Math.abs(dx) >= 14) {
        suppressClickUntil = Date.now() + 350;
        setMode(dx > 0 ? 'page' : 'model');
      }
    }
    scopeEl.addEventListener('pointerup', endSwipe);
    scopeEl.addEventListener('pointercancel', function (e) {
      swipeX = null;
      try {
        if (scopeEl.hasPointerCapture && scopeEl.hasPointerCapture(e.pointerId)) {
          scopeEl.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
    });

    minusBtn = mkBtn('apk-shell-zbtn', '缩小', '缩小', ICON.minus);
    minusBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onStep(false);
    });

    pctBtn = mkBtn('apk-shell-zpct', '点击恢复适屏', '当前缩放 100%，点击恢复适屏', '100%');
    pctBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onReset();
    });

    plusBtn = mkBtn('apk-shell-zbtn', '放大', '放大', ICON.plus);
    plusBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onStep(true);
    });

    zoom.appendChild(scopeEl);
    zoom.appendChild(minusBtn);
    zoom.appendChild(pctBtn);
    zoom.appendChild(plusBtn);
    header.appendChild(zoom);

    zoom.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

    updateUI();
    console.log('[ed-zoom] ready page=' + page + ' mode=' + mode);
  }

  function boot() {
    initUi();
    if (page === 'crystal') {
      var lf = document.getElementById('lineFrame');
      if (lf) lf.addEventListener('load', function () {
        resetCrystalFactor(); bindCrystalLineFrame(); scheduleReport();
      });
      bindCrystalLineFrame();
    }
    if (page === 'knowledge') {
      var tries = 0;
      (function tryBase() {
        var svg = document.getElementById('kbMap');
        if (svg && svg.childNodes.length > 0 && kbLabelK() > 0) { kbCaptureBase(); reportNow(); return; }
        if (tries++ < 20) setTimeout(tryBase, 120);
      })();
    }
    reportNow();
    [200, 600, 1200, 2500].forEach(function (ms) {
      setTimeout(reportNow, ms);
    });
    if (window.MutationObserver && document.body) {
      var obs = new MutationObserver(function () { scheduleReport(); });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'hidden'], subtree: true });
      var view = document.getElementById('view');
      if (view) obs.observe(view, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', function () { scheduleReport(); });

  /* 调试/自动化测试用只读状态 + 操作入口（等价顶栏按钮） */
  window.__edZoom = {
    step: function (dir) { onStep(Number(dir) > 0); return curPct(); },
    reset: function () { onReset(); return curPct(); },
    setMode: function (m) { setMode(m === 'page' ? 'page' : 'model'); return mode; },
    toggle: function () { adapter.toggle(); reportNow(); return curPct(); },
    state: function () {
      return {
        page: page, mode: mode, supported: adapter.supported(), effectiveModel: effectiveModel(),
        pct: curPct(), min: curMin(), max: curMax(), pagePct: pagePct,
        cssZoom: document.documentElement.style.zoom || ''
      };
    }
  };
})();
