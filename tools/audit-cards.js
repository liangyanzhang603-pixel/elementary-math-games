/* =========================================================
   tools/audit-cards.js —— 训练卡「统一检查」（架构 v1.0 · AX-05 / AX-20）
   用法：node tools/audit-cards.js          # 检查全部 levels/*.json
        node tools/audit-cards.js A1 A2    # 只查指定游戏

   检查内容：
     1. 每张卡都有 solo（自己来用的同类新题）
     2. 「跟做」与「自己来」是**不同的例子**（a/b 不能全一样）
     3. 两轮答案也不能一样（避免"换个数字、答案没变"的假新题）
     4. 数值自洽（按游戏形状分派）：
        A1 式（小数乘法）：ip = ia×ib，answer = ip ÷ 10^(da+db)
        A2 式（小数除法）：movedA/movedB = a,b 搬 k 位；q = movedA ÷ movedB
        A3 式（移项过桥）：rhs 依次取反运算 = x；代回原方程 = rhs
        B1 式（面积剪拼）：按 shape 校验面积 / 反求高
        D1 式（植树问题）：segments = length ÷ gap；棵数与情况自洽（both+1 / one / none−1 / close 相等）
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
/* D1 式（植树问题）：interval / trees 自洽 */
const TREES_OF = (kind, seg) => kind === 'both' ? seg + 1
  : kind === 'one' ? seg
    : kind === 'none' ? seg - 1
      : seg;   // close
function checkPlanting(id, d) {
  if (!d || !d.kind) return;
  const kinds = ['both', 'one', 'none', 'close', 'reverse'];
  if (!kinds.includes(d.kind)) { errs.push(id + ' kind 非法：' + d.kind); return; }
  if (!(Number(d.gap) > 0)) errs.push(id + ' gap 应为正数');
  if (d.kind === 'reverse') {
    if (Number(d.segments) !== Number(d.trees) - 1) errs.push(id + ' 反求时 segments 应为 trees − 1');
    if (Number(d.length) !== Number(d.segments) * Number(d.gap)) errs.push(id + ' 反求全长 = 段数 × 间隔');
  } else {
    if (Number(d.length) % Number(d.gap) !== 0) errs.push(id + ' 全长不能被间隔整除');
    if (Number(d.segments) !== Number(d.length) / Number(d.gap)) errs.push(id + ' segments ≠ length ÷ gap');
    if (Number(d.trees) !== TREES_OF(d.kind, Number(d.segments))) {
      errs.push(id + ' 棵数 ' + d.trees + ' ≠ ' + d.kind + ' 应有的 ' + TREES_OF(d.kind, Number(d.segments)));
    }
  }
}

/* D2 式（找次品）：coins → best = ⌈log₃ coins⌉；power 卡 max = 3^times */
const ceilLog3 = n => { let k = 0, v = 1; while (v < n) { v *= 3; k++; } return k; };
function checkFind(id, d) {
  if (!d) return;
  if (d.coins !== undefined) {
    if (!(Number(d.coins) >= 3)) errs.push(id + ' coins 应 ≥3');
    if (Number(d.best) !== ceilLog3(Number(d.coins))) {
      errs.push(id + ' best ' + d.best + ' ≠ ⌈log₃ ' + d.coins + '⌉ = ' + ceilLog3(Number(d.coins)));
    }
  }
  if (d.times !== undefined) {
    if (Number(d.max) !== Math.pow(3, Number(d.times))) {
      errs.push(id + ' max ' + d.max + ' ≠ 3^' + d.times + ' = ' + Math.pow(3, Number(d.times)));
    }
  }
  if (d.traces !== undefined && !Array.isArray(d.traces)) errs.push(id + ' traces 应为数组');
  (d.questions || []).forEach((q, i) => {
    if (!q.opts || q.opts.length < 3 || q.opts.length > 4) errs.push(id + ' 第' + (i + 1) + '问 opts 应为 3~4 个');
    else if (!(q.ok >= 0 && q.ok < q.opts.length)) errs.push(id + ' 第' + (i + 1) + '问 ok 越界');
  });
}
function checkPair(id, d) {
  if (!d || !d.rows || d.rows.length < 2) { errs.push(id + ' rows 至少 2 行'); return; }
  d.rows.forEach((r, i) => {
    const base = Number(r.base), dv = Number(r.d), res = Number(r.res);
    const calc = r.op === '×' ? base * dv : base / dv;
    if (Math.abs(calc - res) > 1e-9) errs.push(id + ' 第' + (i + 1) + ' 行 ' + r.base + ' ' + r.op + ' ' + r.d + ' = ' + r.res + ' 算错（应 ' + f2(calc) + '）');
    const dir = res > base ? 'big' : 'small';
    if (r.dir !== dir) errs.push(id + ' 第' + (i + 1) + ' 行 dir 应为 ' + dir);
  });
  const steps = d.steps || [];
  if (steps.length < 2) errs.push(id + ' 跟做至少 2 问');
  steps.forEach((st, i) => {
    if (!st.q) errs.push(id + ' 第' + (i + 1) + ' 问缺 q');
    if (!st.ok || String(st.ok).trim() === '') errs.push(id + ' 第' + (i + 1) + ' 问缺 ok（自己输入答案）');
  });
}
function checkFlip(id, d) {
  if (!d || !d.rows || d.rows.length < 2) { errs.push(id + ' 变号卡至少 2 行'); return; }
  const PAIR = { '＋': '−', '−': '＋', '×': '÷', '÷': '×' };
  d.rows.forEach((r, i) => {
    const f = r.from[0], t = r.to[0];
    if (PAIR[f] !== t) errs.push(id + ' 第' + (i + 1) + ' 行不是互逆变号：' + r.from + ' → ' + r.to);
    if (r.from.slice(1) !== r.to.slice(1)) errs.push(id + ' 第' + (i + 1) + ' 行数字变了：' + r.from + ' → ' + r.to);
    if (String(r.res) !== String(Number(r.res))) errs.push(id + ' 第' + (i + 1) + ' 行 res 不是数');
  });
  (d.steps || []).forEach((st, i) => {
    if (!st.q) errs.push(id + ' 第' + (i + 1) + ' 问缺 q');
    if (!st.ok || String(st.ok).trim() === '') errs.push(id + ' 第' + (i + 1) + ' 问缺 ok（自己输入答案）');
  });
}
/* A3 过桥式：left/right 两岸项 + moves 每一步 cross 变号；验证 x 代入两边相等 */
function checkBridge(id, d) {
  if (!d || !d.left || !d.right) { errs.push(id + ' 缺 left/right'); return; }
  const val = (side, xv) => {
    let v = 0, mul = null;
    side.forEach(t => {
      if (t.t === 'var') { v = xv * (t.coef || 1); }
      else if (t.t === 'const') { v = t.n; }
      else if (t.t === 'add') { v = v + t.n; }
      else if (t.t === 'sub') { v = v - t.n; }
      else if (t.t === 'mul') { v = v * t.n; }
      else if (t.t === 'div') { v = v / t.n; }
    });
    return v;
  };
  if (d.x === undefined) { errs.push(id + ' 缺 x'); return; }
  const L = val(d.left, d.x), R2 = val(d.right, d.x);
  if (Math.abs(L - R2) > 1e-9) errs.push(id + ' 代入 x=' + d.x + ' 两边不等：' + L + ' ≠ ' + R2);
  if (!Number.isInteger(d.x)) errs.push(id + ' x 不是整数：' + d.x);
  const moves = d.moves || [];
  if (!moves.length) errs.push(id + ' 缺 moves');
  const INV = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
  moves.forEach((m, i) => {
    if (INV[m.from] !== m.to) errs.push(id + ' 第' + (i + 1) + ' 步不是互逆变号：' + m.from + ' → ' + m.to);
  });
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

/* A3 过桥 v3：左岸/右岸 + 按 moves 顺序搬 → 左岸只剩 x；calc 选项含 x；正式关直接算答案 */
const OPP3 = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
function sideVal3(side, xv) {
  let v = 0;
  (side || []).forEach(t => {
    if (t.t === 'var') v = xv * (t.coef || 1) * (t.neg ? -1 : 1);
    else if (t.t === 'const') v = (t.neg ? -1 : 1) * t.n;
    else if (t.t === 'add') v = v + t.n;
    else if (t.t === 'sub') v = v - t.n;
    else if (t.t === 'mul') v = v * t.n;
    else if (t.t === 'div') v = v / t.n;
  });
  return v;
}
function checkA3Card(id, c) {
  if (!c.pill) errs.push(id + ' 缺黄灯 pill');
  if (c.kind === 'flip') {
    checkFlip(id + '/跟做', c);
    checkFlip(id + '/自己来', c.solo);
    if (c.solo && c.rows && c.solo.rows && c.rows.map(r => r.from).join() === c.solo.rows.map(r => r.from).join()) {
      errs.push(id + ' 变号卡：跟做与自己来是同一组');
    }
    return;
  }
  ['', '/自己来'].forEach(tag => {
    const d = tag ? c.solo : c;
    if (!d) { errs.push(id + tag + ' 缺'); return; }
    if (!d.left || !d.right) { errs.push(id + tag + ' 缺 left/right'); return; }
    if (d.x === undefined) { errs.push(id + tag + ' 缺 x'); return; }
    if (!Number.isInteger(d.x)) errs.push(id + tag + ' x 不是整数');
    if (Math.abs(sideVal3(d.left, d.x) - sideVal3(d.right, d.x)) > 1e-9) {
      errs.push(id + tag + ' 代入 x=' + d.x + ' 两边不等（' + sideVal3(d.left, d.x) + ' ≠ ' + sideVal3(d.right, d.x) + '）');
    }
    const moves = d.moves || [];
    if (!moves.length) errs.push(id + tag + ' 缺 moves');
    const lft = d.left.map(t => ({ ...t })), rgt = d.right.map(t => ({ ...t }));
    moves.forEach((mid, k) => {
      const idx = lft.findIndex(t => t.id === mid);
      if (idx < 0) { errs.push(id + tag + ' 第 ' + (k + 1) + ' 步要拖的 ' + mid + ' 不在左岸'); return; }
      const t = lft.splice(idx, 1)[0];
      const nt = { ...t };
      if (nt.t === 'var') nt.neg = !nt.neg; else nt.t = OPP3[nt.t];
      rgt.push(nt);
    });
    if (!(lft.length === 1 && lft[0].t === 'var' && (lft[0].coef || 1) === 1 && !lft[0].neg)) {
      errs.push(id + tag + ' 按 moves 搬完，左岸不是单独的 x');
    } else if (Math.abs(sideVal3(rgt, 0) - d.x) > 1e-9) {
      errs.push(id + tag + ' 搬完右边算出 ' + sideVal3(rgt, 0) + ' ≠ x=' + d.x);
    }
    if (!d.calc || !d.calc.opts) errs.push(id + tag + ' 缺 calc');
    else {
      if (String(d.calc.ok) !== String(d.x)) errs.push(id + tag + ' calc.ok ' + d.calc.ok + ' ≠ x=' + d.x);
      if (d.calc.opts.map(String).indexOf(String(d.calc.ok)) < 0) errs.push(id + tag + ' calc 选项不含答案');
      if (new Set(d.calc.opts.map(String)).size !== d.calc.opts.length) errs.push(id + tag + ' calc 选项有重复');
    }
  });
  if (c.solo) {
    if (String(c.expr) === String(c.solo.expr)) errs.push(id + ' 自己来和跟做是同一个算式：' + c.expr);
    if (String(c.x) === String(c.solo.x)) errs.push(id + ' 两轮答案相同（' + c.x + '）');
  }
}

/* D3 式（爱心超市）：cash 算钱 / ledger 写式子 / pair 对照卡 */
const d3n = v => Math.round(Number(v) * 100) / 100;
function d3Cash(id, d) {
  if (!d.items || !d.items.length) { errs.push(id + ' 缺 items'); return null; }
  const subs = d.items.map(it => d3n(Number(it.price) * Number(it.qty)));
  const total = d3n(subs.reduce((a, b) => a + b, 0));
  d.items.forEach(it => {
    if (!(Number(it.price) > 0)) errs.push(id + ' 单价非正：' + it.name);
    if (!(Number(it.qty) > 0)) errs.push(id + ' 数量非正：' + it.name);
    if (Math.abs(Math.round(Number(it.price) * 100) - Number(it.price) * 100) > 1e-6) errs.push(id + ' 单价超过两位小数：' + it.price);
  });
  if (d.pay != null) {
    const ch = d3n(Number(d.pay) - total);
    if (ch < 0) errs.push(id + ' 付款不够（合计 ' + total + '）');
    if (ch >= Number(d.pay)) errs.push(id + ' 找零 ≥ 付款');
  }
  if (d.subs) {
    if (JSON.stringify(d.subs.map(d3n)) !== JSON.stringify(subs)) errs.push(id + ' subs 与 items 不符');
    if (d3n(d.total) !== total) errs.push(id + ' total ' + d.total + ' ≠ ' + total);
    if (d.pay != null && d3n(d.change) !== d3n(Number(d.pay) - total)) errs.push(id + ' change 不符');
  }
  return { subs, total };
}
function d3Ledger(id, d) {
  if (!d.opts || d.opts.length !== 4) errs.push(id + ' opts 应为 4 个');
  else if (d.opts.indexOf(d.ok) < 0) errs.push(id + ' ok 不在 opts 里');
  else if (new Set(d.opts).size !== 4) errs.push(id + ' opts 有重复');
  if (!d.order) errs.push(id + ' 缺 order');
}
function checkD3Card(id, c) {
  if (c.mode === 'cash') {
    const a = d3Cash(id + '/跟做', c), b = d3Cash(id + '/自己来', c.solo);
    if (a && b && a.total === b.total) errs.push(id + ' 两轮合计相同（' + a.total + '）');
  } else if (c.mode === 'ledger') {
    d3Ledger(id + '/跟做', c); d3Ledger(id + '/自己来', c.solo);
    if (c.ok === c.solo.ok) errs.push(id + ' 两轮答案相同（' + c.ok + '）');
  } else if (c.mode === 'pair') {
    if (!c.rows || !c.rows.length) errs.push(id + ' 对照卡缺 rows');
    if (!c.ask || !c.solo || !c.solo.ask) errs.push(id + ' 对照卡缺 ask');
    else if (c.ask.ok === c.solo.ask.ok) errs.push(id + ' 对照卡两轮答案相同');
  } else errs.push(id + ' mode 非法：' + c.mode);
}

/* ===== C1 幸运街·可能性（v0.17.0）：摊位自洽 + 问句答案 + 关卡不重复训练题 ===== */
const C1_NAME = { orange: '橙球', white: '白球', blue: '蓝球', purple: '紫球' };
const C1_SUM = (() => { const m = {}; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const s = a + b; m[s] = (m[s] || 0) + 1; } return m; })();
const c1Count = (bag, c) => (bag.balls || []).filter(b => b.c === c).reduce((n, b) => n + Number(b.n), 0);
const c1Total = bag => (bag.balls || []).reduce((n, b) => n + Number(b.n), 0);
const c1Bag = (st, name) => (st.bags || []).filter(b => b.name === name)[0] || null;
const c1Range = (lo, hi) => { let n = 0; for (let s = lo; s <= hi; s++) n += (C1_SUM[s] || 0); return n; };
const c1PairArr = st => (st.balls || []).reduce((a, b) => a.concat(Array(Number(b.n)).fill(b.c)), []);
function c1PairInfo(st) {
  const bs = st.balls || [], c1 = bs[0] ? bs[0].c : 'orange', c2 = bs[1] ? bs[1].c : 'blue';
  const n1 = bs[0] ? Number(bs[0].n) : 0, n2 = bs[1] ? Number(bs[1].n) : 0;
  return { c1, c2, n1, n2, total: (n1 + n2) * (n1 + n2 - 1), rr: n1 * (n1 - 1), bb: n2 * (n2 - 1), mix: 2 * n1 * n2 };
}
const c1PairLabel = (info, key) => key === 'rr' ? '2 个' + C1_NAME[info.c1]
  : key === 'bb' ? '2 个' + C1_NAME[info.c2]
  : '1 ' + C1_NAME[info.c1].replace('球', '') + ' 1 ' + C1_NAME[info.c2].replace('球', '');
const c1Gcd = (a, b) => b ? c1Gcd(b, a % b) : a;
const C1_STEPS = ['firstSame', 'secondSame', 'twoSame', 'secondOther', 'sameThenOther', 'otherThenSame', 'mixed', 'firstOther', 'secondOtherSame', 'twoOther'];
function c1PairExpect(st, type) {
  const i = c1PairInfo(st), tot = i.n1 + i.n2;
  if (type === 'firstSame') return { n: i.n1, d: tot };
  if (type === 'firstOther') return { n: i.n2, d: tot };
  if (type === 'secondOtherSame') return { n: i.n2 - 1, d: tot - 1 };
  if (type === 'secondSame') return { n: i.n1 - 1, d: tot - 1 };
  if (type === 'twoSame') return { n: i.n1 * (i.n1 - 1), d: i.total };
  if (type === 'secondOther') return { n: i.n2, d: tot - 1 };
  if (type === 'sameThenOther') return { n: i.n1 * i.n2, d: i.total };
  if (type === 'otherThenSame') return { n: i.n2 * i.n1, d: i.total };
  if (type === 'mixed') return { n: 2 * i.n1 * i.n2, d: i.total };
  if (type === 'twoOther') return { n: i.n2 * (i.n2 - 1), d: i.total };
  return { n: 0, d: 1 };
}
const c1Frac = (n, d) => { const g = c1Gcd(n, d) || 1; return (n / g) + '/' + (d / g); };
function checkC1Stage(id, st) {
  if (!st) { errs.push(id + ' 缺 stage'); return; }
  if (st.kind === 'bags') {
    if (!(st.bags || []).length) errs.push(id + ' 没有口袋');
    (st.bags || []).forEach(b => {
      if (!b.name) errs.push(id + ' 口袋缺名字');
      if (!(b.balls || []).length) errs.push(id + ' 口袋 ' + b.name + ' 没球');
      (b.balls || []).forEach(x => {
        if (!C1_NAME[x.c]) errs.push(id + ' 未知颜色 ' + x.c);
        if (!(Number(x.n) > 0)) errs.push(id + ' 球数应为正');
      });
    });
  } else if (st.kind === 'wheel') {
    const cells = Number(st.cells);
    if ([4, 6, 8].indexOf(cells) < 0) errs.push(id + ' 转盘格数应为 4/6/8，实为 ' + cells);
    let sum = 0;
    Object.keys(st.slots || {}).forEach(c => { sum += Number(st.slots[c]); if (!C1_NAME[c]) errs.push(id + ' 转盘未知颜色 ' + c); });
    if (sum !== cells) errs.push(id + ' 转盘格子数相加 ' + sum + ' ≠ ' + cells);
  } else if (st.kind === 'fair') {
    (st.ways || []).forEach((w, i) => {
      const all = (w.a || []).concat(w.b || []).slice().sort((x, y) => x - y);
      if (all.join(',') !== '1,2,3,4,5,6') errs.push(id + ' 规则' + (i + 1) + ' 点数不是 1~6 各一次');
    });
  } else if (st.kind === 'counts') {
    const cnt = st.counts || {};
    Object.keys(cnt).forEach(c => { if (!(Number(cnt[c]) > 0)) errs.push(id + ' 记录 ' + c + ' 应为正'); });
    const okBags = (st.bags || []).filter(b => b.ok);
    if (okBags.length !== 1) errs.push(id + ' 反推关应有且只有 1 个正确口袋');
    else {
      const ok = okBags[0]; let k = null, good = true;
      Object.keys(cnt).forEach(c => {
        const n = c1Count(ok, c);
        if (n <= 0) { good = false; return; }
        const r = Number(cnt[c]) / n;
        if (k === null) k = r; else if (Math.abs(r - k) > 1e-9) good = false;
      });
      if (!good) errs.push(id + ' 记录比例与正确口袋不符');
    }
  } else if (st.kind === 'pair') {
    const bs = st.balls || [];
    if (bs.length !== 2) errs.push(id + ' 摸两个的摊位应有两种球');
    bs.forEach(b => {
      if (!C1_NAME[b.c]) errs.push(id + ' 未知颜色 ' + b.c);
      if (!(Number(b.n) > 0)) errs.push(id + ' 球数应为正');
    });
  } else errs.push(id + ' stage 类型非法：' + st.kind);
}
function checkC1Q(id, q, st) {
  if (!q) { errs.push(id + ' 缺题目'); return; }
  if (C1_STEPS.indexOf(q.type) >= 0) {
    if (!st || st.kind !== 'pair') { errs.push(id + ' ' + q.type + ' 题缺 pair 摊位'); return; }
    const pe = c1PairExpect(st, q.type);
    if (!(pe.d > 0)) errs.push(id + ' ' + q.type + ' 期望分数非法');
    if (q.opts) errs.push(id + ' ' + q.type + ' 应该是填分数，不该带 opts');
    if (q.take) {
      if (!C1_NAME[q.take]) errs.push(id + ' take 颜色非法：' + q.take);
      else if (c1Count({ balls: st.balls }, q.take) <= 0) errs.push(id + ' take 的球不在袋里');
    }
    return;
  }
  if (!q.opts || !(q.ok >= 0 && q.ok < q.opts.length)) { errs.push(id + ' 选项/ok 非法'); return; }
  const ok = q.opts[q.ok];
  if (q.type === 'fair') {
    const w = (st.ways || [])[q.way || 0];
    if (!w) { errs.push(id + ' fair 缺 way'); return; }
    const want = w.a.length === w.b.length ? '公平' : '不公平';
    if (ok !== want) errs.push(id + ' 公平题答案应为 ' + want + '，实为 ' + ok);
  } else if (q.type === 'who') {
    const w = (st.ways || [])[q.way || 0];
    if (!w) { errs.push(id + ' who 缺 way'); return; }
    const more = w.a.length > w.b.length ? '甲' : '乙';
    if (ok !== more) errs.push(id + ' 占便宜的人应为 ' + more + '，实为 ' + ok);
  } else if (false) {
  } else if (q.type === 'range2') {
    if (ok !== '一样') errs.push(id + ' 两边一样多时答案应为 一样');
  } else if (q.type === 'reason') {
    if (!ok) errs.push(id + ' 理由题缺答案');
  } else if (q.type === 'range') {
    const want = c1Range(5, 9) >= c1Range(10, 12) ? '5—9' : '10—12';
    if (ok !== want) errs.push(id + ' 押注题答案应为 ' + want);
  } else if (q.type === 'single') {
    let best = 0, bn = 0;
    for (let s = 2; s <= 12; s++) if (C1_SUM[s] > bn) { bn = C1_SUM[s]; best = s; }
    if (String(best) !== String(ok)) errs.push(id + ' 最稳的和应为 ' + best + '，实为 ' + ok);
  } else if (q.type === 'count') {
    const want = String(C1_SUM[q.sum] || 0);
    if (String(ok) !== want) errs.push(id + ' 和为 ' + q.sum + ' 的组合数应为 ' + want + '，实为 ' + ok);
  } else if (q.type === 'compare') {
    const a = C1_SUM[q.sums[0]], b = C1_SUM[q.sums[1]];
    const want = a === b ? '一样多' : (a > b ? q.sums[0] + ' 多' : q.sums[1] + ' 多');
    if (String(ok) !== String(want)) errs.push(id + ' 和比较答案应为 ' + want + '，实为 ' + ok);
  } else if (st.kind === 'bags' && q.bag && !q.compare && !q.bags) {
    const bag = c1Bag(st, q.bag);
    if (!bag) { errs.push(id + ' 找不到口袋 ' + q.bag); return; }
    const n = c1Count(bag, q.color), tot = c1Total(bag);
    const want = n === 0 ? '不可能' : (n === tot ? '一定' : '可能');
    if (ok !== want) errs.push(id + ' ' + q.bag + ' 袋 ' + q.color + ' 应为 ' + want + '，实为 ' + ok);
  } else if (st.kind === 'bags' && q.bags) {
    const bA = c1Bag(st, q.bags[0]), bB = c1Bag(st, q.bags[1]);
    if (!bA || !bB) { errs.push(id + ' 比较题缺口袋'); return; }
    const nA = c1Count(bA, q.color), nB = c1Count(bB, q.color);
    const want = nA === nB ? '一样' : (nA > nB ? q.bags[0] : q.bags[1]);
    if (ok !== want) errs.push(id + ' 哪袋更容易的答案应为 ' + want + '，实为 ' + ok);
  } else if (st.kind === 'bags' && q.compare) {
    const bag = q.bag ? c1Bag(st, q.bag) : (st.bags || [])[0];
    if (!bag) { errs.push(id + ' 比较题缺口袋'); return; }
    const c1 = c1Count(bag, q.compare[0]), c2 = c1Count(bag, q.compare[1]);
    const want = c1 === c2 ? '一样' : (c1 > c2 ? C1_NAME[q.compare[0]] : C1_NAME[q.compare[1]]);
    if (ok !== want) errs.push(id + ' 比较答案应为 ' + want + '，实为 ' + ok);
  }
}
function checkC1Card(id, c) {
  checkC1Stage(id + '/跟做', c.stage);
  checkC1Stage(id + '/自己来', c.solo.stage);
  const gOf = (d, q) => ((d.groups || []).filter(g => g.i === q.g)[0] || {}).stage || d.stage;
  (c.questions || []).forEach((q, i) => checkC1Q(id + '/跟做 第' + (i + 1) + '问', q, c.stage));
  (c.solo.questions || []).forEach((q, i) => checkC1Q(id + '/自己来 第' + (i + 1) + '问', q, c.solo.stage));
  if (JSON.stringify(c.stage) === JSON.stringify(c.solo.stage) && JSON.stringify(c.questions) === JSON.stringify(c.solo.questions)) {
    errs.push(id + ' 「跟做」与「自己来」完全相同');
  }
}
function checkC1Levels(levels, cards) {
  const used = {};
  cards.forEach(c => {
    used[JSON.stringify(c.stage)] = c.id + '/跟做';
    if (c.solo && c.solo.stage) used[JSON.stringify(c.solo.stage)] = c.id + '/自己来';
  });
  levels.forEach(L => {
    checkC1Stage(L.id, L.stage);
    if (!L.ask || !L.ask.length) errs.push(L.id + ' 缺 ask');
    const gs0 = L.groups || [];
    const stOf = q => (gs0.filter(g => g.i === q.g)[0] || {}).stage || L.stage;
    (L.ask || []).forEach((q, i) => checkC1Q(L.id + ' 第' + (i + 1) + '问', q, stOf(q)));
    if (!L.hint || !L.why) errs.push(L.id + ' 缺 hint / why');
    if (L.kind === 'pair') {
      const need = ['firstSame', 'secondSame', 'twoSame', 'firstSame', 'secondOther', 'sameThenOther', 'firstOther', 'secondOtherSame', 'twoOther'];
      const got = (L.ask || []).map(q => q.type);
      if (got.join(',') !== need.join(',')) errs.push(L.id + ' 摸两个应是 9 步（3 组各 3 问），实为 ' + got.join(','));
      /* 三种摸法各算各的：分组 1/2/3 必须齐全、不倒退、标题非空 */
      const gs = L.groups || [];
      if (gs.length !== 3) errs.push(L.id + ' 应是 3 个袋子（2 橙 / 1 橙 1 蓝 / 2 蓝），实为 ' + gs.length);
      const tots = gs.map(g => c1Total(g.stage || { balls: [] }));
      if (tots.join(',') !== '7,6,5') errs.push(L.id + ' 三个袋子的球数应是 7/6/5，实为 ' + tots.join('/'));
      gs.forEach(g => { if (!g.stage || g.stage.kind !== 'pair') errs.push(L.id + ' 第 ' + g.i + ' 组缺 pair 袋子'); });
      (L.ask || []).forEach((q, i) => { if (q.g && !gs.filter(g => g.i === q.g)[0]) errs.push(L.id + ' 第' + (i + 1) + '问的分组 ' + q.g + ' 不存在'); });
      gs.forEach((g, i) => { if (!g.t) errs.push(L.id + ' 第 ' + (i + 1) + ' 组缺标题'); });
      let lastG = 0;
      (L.ask || []).forEach((q, i) => {
        if (!q.g) errs.push(L.id + ' 第' + (i + 1) + '问缺分组 g');
        else if (q.g < lastG) errs.push(L.id + ' 第' + (i + 1) + '问分组倒退了（' + q.g + ' < ' + lastG + '）');
        else lastG = q.g;
      });
    }
    if (!L.wrongs || !(L.wrongs.length || L.kind === 'pair')) errs.push(L.id + ' 缺 wrongs');
    if (L.stage) {
      const key = JSON.stringify(L.stage);
      if (used[key]) errs.push(L.id + ' 的摊位数据与训练卡 ' + used[key] + ' 重复（AX-24）');
    }
  });
}
/* FALLBACK 与 levels 一致性（AX-16）：双击 file:// 时用的是 game.js 里的兜底题库，
   两边不同步就会出现「网页上是新题、双击打开还是旧题」的假象（v0.18.3 踩过）。 */
function readFallback(code) {
  const gp = path.join(root, 'prototypes', code, 'game.js');
  let src;
  try { src = fs.readFileSync(gp, 'utf8'); } catch (e) { return null; }
  const at = src.indexOf('var FALLBACK');
  if (at < 0) return null;
  const s = src.indexOf('{', at);
  if (s < 0) return null;
  let depth = 0, i = s, inStr = false, q = '', esc = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === q) inStr = false;
      continue;
    }
    if (c === '"' || c === "'") { inStr = true; q = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) { i++; break; } }
  }
  const body = src.slice(s, i);
  try { return JSON.parse(body); } catch (e) { return null; }
}
/* ===== A9 拆符号（v0.21.0）：left + op + inner，拆开值必须与原式相等 ===== */
const A9_FLIP = { '+': '−', '−': '+' };
const a9Sum = d => (d.inner || []).reduce((a, x) => a + (x.sign === '−' ? -1 : 1) * Number(x.n), 0);
const a9Value = d => d.op === '×' ? Number(d.left) * a9Sum(d) : d.op === '−' ? Number(d.left) - a9Sum(d) : Number(d.left) + a9Sum(d);
function checkA9One(id, d) {
  if (['plus', 'minus', 'times'].indexOf(d.kind) < 0) { errs.push(id + ' kind 非法：' + d.kind); return; }
  if (['+', '−', '×'].indexOf(d.op) < 0) { errs.push(id + ' op 非法：' + d.op); return; }
  if (!(Number(d.left) > 0)) errs.push(id + ' left 应为正数');
  if (!(d.inner || []).length) { errs.push(id + ' inner 不能为空'); return; }
  d.inner.forEach((x, k) => {
    if (!(Number(x.n) > 0)) errs.push(id + ' 第 ' + (k + 1) + ' 件 n 应为正数');
    if (['+', '−'].indexOf(x.sign) < 0) errs.push(id + ' 第 ' + (k + 1) + ' 件 sign 非法');
  });
  const v = a9Value(d);
  if (Number(d.value) !== v) errs.push(id + ' value ' + d.value + ' ≠ 复算 ' + v);
  const okVal = (d.inner || []).reduce((a, x) => {
    const sign = d.op === '−' ? A9_FLIP[x.sign] : x.sign;
    const base = d.op === '×' ? Number(d.left) * Number(x.n) : Number(x.n);
    return a + (sign === '−' ? -1 : 1) * base;
  }, 0);
  const total = d.op === '×' ? okVal : Number(d.left) + okVal;
  if (total !== v) errs.push(id + ' 正确拆法的值 ' + total + ' ≠ ' + v);
  if (!d.pill) errs.push(id + ' 缺黄灯 pill');
  else if (String(d.pill).replace(/\s+/g, '').length > 10) errs.push(id + ' 黄灯文字超过 10 字：' + d.pill);
}
function checkA9Basics(id, c) {
  if (['sign', 'find', 'pair', 'fast', 'whole'].indexOf(c.kind) < 0) { errs.push(id + ' 基本功 kind 非法：' + c.kind); return; }
  if (!c.pill) errs.push(id + ' 缺黄灯 pill');
  else if (String(c.pill).replace(/\s+/g, '').length > 10) errs.push(id + ' 黄灯文字超过 10 字：' + c.pill);
  const chkSteps = (tag, list) => {
    if (!Array.isArray(list) || !list.length) { errs.push(tag + ' 缺 steps'); return; }
    list.forEach((st, i) => {
      if (!st.q) errs.push(tag + ' 第 ' + (i + 1) + ' 问缺 q');
      if (!Array.isArray(st.opts) || st.opts.length < 2) errs.push(tag + ' 第 ' + (i + 1) + ' 问 opts 至少 2 个');
      else if (st.opts.map(String).indexOf(String(st.ok)) < 0) errs.push(tag + ' 第 ' + (i + 1) + ' 问 ok 不在选项里');
      if (st.opts && st.opts.length && new Set(st.opts.map(String)).size !== st.opts.length) errs.push(tag + ' 第 ' + (i + 1) + ' 问选项有重复');
    });
  };
  chkSteps(id + '/跟做', c.steps);
  if (!c.solo || !Array.isArray(c.solo.steps) || !c.solo.steps.length) { errs.push(id + ' 自己来缺 steps'); return; }
  chkSteps(id + '/自己来', c.solo.steps);
  const key = list => list.map(st => st.q + '|' + st.ok).join('//');
  if (key(c.steps) === key(c.solo.steps)) errs.push(id + ' 「跟做」与「自己来」题目与答案完全相同');
}

function checkA9Card(id, c) {
  if (c.steps) { checkA9Basics(id, c); return; }
  checkA9One(id + '/跟做', c);
  if (!c.solo) return;
  checkA9One(id + '/自己来', c.solo);
  const same = String(c.left) === String(c.solo.left) && String(c.op) === String(c.solo.op) && JSON.stringify(c.inner) === JSON.stringify(c.solo.inner);
  if (same) errs.push(id + ' 「跟做」与「自己来」是同一道题');
  if (Number(c.value) === Number(c.solo.value)) errs.push(id + ' 两轮答案相同（' + c.value + '）');
}
function checkA9Levels(levels, cards) {
  if (levels.length !== 7) errs.push('A9 正式关应为 7 关，实际 ' + levels.length);
  const used = {};
  cards.forEach(c => {
    [c, c.solo].forEach(d => {
      if (!d || d.left === undefined) return;
      used[d.left + '|' + d.op + '|' + JSON.stringify(d.inner)] = c.id + (d === c ? '/跟做' : '/自己来');
    });
  });
  levels.forEach(L => {
    checkA9One('A9/' + L.id, L);
    if (!L.scene) errs.push('A9/' + L.id + ' 缺 scene');
    if (!L.badge) errs.push('A9/' + L.id + ' 缺 badge');
    if (!L.why || !L.hint) errs.push('A9/' + L.id + ' 缺 hint/why');
    const k = L.left + '|' + L.op + '|' + JSON.stringify(L.inner);
    if (used[k]) errs.push('A9/' + L.id + ' 与训练卡 ' + used[k] + ' 是同一道题（正式关要用新题）');
  });
}

files.forEach(file => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'levels', file), 'utf8'));
  const cards = (D.training && D.training.cards) || [];
  const g = D.game || file.replace('.json', '');
  if (!cards.length) { return; }   // 还没接训练的游戏跳过
  /* AX-23：已接黄灯的游戏，训练卡与每关都必须有 pill（A3 在 checkA3Card 里另查） */
  const NEED_PILL = ['A1', 'A2', 'A3', 'B1', 'D2', 'D3', 'C1', 'A9'];
  cards.forEach(c => {
    const id = g + '/' + c.id;
    if (NEED_PILL.indexOf(g) >= 0 && !c.pill) errs.push(id + ' 缺黄灯文字 pill（AX-23）');
    if (c.pill && String(c.pill).replace(/\s+/g, '').length > 10) errs.push(id + ' 黄灯文字超过 10 字：' + c.pill);
    if (!c.solo) { errs.push(id + ' 缺 solo（自己来要用新题）'); return; }

    /* A3 v3：过桥（训练在原题上真拖；正式关直接算答案） */
    if (g === 'C1') { checkC1Card(id, c); return; }

    if (g === 'A3') { checkA3Card(id, c); return; }

    if (g === 'A9') { checkA9Card(id, c); return; }

    if (c.kind === 'concept' || (c.opts && !c.a)) {
      const sameQ = c.q === c.solo.q;
      const sameOk = String(c.ok) === String(c.solo.ok);
      if (sameQ && sameOk) errs.push(id + ' 概念卡：跟做与自己来的题目/答案相同');
      return;
    }

    /* A2 对比卡（v0.11.0）：rows = 左右对照（×0.9 / ×1.1、÷0.9 / ÷1.1） */
    if (c.rows && c.rows[0] && c.rows[0].base !== undefined) {
      const key = r => r.base + r.op + r.d;
      if (c.solo.rows && c.solo.rows.map(key).join('|') === c.rows.map(key).join('|')) {
        errs.push(id + ' 对比卡：「跟做」与「自己来」是同一组算式');
      }
      checkPair(id + '/跟做', c);
      checkPair(id + '/自己来', c.solo);
      return;
    }

    /* A3 变号对照卡（v2） */
    if (c.kind === 'flip' || (c.rows && c.rows[0] && c.rows[0].from)) {
      checkFlip(id + '/跟做', c);
      checkFlip(id + '/自己来', c.solo);
      if (c.solo && c.solo.rows && c.rows && c.solo.rows.map(r => r.from).join() === c.rows.map(r => r.from).join()) {
        errs.push(id + ' 变号卡：跟做与自己来是同一组');
      }
      return;
    }
    /* A3 过桥卡（v2）：left/right + moves */
    if (c.moves) {
      if (String(c.expr) === String(c.solo.expr)) errs.push(id + ' 自己来和跟做是同一个算式：' + c.expr);
      if (String(c.x) === String(c.solo.x)) errs.push(id + ' 两轮答案相同（' + c.x + '）');
      checkBridge(id + '/跟做', c);
      checkBridge(id + '/自己来', c.solo);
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

    /* D1 式（植树问题）：kind / length / gap / segments / trees */
    if (c.kind && c.gap !== undefined) {
      const key = d => String(d.kind) + '/' + d.length + '/' + d.gap;
      if (key(c) === key(c.solo)) {
        errs.push(id + ' 「跟做」与「自己来」是同一道题：' + c.kind + ' ' + c.length + ' 米 / 每 ' + c.gap + ' 米');
      }
      const ans1 = c.kind === 'reverse' ? c.length : c.trees;
      const ans2 = c.solo.kind === 'reverse' ? c.solo.length : c.solo.trees;
      if (String(ans1) === String(ans2)) {
        errs.push(id + ' 两轮答案相同（' + ans1 + '），换数字但答案没变，容易被记答案');
      }
      checkPlanting(id + '/跟做', c);
      checkPlanting(id + '/自己来', c.solo);
      return;
    }

    /* D2 式（找次品）：questions 数据驱动 */
    if (c.questions && c.questions.length) {
      const key = d => (d.questions || []).map(q => q.q + '|' + q.opts[q.ok]).join('//');
      if (key(c) === key(c.solo)) {
        errs.push(id + ' 「跟做」与「自己来」题目与正确答案全同：' + key(c).slice(0, 40));
      }
      checkFind(id + '/跟做', c);
      checkFind(id + '/自己来', c.solo);
      return;
    }
    /* D3 式（爱心超市）：cash / ledger / pair */
    if (c.mode === 'cash' || c.mode === 'ledger' || c.mode === 'pair') {
      checkD3Card(id, c);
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

  /* C1 专项：关卡摊位 / 问句自洽 + 关卡不重复训练题（AX-24） */
  if (g === 'C1') checkC1Levels(D.levels || [], cards);

  /* AX-23：关卡黄灯（A3 在下方专项里查） */
  if (NEED_PILL.indexOf(g) >= 0 && g !== 'A3') {
    (D.levels || []).forEach(L => {
      if (!L.pill) errs.push(g + '/' + L.id + ' 缺黄灯文字 pill（AX-23）');
      else if (String(L.pill).replace(/\s+/g, '').length > 10) errs.push(g + '/' + L.id + ' 黄灯文字超过 10 字：' + L.pill);
    });
  }

  /* FALLBACK 与 levels/*.json 必须一致（AX-16）：双击 file:// 用的是 game.js 里的兜底题库 */
  var fb = readFallback(g);
  if (fb) {
    if (JSON.stringify(fb.training) !== JSON.stringify(D.training)) errs.push(g + ' game.js 里的 FALLBACK.training 与 levels/' + file + ' 不一致（双击 file:// 会玩到旧训练卡）');
    if (JSON.stringify(fb.levels) !== JSON.stringify(D.levels)) errs.push(g + ' game.js 里的 FALLBACK.levels 与 levels/' + file + ' 不一致（双击 file:// 会玩到旧关卡）');
  }  /* A3 专项：关卡算式不得与训练卡（含自己来）重复（AX-24）＋ 关卡数值自洽 */
  if (g === 'A3') {
    const used = {};
    cards.forEach(c => {
      if (c.expr) used[c.expr] = c.id + '/跟做';
      if (c.solo && c.solo.expr) used[c.solo.expr] = c.id + '/自己来';
    });
    (D.levels || []).forEach(L => {
      if (used[L.expr]) errs.push(g + '/' + L.id + ' 的 ' + L.expr + ' 与训练卡 ' + used[L.expr] + ' 重复（正式关要用新题）');
      if (!L.pill) errs.push(g + '/' + L.id + ' 缺黄灯 pill');
      if (!L.left || !L.right) { errs.push(g + '/' + L.id + ' 缺 left/right'); return; }
      if (!Number.isInteger(L.ans)) errs.push(g + '/' + L.id + ' ans 不是整数');
      else if (Math.abs(sideVal3(L.left, L.ans) - sideVal3(L.right, L.ans)) > 1e-9) {
        errs.push(g + '/' + L.id + ' 代入 x=' + L.ans + ' 两边不等（' + sideVal3(L.left, L.ans) + ' ≠ ' + sideVal3(L.right, L.ans) + '）');
      }
      if (!L.wrongs || L.wrongs.length !== 3) errs.push(g + '/' + L.id + ' wrongs 应为 3 条');
      else {
        const vals = L.wrongs.map(w => String(w[0]));
        if (vals.indexOf(String(L.ans)) >= 0) errs.push(g + '/' + L.id + ' wrongs 含正确答案');
        if (new Set(vals).size !== 3) errs.push(g + '/' + L.id + ' wrongs 有重复');
      }
      if (!L.hint || !L.why) errs.push(g + '/' + L.id + ' 缺 hint/why');
    });
  }
  /* A2 专项（v0.11.0）：正式关卡的数字不得与训练卡（含自己来、对照的另一半、对比卡里的除法行）重复 */
  if (g === 'A2') {
    const used = {};
    cards.forEach(c => {
      [c, c.solo].forEach(d => {
        if (!d) return;
        const tag = c.id + (d === c ? '/跟做' : '/自己来');
        if (d.a !== undefined) used[Number(d.a) + '÷' + Number(d.b)] = tag;
        if (d.twin) used[Number(d.twin.a) + '÷' + Number(d.twin.b)] = c.id + '/对照';
        if (d.rows) d.rows.forEach(r => { if (r.op === '÷') used[Number(r.base) + '÷' + Number(r.d)] = c.id + '/对照'; });
      });
    });
    (D.levels || []).forEach(L => {
      const key = Number(L.a) + '÷' + Number(L.b);
      if (used[key]) errs.push(g + '/' + L.id + ' 的 ' + L.a + ' ÷ ' + L.b + ' 与训练卡 ' + used[key] + ' 重复（正式关要用新题）');
    });
  }
  /* A9 专项（v0.21.0）：数值自洽 + 正式关不得与训练卡重复（AX-24） */
  if (g === 'A9') checkA9Levels(D.levels || [], cards);

  /* D1 专项（v0.14.0）：正式关卡不得与训练卡（含「自己来」）重复（AX-24） */
  if (g === 'D1') {
    const used = {};
    cards.forEach(c => {
      [c, c.solo].forEach(d => {
        if (!d || d.length === undefined || d.gap === undefined) return;
        used[Number(d.length) + '÷' + Number(d.gap)] = c.id + (d === c ? '/跟做' : '/自己来');
      });
    });
    (D.levels || []).forEach(L => {
      const k = Number(L.length) + '÷' + Number(L.gap);
      if (used[k]) errs.push(g + '/' + L.id + ' 的 ' + L.length + ' 米每 ' + L.gap + ' 米 与训练卡 ' + used[k] + ' 重复（正式关要用新题）');
    });
  }
  /* D3 专项（v0.15.0）：正式关不得与训练卡（含「自己来」）重复（AX-24）＋ 关卡数值自洽 */
  if (g === 'D3') {
    if (cards.length !== 7) errs.push('D3 训练卡应为 7 张，实际 ' + cards.length);
    if ((D.levels || []).length !== 6) errs.push('D3 正式关应为 6 关，实际 ' + (D.levels || []).length);
    const usedPair = {}, usedExpr = {};
    const notePair = (d, tag) => (d.items || []).forEach(it => { usedPair[Number(it.price) + '×' + Number(it.qty)] = tag; });
    cards.forEach(c => {
      if (c.mode === 'cash') { notePair(c, c.id + '/跟做'); notePair(c.solo, c.id + '/自己来'); }
      if (c.mode === 'ledger') { usedExpr[c.ok] = c.id + '/跟做'; usedExpr[c.solo.ok] = c.id + '/自己来'; }
      if (c.mode === 'pair' && c.ask && c.solo.ask) { usedExpr[c.ask.ok] = c.id + '/跟做'; usedExpr[c.solo.ask.ok] = c.id + '/自己来'; }
    });
    (D.levels || []).forEach(L => {
      if (L.mode === 'cash') {
        d3Cash(g + '/' + L.id, L);
        (L.items || []).forEach(it => {
          const k = Number(it.price) + '×' + Number(it.qty);
          if (usedPair[k]) errs.push(g + '/' + L.id + ' 的 ' + k + ' 与训练卡 ' + usedPair[k] + ' 重复（正式关要用新题）');
        });
      } else if (L.mode === 'ledger') {
        d3Ledger(g + '/' + L.id, L);
        if (usedExpr[L.ok]) errs.push(g + '/' + L.id + ' 的式 ' + L.ok + ' 与训练卡 ' + usedExpr[L.ok] + ' 重复（正式关要用新题）');
      } else errs.push(g + '/' + L.id + ' mode 非法：' + L.mode);
      if (!L.hint || !L.why) errs.push(g + '/' + L.id + ' 缺 hint/why');
      if (!L.tag || String(L.tag).length > 5) errs.push(g + '/' + L.id + ' tag 应 ≤5 字');
    });
    /* 货架单价与关卡/训练卡一致 */
    const shelfPrice = {};
    Object.keys(D.shelf || {}).forEach(k => (D.shelf[k] || []).forEach(gd => { shelfPrice[gd.name] = Number(gd.price); }));
    cards.concat(D.levels || []).forEach(d => (d.items || []).forEach(it => {
      if (shelfPrice[it.name] !== undefined && shelfPrice[it.name] !== Number(it.price)) {
        errs.push(g + ' 单价与货架不符：' + it.name + ' ' + it.price + ' ≠ ' + shelfPrice[it.name]);
      }
    }));
  }
});

if (errs.length) {
  console.log('❌ 训练卡检查未通过（' + errs.length + ' 项）：');
  errs.forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('✅ 训练卡检查通过：' + files.length + ' 个游戏，全部训练卡的「跟做 / 自己来」示例不同、数值自洽');
