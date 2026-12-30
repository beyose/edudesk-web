# EduDesk-Web · 教学演示在线站

> **定位**：`EduDesk-Web` 是 EduDesk 教学演示页的**云端网页发布工程**——把 4 个演示页放到公网，同事、学生用浏览器直接访问。
> **架构口径（2026-12-30 用户确认）**：**Win 主工程是唯一主干，Mac 端和 APK 端基于 Win 端，Web 网页发布基于 APK 端**。因此 Web 端 4 个演示页直接以 APK 端演示页产物为同步源，保留 APK 顶栏、缩放组与周期表首次不空白修复。
> **源码与发布产物分离**：仓库根目录只放**混淆/压缩后的发布产物** + 入口导航页 + 构建脚本 + 文档；**不放 EduDesk 软件源码，也不放未混淆的演示页源码**。未混淆的暂存工作副本在本地 `.staging/sites/`（已 `.gitignore`，不入库）。旧「物理专版」归档在 `..\EduDesk-Web-旧物理专版归档-20261230\`（本目录外，可随时删除）。

## 当前状态（2026-12-31）

| 项目 | 值 |
|---|---|
| 本地项目目录 | `E:\key project-fork1\EduDesk-Web`（已由旧名改名） |
| GitHub 仓库 | <https://github.com/beyose/edudesk-web>（Public，`main` 分支根目录 = 站点根；**远端改名/推送待 GitHub 授权后完成**） |
| 主站 | <https://beyose.github.io/edudesk-web/>（**新地址待推送后生效**） |
| 版本号 | `v0.806`（同步自 `EduDesk\web\index.html` 的 `APP_VERSION`；`tools\sync_from_apk.py` 自动对齐） |
| 演示页同步源 | `..\EduDesk-Apk\app\src\main\assets\www\sites`（APK 产物，只读） |
| 发布方式 | JS 混淆（javascript-obfuscator）+ CSS 压缩（clean-css）+ HTML 压缩（html-minifier-terser） |
| 构建脚本 | `tools/build/build_site.mjs`、`tools/build/obf-config.json` |

## 站点内容

| 页面 | 目录 | 说明 | 文件数 |
|---|---|---|---:|
| 入口导航 | `index.html` | 首页实时立体动效卡片（晶胞 / CH₄ / 3D 周期表 / 思维导图）+ 友情链接 + 访问线路 + 深浅切换 + 整页缩放 `− 100% ＋` | 1 |
| 晶体结构 | `crystal-lab/` | 立体 / 线稿 · 17 种晶体 · 数据驱动（APK 端顶栏 + 返回 + 缩放组） | 6 |
| 三维分子 | `molecule/` | 离线 3D · 52 个分子 · 可测键长键角（APK 端顶栏 + 返回 + 缩放组） | 62 |
| 元素周期表 | `ptable/` | 118 种元素 · 分类 / 相态 / 电子排布 · 首次点击不出现空白表 | 3 |
| 知识库 | `knowledge/` | 思维导图 · 卡片 · 价类图 · 有机网络（标注「建设中」） | 7 |
| 共享资源 | `_vendor/` | theme.css / three r187 / fullscreen / element-colors / APK apk-shell + Web web-shell | 16 |

不含：`textbook`（课本预览）、`livebook`（活页课本）—— 依赖本机教材库，不属在线站。

## 在线版 UI 约定（4 个演示页向 APK 端全面靠齐）

- **入口导航页顶栏**：沿用 40px 顶栏样式（`--card` 底 + 1px 底边线）；左侧真实离线 logo + `Edu` 黑 / `Desk` 主题色 + `教学演示 · Web版` + `v0.806`；右侧 `.act` 深浅按钮 + 缩放组 `− 100% ＋`。按用户要求，**首页只做整页缩放 50%–200%（步进 25%，点百分比恢复 100%），不提供「模型 / 整页」开关**，也不放全屏按钮。
- **首页版式（参考「理见科学」）**：Hero 标题 + 4 张演示卡片（2 列，≤720px 单列）。每张卡片上半部分是实时 Canvas 2D 立体动效舞台（16:10）：面心立方晶胞、CH₄ 球棍模型、118 个元素球组成的立体周期表、思维导图；内联原生 JS、无外部依赖。下半部分：离线图标 + 规模小标 + 16px 标题 + 说明 + 主题色「进入演示 →」。
- **首页友情链接**：2 列卡片，新窗口打开：**理见科学 · 化学**（`https://seesciencelab.com/#chemistry`）、**活页课本 · 化学**（`https://livebook.kuketang.cn/chemistry/`）；下方为「访问线路」（仅 GitHub Pages 主站）与页脚。
- **4 个演示页顶栏（APK 平板顶栏 + 浏览器桥接）**：
  - 页面来自 APK `assets/www/sites`，原生带 `../_vendor/apk-shell.css` 与 `apk-shell.js`。Web 端注入 `../_vendor/web-shell.js/css`，定义 `window.EduShell` 浏览器桥（`pageUi='1'`、返回、`isPhone`、缩放状态），让 APK 顶栏在浏览器里渲染出 **返回 + 品牌/页内按钮 + 深浅切换 + 「模型/整页」二段开关 + − 100% ＋**。
  - **缩放基准**：桌面/平板浏览器（触屏平板 + 鼠标）下页面布局按 **1400 设计宽 / 0.8 CSS zoom** 呈现，**顶栏 `100%` 视觉等效 APK 平板的 0.8 倍适屏基准**（整页 100% → zoom 0.8，110% → 0.88，5% 步进，100–400%）。**触屏手机**按 APK 手机口径：viewport 固定 `width=1240`、根 zoom=1，由浏览器缩放到设备宽（`EduShell.isPhone()='1'` 时 APK 顶栏切 `html.apk-phone` 样式）。
  - **模型缩放**向画布派发原生 `wheel` 事件复用各页滚轮逻辑（晶体 50–400%、分子 50–400%、周期表仅 `view-3d` 时 62–210%、知识库 50–400%）；**整页缩放**用 `document.documentElement.style.zoom`（APK 由宿主 `WebView.zoomBy` 实现，浏览器无宿主，用 CSS zoom 等价）；切换到整页时模型缩放归位 100%，切回模型时整页缩放归位 100%。测试钩子 `window.__edZoom = { step, reset, setMode, toggle, state }`。
  - **全屏显示按钮隐藏（跟 APK 一致）**：4 页自带全屏按钮（晶体 `#actFull`/`#actFullLine`；分子 `#full`；周期表 `#p3dFull`；知识库 `#kbFullBtn`）始终 `display:none`，顶栏右侧留给主题切换 + 缩放组；浏览器全屏仍可用 F11。
  - **周期表首次不空白**：沿用 APK 对 `ptable/index.html` 的 `<body class="view-3d">` 修复，首屏直接渲染 3D 周期表。
  - **窄屏**：≤900px 主题按钮与缩放组只留图标；≤700px 桌面窄窗隐藏品牌文字、页面原操作按钮图标化、隐藏知识库搜索框兜底（触屏手机走 width=1240，不命中此媒体查询）。
- **5 页主题统一**：`localStorage['eduspace.theme']`（light / dark），默认浅色；切换时同步晶体页 `edudesk.crystal.theme`、分子页 `molecule.bg`，并就地刷新 3D 背景（不重载页面）。入口页切过后进入子页自动保持一致。

## 目录结构

```
EduDesk-Web/
├─ index.html            在线站入口（导航页，人工维护，不参与混淆）
├─ .nojekyll             GitHub Pages 必须：否则 Jekyll 会吞掉 _vendor/
├─ assets/logo.svg       离线主界面图标（sync 脚本从 EduDesk\web\assets 复制）
├─ _vendor/              共享主题、three、APK apk-shell、Web web-shell（发布产物）
├─ crystal-lab/  molecule/  ptable/  knowledge/   发布产物（混淆/压缩后，勿手改）
├─ tools/
│   ├─ sync_from_apk.py      从 APK assets/www/sites 复制 4 页与 vendor 到 .staging\sites + 对齐版本号 + 打补丁
│   ├─ apply_web_patches.py  校验 APK 壳与周期表修复 + 注入 web-shell.js/css 与 4 页深浅切换按钮（幂等）
│   ├─ web/web-shell.js|css  Web 端桥接层 + 主题按钮 + 0.8 基准/手机分支/全屏隐藏/窄屏兜底
│   ├─ build/build_site.mjs  构建：调试（--debug 不混淆）/ 发布（混淆 + 压缩）
│   ├─ build/obf-config.json 混淆参数（seed 固定 20261230）
│   └─ check_site.py         站点体检（必需文件 / 相对引用 / 无占位域残留）
├─ docs/在线部署与镜像说明.md
└─ README.md
```

## 构建流程（调试不混淆，正式发布才混淆）

```powershell
cd 'E:\key project-fork1\EduDesk-Web'
$py = 'E:\key project-fork1\EduDesk\.venv\Scripts\python.exe'

# 1) 从 APK 产物同步 4 页 → .staging\sites（未混淆）+ 注入 web-shell 与主题按钮 + 对齐版本号
& $py tools\sync_from_apk.py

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
- 只混淆页面 JS（`data/` 下的数据文件原样）与 HTML 内联 `<script>`（importmap / JSON 除外）；`_vendor/` 原样复制；入口页 `index.html` 不混淆。
- `compact` + `identifierNamesGenerator: hexadecimal` + `stringArray`（阈值 0.6，rotate/shuffle）；**关闭** controlFlowFlattening / deadCodeInjection / selfDefending / debugProtection；`renameGlobals: false`、`renameProperties: false`。
- 不改文件名和目录层级，保持相对引用与 importmap 不变。
- 混淆后须用无头 Edge 检查 5 页主题/缩放切换与 4 页渲染（见 `docs/在线部署与镜像说明.md` §6）。

## 本地预览

```powershell
cd 'E:\key project-fork1\EduDesk-Web'
E:\key project-fork1\EduDesk\.venv\Scripts\python.exe -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/
```

## 在线地址

| 线路 | 根地址 |
|---|---|
| 主站 · GitHub Pages | `https://beyose.github.io/edudesk-web/` |

- 主站仓库 `https://github.com/beyose/edudesk-web`（账号 **beyose**，本地 remote 使用干净地址，不保存 token）。
- **jsDelivr 不再作为 HTML 入口**：2026-12-30 实测 Gcore / TestingCF 对 HTML 文件返回 `text/plain`，浏览器点开会直接显示网页源码；`cdn.jsdelivr.net` 连接被重置，Fastly 301 到本机被重置的 `raw.githubusercontent.com`，statically.io / raw.githack.com 本机 20 秒超时。首页「访问线路」只保留 GitHub Pages 主站。

## 维护约定

- **不改 Win 主工程**（`EduDesk`）与 APK 工程（`EduDesk-Apk`）；演示页更新遵循「Win 主干 → APK 产物 → Web 同步」：先在 Win 改，AI 打包 APK，再运行 `sync_from_apk.py` 同步到 `.staging\sites`。
- Web 端需要的改动（主题按钮、返回/缩放桥、入口页、线路）只在 `EduDesk-Web` 做：入口页直接改 `index.html`，4 个子页改 `tools/web/web-shell.js|css` 或 `tools/apply_web_patches.py`，**不反向改主工程/APK**。
- 调试过程不混淆，只有正式发布才运行 `node build_site.mjs`（发布模式）混淆压缩；推送前必须 `check_site.py` + 无头 Edge 验收。
- 发布步骤、镜像缓存刷新、验收清单、排障：见 [`docs/在线部署与镜像说明.md`](docs/在线部署与镜像说明.md)。
