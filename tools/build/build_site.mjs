/**
 * EduDesk-Web 发布构建脚本
 * ----------------------------------------------------------------------------
 * 源（只读）  EduDesk-Web\\.staging\\sites（由 tools/sync_from_apk.py 从 EduDesk-Apk assets 同步 + Web 补丁）
 * 输出        E:\\key project-fork1\\EduDesk-Web\\{_vendor,crystal-lab,molecule,ptable,knowledge}
 *
 * 规则（源码与发布产物分离）：
 *   1. _vendor/ 原样复制（three.js 等第三方库不混淆）。
 *   2. 页面 JS（data/ 下的数据文件除外）用 javascript-obfuscator 混淆；
 *      按 HTML 里的 <script type="module"> / 普通 <script src> 判定 sourceType。
 *   3. HTML 内联 <script>（importmap / application/json 等非 JS 类型除外）同样混淆；
 *      <style> / 样式用 html-minifier-terser / clean-css 压缩。
 *   4. 站内 CSS（如 knowledge/kb.css）用 clean-css 压缩。
 *   5. 其余资源（json / sdf / txt 等）原样复制；入口页 index.html / assets 不在构建范围内。
 *   6. 不改文件名、不改目录层级，保持相对引用与 importmap 不变。
 *
 * 用法：
 *   cd E:\\key project-fork1\\EduDesk-Web\\tools\\build
 *   npm install
 *   npm run build            （或 node build_site.mjs）
 *   node build_site.mjs --src "E:\\key project-fork1\\EduDesk-Web\\.staging\\sites"
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JavaScriptObfuscator from 'javascript-obfuscator';
import { minify as minifyHtml } from 'html-minifier-terser';
import CleanCSS from 'clean-css';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_SRC = path.resolve(ROOT, '.staging', 'sites');
const STAGE_SRC = path.resolve(ROOT, '.staging', 'sites');
const SITE_DIRS = ['_vendor', 'crystal-lab', 'molecule', 'ptable', 'knowledge'];
const OBF_CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'obf-config.json'), 'utf8'));

function argValue(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : null;
}

const DEBUG = process.argv.includes('--debug');
const SRC = path.resolve(argValue('--src') || DEFAULT_SRC);
const OUT = path.resolve(argValue('--out') || ROOT);

if (!fs.existsSync(SRC)) {
  console.error(`[FAIL] 源目录不存在: ${SRC}`);
  process.exit(2);
}

const TEXT_JS_EXT = new Set(['.js', '.mjs']);
const CSS_EXT = new Set(['.css']);
const HTML_EXT = new Set(['.html', '.htm']);

/** 归一化页面相对引用为相对页面目录的 posix 路径（去掉 ./、查询串和 hash） */
function normalizeRef(fromHtmlRel, ref) {
  if (!ref) return null;
  const clean = ref.split('#', 1)[0].split('?', 1)[0].trim();
  if (!clean || /^[a-z][a-z0-9+.-]*:/i.test(clean) || clean.startsWith('//') || clean.startsWith('/')) return null;
  const dir = path.posix.dirname(fromHtmlRel);
  return path.posix.normalize(path.posix.join(dir === '.' ? '' : dir, clean));
}

/** 从页面 HTML 里收集 <script src> 的 sourceType（module / script） */
function collectScriptTypes(htmlRel, html) {
  const map = new Map();
  const re = /<script\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1] || '';
    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if (!srcMatch) continue;
    const ref = srcMatch[1] || srcMatch[2] || srcMatch[3] || '';
    const rel = normalizeRef(htmlRel, ref);
    if (!rel) continue;
    const typeMatch = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const type = (typeMatch && (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3]) || '').trim().toLowerCase();
    map.set(rel, type === 'module' ? 'module' : 'script');
  }
  return map;
}

/** 解析 HTML 内联 <script> 与 stylesheet/script 引用；返回类型表和待处理块 */
function parseHtml(htmlRel, html) {
  const scriptTypes = new Map();
  const inlineScripts = []; // { start, end, attrs, code, sourceType, skip }
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = scriptRe.exec(html))) {
    const attrs = m[1] || '';
    const code = m[2] || '';
    const tagStart = m.index;
    const tagEnd = m.index + m[0].length;
    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if (srcMatch) {
      const ref = srcMatch[1] || srcMatch[2] || srcMatch[3] || '';
      const rel = normalizeRef(htmlRel, ref);
      if (rel) {
        const typeMatch = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        const type = (typeMatch && (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3]) || '').trim().toLowerCase();
        scriptTypes.set(rel, type === 'module' ? 'module' : 'script');
      }
      continue;
    }
    const typeMatch = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const type = (typeMatch && (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3]) || '').trim().toLowerCase();
    const nonJs = ['importmap', 'application/json', 'application/ld+json', 'text/html', 'text/template', 'speculationrules'].includes(type);
    inlineScripts.push({
      start: tagStart,
      end: tagEnd,
      openEnd: tagStart + m[0].indexOf('>') + 1,
      closeStart: tagEnd - m[0].length + m[0].toLowerCase().lastIndexOf('</script'),
      attrs,
      code,
      sourceType: type === 'module' ? 'module' : 'script',
      skip: nonJs || !code.trim(),
    });
  }
  return { scriptTypes, inlineScripts };
}

function obfuscateJs(code, sourceType) {
  return JavaScriptObfuscator.obfuscate(code, {
    ...OBF_CONFIG,
    sourceType,
  }).getObfuscatedCode();
}

function looksLikeModule(code) {
  return /^\s*(?:import|export)\s/m.test(code);
}

function processHtml(htmlRel, html, scriptTypes) {
  const { inlineScripts } = parseHtml(htmlRel, html);
  const stats = { inlineObf: 0, inlineBytes: 0 };
  // 从后往前替换，避免下标偏移
  let out = html;
  for (let i = inlineScripts.length - 1; i >= 0; i--) {
    const b = inlineScripts[i];
    if (b.skip) continue;
    let obf;
    try {
      obf = obfuscateJs(b.code, b.sourceType);
    } catch (e) {
      console.error(`[FAIL] 内联脚本混淆失败: ${htmlRel} @${b.start}: ${e.message}`);
      throw e;
    }
    // 防止字符串里出现 </script 提前闭合
    obf = obf.replace(/<\/script/gi, '<\\/script');
    out = out.slice(0, b.openEnd) + '\n' + obf + '\n' + out.slice(b.closeStart);
    stats.inlineObf += 1;
    stats.inlineBytes += Buffer.byteLength(b.code, 'utf8');
  }
  return { html: out, stats };
}

async function minifyHtmlDoc(html) {
  return minifyHtml(html, {
    collapseWhitespace: 'conservative',
    removeComments: true,
    removeCommentsFromCDATA: false,
    minifyCSS: true,
    minifyJS: false,
    caseSensitive: true,
    keepClosingSlash: true,
    removeAttributeQuotes: false,
    removeRedundantAttributes: false,
    useShortDoctype: false,
    sortAttributes: false,
    sortClassName: false,
    ignoreCustomFragments: [/<%[\s\S]*?%>/, /<\?[\s\S]*?\?>/],
  });
}

function walk(dir, base = dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, base, acc);
    else acc.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return acc.sort();
}

const summary = [];
const t0 = Date.now();
if (DEBUG) console.log('[调试模式] 不混淆、不压缩：直接复制暂存目录到站点根（仅用于调试，勿提交）');
console.log(`源: ${SRC}\n输出: ${OUT}`);

for (const dir of SITE_DIRS) {
  const srcDir = path.join(SRC, dir);
  const outDir = path.join(OUT, dir);
  if (!fs.existsSync(srcDir)) {
    console.error(`[FAIL] 源缺目录: ${srcDir}`);
    process.exit(2);
  }
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const isVendor = dir === '_vendor';
  const relFiles = walk(srcDir);

  // 第一遍：收集 HTML 里的脚本类型表
  const scriptTypeByRel = new Map();
  if (!isVendor) {
    for (const rel of relFiles) {
      if (!HTML_EXT.has(path.extname(rel).toLowerCase())) continue;
      const html = fs.readFileSync(path.join(srcDir, rel), 'utf8');
      for (const [k, v] of collectScriptTypes(`${dir}/${rel}`, html)) {
        if (k.startsWith(`${dir}/`)) scriptTypeByRel.set(k, v);
      }
    }
  }

  let jsCount = 0, htmlCount = 0, cssCount = 0, copyCount = 0;
  let inBytes = 0, outBytes = 0;

  for (const rel of relFiles) {
    const sp = path.join(srcDir, rel);
    const dp = path.join(outDir, rel);
    const ext = path.extname(rel).toLowerCase();
    const relInSite = `${dir}/${rel}`;
    const inDataDir = rel.split('/').includes('data');
    fs.mkdirSync(path.dirname(dp), { recursive: true });

    let buf;
    if (isVendor || DEBUG) {
      buf = fs.readFileSync(sp);
      copyCount++;
    } else if (TEXT_JS_EXT.has(ext) && !inDataDir) {
      const code = fs.readFileSync(sp, 'utf8');
      const sourceType = scriptTypeByRel.get(relInSite) || (looksLikeModule(code) ? 'module' : 'script');
      const obf = obfuscateJs(code, sourceType);
      buf = Buffer.from(obf, 'utf8');
      jsCount++;
      inBytes += Buffer.byteLength(code, 'utf8');
      outBytes += buf.length;
      console.log(`  JS   ${relInSite}  ${(Buffer.byteLength(code, 'utf8') / 1024).toFixed(1)}K → ${(buf.length / 1024).toFixed(1)}K (${sourceType})`);
    } else if (CSS_EXT.has(ext)) {
      const css = fs.readFileSync(sp, 'utf8');
      const res = new CleanCSS({ level: 1 }).minify(css);
      if (res.errors && res.errors.length) {
        console.error(`[FAIL] CSS 压缩失败: ${relInSite}: ${res.errors.join('; ')}`);
        process.exit(1);
      }
      buf = Buffer.from(res.styles, 'utf8');
      cssCount++;
      inBytes += Buffer.byteLength(css, 'utf8');
      outBytes += buf.length;
      console.log(`  CSS  ${relInSite}  ${(Buffer.byteLength(css, 'utf8') / 1024).toFixed(1)}K → ${(buf.length / 1024).toFixed(1)}K`);
    } else if (HTML_EXT.has(ext)) {
      const html = fs.readFileSync(sp, 'utf8');
      const { html: withObf, stats } = processHtml(relInSite, html, scriptTypeByRel);
      const min = await minifyHtmlDoc(withObf);
      if (/<script\b[^>]*\bsrc\s*=/i.test(withObf) && !/[\s\S]/.test(min)) {
        console.error(`[FAIL] HTML 压缩结果异常: ${relInSite}`);
        process.exit(1);
      }
      buf = Buffer.from(min, 'utf8');
      htmlCount++;
      inBytes += Buffer.byteLength(html, 'utf8');
      outBytes += buf.length;
      console.log(`  HTML ${relInSite}  ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)}K → ${(buf.length / 1024).toFixed(1)}K (内联脚本 ${stats.inlineObf} 块)`);
    } else {
      buf = fs.readFileSync(sp);
      copyCount++;
    }
    fs.writeFileSync(dp, buf);
  }

  summary.push({ dir, files: relFiles.length, jsCount, htmlCount, cssCount, copyCount, inBytes, outBytes });
  if (isVendor) console.log(`  原样 ${dir}/  ${relFiles.length} 文件`);
}

const ms = Date.now() - t0;
console.log('\n===== 构建完成 =====');
for (const s of summary) {
  console.log(`  ${s.dir.padEnd(12)} ${String(s.files).padStart(3)} 文件  ${s.inBytes.toLocaleString().padStart(10)} B → ${s.outBytes.toLocaleString().padStart(10)} B`);
}
console.log(`  输出目录: ${OUT}`);
console.log(`  用时: ${(ms / 1000).toFixed(1)}s`);

