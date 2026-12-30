/* ============================================================================
   3D 场景配色 · 统一入口（2026-12-14）
   ----------------------------------------------------------------------------
   为什么单独一个文件：
     3D 里的颜色不是 CSS 变量能管的（WebGL 材质要十六进制/数值），
     于是背景、晶胞框线、邻胞提示线这些颜色散在四个渲染器里各写各的，
     切浅色时总有一两处漏掉——离子晶体的白框线就是这么来的。
     现在全部从这里取，**只改这一个文件**。

   约定：
     · 键名按「用途」起，不按颜色起（frame 而不是 whiteLine）。
     · 每项给 dark / light 两套；渲染器用 sceneOf(theme) 取。
     · theme 取值 'dark' | 'light'，与页面 body.light 保持一致。
   ========================================================================== */

export const SCENE = {
  dark: {
    /* 画布底色：与 CSS --background 同值，切换时才不会「UI 浅了、画布还黑」 */
    background: 0x0b1220,

    /* 晶胞框线 */
    frame: '#eef5ff',
    frameOpacity: 0.72,
    frameBravais: '#7dd0ff',          // 布拉维胞（点阵）
    frameBravaisOpacity: 0.55,
    frameFaint: '#eef5ff',            // 相邻晶胞的淡线
    frameFaintOpacity: 0.2,

    /* 配位/间隙用的虚线 */
    neighbor: '#eef5ff',

    /* 分子页画布（与晶体页统一到同一个底色） */
    moleculeBackground: 0x0b1220,

    /* 电子云点云：深色下用亮色 + 加法混合（点叠起来会发光） */
    orbitalMono: '#7fd3ff',
    orbitalPos: '#ffb74d',
    orbitalNeg: '#4fc3f7',
    orbitalAdditive: true
  },

  light: {
    background: 0xf2f6fb,

    /* 浅底上白色框线几乎看不见：改深灰蓝（比纯黑柔和，与浅色 UI 正文同色系） */
    frame: '#2b3648',
    frameOpacity: 0.95,   // 浅底上 1px 细线会被抗锯齿冲淡，浓度给足
    frameBravais: '#0f6fb8',
    frameBravaisOpacity: 0.7,
    frameFaint: '#43536b',
    frameFaintOpacity: 0.55,

    neighbor: '#43536b',

    moleculeBackground: 0xf2f6fb,

    /* 浅色下加法混合会把点洗成白色（等于看不见），改成正常混合 + 压深的颜色 */
    orbitalMono: '#1f6fa8',
    orbitalPos: '#b35c00',
    orbitalNeg: '#0b6ea8',
    orbitalAdditive: false
  }
};

/** 取某主题的场景配色；未知主题回落深色 */
export function sceneOf(theme) {
  return SCENE[theme === 'light' ? 'light' : 'dark'];
}

/** 当前页面的主题（页面统一用 body.light 表示浅色） */
export function currentTheme() {
  return (typeof document !== 'undefined' && document.body &&
          document.body.classList.contains('light')) ? 'light' : 'dark';
}
