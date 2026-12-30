# EduDesk-open · 教学演示在线站

> **定位（2026-12-30 调整）**：`EduDesk-open` 是**云端部署工程**——把 4 个教学演示页放到网络上，供同事、学生用浏览器直接访问。
> 只放静态网页（演示页 + `_vendor` + 入口导航页），**不放 EduDesk 软件源码**（`shell.py` / `core/` / `web/index.html` 等都不在这里）。
> 原「物理专版」已废弃，旧内容整体归档在 `..\EduDesk-open-旧物理专版归档-20261230\`（本目录外，可随时删除）。

## 站点内容

| 页面 | 目录 | 说明 | 文件数 | 大小 |
|---|---|---|---:|---:|
| 入口导航 | `index.html` | 4 张卡片 + 访问线路（主站 / 3 个镜像），深浅主题切换 | 1 | — |
| 晶体结构 | `crystal-lab/` | 立体 / 线稿 · 17 种晶体 · 数据驱动 | 6 | 622,971 B |
| 三维分子 | `molecule/` | 离线 3D · 52 个分子 · 可测键长键角 | 62 | 378,807 B |
| 元素周期表 | `ptable/` | 118 种元素 · 分类 / 相态 / 电子排布 | 3 | 211,269 B |
| 知识库 | `knowledge/` | 思维导图 · 卡片 · 价类图 · 有机网络（标注「建设中」） | 7 | 430,451 B |
| 共享资源 | `_vendor/` | theme.css / three r187 / fullscreen / element-colors 等 | 12 | 817,032 B |

合计 90 个页面文件，约 2.46 MB（2026-12-30 从 `EduDesk\web\sites` 复制，可用同步脚本重新对齐）。
不含：`textbook`（课本预览）、`livebook`（活页课本）—— 依赖本机教材库，不属在线站。

## 目录结构

```
EduDesk-open/
├─ index.html            在线站入口（导航页）
├─ .nojekyll             GitHub Pages 必须：否则 Jekyll 会吞掉 _vendor/
├─ _vendor/              共享主题与 three（与四页同级，页面用 ../_vendor/ 引用）
├─ crystal-lab/  molecule/  ptable/  knowledge/
├─ docs/
│   └─ 在线部署与镜像说明.md   GitHub Pages 发布 + jsDelivr 镜像 + 更新 SOP + 排障
├─ tools/
│   ├─ sync_from_edudesk.py  从 EduDesk\web\sites 同步 4 页 + _vendor（只读源）
│   └─ check_site.py         站点体检（必需文件 / 相对引用 / 无占位域残留）
└─ README.md
```

## 本地预览

```powershell
cd 'E:\key project-fork1\EduDesk-open'
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/
```

## 体检与同步

```powershell
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe tools\check_site.py
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe tools\sync_from_edudesk.py --check   # 只对比
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe tools\sync_from_edudesk.py           # 重新复制
```

维护约定：
- **不改 Win 主工程**（`EduDesk`）；演示页的更新先在 `EduDesk\web\sites` 改（或直接从主工程复制过来），再用 `sync_from_edudesk.py` 复制到本目录。
- 复制到 open 端之后，**只在本目录做在线版需要的改动**（入口页、线路、部署/镜像配置），不反向改主工程。
- 本地演示页改动未同步前，`--check` 会列出缺 / 多 / 不同。

## 在线地址与镜像（仓库创建并推送后生效）

| 线路 | 根地址 |
|---|---|
| 主站 · GitHub Pages | `https://lin074.github.io/edudesk-open/` |
| 镜像 · jsDelivr Fastly | `https://fastly.jsdelivr.net/gh/Lin074/edudesk-open@main/` |
| 镜像 · jsDelivr Gcore | `https://gcore.jsdelivr.net/gh/Lin074/edudesk-open@main/` |
| 镜像 · jsDelivr TestingCF | `https://testingcf.jsdelivr.net/gh/Lin074/edudesk-open@main/` |

- 当前状态：站点文件与本地 git 提交已就绪；**GitHub 仓库 `Lin074/edudesk-open` 尚未创建/推送**（本机无 GitHub 凭据），推上去并开启 Pages 后上面四条线路才可访问。
- 2026-12-30 本机（广州）实测：`github.com`、`api.github.com` 可达；`cdn.jsdelivr.net` 连接被重置，`fastly` / `gcore` / `testingcf` / `jsdelivr.b-cdn.net` 均 200 —— 所以镜像默认给 `fastly` 等备用节点。
- 发布步骤、镜像缓存刷新、验收清单、排障：见 [`docs/在线部署与镜像说明.md`](docs/在线部署与镜像说明.md)。
