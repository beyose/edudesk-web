/* ============================================================================
   EduDesk 演示页统一全屏按钮 · 2026-12-25
   ----------------------------------------------------------------------------
   四个页面（crystal-lab / molecule / ptable / knowledge）共用，保证：
     · 文案 4 字双态：全屏显示 / 退出全屏
     · 图标取 Lucide v0.469.0：maximize / minimize
     · fullscreenchange（含 webkit 前缀）同步文案、title、aria-pressed 与 .on
     · 点击与 Esc 统一走 exitFullscreen，含 Promise 拒绝处理
     · 进入 / 退出后由调用方 onChange 自行补布局
   用法：
     <script src="../_vendor/fullscreen.js"></script>
     EduFullscreen.bind(document.getElementById('xxx'), { onChange: function (on) { ... } });
   ========================================================================== */
(function () {
  'use strict';

  var ICON_MAXIMIZE = '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>';
  var ICON_MINIMIZE = '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>';

  function getElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function exitFullscreen() {
    var ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (!ex) return;
    try {
      var p = ex.call(document);
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (e) { /* 浏览器不支持 / 已被原生 Esc 退出 */ }
  }

  function requestFullscreen() {
    var root = document.documentElement;
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req) return null;
    try {
      var p = req.call(root);
      return (p && typeof p.catch === 'function') ? p : null;
    } catch (e) { return null; }
  }

  function toggle() {
    if (getElement()) { exitFullscreen(); return; }
    var p = requestFullscreen();
    if (p) p.catch(function () { /* 拒绝时保持普通态，不抛未处理异常 */ });
  }

  function sync(btn) {
    if (!btn) return;
    var on = !!getElement();
    var label = btn.querySelector('.fs-label') || btn.querySelector('span');
    btn.classList.toggle('on', on);
    btn.title = on ? '退出全屏（Esc）' : '全屏显示（Esc 退出）';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (label) label.textContent = on ? '退出全屏' : '全屏显示';
    var svg = btn.querySelector('svg');
    if (svg) svg.innerHTML = on ? ICON_MINIMIZE : ICON_MAXIMIZE;
  }

  function bind(btn, opts) {
    if (!btn) return null;
    opts = opts || {};
    sync(btn);
    btn.addEventListener('click', function (e) {
      if (e) e.preventDefault();
      toggle();
    });
    var onChange = function () {
      sync(btn);
      if (typeof opts.onChange === 'function') opts.onChange(!!getElement());
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    /* 全屏时 Esc 一律先退全屏，不让页面里其他 Esc 快捷键跟着触发 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.keyCode !== 27) return;
      if (!getElement()) return;
      if (e.preventDefault) e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      else if (e.stopPropagation) e.stopPropagation();
      exitFullscreen();
    }, true);
    return { sync: function () { sync(btn); }, toggle: toggle, exit: exitFullscreen };
  }

  window.EduFullscreen = {
    element: getElement,
    exit: exitFullscreen,
    request: requestFullscreen,
    toggle: toggle,
    sync: sync,
    bind: bind
  };
})();