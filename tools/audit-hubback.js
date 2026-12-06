/* =========================================================
   tools/audit-hubback.js —— 「← 游戏列表」入口键检查（AX-18）
   用法：node tools/audit-hubback.js

   背景：家长的硬要求是「所有游戏都必须有这个键」。
   历史上漏过两次：A3（v0.18.2 补）、综合练习页（v0.19.15 补），
   所以把这条做成静态自检，以后谁再漏一页，这里直接报错。

   检查每个 Hub 入口页（prototypes/{编号}/*.html、suite/*.html）：
     1. 有 id="hubback" 的链接，文案是「← 游戏列表」
     2. 只在 ?from=hub 时显示（页面里要有 from=hub 判断）
     3. href 相对层级正确：prototypes/X/ → ../../index.html，suite/ → ../index.html
   ========================================================= */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const errs = [];

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) {
      if (d.name === 'img' || d.name === 'node_modules') return;
      walk(p, out);
      return;
    }
    if (/\.html$/i.test(d.name)) out.push(p);
  });
  return out;
}

const pages = [].concat(
  walk(path.join(root, 'prototypes'), []),
  walk(path.join(root, 'suite'), [])
).filter(p => !/readme/i.test(path.basename(p)));

if (!pages.length) { console.log('没有找到任何入口页（prototypes/ suite/）'); process.exit(0); }

pages.forEach(file => {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const depth = rel.split('/').length - 1;             /* prototypes/A1/index.html → 2 */
  const want = '../'.repeat(depth) + 'index.html';
  const txt = fs.readFileSync(file, 'utf8');

  const m = txt.match(/<a[^>]*id="hubback"[^>]*>([\s\S]*?)<\/a>/);
  if (!m) { errs.push(rel + ' 缺「← 游戏列表」链接（AX-18）'); return; }
  const tag = m[0];
  if (String(m[1]).replace(/<[^>]*>/g, '').trim() !== '← 游戏列表') errs.push(rel + ' 链接文案不是「← 游戏列表」：' + m[1].trim());
  const href = (tag.match(/href="([^"]*)"/) || [])[1];
  if (href !== want) errs.push(rel + ' href 应为 ' + want + '，实际 ' + (href || '（无）'));
  if (txt.indexOf('from=hub') < 0) errs.push(rel + ' 没有 ?from=hub 判断（直接打开时不该显示）');
});

if (errs.length) {
  console.log('❌ 入口键检查未通过（' + errs.length + ' 项）：');
  errs.forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('✅ 入口键检查通过：' + pages.length + ' 个 Hub 入口页都有「← 游戏列表」（?from=hub 显示、href 层级正确）');
