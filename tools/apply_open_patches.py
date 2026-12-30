# -*- coding: utf-8 -*-
"""EduDesk-open 专用补丁：给 4 个演示页顶栏注入「浅色 / 深色」切换按钮。

在同步得到的未混淆暂存目录（默认 EduDesk-open/.staging/sites）上操作，
不改 EduDesk 主工程任何文件；重复运行幂等（已注入则跳过）。
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_STAGE = ROOT / '.staging' / 'sites'
ASSET_SRC = ROOT / 'tools' / 'open'

THEME_BTN = '''<button class="act ed-theme-btn" type="button" data-ed-theme-toggle title="切换深色" aria-label="切换深色">
        <svg class="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        <svg class="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <span class="ed-theme-label">深色</span>
      </button>
      '''

# 每个页面：在哪些 <button ...> 之前插入主题按钮（晶体页立体 / 线稿两组操作各一个）
PAGES = {
    'crystal-lab/index.html': ['<button class="act" id="actFull"', '<button class="act" id="actFullLine"'],
    'molecule/index.html': ['<button class="act" id="full"'],
    'ptable/index.html': ['<button class="act" id="p3dFull"'],
    'knowledge/index.html': ['<button class="act" id="kbFullBtn"'],
}

LINK_TAG = '<link rel="stylesheet" href="../_vendor/open-shell.css">'
SCRIPT_TAG = '<script src="../_vendor/open-shell.js"></script>'
THEME_LINK_RE = re.compile(r'<link\s+rel="stylesheet"\s+href="\.\./_vendor/theme\.css"\s*/?>')


def patch_html(path: Path, anchors: list[str]) -> str:
    html = path.read_text(encoding='utf-8')
    notes = []
    if 'open-shell.css' not in html:
        m = THEME_LINK_RE.search(html)
        if not m:
            raise RuntimeError(f'找不到 theme.css 引用: {path}')
        html = html[:m.end()] + '\n  ' + LINK_TAG + html[m.end():]
        notes.append('css')
    if 'open-shell.js' not in html:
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
    path.write_text(html, encoding='utf-8')
    return ','.join(notes) if notes else '已是最新'


def main() -> int:
    ap = argparse.ArgumentParser(description='给暂存演示页注入 open 端浅色/深色切换按钮')
    ap.add_argument('--stage', default=str(DEFAULT_STAGE), help='暂存目录（默认 EduDesk-open/.staging/sites）')
    args = ap.parse_args()
    stage = Path(args.stage)
    if not stage.is_dir():
        print(f'[FAIL] 暂存目录不存在: {stage}（先运行 tools/sync_from_edudesk.py）')
        return 2

    for name in ('open-shell.css', 'open-shell.js'):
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
    print('[OK] open 端主题切换按钮补丁完成')
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
