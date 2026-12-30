共享模块（非 three，所有本地演示页共用，只在这里改）
====================================================
edlook.js          材质与光照真源（window.EDLook）：晶体页、分子页共用
element-colors.js  元素球配色真源（人教版教材口径，见 docs/元素配色表.md）
scene-colors.js    3D 场景深浅两套配色（背景/框线等，见 docs/主题令牌.md）
motion.js          自动旋转角速度统一常量（弧度/帧）
theme.css          设计令牌（--background / --primary / --radius 等）
scroll.css         滚动条统一样式（站点页与线稿 iframe 都引用）
range.css          滑块统一样式（input[type=range]，见前端代码规范 4.5）
range.js           滑块进度着色：为 range 写入 --range-pct，填充段走主题蓝
README.txt         本说明

使用约定：
  · 页面只从 ../_vendor/ 引用共享模块，不要复制一份进自己目录
    （2026-12-19 已删除遗留的 molecule/edlook.js 与 crystal-lab/vendor/three.min.js）。
  · 改共享模块 = 同时影响晶体/分子（以及后续接入的周期表），改完必须跑
    tools/health_check.py 与 tools/smoke.py 全部三页，再同步 Mac。

three.js 构建产物（离线，不走 CDN）
==================================

目录
----
r187/three.module.min.js   r187 · 376,437 B · esbuild 0.25.0 --minify 自行压缩
r187/three.core.min.js     r187 · 395,906 B · 同上

> r160 的原样构建**不在工作区里**（2026-12-14 归档到
> `可删除的过程文件/2026-12-14_审查清理/回退素材/three-r160/`）——放在 web/ 里
> 会被打进 exe，而包里的 importmap 是写死的，带着也用不上。需要回退时：
>
>   copy 可删除的过程文件\2026-12-14_审查清理\回退素材\three-r160\three.module.min.js web\sites\_vendor\
>   # 再把两个 index.html 的 importmap 改成 ../_vendor/three.module.min.js
>
> 回退完记得把文件删掉再打包，否则 exe 又白胖 670 KB。

为什么 r187 要两个文件
----------------------
r165 起官方把构建拆成「渲染层 + 核心」：three.module.js 只含 WebGLRenderer 等，
Scene / Mesh / Color 等都在 three.core.js 里，靠 `import './three.core.js'` 引。
两个文件必须放同一目录。官方**不再提供 min 版**，所以这里用 esbuild 压过一遍，
压缩后把内部引用改成了 ./three.core.min.js（2 处）。

怎么换版本
----------
改 web/sites/*/index.html 里 importmap 的那一行：

  { "imports": { "three": "../_vendor/r187/three.module.min.js" } }

回退到 r160：先从 git 取回那份文件（命令见上），再把路径改回 ../_vendor/three.module.min.js。
这也是这套目录结构存在的理由：版本切换是改一行配置，不是一次代码改造。

压缩命令（复现用）
------------------
  npx esbuild@0.25.0 three.module.js --minify --format=esm --outfile=three.module.min.js
  npx esbuild@0.25.0 three.core.js   --minify --format=esm --outfile=three.core.min.js
