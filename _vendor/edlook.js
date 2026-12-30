/* ============================================================================
   ED 球棍外观规范（原子球 + 化学键共用一套材质与光照）
   ----------------------------------------------------------------------------
   数值不是新拍的，直接取自晶体库（sites/crystal-lab/lab.js 的 CN 与 initThree）：
     材质  MeshPhongMaterial  specular #888888 / shininess 80，
           自发光 #052d3b @0.5（把暗部抬起来，深色底上不糊成一团黑）
     光照  环境光 0x708090 @1.35，主光 白 1.8 @(5,10,7)，补光 #38bdf8 @0.75 @(-5,-5,-5)
     输出  sRGB

   为什么不再各写一套：模型库原来用 StandardMaterial(roughness .52 / metalness .02)、
   分子形状页用 roughness .5、杂化页 roughness .45，三处高光强弱都不一样，同一个分子
   在三个页里是三种质感。现在统一走这里，球和键用的是同一档高光，立体感一致。

   光照**不挂相机**，固定在世界坐标：模型旋转时高光会扫过球面，转起来有体积感；
   挂在相机上则永远从屏幕左上角打光，看着是「平面贴图」。
   ========================================================================== */
import * as T from 'three';
import { colorOn } from './element-colors.js';

(function () {
  'use strict';

  const SPEC = {
    specular: '#888888', shininess: 80,
    lift: '#052d3b', liftInt: 0.5,
    amb: 0x708090, ambInt: 1.35,
    key: [5, 10, 7], keyInt: 1.8,
    fill: '#38bdf8', fillInt: 0.75, fillPos: [-5, -5, -5],
    /* 化学键单独一档高光。球体是高光强（shininess 80）才「像球」，但同样的高光打在
       细长圆柱上就是一道贯穿全长的白亮条，看着像玻璃管/塑料管，和晶体库那种哑光细棍
       完全不同。键这里把高光压低（specular 变暗、shininess 降到 24），圆柱只留一层
       柔和的明暗，圆柱体和球体形成主次，不再抢球体的高光。 */
    bond: { specular: '#333c46', shininess: 24 },
    /* 反照率上限（线性亮度）。环境光 1.35 很亮，白色原子（H #ffffff）反照率 1.0
       光靠环境光就已经过曝成一片死白，球面上没有明暗过渡，看着是「贴片」而不是球。
       把明度夹到 0.90（HSL 的 L）后，球体才有从灰到白的渐变，而主光仍能把顶部
       推到全白 —— 白球看起来还是白的，但有了体积。只压到 0.90 而不是原来的 0.42：
       0.42 会把彩色（尤其黄色）压成脏色。 */
    capL: 0.90
  };

  /* 把过亮的反照率压暗，保住明暗层次；暗色（C/O/N 等）不受影响。
     **只夹 HSL 明度，不动饱和度**（2026-12-14 修）：原来按线性亮度等比缩放 RGB，
     黄色 #e6e650（硫）会被压成橄榄色 #83832d —— 用户一眼看出「这黄色不像黄色」。
     等比缩放等于连饱和度一起压掉；只调 L 的话，压暗后仍是饱和的暗黄。 */
  function capColor(c) {
    const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    const l = (mx + mn) / 2;
    if (l <= SPEC.capL || l >= 0.999) return c;
    /* 用 three 自带的 setHSL 换算，避免再写一套 hex↔hsl */
    const hsl = {};
    c.getHSL(hsl);
    c.setHSL(hsl.h, hsl.s, SPEC.capL);
    return c;
  }

  /* 判断是否黄色系（入参是已线性化的 Color）：r、g 都明显高于 b，且 r/g 相差不大。
   黄色在浅底上最容易被环境光里的蓝灰与高光洗成橄榄/棕黄，需要单独补一点同色自发光。 */
  function isYellowish(c) {
    return c.r > c.b * 3 && c.g > c.b * 3 && c.r > c.g * 0.55 && c.g > c.r * 0.55;
  }

  /* 把主题色写进材质：颜色走 capColor，黄色在浅色主题下加同色自发光提亮，
     保证看起来仍是明黄而不是棕黄（其余颜色维持原来的深蓝 lift）。 */
  function paintColor(m, color) {
    const raw = new T.Color(color);
    const yellow = isYellowish(raw);
    m.color.copy(capColor(raw));
    const light = typeof document !== 'undefined' && document.body &&
      document.body.classList.contains('light');
    if (yellow) {
      m.emissive.set(color);
      m.emissiveIntensity = light ? 0.32 : 0.10;
      m.userData.yellow = true;
    } else {
      m.emissive.set(SPEC.lift);
      m.emissiveIntensity = SPEC.liftInt;
      m.userData.yellow = false;
    }
    return m;
  }

  /* 球体/键体通用材质。opacity<1 时自动透明；o.depthWrite / o.side 可按需覆盖。 */
  function mat(color, opacity, o) {
    o = o || {};
    const op = opacity == null ? 1 : opacity;
    const sp = o.kind === 'bond' ? SPEC.bond : SPEC;
    const m = new T.MeshPhongMaterial({
      specular: new T.Color(sp.specular), shininess: sp.shininess,
      transparent: op < 1 || o.transparent === true,
      opacity: op,
      depthWrite: o.depthWrite === undefined ? true : o.depthWrite,
      side: o.side === 2 ? T.DoubleSide : T.FrontSide
    });
    return paintColor(m, color);
  }

  /* 给场景装同一套三灯。返回 { key, fill } 方便调用方改强度。 */
  function lights(scene) {
    scene.add(new T.AmbientLight(SPEC.amb, SPEC.ambInt));
    const key = new T.DirectionalLight(0xffffff, SPEC.keyInt);
    key.position.set(SPEC.key[0], SPEC.key[1], SPEC.key[2]);
    const fill = new T.DirectionalLight(new T.Color(SPEC.fill), SPEC.fillInt);
    fill.position.set(SPEC.fillPos[0], SPEC.fillPos[1], SPEC.fillPos[2]);
    scene.add(key, fill);
    return { key: key, fill: fill };
  }

  function srgb(renderer) {
    if (renderer && T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
  }

  /* 切主题时把整场景重上色（2026-12-14）。
     各场景原来只换画布底色，球的颜色还是旧主题的 —— 切到浅色后背景白了、
     球还是深色主题下那套色，看起来就是「切了个半截」。
     材质创建时把原始色记在 userData.src，这里按新主题重算一遍。
     只改颜色，不重建几何 —— 相机角度、选中状态都不动。 */
  function recolorScene(root, theme) {
    if (!root) return;
    root.traverse(o => {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (!m || !m.userData || !m.userData.src) return;
        paintColor(m, colorOn(m.userData.src, theme));
        m.needsUpdate = true;
      });
    });
  }

  window.EDLook = { SPEC: SPEC, mat: mat, lights: lights, srgb: srgb,
                  capColor: capColor, recolorScene: recolorScene, paintColor: paintColor };
})();
