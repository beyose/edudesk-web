# -*- coding: utf-8 -*-
"""EduDesk-open · 从 EduDesk 主工程同步 4 个演示页到暂存目录（只读源，不改主工程任何文件）。

流程（本脚本只负责同步，不做混淆）：
  1) EduDesk\\web\\sites 的 5 个目录 → EduDesk-open\\.staging\\sites（未混淆的工作副本）
  2) 复制主工程 logo.svg → EduDesk-open\\assets\\logo.svg（入口导航页图标）
  3) 把主工程 APP_VERSION 同步到入口导航页 index.html 的版本号
  4) 调用 tools/apply_open_patches.py，给 4 个子页注入 open 端「浅色/深色」切换按钮

之后：
  · 调试：node tools/build/build_site.mjs --debug   （不混淆、不压缩，直接拷到站点根）
  · 发布：node tools/build/build_site.mjs           （JS 混淆 + HTML/CSS 压缩到站点根）

用法（在任意目录运行均可）：
  python tools/sync_from_edudesk.py              # 同步 + 打 open 端补丁（写暂存目录）
  python tools/sync_from_edudesk.py --check      # 只对比主工程与暂存目录，有差异退出码 1
  python tools/sync_from_edudesk.py --src "E:\\key project-fork1\\EduDesk\\web\\sites"
"""
from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path

DIRS = ('_vendor', 'crystal-lab', 'molecule', 'ptable', 'knowledge')
ROOT = Path(__file__).resolve().parents[1]
STAGE = ROOT / '.staging' / 'sites'


def default_src() -> Path:
    # E:\key project-fork1\EduDesk-open\tools\.. -> E:\key project-fork1\EduDesk\web\sites
    return ROOT.parent / 'EduDesk' / 'web' / 'sites'


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


def snapshot(base: Path):
    out = {}
    for d in DIRS:
        dp = base / d
        if not dp.is_dir():
            continue
        for f in sorted(dp.rglob('*')):
            if f.is_file():
                rel = f.relative_to(base).as_posix()
                out[rel] = (f.stat().st_size, sha(f))
    return out


def read_app_version(src: Path):
    web_index = src.parent / 'index.html'
    if not web_index.is_file():
        return None
    txt = web_index.read_text(encoding='utf-8', errors='replace')
    m = re.search(r"const APP_VERSION\s*=\s*EDITION\.appVersion\s*\|\|\s*'([0-9.]+)'", txt)
    return m.group(1) if m else None


def sync_landing_version(version: str) -> None:
    idx = ROOT / 'index.html'
    if not idx.is_file():
        return
    html = idx.read_text(encoding='utf-8')
    old = html
    html = re.sub(r'(<small class="brand-ver">v)[0-9.]+(</small>)', rf'\g<1>{version}\g<2>', html)
    html = re.sub(r'(EduDesk v)[0-9.]+( · 教学演示在线版)', rf'\g<1>{version}\g<2>', html)
    if html != old:
        idx.write_text(html, encoding='utf-8')
        print(f'  index.html 版本号 → v{version}')
    else:
        print(f'  index.html 版本号已是 v{version}')


def main() -> int:
    ap = argparse.ArgumentParser(description='把 EduDesk\\web\\sites 的 4 个演示页同步到 open 暂存目录并打补丁')
    ap.add_argument('--src', default=str(default_src()), help='源目录（默认 ..\\EduDesk\\web\\sites）')
    ap.add_argument('--stage', '--dst', dest='stage', default=str(STAGE), help='暂存目录（默认 .staging\\sites）')
    ap.add_argument('--check', action='store_true', help='只对比，不写盘（暂存目录含 open 端补丁，预期有少量差异）')
    args = ap.parse_args()
    src, stage = Path(args.src), Path(args.stage)
    if not src.is_dir():
        print(f'[FAIL] 源目录不存在: {src}')
        return 2

    if args.check:
        s, d = snapshot(src), snapshot(stage)
        miss = sorted(set(s) - set(d))
        extra = sorted(set(d) - set(s))
        diff = sorted(k for k in set(s) & set(d) if s[k] != d[k])
        print(f'主工程 {src}: {len(s)} 文件   暂存 {stage}: {len(d)} 文件')
        for label, items in (('缺', miss), ('多', extra), ('不同', diff)):
            if items:
                print(f'  {label} {len(items)} 项:')
                for k in items[:20]:
                    print('    ', k)
                if len(items) > 20:
                    print(f'     … 另 {len(items) - 20} 项')
        ok = not (miss or extra or diff)
        print('[OK] 两端一致' if ok else '[DIFF] 存在差异（暂存目录含 open 端主题补丁属正常；同步请去掉 --check 运行）')
        return 0 if ok else 1

    total_files = 0
    total_bytes = 0
    for d in DIRS:
        sdir, ddir = src / d, stage / d
        if not sdir.is_dir():
            print(f'[FAIL] 源缺目录: {sdir}')
            return 2
        if ddir.exists():
            shutil.rmtree(ddir)
        ddir.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(sdir, ddir)
        files = [f for f in ddir.rglob('*') if f.is_file()]
        size = sum(f.stat().st_size for f in files)
        total_files += len(files)
        total_bytes += size
        print(f'  {d:<12} {len(files):>3} 文件 {size:>10,} B')
    print(f'[OK] {src} → {stage}：{total_files} 文件 / {total_bytes:,} B')

    # 入口页品牌标：与离线主界面共用同一份 assets/logo.svg
    logo_src = src.parent / 'assets' / 'logo.svg'
    logo_dst = ROOT / 'assets' / 'logo.svg'
    if logo_src.is_file():
        logo_dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(logo_src, logo_dst)
        print(f'  assets/logo.svg  {logo_dst.stat().st_size:>10,} B')
    else:
        print(f'[WARN] 源缺入口页图标: {logo_src}')

    # 入口导航页版本号与主工程 APP_VERSION 对齐
    ver = read_app_version(src)
    if ver:
        sync_landing_version(ver)
    else:
        print('[WARN] 未读到 APP_VERSION，入口页版本号保持不变')

    # 注入 open 端「浅色/深色」切换按钮
    r = subprocess.run([sys.executable, str(ROOT / 'tools' / 'apply_open_patches.py'), '--stage', str(stage)])
    if r.returncode != 0:
        print('[FAIL] 注入 open 端补丁失败')
        return r.returncode
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
