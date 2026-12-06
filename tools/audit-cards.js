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
    if (!st.opts || st.opts.indexOf(String(st.ok)) < 0) errs.push(id + ' 第' + (i + 1) + ' 问 ok 不在选项里');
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
    if (!st.opts || st.opts.indexOf(String(st.ok)) < 0) errs.push(id + ' 第' + (i + 1) + ' 问 ok 不在选项里');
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

files.forEach(file => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'levels', file), 'utf8'));
  const cards = (D.training && D.training.cards) || [];
  const g = D.game || file.replace('.json', '');
  if (!cards.length) { return; }   // 还没接训练的游戏跳过
  /* AX-23：已接黄灯的游戏，训练卡与每关都必须有 pill（A3 在 checkA3Card 里另查） */
  const NEED_PILL = ['A1', 'A2', 'A3', 'B1', 'D2', 'D3'];
  cards.forEach(c => {
    const id = g + '/' + c.id;
    if (NEED_PILL.indexOf(g) >= 0 && !c.pill) errs.push(id + ' 缺黄灯文字 pill（AX-23）');
    if (c.pill && String(c.pill).replace(/\s+/g, '').length > 10) errs.push(id + ' 黄灯文字超过 10 字：' + c.pill);
    if (!c.solo) { errs.push(id + ' 缺 solo（自己来要用新题）'); return; }

    /* A3 v3：过桥（训练在原题上真拖；正式关直接算答案） */
    if (g === 'A3') { checkA3Card(id, c); return; }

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

  /* AX-23：关卡黄灯（A3 在下方专项里查） */
  if (NEED_PILL.indexOf(g) >= 0 && g !== 'A3') {
    (D.levels || []).forEach(L => {
      if (!L.pill) errs.push(g + '/' + L.id + ' 缺黄灯文字 pill（AX-23）');
      else if (String(L.pill).replace(/\s+/g, '').length > 10) errs.push(g + '/' + L.id + ' 黄灯文字超过 10 字：' + L.pill);
    });
  }

  /* A3 专项：关卡算式不得与训练卡（含自己来）重复（AX-24）＋ 关卡数值自洽 */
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
