/* ============================================================================
 * EduDesk APK 分支微调 · 演示页顶栏合并 + 预览区缩放（web-overrides/_vendor/apk-shell.js）
 * ----------------------------------------------------------------------------
 * 背景：安卓平板（卓易通 APK）原来在演示页上方叠一条宿主 Compose 顶栏（返回 / 标题 / 缩放 / 刷新），
 *       视觉上「双顶栏」且占掉一行高度。分支微调规则：以 Win 端页面为主干，安卓端只做小改——
 *       把「返回」放到页面自带 40px 顶栏最左（品牌标题之前），把「缩放范围 + − 百分比 ＋」放到同一顶栏最右；
 *       刷新按钮去掉（页面本身都有「重置视角」）；4 个页面的「全屏显示」按钮在平板端隐藏（APK 本就行沉浸显示）。
 *       来源：web-overrides 层，Win 主干 HTML 不含本文件。
 *
 * 缩放范围（v0.701 新增）：顶栏缩放组最左是「模型 ⇄ 整页」滑动开关（二段式滑块，可点选或横向滑动切换，默认模型）
 *   · 模型（默认）：只缩放中间预览区的模型（向页面自己的模型画布派发原生 wheel 事件，复用各页自带的
 *     滚轮缩放逻辑 —— 相机距离/视图缩放，画面重新渲染保持清晰），顶栏、侧栏、悬浮控件一律不动；
 *   · 整页：沿用宿主 WebView.zoomBy()（DemoZoomLayout），整页等比缩放；
 *   · 缩放范围（v0.702 用户确认分开定限，相对适屏，100% = 适屏）：
 *     模型 50%～400%（立体周期表页面自身 view.zoom 下限 0.62，故其模型下限为 62%，由 minPct 回报宿主）；
 *     整页 100%～400%（只放大不缩小）；
 *   · 双指捏合 / 双击走同一套模式：宿主 DemoZoomLayout 在模型模式下把比例转发给 window.__apkZoom.pinch()，
 *     在整页模式下仍按原来的 WebView 缩放。
 *   · 无模型可缩的视图（周期表平面模式、知识库卡片视图）或手机端（宿主顶栏）：
 *     本脚本定义 window.__apkZoom / __apkZoomMode 供宿主调用，模型模式不可用时自动退回整页缩放。
 *
 * 生效条件：仅当安卓宿主注入 window.EduShell 时运行（Win / Mac / 浏览器直接打开不引入本文件）。
 * 图标：复用 Lucide 原路径（chevron-left / minus / plus / box / layout-dashboard，与主工程 ICONS 同源）。
 * 桥接：EduShell.back() / pageUi() / setZoomMode(mode) / zoomState(mode, supported, pct, minPct, maxPct) /
 *       zoomOut() / zoomIn() / resetZoom() / sync()；宿主整页缩放后回调 window.__apkShellZoom(pct)。
 * 日志：console.log('[apk-zoom] ...') / '[apk-shell] ready' / '[apk-shell] zoom state ...'，adb logcat -s EduDeskWeb 查看。
 * ========================================================================== */
(function () {
  'use strict';
  var host = (typeof window.EduShell !== 'undefined' && window.EduShell) ? window.EduShell : null;
  // v0.713：手机 / 平板统一页内顶栏（pageUi=1）；手机额外按 html.apk-phone 只自适应页内 <header> 尺寸
  var inPageUi = false;
  var isPhone = false;
  if (host) {
    try { inPageUi = String(host.pageUi ? host.pageUi() : '0') === '1'; } catch (e) { inPageUi = false; }
    try { isPhone = String(host.isPhone ? host.isPhone() : '0') === '1'; } catch (e) { isPhone = false; }
  }

  var SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  // 路径原样来自 EduDesk/web/index.html ICONS（Lucide 官方 SVG）
  var ICON = {
    back: SVG_OPEN + '<path d="m15 18-6-6 6-6"/></svg>',
    minus: SVG_OPEN + '<path d="M5 12h14"/></svg>',
    plus: SVG_OPEN + '<path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    box: SVG_OPEN + '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>' +
      '<path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    page: SVG_OPEN + '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/>' +
      '<rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>'
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function callHost(name, arg) {
    try {
      if (host && typeof host[name] === 'function') {
        if (arg === undefined) host[name](); else host[name](arg);
      }
    } catch (e) {
      console.warn('[apk-shell] EduShell.' + name + ' failed: ' + e);
    }
  }

  /* ========================================================================
   * 一、模型缩放适配器（只缩放预览区模型，不动页面 UI）
   * ====================================================================== */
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

  /** 向画布派发原生 wheel 事件：等价 Win 端鼠标滚轮，走页面自己的缩放处理器 */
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
  var CRYSTAL_WHEEL_K = 0.01 * Math.log(0.95);   // 负数

  function crystalCanvas() {
    if (document.body && document.body.classList.contains('mode-line')) return null; // 线稿模式无滚轮缩放
    return pickCanvas('#view canvas', null);
  }
  /* 线稿模式：立体画布在 #lineFrame(iframe, 同源) 内，模型是 #stage 里那张 SVG；
     只对 SVG 做 CSS transform 缩放（外层 .stage overflow:hidden），顶栏/侧栏/参考视图都不动 */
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
  var crystalLineEl = null;      // 上一次被 transform 的线稿 SVG（重置时清掉）
  function crystalLineSet(target) {
    var svg = crystalLineSvg();
    if (!svg) return;
    target = clamp(target, 0.5, 4);   // 50%～400%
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
    target = clamp(target, 0.5, 4);   // 50%～400%
    if (Math.abs(target - crystalFactor) < 0.0005) return;
    var ratio = target / crystalFactor;
    var dy = -Math.log(ratio) / CRYSTAL_WHEEL_K;  // ratio>1 → dy>0
    fireWheel(cv, dy);
    crystalFactor = target;
  }

  /* ---------- 三维分子模型：mviewer / mol-shape / orbital 三套画布滚轮都按 deltaY 符号缩放（<0 拉近） ---------- */
  var molNotches = 0;                 // >0 = 拉近的滚轮格数，<0 = 拉远的滚轮格数
  var MOL_MIN_NOTCHES = -9;           // 1.08^-9 ≈ 0.500 → 50%
  var MOL_MAX_NOTCHES = 18;           // 1.08^18 ≈ 3.996 → 400%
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

  /* ---------- 元素周期表：p3d.js 滚轮改 view.zoom（deltaY < 0 拉近），页面自身范围 [0.62, 2.1]，默认 1.0 ---------- */
  var p3dFactor = 1;
  var P3D_MIN_FACTOR = 0.62;          // 页面自身下限 0.62，模型模式最小 62%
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
    var dy = -Math.log(ratio) / 0.0012;  // ratio>1 → dy<0
    fireWheel(cv, dy);
    p3dFactor = target;
  }

  /* ---------- 知识库：kb.js 导图 SVG（自己已有缩放条 / 滚轮，滚轮 deltaY < 0 拉近，k 范围 [0.25, 2.6]） ---------- */
  var kbBaseK = 0;       // 「适应窗口」时的 view.k，用于把导图自己的 k% 归一化成 100 = 适屏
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
  /** 模型缩放下限：导图自身 k 最低 0.25，若 50% 低于它则按 k 的下限折算（不超过 50） */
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
  /** 设定导图相对适屏倍数（0.5～4），转成若干次页面原生滚轮（页面单次滚轮比例夹在 [0.5, 2]） */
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
    /** 顶栏 ＋ / − 步进：相对当前倍数 ×/÷ 1.25 */
    step: function (inward) {
      if (!this.supported()) return false;
      if (page === 'crystal') crystalSet(crystalFactor * (inward ? 1.25 : 1 / 1.25));
      else if (page === 'molecule') molStep(inward);
      else if (page === 'ptable') p3dSet(p3dFactor * (inward ? 1.25 : 1 / 1.25));
      else if (page === 'knowledge') kbStep(inward);
      return true;
    },
    /** 双指捏合：连续比例倍数 ratio（>1 放大），落到各页自己的缩放口径 */
    pinch: function (ratio) {
      if (!this.supported() || !isFinite(ratio) || ratio <= 0) return false;
      if (page === 'crystal') crystalSet(crystalFactor * ratio);
      else if (page === 'molecule') molSetFactor(molFactor() * ratio);
      else if (page === 'ptable') p3dSet(p3dFactor * ratio);
      else if (page === 'knowledge') kbSetFactor(kbFactor() * ratio);
      return true;
    },
    /** 回适屏（100%） */
    reset: function () {
      if (!this.supported()) return false;
      if (page === 'crystal') crystalSet(1);
      else if (page === 'molecule') molApplyNotches(0);
      else if (page === 'ptable') p3dSet(1);
      else if (page === 'knowledge') {
        var btn = document.getElementById('kbFit');
        if (btn) {
          btn.click();
          kbCaptureBase();   // fitView 会算出一个新的 k，重记基准
        }
      }
      return true;
    },
    /** 双击：非 2 倍（含 50% 缩小态）→ 2 倍，已在 2 倍附近 → 回适屏 */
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

  /* ---------- 页面自己改了相机 / 切换内容时：把适配器的相对倍数对齐回 100% ---------- */
  function resetCrystalFactor() {
    crystalFactor = 1;
    if (crystalLineEl) {
      try { crystalLineEl.style.transform = ''; } catch (e) {}
      crystalLineEl = null;
    }
  }
  function resetMolNotches() { molNotches = 0; }

  /* 线稿 iframe：换示例 / 恢复默认 / iframe 重载后，模型缩放归 100% 并重新汇报可缩状态 */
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
        // 换章节 / 切学段会重新 fitView：等页面布局完重记适屏基准
        setTimeout(function () { kbCaptureBase(); scheduleReport(); }, 120);
      } else if (t.closest('#kbZoomIn') || t.closest('#kbZoomOut')) {
        scheduleReport();
      }
    }
  }, true);

  /* ========================================================================
   * 二、缩放状态 + 通知宿主
   * ====================================================================== */
  var mode = 'model';       // 'model' = 模型；'page' = 整页
  var pagePct = 100;        // 宿主推送的整页缩放百分比（__apkShellZoom）
  var lastLogState = '';

  function effectiveModel() { return mode === 'model' && adapter.supported(); }
  function curPct() { return effectiveModel() ? adapter.pct() : pagePct; }
  function curMin() { return effectiveModel() ? adapter.minPct() : 100; }
  function curMax() { return effectiveModel() ? adapter.maxPct() : 400; }

  var reportScheduled = false;

  /* 页面顶栏（<header>）的实际背景色（沿祖先找第一个不透明背景色），转成 #rrggbb 回传给宿主铺状态栏 */
  var lastTopBarHex = '';
  function resolveTopBarBgHex() {
    var el = document.querySelector('header');
    while (el && el.nodeType === 1) {
      var c = '';
      try { c = window.getComputedStyle(el).backgroundColor || ''; } catch (e) {}
      var m = c.match(/^rgba?\(([^)]+)\)$/);
      if (m) {
        var parts = m[1].split(',').map(parseFloat);
        var a = parts.length >= 4 ? parts[3] : 1;
        if (a > 0.01) {
          return '#' + [parts[0], parts[1], parts[2]].map(function (n) {
            n = Math.max(0, Math.min(255, Math.round(n)));
            return (n < 16 ? '0' : '') + n.toString(16);
          }).join('');
        }
      }
      el = el.parentElement;
    }
    return '';
  }

  function reportNow() {
    reportScheduled = false;
    var supported = adapter.supported();
    var pct = adapter.pct();
    var minPct = adapter.minPct();
    var maxPct = adapter.maxPct();
    if (inPageUi) updateUI();
    if (inPageUi && host && typeof host.topBarColor === 'function') {
      var bg = resolveTopBarBgHex();
      if (bg && bg !== lastTopBarHex) {
        lastTopBarHex = bg;
        try { host.topBarColor(bg); } catch (e) { /* 忽略 */ }
      }
    }
    if (host && typeof host.zoomState === 'function') {
      try { host.zoomState(mode, supported, pct, minPct, maxPct); } catch (e) { /* 忽略 */ }
    }
    var key = mode + '|' + (supported ? 1 : 0) + '|' + pct + '|' + minPct + '|' + maxPct + '|' + pagePct;
    if (key !== lastLogState) {
      lastLogState = key;
      console.log('[apk-shell] zoom state mode=' + mode + ' supported=' + supported + ' pct=' + pct +
        ' min=' + minPct + ' max=' + maxPct + ' pagePct=' + pagePct);
    }
  }
  function scheduleReport() {
    if (reportScheduled) return;
    reportScheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(reportNow); else setTimeout(reportNow, 16);
  }

  /** 宿主整页缩放变化 → 缓存并刷新页内百分比（整页模式 / 无模型视图下显示） */
  window.__apkShellZoom = function (pct) {
    pct = Math.round(Number(pct) || 0);
    if (pct <= 0) return;
    pagePct = clamp(pct, 100, 400);
    console.log('[apk-shell] page zoom push pct=' + pagePct);
    if (inPageUi) updateUI();
    scheduleReport();
  };

  /** 宿主（手机端顶栏）切换缩放范围时同步到页内状态；不回调宿主，避免循环 */
  window.__apkZoomMode = function (m) {
    if (m !== 'model' && m !== 'page') return;
    mode = m;
    if (inPageUi) updateUI();
    reportNow();
  };

  /** 宿主 / 页内控件共用的模型缩放入口（__apkZoom）：操作后立即向宿主回报状态 */
  window.__apkZoom = {
    step: function (dir) {
      var ok = adapter.step(Number(dir) > 0);
      reportNow();
      return ok;
    },
    pinch: function (ratio) {
      var ok = adapter.pinch(Number(ratio));
      reportNow();
      return ok;
    },
    reset: function () {
      var ok = adapter.reset();
      reportNow();
      return ok;
    },
    toggle: function () {
      adapter.toggle();
      reportNow();
      return true;
    },
    pct: function () { return adapter.pct(); },
    minPct: function () { return adapter.minPct(); },
    maxPct: function () { return adapter.maxPct(); },
    supported: function () { return adapter.supported(); }
  };

  /* ========================================================================
   * 三、平板页内顶栏控件（返回 + 缩放范围 + − 百分比 ＋）
   * ====================================================================== */
  var pctBtn = null;
  var minusBtn = null;
  var plusBtn = null;
  var scopeEl = null;      // 模型 ⇄ 整页 二段滑动开关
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

  function onModelStep(inward) {
    if (effectiveModel()) {
      adapter.step(inward);
      reportNow();
    } else {
      reportNow();
      callHost(inward ? 'zoomIn' : 'zoomOut');
    }
  }
  function onModelReset() {
    if (effectiveModel()) {
      adapter.reset();
      reportNow();
    } else {
      reportNow();
      callHost('resetZoom');
    }
  }
  function setMode(next) {
    if (next !== 'model' && next !== 'page') return;
    if (mode === next) return;
    mode = next;
    updateUI();
    callHost('setZoomMode', mode);   // 宿主：整页模式接管双指捏合；切回模型时把整页缩放归位适屏
    if (mode === 'page') callHost('sync'); // 让宿主把当前整页百分比回推一次
    reportNow();
  }

  function initUi() {
    document.documentElement.classList.add('apk-root');
    if (isPhone) document.documentElement.classList.add('apk-phone');
    var header = document.querySelector('header');
    if (!header) {
      console.warn('[apk-shell] 未找到页面顶栏 <header>，跳过');
      return;
    }
    if (header.querySelector('.apk-shell-back')) return; // 防重复注入

    // 1) 返回：页面顶栏最左（品牌标题之前）
    var back = mkBtn('apk-shell-btn apk-shell-back', '返回', '返回', ICON.back);
    back.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      callHost('back');
    });
    header.insertBefore(back, header.firstChild);

    // 2) 缩放组：[模型 ⇄ 整页 滑动开关] − 百分比 ＋，贴顶栏最右（页面原有按钮之后）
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
    // 滑动切换：在开关上横向滑动（≥14px）按方向切档（滑块在左=模型、右=整页），松手后吞掉紧随的 click
    // 捕获指针：滑出开关范围后仍能收到 pointerup（真机高密度屏滑动距离会超过开关宽度）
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
        setMode(dx > 0 ? 'page' : 'model');   // 向右滑 → 整页，向左滑 → 模型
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
      onModelStep(false);
    });

    pctBtn = mkBtn('apk-shell-zpct', '点击恢复适屏', '当前缩放 100%，点击恢复适屏', '100%');
    pctBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onModelReset();
    });

    plusBtn = mkBtn('apk-shell-zbtn', '放大', '放大', ICON.plus);
    plusBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onModelStep(true);
    });

    zoom.appendChild(scopeEl);
    zoom.appendChild(minusBtn);
    zoom.appendChild(pctBtn);
    zoom.appendChild(plusBtn);
    header.appendChild(zoom);

    // 防止页面自己的顶栏快捷键/拖拽事件吃掉按钮手势
    zoom.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    back.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

    updateUI();
    schedulePhoneBarFit();
    console.log('[apk-shell] ready mode=' + mode + ' page=' + page + ' phone=' + (isPhone ? 1 : 0));
    callHost('sync');
  }

  /* ========================================================================
   * 三·补、手机页内顶栏尺寸适配（v0.713；仅 html.apk-phone 生效，平板不受影响）
   *  - 只调整页面自带 <header>：按可用宽度等比放大/缩小控件，目标最大 1.4 倍
   *    （40px → 56px CSS，手机横屏约 38dp，接近平板顶栏高度）；
   *  - 绝不改页面三栏 / 两栏结构与正文视口，多端共享同一套页面源码。
   * ====================================================================== */
  var phoneFitScheduled = false;
  var phoneBarS = 0;

  function computePhoneBarFit() {
    phoneFitScheduled = false;
    if (!isPhone) return;
    var header = document.querySelector('header');
    if (!header || header.clientWidth <= 0) return;
    header.style.setProperty('--apk-s', '1');
    var cs = window.getComputedStyle(header);
    var gap = parseFloat(cs.columnGap || cs.gap || '0') || 0;
    var pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    var total = pad;
    var items = 0;
    var kids = header.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el.nodeType !== 1 || el.hidden) continue;
      var st = window.getComputedStyle(el);
      if (st.display === 'none') continue;
      if (!el.classList.contains('grow') && !el.classList.contains('spacer')) {
        total += el.getBoundingClientRect().width;
      }
      items++;
    }
    if (items > 1) total += gap * (items - 1);
    var avail = header.clientWidth;
    var s = clamp(avail / Math.max(total, 1), 0.75, 1.4);
    header.style.setProperty('--apk-s', s.toFixed(3));
    header.style.setProperty('--apk-bar-h', (40 * s).toFixed(1) + 'px');
    if (Math.abs(s - phoneBarS) > 0.01) {
      phoneBarS = s;
      console.log('[apk-phone] bar fit total=' + Math.round(total) + ' avail=' + avail + ' s=' + s.toFixed(3));
    }
  }

  function schedulePhoneBarFit() {
    if (!isPhone || phoneFitScheduled) return;
    phoneFitScheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(computePhoneBarFit);
    else setTimeout(computePhoneBarFit, 16);
  }

  window.__apkPhoneBarSync = function () {
    if (isPhone) computePhoneBarFit();
  };
  if (isPhone) window.addEventListener('resize', schedulePhoneBarFit);

  /* ========================================================================
   * 四、初始化 + DOM 变化回报（视图切换会改变「当前有没有模型可缩」）
   * ====================================================================== */
  function boot() {
    if (inPageUi) initUi();
    if (page === 'crystal') {
      var lf = document.getElementById('lineFrame');
      if (lf) lf.addEventListener('load', function () {
        resetCrystalFactor(); bindCrystalLineFrame(); scheduleReport();
      });
      bindCrystalLineFrame();
    }
    // 知识库：等导图渲染完记录「适屏」基准 k（未渲染时 #kbZoomVal 还是占位 100%）
    if (page === 'knowledge') {
      var tries = 0;
      (function tryBase() {
        var svg = document.getElementById('kbMap');
        if (svg && svg.childNodes.length > 0 && kbLabelK() > 0) { kbCaptureBase(); reportNow(); return; }
        if (tries++ < 20) setTimeout(tryBase, 120);
      })();
    }
    reportNow();
    if (isPhone) schedulePhoneBarFit();
    // 稍后再报几次：分子页 / 周期表模块（three.js module）加载完才有画布
    [200, 600, 1200, 2500].forEach(function (ms) {
      setTimeout(function () { reportNow(); if (isPhone) schedulePhoneBarFit(); }, ms);
    });

    // 视图切换（周期表 立体↔平面、晶体 立体↔线稿、分子 场景切换、知识库 导图↔卡片）会改 hidden/class
    if (window.MutationObserver && document.body) {
      var obs = new MutationObserver(function () { scheduleReport(); schedulePhoneBarFit(); });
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
})();