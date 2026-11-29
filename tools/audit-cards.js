/* =========================================================
   tools/audit-cards.js —— 训练卡「统一检查」（架构 v1.0 · AX-05 / AX-20）
   用法：node tools/audit-cards.js          # 检查全部 levels/*.json
        node tools/audit-cards.js A1 A2    # 只查指定游戏

   检查内容：
     1. 每张卡都有 solo（自己来用的同类新题）
     2. 「跟做」与「自己来」是**不同的例子**（a/b 不能全一样）
     3. 两轮答案也不能一样（避免"换个数字、答案没变"的假新题）
     4. 数值自洽：
        A1 式（小数乘法）：ip = ia×ib，answer = ip ÷ 10^(da+db)
        A2 式（小数除法）：movedA/movedB = a,b 搬 k 位；q = movedA ÷ movedB
     5. 概念卡：跟做与自己来的题目/正确选项要不同
   ========================================================= */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const only = process.argv.slice(2);

const files = fs.readdirSync(path.join(root, 'levels'))
  .filter(f => /^[A-Z]\d\.json$/.test(f))
  .filter(f => only.length === 0 || only.indexOf(f.replace('.json', '')) >= 0)
  .sort();

if (!files.length) { console.log('没有找到要检查的 levels/*.json'); process.exit(0); }

const errs = [];
const f2 = v => String(Math.round(Number(v) * 1e10) / 1e10);
const dec = s => (String(s).split('.')[1] || '').length;
const pow10 = k => Math.pow(10, k);

/* 数值自洽：按字段特征判断是"乘法式"还是"除法式" */
const FLIP = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
const f1 = v => String(Math.round(Number(v) * 1e6) / 1e6);
/* A3 式（移项过桥）：rhs 依次做 steps 的反运算 → 应等于 x；反过来代回 → 应等于 rhs */
function checkMove(id, d) {
  if (!d || !d.steps) return;
  let v = Number(d.rhs);
  d.steps.forEach((s, k) => {
    const f = FLIP[s.from];
    if (!f) { errs.push(id + ' 第 ' + (k + 1) + ' 步 from 非法：' + s.from); return; }
    v = f === 'add' ? v + Number(s.n) : f === 'sub' ? v - Number(s.n)
      : f === 'mul' ? v * Number(s.n) : v / Number(s.n);
  });
  if (Math.abs(v - Number(d.x)) > 1e-9) errs.push(id + ' 移项后得 ' + f1(v) + '，与 x=' + d.x + ' 不符');
  let f = Number(d.x);
  for (let i = d.steps.length - 1; i >= 0; i--) {
    const s = d.steps[i], o = s.from, n = Number(s.n);
    f = o === 'add' ? f + n : o === 'sub' ? f - n : o === 'mul' ? f * n : f / n;
  }
  if (Math.abs(f - Number(d.rhs)) > 1e-9) errs.push(id + ' 代回原方程得 ' + f1(f) + '，与右边 ' + d.rhs + ' 不符');
  if (!d.expr || String(d.expr).indexOf('x') < 0) errs.push(id + ' expr 里没有 x');
}
/* B1 式（面积剪拼）：按 shape 校验数值 */
const areaOf = d => d.shape === 'para' ? d.base * d.height
  : d.shape === 'tri' ? d.base * d.height / 2
    : (d.top + d.base) * d.height / 2;
function checkShape(id, d) {
  if (!d || !d.shape) return;
  if (!['para', 'tri', 'trap', 'htrap'].includes(d.shape)) { errs.push(id + ' shape 非法：' + d.shape); return; }
  const want = areaOf(d);
  if (Math.abs(want - Number(d.area)) > 1e-9) errs.push(id + ' 面积 ' + d.area + ' ≠ ' + f1(want));
  if (d.shape === 'htrap' && Math.abs(Number(d.area) * 2 / (d.top + d.base) - Number(d.height)) > 1e-9) {
    errs.push(id + ' 反推高 ' + d.height + ' ≠ ' + f1(d.area * 2 / (d.top + d.base)));
  }
  if (!d.given || String(d.given).indexOf('格') < 0) errs.push(id + ' given 写法异常');
}
function checkMath(id, d) {
  if (d.ip !== undefined) {
    const want = Math.round(Number(d.a) * pow10(dec(d.a))) * Math.round(Number(d.b) * pow10(dec(d.b)));
    if (Number(d.ip) !== want) errs.push(id + ' ip ' + d.ip + ' ≠ ' + want);
    if (d.ia !== undefined && Number(d.ia) * Number(d.ib) !== Number(d.ip)) errs.push(id + ' ia×ib ≠ ip');
    const ans = f2(Number(d.ip) / pow10(dec(d.a) + dec(d.b)));
    if (d.answer !== undefined && String(d.answer) !== ans) errs.push(id + ' answer ' + d.answer + ' ≠ ' + ans);
  }
  if (d.movedA !== undefined) {
    const k = dec(d.b);
    if (Number(d.k) !== k) errs.push(id + ' k(' + d.k + ') ≠ 除数小数位(' + k + ')');
    const mvA = f2(Number(d.a) * pow10(k)), mvB = f2(Number(d.b) * pow10(k));
    if (Number(d.movedA) !== Number(mvA)) errs.push(id + ' movedA ' + d.movedA + ' ≠ ' + mvA);
    if (Number(d.movedB) !== Number(mvB)) errs.push(id + ' movedB ' + d.movedB + ' ≠ ' + mvB);
    const q = f2(mvA / mvB);
    if (d.q !== undefined && String(d.q) !== q) errs.push(id + ' q ' + d.q + ' ≠ ' + q);
  }
}

files.forEach(file => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'levels', file), 'utf8'));
  const cards = (D.training && D.training.cards) || [];
  const g = D.game || file.replace('.json', '');
  if (!cards.length) { return; }   // 还没接训练的游戏跳过
  cards.forEach(c => {
    const id = g + '/' + c.id;
    if (!c.solo) { errs.push(id + ' 缺 solo（自己来要用新题）'); return; }

    if (c.kind === 'concept' || (c.opts && !c.a)) {
      const sameQ = c.q === c.solo.q;
      const sameOk = String(c.ok) === String(c.solo.ok);
      if (sameQ && sameOk) errs.push(id + ' 概念卡：跟做与自己来的题目/答案相同');
      return;
    }

    /* A3 式（移项过桥）：expr / x / steps */
    if (c.steps || c.expr) {
      if (String(c.expr) === String(c.solo.expr)) {
        errs.push(id + ' 「跟做」与「自己来」是同一个算式：' + c.expr);
      }
      if (String(c.x) === String(c.solo.x)) {
        errs.push(id + ' 两轮答案相同（' + c.x + '），换数字但答案没变，容易被记答案');
      }
      checkMove(id + '/跟做', c);
      checkMove(id + '/自己来', c.solo);
      return;
    }

    /* B1 式（面积剪拼）：shape / given / base / height / area */
    if (c.shape) {
      if (String(c.given) === String(c.solo.given)) {
        errs.push(id + ' 「跟做」与「自己来」是同一道题：' + c.given);
      }
      const a1 = c.shape === 'htrap' ? c.height : c.area;
      const a2 = c.solo.shape === 'htrap' ? c.solo.height : c.solo.area;
      if (String(a1) === String(a2)) {
        errs.push(id + ' 两轮答案相同（' + a1 + '），换数字但答案没变，容易被记答案');
      }
      checkShape(id + '/跟做', c);
      checkShape(id + '/自己来', c.solo);
      return;
    }

    /* 例子是否相同（a、b 全一样 = 同一个例子） */
    const sameAB = String(c.a) === String(c.solo.a) && String(c.b) === String(c.solo.b);
    if (sameAB) errs.push(id + ' 「跟做」与「自己来」是同一个例子：' + c.a + ' ×/÷ ' + c.b);

    /* 答案是否相同（假新题） */
    const ansKey = c.answer !== undefined ? 'answer' : (c.q !== undefined ? 'q' : null);
    if (ansKey && String(c[ansKey]) === String(c.solo[ansKey])) {
      errs.push(id + ' 两轮答案相同（' + c[ansKey] + '），换数字但答案没变，容易被记答案');
    }

    checkMath(id + '/跟做', c);
    checkMath(id + '/自己来', c.solo);
  });
});

if (errs.length) {
  console.log('❌ 训练卡检查未通过（' + errs.length + ' 项）：');
  errs.forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('✅ 训练卡检查通过：' + files.length + ' 个游戏，全部训练卡的「跟做 / 自己来」示例不同、数值自洽');
