# -*- coding: utf-8 -*-
"""EduDesk-Web · 从 EduDesk-Apk 站点产物同步 4 个演示页到暂存目录（只读源，不改 APK 工程）。

架构口径（用户确认）：
  EduDesk（Win 主干）→ EduDesk-Mac / EduDesk-Apk 基于 Win；EduDesk-Web 网页发布基于 APK 端。
  APK 的 assets/www/sites 已经是「Win 主干 + APK web-overrides」叠加后的产物，含：
    · APK 平板页内顶栏（apk-shell.js/css：返回 / 模型⇄整页 / − 100% ＋ / 隐藏全屏）；
    · ptable <body class="view-3d">（修复首次先闪空白周期表）；
    · APK assets 中 _vendor 实际目录名是 vendor（AAPT 不打包下划线目录），同步到 Web 时改回 _vendor。

流程（本脚本只负责同步，不做混淆）：
  1) APK assets/www/sites 的 4 个页面目录 + vendor → EduDesk-Web/.staging/sites（vendor → _vendor）
  2) 复制 Win 主工程 logo.svg → EduDesk-Web/assets/logo.svg（入口导航页图标）
  3) 把 Win 主工程 APP_VERSION 同步到入口导航页 index.html 的版本号
  4) 调用 tools/apply_web_patches.py，叠加 Web 端桥接层（EduShell 模拟、0.8 基准、主题按钮）

之后：
  · 调试：node tools/build/build_site.mjs --debug   （不混淆、不压缩，直接拷到站点根）
  · 发布：node tools/build/build_site.mjs           （JS 混淆 + HTML/CSS 压缩到站点根）

用法（在任意目录运行均可）：
  python tools/sync_from_apk.py              # 同步 + 打 Web 端补丁（写暂存目录）
  python tools/sync_from_apk.py --check      # 只对比 APK 源与暂存目录，有差异退出码 1
  python tools/sync_from_apk.py --src "E:\\key project-fork1\\EduDesk-Apk\\app\\src\\main\\assets\\www\\sites"
"""
from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STAGE = ROOT / '.staging' / 'sites'
APK_DIRS = ('crystal-lab', 'molecule', 'ptable', 'knowledge')


def default_src() -> Path:
    # E:\key project-fork1\EduDesk-Web\tools\.. -> E:\key project-fork1\EduDesk-Apk\app\src\main\assets\www\sites
    return ROOT.parent / 'EduDesk-Apk' / 'app' / 'src' / 'main' / 'assets' / 'www' / 'sites'


def default_win_web() -> Path:
    return ROOT.parent / 'EduDesk' / 'web'


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


def snapshot(base: Path):
    """按 Web 侧目录名（_vendor）建立快照；APK 源里对应 vendor。"""
    out = {}
    for d in ('_vendor',) + APK_DIRS:
        src_d = base / ('vendor' if d == '_vendor' else d)
        if not src_d.is_dir():
            continue
        for f in sorted(src_d.rglob('*')):
            if f.is_file():
                rel = f.relative_to(base).as_posix().replace('vendor/', '_vendor/', 1) if d == '_vendor' else f.relative_to(base).as_posix()
                out[rel] = (f.stat().st_size, sha(f))
    return out


def read_app_version() -> str | None:
    web_index = default_win_web() / 'index.html'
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
    html = re.sub(r'(EduDesk v)[0-9.]+( · 教学演示 Web版)', rf'\g<1>{version}\g<2>', html)
    html = re.sub(r'(EduDesk v)[0-9.]+( · 教学演示在线版)', rf'\g<1>{version}\g<2>', html)
    if html != old:
        idx.write_text(html, encoding='utf-8')
        print(f'  index.html 版本号 → v{version}')
    else:
        print(f'  index.html 版本号已是 v{version}')


def main() -> int:
    ap = argparse.ArgumentParser(description='把 EduDesk-Apk assets/www/sites 的 4 个演示页同步到 Web 暂存目录并打补丁')
    ap.add_argument('--src', default=str(default_src()), help='源目录（默认 ..\\EduDesk-Apk\\app\\src\\main\\assets\\www\\sites）')
    ap.add_argument('--stage', '--dst', dest='stage', default=str(STAGE), help='暂存目录（默认 .staging\\sites）')
    ap.add_argument('--check', action='store_true', help='只对比 APK 源与暂存目录，不写盘')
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
        print(f'APK 源 {src}: {len(s)} 文件   暂存 {stage}: {len(d)} 文件')
        for label, items in (('缺', miss), ('多', extra), ('不同', diff)):
            if items:
                print(f'  {label} {len(items)} 项:')
                for k in items[:20]:
                    print('    ', k)
                if len(items) > 20:
                    print(f'     … 另 {len(items) - 20} 项')
        ok = not (miss or extra or diff)
        print('[OK] 两端一致' if ok else '[DIFF] 存在差异（暂存目录含 Web 端补丁属正常；同步请去掉 --check 运行）')
        return 0 if ok else 1

    # 1) 4 个页面目录原样复制
    total_files = 0
    total_bytes = 0
    for d in APK_DIRS:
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

    # 2) APK assets 的 vendor/ → Web 的 _vendor/（页面引用 ../_vendor/...）
    vsrc = src / 'vendor'
    vdst = stage / '_vendor'
    if not vsrc.is_dir():
        print(f'[FAIL] 源缺目录: {vsrc}')
        return 2
    if vdst.exists():
        shutil.rmtree(vdst)
    shutil.copytree(vsrc, vdst)
    vfiles = [f for f in vdst.rglob('*') if f.is_file()]
    vsize = sum(f.stat().st_size for f in vfiles)
    total_files += len(vfiles)
    total_bytes += vsize
    print(f'  _vendor      {len(vfiles):>3} 文件 {vsize:>10,} B  ← APK vendor')
    print(f'[OK] {src} → {stage}：{total_files} 文件 / {total_bytes:,} B')

    # 3) 入口页品牌标：与离线主界面共用同一份 assets/logo.svg（来自 Win 主工程）
    win_web = default_win_web()
    logo_src = win_web / 'assets' / 'logo.svg'
    logo_dst = ROOT / 'assets' / 'logo.svg'
    if logo_src.is_file():
        logo_dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(logo_src, logo_dst)
        print(f'  assets/logo.svg  {logo_dst.stat().st_size:>10,} B')
    else:
        print(f'[WARN] 源缺入口页图标: {logo_src}')

    # 4) 入口导航页版本号与 Win 主工程 APP_VERSION 对齐
    ver = read_app_version()
    if ver:
        sync_landing_version(ver)
    else:
        print('[WARN] 未读到 APP_VERSION，入口页版本号保持不变')

    # 5) 注入 Web 端桥接层 + 深浅切换按钮（保留 APK apk-shell 与 ptable view-3d 修复）
    r = subprocess.run([sys.executable, str(ROOT / 'tools' / 'apply_web_patches.py'), '--stage', str(stage)])
    if r.returncode != 0:
        print('[FAIL] 注入 Web 端补丁失败')
        return r.returncode
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
