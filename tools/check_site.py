# -*- coding: utf-8 -*-
"""EduDesk-open 在线站体检（只读）。

查什么：
  1. 必需文件在不在（入口页、.nojekyll、4 个演示页、three、晶体数据）
  2. 页面里所有相对引用（href/src、importmap、JS import/fetch、CSS url()）能否落到真实文件
  3. 有没有绝对根路径引用（/xxx，GitHub Pages 子路径 + jsDelivr 镜像下都会 404）
  4. 有没有宿主机占位域残留（workbench.local / books.local / livebook.local 等）

退出码：0 全过；1 有失败项。
"""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
SITE_DIRS = ('_vendor', 'crystal-lab', 'molecule', 'ptable', 'knowledge')
REQUIRED = (
    'index.html', '.nojekyll', 'assets/logo.svg',
    'crystal-lab/index.html', 'molecule/index.html', 'ptable/index.html', 'knowledge/index.html',
    '_vendor/theme.css', '_vendor/r187/three.module.min.js', '_vendor/r187/three.core.min.js',
    'crystal-lab/data/crystals.json', 'molecule/data/molecules.js',
)
FORBIDDEN = ('workbench.local', 'books.local', 'books-meta.local', 'livebook.local')
TEXT_EXT = {'.html', '.js', '.css', '.json', '.txt'}

IMPORT_FROM = re.compile(
    r'''(?:import|export)\s+[^;]*?from\s*["']([^"']+)["']'''
    r'''|import\s*\(\s*["']([^"']+)["']\s*\)'''
    r'''|import\s+["']([^"']+)["']'''
)
FETCH_RE = re.compile(r'''fetch\s*\(\s*["']([^"']+)["']''')
CSS_URL = re.compile(r'''url\(\s*['"]?([^'")]+)['"]?\s*\)''')
SKIP_SCHEMES = ('data:', 'blob:', 'mailto:', 'tel:', 'javascript:', 'about:')


class HtmlRefCollector(HTMLParser):
    """只收 HTML 标签属性与 importmap 内容，忽略 <script> 里的 JS 字符串（避免误报）。"""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.refs: list[str] = []
        self.importmaps: list[str] = []
        self._in_importmap = False
        self._buf: list[str] = []

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        for k in ('src', 'href'):
            v = d.get(k)
            if v:
                self.refs.append(v)
        if tag == 'script' and (d.get('type') or '').strip().lower() == 'importmap':
            self._in_importmap = True
            self._buf = []

    def handle_endtag(self, tag):
        if tag == 'script' and self._in_importmap:
            self._in_importmap = False
            self.importmaps.append(''.join(self._buf))

    def handle_data(self, data):
        if self._in_importmap:
            self._buf.append(data)


def site_text_files():
    files = [ROOT / 'index.html']
    for d in SITE_DIRS:
        for f in sorted((ROOT / d).rglob('*')):
            if f.is_file() and f.suffix.lower() in TEXT_EXT:
                files.append(f)
    return files


def clean_ref(ref: str) -> str | None:
    ref = ref.strip()
    if not ref or ref.startswith('#') or ref.startswith('//'):
        return None
    low = ref.lower()
    if any(low.startswith(s) for s in SKIP_SCHEMES):
        return None
    if re.match(r'^[a-z][a-z0-9+.-]*:', low):
        return None
    ref = ref.split('#', 1)[0].split('?', 1)[0]
    ref = unquote(ref).strip()
    return ref or None


def main() -> int:
    errors: list[str] = []
    warns: list[str] = []

    for rel in REQUIRED:
        if not (ROOT / rel).is_file():
            errors.append(f'缺必需文件：{rel}')

    files = site_text_files()
    refs_checked = 0
    for f in files:
        if not f.is_file():
            continue
        rel_f = f.relative_to(ROOT).as_posix()
        try:
            text = f.read_text(encoding='utf-8', errors='replace')
        except OSError as e:
            errors.append(f'读不了 {rel_f}: {e}')
            continue
        for tok in FORBIDDEN:
            if tok in text:
                errors.append(f'宿主机占位域残留：{rel_f} 出现 {tok}')

        refs: list[str] = []
        ext = f.suffix.lower()
        if ext == '.html':
            col = HtmlRefCollector()
            try:
                col.feed(text)
                col.close()
            except Exception as e:
                errors.append(f'HTML 解析失败：{rel_f}: {e}')
            refs += col.refs
            for block in col.importmaps:
                try:
                    data = json.loads(block)
                    for v in (data.get('imports') or {}).values():
                        refs.append(str(v))
                except Exception as e:
                    errors.append(f'importmap 解析失败：{rel_f}: {e}')
        elif ext == '.js':
            for m in IMPORT_FROM.finditer(text):
                spec = next(g for g in m.groups() if g)
                if spec.startswith(('./', '../', '/')):   # 裸模块名（three 等）由 importmap 管，跳过
                    refs.append(spec)
            refs += [r for r in FETCH_RE.findall(text) if r.startswith(('./', '../', '/'))]
        elif ext == '.css':
            refs += [u for u in CSS_URL.findall(text) if u.startswith(('./', '../', '/'))]

        for raw in refs:
            ref = clean_ref(raw)
            if ref is None:
                continue
            if ref.startswith('/'):
                errors.append(f'绝对根路径引用（镜像/子路径会 404）：{rel_f} → {raw}')
                continue
            target = (f.parent / ref).resolve()
            refs_checked += 1
            if not target.is_file():
                errors.append(f'引用找不到文件：{rel_f} → {raw}')
            elif ROOT.resolve() not in target.parents and target != ROOT:
                warns.append(f'引用指向站点外：{rel_f} → {raw}')

    total_files = 0
    total_bytes = 0
    skip_parts = {'.git', '.verify', '.staging', 'node_modules', '__pycache__'}
    for p in ROOT.rglob('*'):
        if p.is_file() and not (skip_parts & set(p.parts)):
            total_files += 1
            total_bytes += p.stat().st_size

    print(f'站点根：{ROOT}')
    print(f'站点文件：{total_files} 个 / {total_bytes:,} B；文本扫描 {len(files)} 个；校验相对引用 {refs_checked} 条')
    for w in warns:
        print('  [WARN]', w)
    if errors:
        print(f'[FAIL] {len(errors)} 项：')
        for e in errors[:60]:
            print('  -', e)
        if len(errors) > 60:
            print(f'  … 另 {len(errors) - 60} 项')
        return 1
    print('[PASS] 必需文件齐全，相对引用全部可解析，无宿主机占位域、无绝对根路径引用')
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
