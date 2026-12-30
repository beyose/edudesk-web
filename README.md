# EduDesk-open · 教学演示在线站

> **定位（2026-12-30）**：`EduDesk-open` 是**云端部署工程**——把 EduDesk 的 4 个教学演示页放到公网，同事、学生用浏览器直接访问。
> **源码与发布产物分离**：仓库根目录只放**混淆/压缩后的发布产物** + 入口导航页 + 构建脚本 + 文档；**不放 EduDesk 软件源码，也不放未混淆的演示页源码**。
> 未混淆的暂存工作副本在本地 `.staging/sites/`（已 `.gitignore`，不入库）。原「物理专版」已废弃，旧内容归档在 `..\EduDesk-open-旧物理专版归档-20261230\`（本目录外，可随时删除）。

## 当前状态（2026-12-30）

| 项目 | 值 |
|---|---|
| GitHub 仓库 | <https://github.com/beyose/edudesk-open>（Public，`main` 分支根目录 = 站点根） |
| 主站 | <https://beyose.github.io/edudesk-open/> |
| 镜像 · Fastly | `https://fastly.jsdelivr.net/gh/beyose/edudesk-open@main/` |
| 镜像 · Gcore | `https://gcore.jsdelivr.net/gh/beyose/edudesk-open@main/` |
| 镜像 · TestingCF | `https://testingcf.jsdelivr.net/gh/beyose/edudesk-open@main/` |
| 版本号 | `v0.806`（同步自 `EduDesk\web\index.html` 的 `APP_VERSION`；`sync_from_edudesk.py` 自动对齐） |
| 发布方式 | JS 混淆（javascript-obfuscator）+ CSS 压缩（clean-css）+ HTML 压缩（html-minifier-terser） |
| 构建脚本 | `tools/build/build_site.mjs`、`tools/build/obf-config.json` |

## 站点内容

| 页面 | 目录 | 说明 | 文件数 | 大小（发布产物） |
|---|---|---|---:|---:|
| 入口导航 | `index.html` | 首页实时立体动效卡片（晶胞 / CH₄ / 3D 周期表 / 思维导图）+ 友情链接 + 访问线路 + 深浅切换 + 整页缩放 `− 100% ＋` | 1 | 46,067 B |
| 晶体结构 | `crystal-lab/` | 立体 / 线稿 · 17 种晶体 · 数据驱动 | 6 | 715,118 B |
| 三维分子 | `molecule/` | 离线 3D · 52 个分子 · 可测键长键角 | 62 | 405,155 B |
| 元素周期表 | `ptable/` | 118 种元素 · 分类 / 相态 / 电子排布 | 3 | 228,891 B |
| 知识库 | `knowledge/` | 思维导图 · 卡片 · 价类图 · 有机网络（标注「建设中」） | 7 | 465,223 B |
| 共享资源 | `_vendor/` | theme.css / three r187 / fullscreen / element-colors 等 + `open-shell.js/css` | 14 | 848,264 B |

不含：`textbook`（课本预览）、`livebook`（活页课本）—— 依赖本机教材库，不属在线站。

## 在线版 UI 约定（对齐离线/APK）

- **入口导航页顶栏**：采用本地教学演示 4 页的 40px 顶栏样式（`--card` 底 + 1px 底边线）；
  左侧真实离线 logo + `Edu` 黑 / `Desk` 主题色 + `教学演示 · 在线版` + `v0.806`；右侧 `.act` 深浅按钮 + 缩放组 `− 100% ＋`。按用户要求，**首页只做整页缩放 50%–200%（步进 25%，点百分比恢复 100%），不提供「模型 / 整页」开关**，也不放全屏按钮。
- **首页版式（参考「理见科学」）**：Hero 标题 + 4 张演示卡片（2 列，≤720px 单列）。每张卡片上半部分是**实时 Canvas 2D 立体动效舞台**（16:10）：面心立方晶胞（14 原子 + 24 键持续旋转）、CH₄ 球棍模型（正四面体旋转）、118 个元素球组成的倾斜立体周期表（按类别着色、轻微起伏）、思维导图（中心节点 + 7 分支 + 流光连线）；动效为内联原生 JS、无外部依赖，支持 Hover 视差、离开视口暂停、`prefers-reduced-motion` 静帧。下半部分：离线图标 + 规模小标（字号 11）+ 16px 标题 + 说明 + 主题色「进入演示 →」+ 圆形箭头按钮。
- **首页友情链接**：卡片网格 2 列，新窗口打开（`target="_blank" rel="noopener noreferrer"`）：**理见科学 · 化学**（`https://seesciencelab.com/#chemistry`）、**活页课本 · 化学**（`https://livebook.kuketang.cn/chemistry/`）；下方仍为「访问线路」与页脚。
- **4 个子页顶栏**：沿用各页原本的 40px 顶栏，由 `_vendor/open-shell.js` 额外注入同款 `.act` 深浅切换按钮与 **APK 平板演示页同款缩放组**（`.apk-shell-zoom`）：二段滑块「模型 ⇄ 整页」+ `− 100% ＋`。模型缩放派发原生 wheel 事件复用各页滚轮逻辑（晶体 50–400%、分子 50–400%、周期表仅 `view-3d` 时 62–210%、知识库 50–400%）；整页缩放用 `document.documentElement.style.zoom`（100–400%，步进 5%，点百分比复位 100%，切回模型时复位）。各页自带「全屏显示」按钮按 APK 处理**始终隐藏**（`#actFull/#actFullLine/#full/#p3dFull/#kbFullBtn`），顶栏右侧留给主题与缩放组；≤900px 范围开关与主题按钮只留图标。
- **5 页主题统一**：`localStorage['eduspace.theme']`（light / dark），默认浅色；切换时同步晶体页 `edudesk.crystal.theme`、分子页 `molecule.bg`，并就地刷新 3D 背景（不重载页面）。入口页切过后进入子页自动保持一致。
- **5 页图标**：入口页品牌标用离线 `assets/logo.svg`；4 张卡片图标原样取自离线主界面侧栏/ICONS（box / graphStar / sheet / library，24 视图 stroke-width 2）。

## 目录结构

```
EduDesk-open/
├─ index.html            在线站入口（导航页，源文件，长期维护，不参与混淆）
├─ .nojekyll             GitHub Pages 必须：否则 Jekyll 会吞掉 _vendor/
├─ assets/logo.svg       离线主界面图标（sync 脚本从 EduDesk\web\assets 复制）
├─ _vendor/              共享主题与 three（发布产物，含 open-shell.js/css）
├─ crystal-lab/  molecule/  ptable/  knowledge/   发布产物（混淆/压缩后，勿手改）
├─ tools/
│   ├─ sync_from_edudesk.py  从 EduDesk\web\sites 同步到 .staging\sites + 打补丁 + 对齐版本号
│   ├─ apply_open_patches.py 给 4 个子页注入主题切换按钮（幂等）
│   ├─ open/open-shell.js|css  open 端主题按钮 + APK 同款缩放组（模型/整页）补丁源文件
│   ├─ build/build_site.mjs  构建：调试（--debug 不混淆）/ 发布（混淆 + 压缩）
│   ├─ build/obf-config.json 混淆参数（seed 固定 20261230）
│   └─ check_site.py         站点体检（必需文件 / 相对引用 / 无占位域残留）
├─ docs/在线部署与镜像说明.md
└─ README.md
```

## 构建流程（调试不混淆，正式发布才混淆）

```powershell
cd 'E:\key project-fork1\EduDesk-open'
$py = 'E:\key project-fork1\EduDesk\.venv\Scripts\python.exe'

# 1) 同步主工程 4 页 → .staging\sites（未混淆）+ 打 open 端补丁 + 对齐入口页版本号
& $py tools\sync_from_edudesk.py

# 2) 调试构建（不混淆、不压缩，直接拷到站点根，用于开发调试，勿提交）
cd tools\build
node build_site.mjs --debug

# 3) 正式发布构建（JS 混淆 + HTML/CSS 压缩 → 站点根；提交/推送前必须跑这一步）
node build_site.mjs

# 4) 体检
cd ..\..
& $py tools\check_site.py
```

混淆策略（`tools/build/obf-config.json`，偏稳）：
- 只混淆页面 JS（`data/` 下的数据文件原样）与 HTML 内联 `<script>`（importmap / JSON 除外）；`_vendor/` 原样复制。
- `compact` + `identifierNamesGenerator: hexadecimal` + `stringArray`（阈值 0.6，rotate/shuffle）；**关闭** controlFlowFlattening / deadCodeInjection / selfDefending / debugProtection；`renameGlobals: false`、`renameProperties: false`（保证内联事件、DOM API、import 路径不被改坏）。
- 不改文件名和目录层级，保持相对引用与 importmap 不变。
- 混淆后须用无头 Edge 检查 5 页主题/缩放切换与 4 页渲染（见 `docs/在线部署与镜像说明.md` §6）。

## 本地预览

```powershell
cd 'E:\key project-fork1\EduDesk-open'
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/
```

## 在线地址与镜像

| 线路 | 根地址 |
|---|---|
| 主站 · GitHub Pages | `https://beyose.github.io/edudesk-open/` |
| 镜像 · jsDelivr Gcore | `https://gcore.jsdelivr.net/gh/beyose/edudesk-open@main/` |
| 镜像 · jsDelivr TestingCF | `https://testingcf.jsdelivr.net/gh/beyose/edudesk-open@main/` |
| 镜像 · jsDelivr Fastly（备用） | `https://fastly.jsdelivr.net/gh/beyose/edudesk-open@main/` |

- 主站与镜像内容一致；`index.html` 的「访问线路」区块自动标出当前所在线路，可整行复制发给同事/学生。
- GitHub 账号为 **beyose**（本地仓库 remote 用干净地址 `https://github.com/beyose/edudesk-open.git`，不保存 token）。
- 2026-12-30 本机（广州）实测：`github.com` / `api.github.com` 可直连（`git push` 到 github.com:443 偶发超时，此时改用 GitHub Git Data API 推送）；`cdn.jsdelivr.net` 连接被重置；`gcore` / `testingcf` 200 可用；`fastly` 晚些时候会 301 到 `raw.githubusercontent.com`（本机被重置），故入口线路与文档均把 Gcore / TestingCF 排在前面。

## 维护约定

- **不改 Win 主工程**（`EduDesk`）；演示页的通用更新先在 `EduDesk\web\sites` 改，再用 `sync_from_edudesk.py` 同步到暂存目录。
- 在线版需要的改动（主题按钮、入口页、线路）只在 open 端做：入口页直接改 `index.html`，4 个子页改 `tools/open/open-shell.js` 或 `tools/apply_open_patches.py`，**不反向改主工程**。
- 推送前必须：`node build_site.mjs`（发布模式，混淆）→ `check_site.py` → 真实浏览器/无头 Edge 验收。
- 发布步骤、镜像缓存刷新、验收清单、排障：见 [`docs/在线部署与镜像说明.md`](docs/在线部署与镜像说明.md)。
