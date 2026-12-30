# -*- coding: utf-8 -*-
"""EduDesk-open · 从 EduDesk 主工程同步 4 个演示页（只读源，不改主工程任何文件）。

用法（在任意目录运行均可）：
  python tools/sync_from_edudesk.py              # 复制：先清掉目标里的 5 个目录再整体复制
  python tools/sync_from_edudesk.py --check      # 只对比不写盘；有差异退出码 1
  python tools/sync_from_edudesk.py --src "E:\\key project-fork1\\EduDesk\\web\\sites"

同步范围：_vendor / crystal-lab / molecule / ptable / knowledge
（textbook 课本预览、livebook 活页课本 不属在线站，不复制。）
"""
from __future__ import annotations

import argparse
import hashlib
import shutil
import sys
from pathlib import Path

DIRS = ('_vendor', 'crystal-lab', 'molecule', 'ptable', 'knowledge')
ROOT = Path(__file__).resolve().parents[1]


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


def main() -> int:
    ap = argparse.ArgumentParser(description='把 EduDesk\\web\\sites 的 4 个演示页同步到在线站')
    ap.add_argument('--src', default=str(default_src()), help='源目录（默认 ..\\EduDesk\\web\\sites）')
    ap.add_argument('--dst', default=str(ROOT), help='目标目录（默认本在线站根目录）')
    ap.add_argument('--check', action='store_true', help='只对比，不写盘')
    args = ap.parse_args()
    src, dst = Path(args.src), Path(args.dst)
    if not src.is_dir():
        print(f'[FAIL] 源目录不存在: {src}')
        return 2

    if args.check:
        s, d = snapshot(src), snapshot(dst)
        miss = sorted(set(s) - set(d))
        extra = sorted(set(d) - set(s))
        diff = sorted(k for k in set(s) & set(d) if s[k] != d[k])
        print(f'源 {src}: {len(s)} 文件   目标 {dst}: {len(d)} 文件')
        for label, items in (('缺', miss), ('多', extra), ('不同', diff)):
            if items:
                print(f'  {label} {len(items)} 项:')
                for k in items[:20]:
                    print('    ', k)
                if len(items) > 20:
                    print(f'     … 另 {len(items) - 20} 项')
        ok = not (miss or extra or diff)
        print('[OK] 两端一致' if ok else '[DIFF] 存在差异（去掉 --check 运行可对齐）')
        return 0 if ok else 1

    total_files = 0
    total_bytes = 0
    for d in DIRS:
        sdir, ddir = src / d, dst / d
        if not sdir.is_dir():
            print(f'[FAIL] 源缺目录: {sdir}')
            return 2
        if ddir.exists():
            shutil.rmtree(ddir)
        shutil.copytree(sdir, ddir)
        files = [f for f in ddir.rglob('*') if f.is_file()]
        size = sum(f.stat().st_size for f in files)
        total_files += len(files)
        total_bytes += size
        print(f'  {d:<12} {len(files):>3} 文件 {size:>10,} B')
    print(f'[OK] {src} → {dst}：{total_files} 文件 / {total_bytes:,} B')

    # 入口页品牌标：与离线主界面共用同一份 assets/logo.svg
    logo_src = src.parent / 'assets' / 'logo.svg'
    logo_dst = dst / 'assets' / 'logo.svg'
    if logo_src.is_file():
        logo_dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(logo_src, logo_dst)
        print(f'  assets/logo.svg  {logo_dst.stat().st_size:>10,} B')
    else:
        print(f'[WARN] 源缺入口页图标: {logo_src}')
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
