# -*- coding: utf-8 -*-
"""EduDesk-Web 专用补丁：在 APK 演示页产物之上叠加 Web 端浏览器桥接层。

同步源（只读）：EduDesk-Apk\\app\\src\\main\\assets\\www\\sites
  —— 已是 Win 主干 + APK web-overrides 叠加后的正式产物：
     · 4 个演示页已引用 ../_vendor/apk-shell.{css,js}，顶栏合并 / 缩放组 / 隐藏全屏由 APK 脚本接管；
     · ptable/index.html 已带 <body class="view-3d">（修复首次点击先闪空白周期表）。

本脚本在暂存目录（默认 EduDesk-Web/.staging/sites）上做 Web 差异（幂等）：
  1) 复制 tools/web/web-shell.{css,js} → _vendor/
  2) 给 4 个演示页在 theme.css 之后注入 web-shell.css / web-shell.js（早于页面脚本与 apk-shell.js）
  3) 给 4 个演示页顶栏注入「浅色 / 深色」切换按钮（APK 无此按钮，由系统主题控制）
  4) 校验 APK 关键修复仍在（apk-shell 引用 / ptable view-3d / 全屏按钮锚点）
  5) 给 crystal-lab/lab.js 的 fit() 打 Web 端兼容补丁：用 clientWidth/clientHeight（布局像素）
     代替 getBoundingClientRect（会带 CSS zoom 的视觉缩放；桌面兜底 zoom 0.8 时会把画布尺寸
     缩成容器的 0.8 倍，导致立体晶体偏移/裁切）。触屏平板/手机走 viewport 时两者一致，无副作用。
  6) 给 molecule/index.html 打 WebGL 上下文创建失败自动重试补丁：首次 new WebGLRenderer
     抛 'Error creating WebGL context.' 时延迟重建（最多 4 次），全部失败后给出可操作的
     Web 端提示，不再显示「请从 EduDesk 内部打开本页」。

不改 Win 主工程、不改 APK 工程；重复运行幂等。
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_STAGE = ROOT / '.staging' / 'sites'
ASSET_SRC = ROOT / 'tools' / 'web'

THEME_BTN = '''<button class="act ed-theme-btn" type="button" data-ed-theme-toggle title="切换深色" aria-label="切换深色">
        <svg class="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        <svg class="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <span class="ed-theme-label">深色</span>
      </button>
      '''

PAGES = {
    'crystal-lab/index.html': ['<button class="act" id="actFull"', '<button class="act" id="actFullLine"'],
    'molecule/index.html': ['<button class="act" id="full"'],
    'ptable/index.html': ['<button class="act" id="p3dFull"'],
    'knowledge/index.html': ['<button class="act" id="kbFullBtn"'],
}

LINK_TAG = '<link rel="stylesheet" href="../_vendor/web-shell.css">'
SCRIPT_TAG = '<script src="../_vendor/web-shell.js"></script>'
THEME_LINK_RE = re.compile(r'<link\s+rel="stylesheet"\s+href="\.\./_vendor/theme\.css"\s*/?>')

CRYSTAL_FIT_OLD = '''      const r = host.getBoundingClientRect();
      const w = Math.max(2, Math.round(r.width || host.clientWidth || 1));
      const h = Math.max(2, Math.round(r.height || host.clientHeight || 1));'''
CRYSTAL_FIT_NEW = '''      // EduDesk-Web 兼容：用布局尺寸（clientWidth/Height），避免桌面 CSS zoom 0.8 下
      // getBoundingClientRect 返回缩放后的视觉尺寸，导致 canvas 只有容器的 0.8 倍、模型偏移。
      const w = Math.max(2, Math.round(host.clientWidth || 1));
      const h = Math.max(2, Math.round(host.clientHeight || 1));'''


def patch_crystal_fit(stage: Path) -> str:
    p = stage / 'crystal-lab' / 'lab.js'
    if not p.is_file():
        raise RuntimeError(f'缺少页面脚本: {p}')
    js = p.read_text(encoding='utf-8')
    if 'host.clientWidth || 1' in js and 'EduDesk-Web 兼容' in js:
        return '已是最新'
    if CRYSTAL_FIT_OLD not in js:
        raise RuntimeError(f'{p}: 找不到 crystal fit() 锚点（APK 源可能已变更，请同步检查补丁）')
    js = js.replace(CRYSTAL_FIT_OLD, CRYSTAL_FIT_NEW, 1)
    p.write_text(js, encoding='utf-8')
    return 'fit 尺寸用 clientWidth/Height'


def patch_molecule_webgl_retry(stage: Path) -> str:
    """Web 端：三维分子 WebGL 上下文创建失败时自动重试，替换误导性的 EduDesk 内部打开提示。"""
    p = stage / 'molecule' / 'index.html'
    if not p.is_file():
        raise RuntimeError(f'缺少页面: {p}')
    html = p.read_text(encoding='utf-8')
    if 'EduDesk-Web WebGL 重试' in html:
        return '已是最新'

    old_viewer = 'let viewer = null, current = null;'
    new_viewer = (
        'let viewer = null, current = null;\n'
        '/* EduDesk-Web WebGL 重试：浏览器 GPU 上下文偶发/被其他 3D 页占满时，延迟重建而不是直接报错 */\n'
        'let webglRetries = 0, webglRetryTimer = 0;'
    )
    if old_viewer not in html:
        raise RuntimeError(f'{p}: 找不到 viewer 变量锚点（APK 源可能已变更）')
    html = html.replace(old_viewer, new_viewer, 1)

    old_load = 'async function load(key, quiet) {\n  const m = MOLS.find(x => x.k === key) || MOLS[0];'
    new_load = (
        'async function load(key, quiet) {\n'
        '  if (!quiet) { webglRetries = 0; clearTimeout(webglRetryTimer); webglRetryTimer = 0; }\n'
        '  const m = MOLS.find(x => x.k === key) || MOLS[0];'
    )
    if old_load not in html:
        raise RuntimeError(f'{p}: 找不到 load() 锚点（APK 源可能已变更）')
    html = html.replace(old_load, new_load, 1)

    old_catch = (
        "  } catch (e) {\n"
        "    hint.textContent = '加载失败：' + e.message + '（请从 EduDesk 内部打开本页）';\n"
        "    hint.style.display = 'grid';\n"
        "  }"
    )
    new_catch = (
        "  } catch (e) {\n"
        "    const msg = (e && e.message) ? String(e.message) : '';\n"
        "    if (/Error creating WebGL context/i.test(msg) && webglRetries < 4) {\n"
        "      webglRetries++;\n"
        "      hint.textContent = '正在重试 3D 画布…（' + webglRetries + '/4）';\n"
        "      hint.style.display = 'grid';\n"
        "      clearTimeout(webglRetryTimer);\n"
        "      webglRetryTimer = setTimeout(() => load(key, true), 500 * webglRetries);\n"
        "      return;\n"
        "    }\n"
        "    hint.textContent = /Error creating WebGL context/i.test(msg)\n"
        "      ? '无法创建 3D 画布：请关闭其他 3D 页面后刷新重试'\n"
        "      : '加载失败：' + msg;\n"
        "    hint.style.display = 'grid';\n"
        "  }"
    )
    if old_catch not in html:
        raise RuntimeError(f'{p}: 找不到 load() catch 锚点（APK 源可能已变更）')
    html = html.replace(old_catch, new_catch, 1)

    old_success = "    localStorage.setItem(K_LAST, m.k);\n  } catch (e) {"
    new_success = "    webglRetries = 0; clearTimeout(webglRetryTimer); webglRetryTimer = 0;\n    localStorage.setItem(K_LAST, m.k);\n  } catch (e) {"
    if old_success not in html:
        raise RuntimeError(f'{p}: 找不到 load() 成功收尾锚点（APK 源可能已变更）')
    html = html.replace(old_success, new_success, 1)

    p.write_text(html, encoding='utf-8')
    return 'WebGL 失败自动重试 4 次 + Web 提示'


def patch_html(path: Path, anchors: list[str]) -> str:
    html = path.read_text(encoding='utf-8')
    notes = []

    if 'apk-shell.js' not in html or 'apk-shell.css' not in html:
        raise RuntimeError(f'{path}: 缺少 APK apk-shell 引用（同步源应为 EduDesk-Apk assets 产物）')
    if not re.search(r'<body\b[^>]*\bclass="[^"]*\bview-3d\b', html) and path.parent.name == 'ptable':
        raise RuntimeError(f'{path}: 缺少 APK 周期表 <body class="view-3d"> 修复')

    if 'web-shell.css' not in html:
        m = THEME_LINK_RE.search(html)
        if not m:
            raise RuntimeError(f'找不到 theme.css 引用: {path}')
        html = html[:m.end()] + '\n  ' + LINK_TAG + html[m.end():]
        notes.append('css')
    if 'web-shell.js' not in html:
        if LINK_TAG in html:
            html = html.replace(LINK_TAG, LINK_TAG + '\n  ' + SCRIPT_TAG, 1)
        else:
            m = THEME_LINK_RE.search(html)
            html = html[:m.end()] + '\n  ' + SCRIPT_TAG + html[m.end():]
        notes.append('js')

    if 'data-ed-theme-toggle' not in html:
        for anchor in anchors:
            idx = html.find(anchor)
            if idx < 0:
                raise RuntimeError(f'{path.name}: 找不到注入锚点 {anchor}')
            html = html[:idx] + THEME_BTN + html[idx:]
        notes.append(f'buttons×{len(anchors)}')

    # web-shell 必须早于 apk-shell.js（defer 也按文档顺序，但确保在 head 中先出现）
    if html.find('web-shell.js') > html.find('apk-shell.js'):
        raise RuntimeError(f'{path}: web-shell.js 必须位于 apk-shell.js 之前')

    path.write_text(html, encoding='utf-8')
    return ','.join(notes) if notes else '已是最新'


def main() -> int:
    ap = argparse.ArgumentParser(description='给 APK 演示页暂存产物叠加 Web 端桥接层与主题切换按钮')
    ap.add_argument('--stage', default=str(DEFAULT_STAGE), help='暂存目录（默认 EduDesk-Web/.staging/sites）')
    args = ap.parse_args()
    stage = Path(args.stage)
    if not stage.is_dir():
        print(f'[FAIL] 暂存目录不存在: {stage}（先运行 tools/sync_from_apk.py）')
        return 2

    for name in ('web-shell.css', 'web-shell.js'):
        src = ASSET_SRC / name
        if not src.is_file():
            print(f'[FAIL] 缺少补丁资源: {src}')
            return 2
        dst = stage / '_vendor' / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        print(f'  _vendor/{name}  {dst.stat().st_size:,} B')

    for rel, anchors in PAGES.items():
        p = stage / rel
        if not p.is_file():
            print(f'[FAIL] 缺少页面: {p}')
            return 2
        print(f'  {rel:<28} {patch_html(p, anchors)}')
    print(f'  crystal-lab/lab.js           {patch_crystal_fit(stage)}')
    print(f'  molecule/index.html          {patch_molecule_webgl_retry(stage)}')
    print('[OK] Web 端桥接层 + 深浅切换按钮补丁完成（保留 APK apk-shell 与 ptable view-3d 修复）')
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
