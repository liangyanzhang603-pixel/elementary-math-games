/* =========================================================
   A3 过桥（等式的移位）v3 · 原型
   分工：训练 = 在原题上真拖（项跨过 = 变号）；正式关 = 直接算答案（答题形态）
   通用项：docs/07-game-architecture.md —— P0 / 训练 7 卡 / 门槛 / 黄灯 / 三星 / 币 / FALLBACK / validate()
   ========================================================= */
(function () {
  'use strict';

  var FALLBACK = {
    "version": 4,
    "game": "A3",
    "title": "过桥",
    "rule": "项跨过 = 就变号：加↔减、乘↔除；同一边换位置不变号。",
    "training": {
      "intro": "学一学：7 张卡",
      "cards": [
        {
          "id": "T1", "kind": "drag", "pill": "加变减", "title": "加变减", "expr": "x ＋ 5 = 12",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "add", "n": 5 }],
          "right": [{ "id": "r", "t": "const", "n": 12 }],
          "moves": ["c"], "x": 7, "coach": "把挡住 x 的 ＋5 拖过 =",
          "calc": { "q": "x = 12 − 5 = ?", "opts": ["7", "17", "12", "5"], "ok": "7" },
          "why": ["＋5 挡住 x", "跨过 = 就变成 −5", "其实两边同时减了 5"],
          "solo": {
            "expr": "x ＋ 6 = 14",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "add", "n": 6 }],
            "right": [{ "id": "r", "t": "const", "n": 14 }],
            "moves": ["c"], "x": 8, "coach": "换你了",
            "calc": { "q": "x = 14 − 6 = ?", "opts": ["8", "20", "14", "6"], "ok": "8" }
          }
        },
        {
          "id": "T2", "kind": "drag", "pill": "减变加", "title": "减变加", "expr": "x − 4 = 7",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "sub", "n": 4 }],
          "right": [{ "id": "r", "t": "const", "n": 7 }],
          "moves": ["c"], "x": 11, "coach": "把挡住 x 的 −4 拖过 =",
          "calc": { "q": "x = 7 ＋ 4 = ?", "opts": ["11", "3", "28", "7"], "ok": "11" },
          "why": ["−4 挡住 x", "跨过 = 就变成 ＋4", "其实两边同时加了 4"],
          "solo": {
            "expr": "x − 5 = 9",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "sub", "n": 5 }],
            "right": [{ "id": "r", "t": "const", "n": 9 }],
            "moves": ["c"], "x": 14, "coach": "换你了",
            "calc": { "q": "x = 9 ＋ 5 = ?", "opts": ["14", "4", "45", "9"], "ok": "14" }
          }
        },
        {
          "id": "T3", "kind": "drag", "pill": "乘变除", "title": "乘变除", "expr": "3x = 12",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 3 }],
          "right": [{ "id": "r", "t": "const", "n": 12 }],
          "moves": ["m"], "x": 4, "coach": "把挡住 x 的 ×3 拖过 =",
          "calc": { "q": "x = 12 ÷ 3 = ?", "opts": ["4", "15", "36", "9"], "ok": "4" },
          "why": ["×3 挡住 x", "跨过 = 就变成 ÷3", "其实两边同时除以 3"],
          "solo": {
            "expr": "4x = 28",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 4 }],
            "right": [{ "id": "r", "t": "const", "n": 28 }],
            "moves": ["m"], "x": 7, "coach": "换你了",
            "calc": { "q": "x = 28 ÷ 4 = ?", "opts": ["7", "32", "112", "24"], "ok": "7" }
          }
        },
        {
          "id": "T4", "kind": "drag", "pill": "除变乘", "title": "除变乘", "expr": "x ÷ 5 = 2",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "d", "t": "div", "n": 5 }],
          "right": [{ "id": "r", "t": "const", "n": 2 }],
          "moves": ["d"], "x": 10, "coach": "把挡住 x 的 ÷5 拖过 =",
          "calc": { "q": "x = 2 × 5 = ?", "opts": ["10", "7", "3", "40"], "ok": "10" },
          "why": ["÷5 挡住 x", "跨过 = 就变成 ×5", "其实两边同时乘了 5"],
          "solo": {
            "expr": "x ÷ 4 = 6",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "d", "t": "div", "n": 4 }],
            "right": [{ "id": "r", "t": "const", "n": 6 }],
            "moves": ["d"], "x": 24, "coach": "换你了",
            "calc": { "q": "x = 6 × 4 = ?", "opts": ["24", "10", "2", "20"], "ok": "24" }
          }
        },
        {
          "id": "T5", "kind": "flip", "pill": "过桥就变号", "title": "过桥就变号",
          "rows": [
            { "from": "＋5", "to": "−5", "calc": "12 − 5", "res": "7" },
            { "from": "−4", "to": "＋4", "calc": "7 + 4", "res": "11" },
            { "from": "×3", "to": "÷3", "calc": "12 ÷ 3", "res": "4" },
            { "from": "÷5", "to": "×5", "calc": "2 × 5", "res": "10" }
          ],
          "why": ["过桥就变号", "加↔减、乘↔除", "同一边换位置不变号"],
          "note": "同一边换位置：x ＋ 5 → 5 ＋ x，符号不变",
          "steps": [
            { "q": "＋5 跨过 = 变成什么？", "ok": "−5", "tip": "加过桥变减" },
            { "q": "÷5 跨过 = 变成什么？", "ok": "×5", "tip": "除过桥变乘" }
          ],
          "solo": {
            "rows": [
              { "from": "＋6", "to": "−6", "calc": "14 − 6", "res": "8" },
              { "from": "×4", "to": "÷4", "calc": "28 ÷ 4", "res": "7" }
            ],
            "steps": [
              { "q": "＋6 跨过 = 变成什么？", "ok": "−6", "tip": "加过桥变减" },
              { "q": "×4 跨过 = 变成什么？", "ok": "÷4", "tip": "乘过桥变除" }
            ]
          }
        },
        {
          "id": "T6", "kind": "drag", "pill": "先搬加减", "title": "先搬加减", "expr": "2x ＋ 3 = 11",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 2 }, { "id": "c", "t": "add", "n": 3 }],
          "right": [{ "id": "r", "t": "const", "n": 11 }],
          "moves": ["c", "m"], "x": 4, "coach": "先搬 ＋3，再搬 ×2",
          "calc": { "q": "x = 8 ÷ 2 = ?", "opts": ["4", "6", "8", "2"], "ok": "4" },
          "why": ["＋3 挡住 x", "先搬 ＋3 → −3", "再搬 ×2 → ÷2"],
          "solo": {
            "expr": "3x ＋ 2 = 20",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 3 }, { "id": "c", "t": "add", "n": 2 }],
            "right": [{ "id": "r", "t": "const", "n": 20 }],
            "moves": ["c", "m"], "x": 6, "coach": "换你了",
            "calc": { "q": "x = 18 ÷ 3 = ?", "opts": ["6", "18", "24", "3"], "ok": "6" }
          }
        },
        {
          "id": "T7", "kind": "drag", "pill": "先搬加减", "title": "先搬加减", "expr": "x ÷ 3 − 2 = 4",
          "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "d", "t": "div", "n": 3 }, { "id": "c", "t": "sub", "n": 2 }],
          "right": [{ "id": "r", "t": "const", "n": 4 }],
          "moves": ["c", "d"], "x": 18, "coach": "先搬 −2，再搬 ÷3",
          "calc": { "q": "x = 6 × 3 = ?", "opts": ["18", "9", "2", "12"], "ok": "18" },
          "why": ["−2 挡住 x", "先搬 −2 → ＋2", "再搬 ÷3 → ×3"],
          "solo": {
            "expr": "x ÷ 2 − 3 = 2",
            "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "d", "t": "div", "n": 2 }, { "id": "c", "t": "sub", "n": 3 }],
            "right": [{ "id": "r", "t": "const", "n": 2 }],
            "moves": ["c", "d"], "x": 10, "coach": "换你了",
            "calc": { "q": "x = 5 × 2 = ?", "opts": ["10", "7", "3", "25"], "ok": "10" }
          }
        }
      ]
    },
    "levels": [
      {
        "id": "A3-1", "pill": "加变减", "nm": "加变减",
        "story": { "item": "苹果", "deal": "又放进 7 个，现在 15 个", "ask": "原来有几个？" },
        "expr": "x ＋ 7 = 15", "ans": 8,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "add", "n": 7 }],
        "right": [{ "id": "r", "t": "const", "n": 15 }],
        "wrongs": [[22, "咦？该减不该加 —— 15 ＋ 7 了"], [7, "咦？差一点点"], [105, "咦？加变乘了"]],
        "why": "15 − 7 = 8，代回 8 ＋ 7 = 15 ✓", "hint": "跨过 = 就变成 −7"
      },
      {
        "id": "A3-2", "pill": "减变加", "nm": "减变加",
        "story": { "item": "铅笔", "deal": "用掉 7 支，还剩 15 支", "ask": "原来有几支？" },
        "expr": "x − 7 = 15", "ans": 22,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "c", "t": "sub", "n": 7 }],
        "right": [{ "id": "r", "t": "const", "n": 15 }],
        "wrongs": [[8, "咦？该加不该减 —— 15 − 7 了"], [29, "咦？7 加了两遍"], [105, "咦？减变乘了"]],
        "why": "15 ＋ 7 = 22，代回 22 − 7 = 15 ✓", "hint": "跨过 = 就变成 ＋7"
      },
      {
        "id": "A3-3", "pill": "乘变除", "nm": "乘变除",
        "story": { "item": "糖果", "deal": "5 袋一样多，共 45 颗", "ask": "每袋几颗？" },
        "expr": "5x = 45", "ans": 9,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 5 }],
        "right": [{ "id": "r", "t": "const", "n": 45 }],
        "wrongs": [[50, "咦？45 ＋ 5 了"], [225, "咦？45 × 5 了"], [40, "咦？45 − 5 了"]],
        "why": "45 ÷ 5 = 9，代回 5 × 9 = 45 ✓", "hint": "跨过 = 就变成 ÷5"
      },
      {
        "id": "A3-4", "pill": "除变乘", "nm": "除变乘",
        "story": { "item": "跳绳", "deal": "5 人平分，每人 9 根", "ask": "一共几根？" },
        "expr": "x ÷ 5 = 9", "ans": 45,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "d", "t": "div", "n": 5 }],
        "right": [{ "id": "r", "t": "const", "n": 9 }],
        "wrongs": [[14, "咦？9 ＋ 5 了"], [4, "咦？9 − 5 了"], [9, "咦？还要乘回 5"]],
        "why": "9 × 5 = 45，代回 45 ÷ 5 = 9 ✓", "hint": "跨过 = 就变成 ×5"
      },
      {
        "id": "A3-5", "pill": "先搬加减", "nm": "先搬加减",
        "story": { "item": "苹果箱", "deal": "3 箱又 4 个，共 19 个", "ask": "每箱几个？" },
        "expr": "3x ＋ 4 = 19", "ans": 5,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 3 }, { "id": "c", "t": "add", "n": 4 }],
        "right": [{ "id": "r", "t": "const", "n": 19 }],
        "wrongs": [[23, "咦？先 19 − 4 ＝ 15，再 ÷ 3"], [15, "咦？还差一步 ÷3"], [19, "咦？忘了先减 4"]],
        "why": "19 − 4 = 15，15 ÷ 3 = 5，代回 3 × 5 ＋ 4 = 19 ✓", "hint": "先 19 − 4 ＝ 15，再 15 ÷ 3"
      },
      {
        "id": "A3-6", "pill": "先搬加减", "nm": "先搬加减",
        "story": { "item": "图书", "deal": "3 层一样多，拿走 4 本，剩 11 本", "ask": "每层几本？" },
        "expr": "3x − 4 = 11", "ans": 5,
        "left": [{ "id": "x", "t": "var", "coef": 1 }, { "id": "m", "t": "mul", "n": 3 }, { "id": "c", "t": "sub", "n": 4 }],
        "right": [{ "id": "r", "t": "const", "n": 11 }],
        "wrongs": [[15, "咦？先 11 ＋ 4 ＝ 15，再 ÷3"], [7, "咦？11 − 4 了"], [25, "咦？11 ＋ 4 没除"]],
        "why": "11 ＋ 4 = 15，15 ÷ 3 = 5，代回 3 × 5 − 4 = 11 ✓", "hint": "先 11 ＋ 4 ＝ 15，再 15 ÷ 3"
      }
    ]
  };

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ================= 存档（AX-21 / AX-22） ================= */
  var K_DONE = 'a3.done', K_STARS = 'a3.stars', K_TRAIN = 'a3.train';
  function sget(k, d) {
    try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { }
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var PASS = sget(K_TRAIN, []); if (!(PASS instanceof Array)) PASS = [];
  function trainAll() { return !!TRAIN.cards && PASS.length >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    p0: $('p0'), pTrain: $('pTrain'), p1: $('p1'), ver: $('ver'), p0line: $('p0line'),
    btnStart: $('btnStart'), btnTrain: $('btnTrain'), lvgrid: $('lvgrid'), btnClear: $('btnClear'),
    trainBack: $('trainBack'), trainPill: $('trainPill'), trainStagePill: $('trainStagePill'),
    trainSteps: $('trainSteps'), tTitle: $('tTitle'), tExpr: $('tExpr'), tBridge: $('tBridge'),
    tBankL: $('tBankL'), tBankR: $('tBankR'), tCoach: $('tCoach'), tTraces: $('tTraces'),
    tBody: $('tBody'), tFeedback: $('tFeedback'), tActions: $('tActions'), tNext: $('tNext'), tSkip: $('tSkip'),
    tInput: $('tInput'), tQ: $('tQ'), tAnsLab: $('tAnsLab'), tAns: $('tAns'), tKeypad: $('tKeypad'),
    btnBack: $('btnBack'), lvPill: $('lvPill'), stars: $('stars'), lvLamp: $('lvLamp'),
    receipt: $('receipt'), qExpr: $('qExpr'), qAns: $('qAns'), keypad: $('keypad'),
    feedback: $('feedback'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    input: '', done: false, stars: 3, errors: 0, hintUsed: false, judgeT: null, judged: '',
    train: {
      i: 0, card: null, stage: 'see', step: 0, steps: [],
      tLeft: [], tRight: [], tUnit: '0', parenL: false, parenR: false,
      ordL: [], ordR: [],
      moveIdx: 0, traces: [], cardDone: false, drag: null,
      input: '', judged: '', judgeT: null, keyMode: 'num'
    }
  };

  /* ================= 小工具 ================= */
  var SIG = { add: '＋', sub: '−', mul: '×', div: '÷' };
  var OPP = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
  function clone(list) { return (list || []).map(function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }); }
  function hasVar(list) { return (list || []).some(function (t) { return t.t === 'var'; }); }
  function termText(t) {
    if (t.t === 'var') { var c = t.coef || 1; return (t.neg ? '−' : '') + (c === 1 ? 'x' : c + 'x'); }
    if (t.t === 'const') return (t.neg ? '−' : '') + t.n;
    return (SIG[t.t] || '') + t.n;
  }
  /* 显示用的「卡」：x 后面紧跟 ×n 时合成一张 5x（拖它 = 把系数搬过桥） */
  function chips(side) {
    var out = [], i = 0;
    while (i < side.length) {
      var t = side[i], nx = side[i + 1];
      if (t.t === 'var' && nx && nx.t === 'mul') {
        out.push({ text: (t.neg ? '−' : '') + nx.n + 'x', id: nx.id, kind: 'coef' });
        i += 2; continue;
      }
      if (t.t === 'var') { out.push({ text: (t.neg ? '−' : '') + 'x', id: t.id, kind: 'var' }); i++; continue; }
      out.push({ text: (t.t === 'const') ? termText(t) : (SIG[t.t] + ' ' + t.n), id: t.id, kind: 'op' }); i++;
    }
    return out;
  }
  function tmpTxt(list) { return chips(list).map(function (c) { return c.text; }).join(' '); }
  /* ---- 同侧换位（v0.14.0）：只改“写法顺序”，不动数据数组，所以求值/判定一点不变 ---- */
  function chipTexts(cs) {
    return cs.map(function (c, i) {
      var t = c.text, isOp = /^[＋−×÷]\s/.test(t);
      if (i === 0) return isOp ? t.replace(/^＋\s/, '') : t;
      if (isOp) return t;
      return (t.charAt(0) === '−') ? t : ('＋ ' + t);
    });
  }
  function ordOf(sideName) { return sideName === 'left' ? S.train.ordL : S.train.ordR; }
  function orderedChips(side, ord) {
    var cs = chips(side);
    if (!ord || !ord.length) return cs;
    var idx = {};
    ord.forEach(function (id, i) { idx[id] = i; });
    var rank = function (c) { return idx[c.id] === undefined ? 999 : idx[c.id]; };
    return cs.slice().sort(function (a, b) { return rank(a) - rank(b); });
  }
  function joinChips(cs) { return chipTexts(cs).join(' '); }
  /* 能不能在“同一个加减小队”里换位：乘除项要贴着 x，不参与换位 */
  function reorderable(side) {
    for (var i = 0; i < (side || []).length; i++) {
      var t = side[i];
      if (t.t === 'mul' && i > 0 && side[i - 1].t === 'var') continue;   /* ×3 与 x 合成一张卡 */
      if (t.t === 'mul' || t.t === 'div') return false;
    }
    return true;
  }
  function syncOrd() {
    S.train.ordL = chips(S.train.tLeft).map(function (c) { return c.id; });
    S.train.ordR = chips(S.train.tRight).map(function (c) { return c.id; });
  }
  function applyReorder(sideName, chipId, targetIdx) {
    var side = sideName === 'left' ? S.train.tLeft : S.train.tRight;
    var ids = orderedChips(side, ordOf(sideName)).map(function (c) { return c.id; });
    var from = ids.indexOf(chipId);
    if (from < 0) return false;
    var to = Math.max(0, Math.min(targetIdx, ids.length - 1));
    if (to === from) return false;
    var next = ids.slice();
    next.splice(from, 1);
    next.splice(to, 0, chipId);
    if (sideName === 'left') S.train.ordL = next; else S.train.ordR = next;
    return true;
  }
  function sideText(side, ord) {
    if (!side.length) return S.train.tUnit;
    var md = -1;
    for (var i = 0; i < side.length; i++) {
      if (side[i].t === 'mul' || side[i].t === 'div') { md = i; break; }
    }
    if (md > 1) return '(' + tmpTxt(side.slice(0, md)) + ') ' + tmpTxt(side.slice(md));
    return joinChips(orderedChips(side, ord));
  }
  function sideValue(side, xv) {
    var v = 0;
    (side || []).forEach(function (t) {
      if (t.t === 'var') v = xv * (t.coef || 1) * (t.neg ? -1 : 1);
      else if (t.t === 'const') v = (t.neg ? -1 : 1) * t.n;
      else if (t.t === 'add') v = v + t.n;
      else if (t.t === 'sub') v = v - t.n;
      else if (t.t === 'mul') v = v * t.n;
      else if (t.t === 'div') v = v / t.n;
    });
    return v;
  }
  function fmt(v) { return String(Math.round(v * 1e6) / 1e6); }
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sayTo(node, kind, big, why) {
    if (!node) return;
    node.className = 'feedback ' + kind;
    node.innerHTML = '<span class="big">' + big + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay(node) { if (node) { node.className = 'feedback'; node.innerHTML = ''; } }
  function pulse(node, cls) {
    if (!node) return;
    node.classList.remove(cls || 'pop');
    void node.offsetWidth;
    node.classList.add(cls || 'pop');
    setTimeout(function () { node.classList.remove(cls || 'pop'); }, 520);
  }

  /* ================= 屏幕 ================= */
  function show(id) {
    [el.p0, el.pTrain, el.p1].forEach(function (x) { if (x) x.classList.toggle('on', x.id === id); });
    try { window.scrollTo(0, 0); } catch (e) { }
  }

  /* ================= P0 开始页 ================= */
  function firstUnfinishedLevel() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var all = trainAll();
    var n = (TRAIN.cards || []).length;
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
    el.btnTrain.hidden = !all;
    el.btnTrain.textContent = '🎓 复习训练卡';
    el.btnStart.hidden = !all;
    el.btnStart.textContent = all
      ? (DONE.length >= LEVELS.length ? '↺ 再来一轮' : (DONE.length ? '▶ 继续第 ' + (firstUnfinishedLevel() + 1) + ' 关' : '▶ 开始过桥'))
      : '';
    el.p0line.innerHTML = all
      ? '训练学完了！正式关直接写 <b>x = ?</b>'
      : '先在训练里把项拖过 <b>= 桥</b>，学会变号；正式关直接算答案。';

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var done = DONE.indexOf(L.id) >= 0;
      var open = all && (idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (done ? ' done' : '') + (open ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (idx + 1) + ' 关</span>' +
        '<span class="ico">' + (done ? '✅' : (open ? '🌉' : '🔒')) + '</span>' +
        '<span class="nm">' + (L.nm || L.pill || '') + '</span>';
      b.onclick = function () {
        if (!all) { openTrain(firstUnfinishedCard()); return; }
        if (!open) { el.p0line.innerHTML = '先过第 ' + idx + ' 关'; return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });
  }

  /* ================= 训练（①②③） ================= */
  function trainData(solo) { var c = S.train.card; return (solo && c.solo) ? c.solo : c; }
  function resetTrain(solo) {
    var d = trainData(solo);
    S.train.tLeft = clone(d.left);
    S.train.tRight = clone(d.right);
    S.train.tUnit = '0'; S.train.parenL = false; S.train.parenR = false;
    S.train.moveIdx = 0; S.train.traces = [];
    S.train.input = ''; S.train.judged = ''; S.train.inputKey = '';
    clearTimeout(S.train.judgeT); S.train.judgeT = null;
    syncOrd();
  }
  function openTrain(idx) {
    idx = Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1));
    var c = TRAIN.cards[idx];
    S.train = {
      i: idx, card: c, stage: 'see', step: 0,
      steps: c.kind === 'flip' ? (c.steps || []).slice() : [],
      tLeft: [], tRight: [], tUnit: '0', parenL: false, parenR: false,
      ordL: [], ordR: [],
      moveIdx: 0, traces: [], cardDone: false, drag: null
    };
    resetTrain(false);
    clearSay(el.tFeedback);
    show('pTrain');
    renderTrain();
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    if (!c) return;
    var flip = c.kind === 'flip';
    var d = trainData(st === 'solo');
    el.trainPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.trainStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.trainSteps.querySelectorAll('.sdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.pill || c.title;
    el.tExpr.hidden = flip;
    el.tExpr.classList.toggle('dim', st !== 'see');
    /* AX-20 数据与显示成对切换：③自己来 顶上原题要换成新题 */
    if (!flip) el.tExpr.textContent = (st === 'solo' && d.expr) ? d.expr : c.expr;
    el.tBridge.hidden = flip || st === 'see';
    el.tActions.hidden = st !== 'see';
    el.tNext.textContent = '自己做';
    el.tCoach.textContent = '';
    el.tTraces.hidden = true;
    el.tBody.innerHTML = '';

    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      if (flip) {
        el.tBody.appendChild(pairBox(c.rows || []));
        if (c.note) {
          var nt = document.createElement('p');
          nt.className = 'trace';
          nt.style.cssText = 'margin:6px 0 2px;font-size:12px;color:#8b97b6;text-align:center';
          nt.textContent = c.note;
          el.tBody.appendChild(nt);
        }
      }
      el.tBody.appendChild(ul);
      hideTrainInput();
      return;
    }
    if (flip) {
      /* T5 对照卡：问「变号成什么」，用符号键盘自己按出来（不再给选项；对照表只在 ①看 出现） */
      var step = S.train.steps[S.train.step];
      var NOS = ['①', '②', '③', '④', '⑤'];   /* 用圈号，避免 1. 被当成数字 1 */
      if (step) showTrainInput('sym', (NOS[S.train.step] || (S.train.step + 1)) + ' ' + step.q, '变成');
      else hideTrainInput();
      return;
    }
    renderTrainBanks();
    el.tCoach.textContent = coachText(d);
    /* 训练不再滚动词痕迹（原题在上方、现在就在两岸框里，痕迹只会重复） */
    el.tTraces.hidden = true;
    el.tTraces.textContent = '';
    if (trainSolved()) {
      showTrainInput('num', 'x = ' + sideText(S.train.tRight, S.train.ordR) + ' = ?', 'x =');
    } else {
      hideTrainInput();
    }
  }
  /* ---------- 训练作答：一律自己输入 + 确定（不给选项） ---------- */
  function hideTrainInput() {
    clearTimeout(S.train.judgeT);
    if (el.tInput) el.tInput.hidden = true;
  }
  function showTrainInput(mode, qText, label) {
    if (!el.tInput) return;
    el.tInput.hidden = false;
    var sameQ = (S.train.inputKey === qText) && (S.train.keyMode === mode);
    if (!sameQ) { S.train.input = ''; S.train.judged = ''; S.train.inputKey = qText; }
    S.train.keyMode = mode;
    el.tQ.textContent = qText;
    el.tAnsLab.textContent = label || '';
    el.tAns.textContent = S.train.input || '?';
    el.tAns.classList.toggle('filled', !!S.train.input);
    buildTrainKeypad(mode);
    el.tKeypad.classList.toggle('locked', !!S.train.cardDone);
  }
  function buildTrainKeypad(mode) {
    if (el.tKeypad.dataset.mode === mode) return;
    var keys = mode === 'sym'
      ? ['＋', '−', '×', '÷', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫', '确定']
      : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '确定'];
    el.tKeypad.className = 'keypad' + (mode === 'sym' ? ' sym' : '');
    el.tKeypad.innerHTML = keys.map(function (k) {
      var cls = 'kbtn' + (k === '⌫' ? ' del' : '') + (k === '确定' ? ' ok' : '');
      return '<button class="' + cls + '" data-k="' + k + '" type="button">' + k + '</button>';
    }).join('');
    el.tKeypad.dataset.mode = mode;
  }
  function trainKey(k) {
    if (S.train.cardDone || S.train.stage === 'see') return;
    if (k === 'del') S.train.input = S.train.input.slice(0, -1);
    else if (k === 'ok') { judgeTrain(true); return; }
    else if (S.train.keyMode === 'num') {
      if (!/^[0-9]$/.test(k) || S.train.input.length >= 3) return;
      S.train.input += k;
    } else {
      if (!/^[＋−×÷0-9]$/.test(k) || S.train.input.length >= 3) return;
      S.train.input += k;
    }
    el.tAns.textContent = S.train.input || '?';
    el.tAns.classList.toggle('filled', !!S.train.input);
    armTrainJudge();
  }
  function armTrainJudge() {
    clearTimeout(S.train.judgeT);
    if (!S.train.input || S.train.input === S.train.judged) return;
    S.train.judgeT = setTimeout(function () { judgeTrain(false); }, 900);
  }
  function trainAnswerText() {
    var c = S.train.card;
    if (c.kind === 'flip') {
      var st = S.train.steps[S.train.step];
      return st ? String(st.ok) : null;
    }
    return String(sideValue(S.train.tRight, 0));
  }
  function judgeTrain(force) {
    if (S.train.cardDone || S.train.stage === 'see') return;
    clearTimeout(S.train.judgeT);
    var v = S.train.input, ans = trainAnswerText();
    if (!v || ans == null) return;
    if (!force && v !== ans && ans.indexOf(v) === 0) return;   /* 还没输完，先不判 */
    if (v === ans) { trainGood(); return; }
    el.tAns.classList.add('shake');
    setTimeout(function () { el.tAns.classList.remove('shake'); }, 340);
    sayTo(el.tFeedback, 'no', '咦？再想想', S.train.card.kind === 'flip' ? '过桥就变号：加↔减、乘↔除' : '先算右边，再算 x');
    /* 判错就把输入清掉，让孩子重新按（省得在错的那串上接着写） */
    S.train.input = ''; S.train.judged = '';
    el.tAns.textContent = '?';
    el.tAns.classList.remove('filled');
  }
  function trainGood() {
    var c = S.train.card, shown = S.train.input;
    S.train.input = ''; S.train.judged = ''; S.train.inputKey = '';
    clearTimeout(S.train.judgeT);
    if (c.kind === 'flip') {
      sayTo(el.tFeedback, 'ok', '叮！' + shown, '过桥就变号');
      if (S.train.step < S.train.steps.length - 1) {
        S.train.step++;
        setTimeout(renderTrain, 420);
      } else if (S.train.stage === 'guided') {
        setTimeout(trainToSolo, 700);
      } else {
        setTimeout(trainCardDone, 700);
      }
      return;
    }
    sayTo(el.tFeedback, 'ok', '叮！x = ' + shown, '右边算出来正好');
    if (S.train.stage === 'guided') setTimeout(trainToSolo, 900);
    else setTimeout(trainCardDone, 900);
  }
  function coachText(d) {
    if (S.train.stage === 'solo') return '让 x 单独一边';
    return d.coach || '';
  }
  function pairBox(rows) {
    var box = document.createElement('div');
    box.className = 'pairbox';
    rows.forEach(function (r) {
      box.innerHTML += '<span class="pb">' + r.from + '</span><span class="pb to">→ ' + r.to + '</span>' +
        '<span class="calc">' + r.calc + '</span><span class="res">= ' + r.res + '</span>';
    });
    return box;
  }
  function renderTrainBanks() {
    var drill = S.train.stage !== 'see';
    [['left', el.tBankL], ['right', el.tBankR]].forEach(function (p) {
      var side = p[0] === 'left' ? S.train.tLeft : S.train.tRight, box = p[1];
      if (!box) return;
      box.innerHTML = '';
      box.classList.remove('over', 'drop');
      /* 算式永远一条水平线：框里放一条 nowrap 的线，放不下时整体等比缩小（不折行） */
      var line = document.createElement('div');
      line.className = 'bankline';
      box.appendChild(line);
      if (!side.length) {
        var e = document.createElement('div');
        e.className = 'term locked'; e.textContent = S.train.tUnit;
        line.appendChild(e);
        return;
      }
      var md = -1;
      for (var mi = 0; mi < side.length; mi++) {
        if (side[mi].t === 'mul' || side[mi].t === 'div') { md = mi; break; }
      }
      var needParen = md > 1;
      var closeId = needParen ? side[md].id : '';
      var ord = p[0] === 'left' ? S.train.ordL : S.train.ordR;
      var cs = needParen ? chips(side) : orderedChips(side, ord);
      var ctexts = chipTexts(cs);
      var closeAt = -1;
      if (needParen) {
        /* 括号并进卡片文字（少两张片、少两段间隙，窄屏不用缩太小） */
        ctexts[0] = '(' + ctexts[0];
        cs.forEach(function (c, ci) { if (c.id === closeId) closeAt = ci; });
        if (closeAt > 0) ctexts[closeAt - 1] = ctexts[closeAt - 1] + ')';
        else ctexts[ctexts.length - 1] = ctexts[ctexts.length - 1] + ')';
      }
      cs.forEach(function (c, ci) {
        var term = null;
        side.forEach(function (t) { if (t.id === c.id) term = t; });
        var d = document.createElement('div');
        d.className = 'term' + (c.kind === 'var' || c.kind === 'coef' ? ' var' : '');
        d.textContent = ctexts[ci];
        d.dataset.id = c.id;
        d.dataset.side = p[0];
        if (drill && term) d.addEventListener('pointerdown', function (ev) { beginDrag(ev, d, term, p[0]); });
        line.appendChild(d);
      });
    });
    fitBanks();
  }
  /* 一行放不下就整体等比缩小（左右同比例，保持一条水平线，绝不折行） */
  function bankScale(box) {
    var line = box.querySelector('.bankline');
    if (!line) return 1;
    line.style.transform = '';
    var kids = [].slice.call(line.children);
    if (!kids.length) return 1;
    var cs = getComputedStyle(line);
    var gap = parseFloat(cs.columnGap || cs.gap) || 5;
    var total = 0;
    kids.forEach(function (k, i) { total += k.getBoundingClientRect().width + (i ? gap : 0); });
    var bs = getComputedStyle(box);
    var avail = box.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
    if (!avail || total <= avail) return 1;
    return Math.max(0.45, avail / total);
  }
  function fitBanks() {
    var boxes = [el.tBankL, el.tBankR].filter(Boolean);
    var k = Math.min.apply(null, boxes.map(bankScale));
    boxes.forEach(function (box) {
      var line = box.querySelector('.bankline');
      if (line) line.style.transform = (k < 0.999 ? 'scale(' + k.toFixed(3) + ')' : '');
    });
  }
  function beginDrag(ev, node, term, side) {
    if (S.train.stage === 'see' || S.train.cardDone) return;
    ev.preventDefault();
    var ghost = node.cloneNode(true);
    ghost.classList.add('ghostTerm');
    ghost.style.left = ev.clientX + 'px';
    ghost.style.top = ev.clientY + 'px';
    document.body.appendChild(ghost);
    node.classList.add('dragging');
    S.train.drag = { term: term, from: side };
    function onMove(e2) {
      ghost.style.left = e2.clientX + 'px';
      ghost.style.top = e2.clientY + 'px';
      var t2 = bankAt(e2.clientX, e2.clientY);
      var sameOk = t2 === side && reorderable(side === 'left' ? S.train.tLeft : S.train.tRight);
      el.tBankL.classList.toggle('over', (t2 === 'left' && side !== 'left') || (sameOk && side === 'left'));
      el.tBankR.classList.toggle('over', (t2 === 'right' && side !== 'right') || (sameOk && side === 'right'));
    }
    function onUp(e2) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      var target = bankAt(e2.clientX, e2.clientY);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      node.classList.remove('dragging');
      el.tBankL.classList.remove('over');
      el.tBankR.classList.remove('over');
      S.train.drag = null;
      if (!target) return;
      if (target === side) { reorderHere(term, side, e2.clientX); return; }
      doTrainMove(term, side, target);
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  /* 同一边松手：真把卡片换到落点位置（只在加减小队里；乘除项贴着 x 不换） */
  function reorderHere(term, sideName, x) {
    var side = sideName === 'left' ? S.train.tLeft : S.train.tRight;
    var box = sideName === 'left' ? el.tBankL : el.tBankR;
    var cs = orderedChips(side, ordOf(sideName));
    if (cs.length < 2) { sayTo(el.tFeedback, 'tip', '这一边只有一项', '不用换位置'); return; }
    if (!reorderable(side)) { sayTo(el.tFeedback, 'tip', '乘除要贴着 x', '同一边不换队'); return; }
    var chipId = null;
    cs.forEach(function (c) { if (c.id === term.id) chipId = c.id; });
    if (!chipId) return;
    /* 落点：数一数有几张卡的中心在手指左边（正在拖的那张不算） */
    var kids = [].slice.call(box.querySelectorAll('.term[data-id]'));
    var at = 0;
    kids.forEach(function (k) {
      if (k.dataset.id === chipId) return;
      var r = k.getBoundingClientRect();
      if (x > r.left + r.width / 2) at++;
    });
    if (!applyReorder(sideName, chipId, at)) { sayTo(el.tFeedback, 'tip', '就在这儿', '没动'); return; }
    renderTrain();
    pulse(box, 'pop');
    sayTo(el.tFeedback, 'ok', '啪！换了个位置', '同一边换位，不变号');
  }
  function bankAt(x, y) {
    var b = document.elementFromPoint(x, y);
    while (b && b !== document.body) {
      if (b.classList && b.classList.contains('bank')) return b.dataset.side;
      b = b.parentNode;
    }
    var rl = el.tBankL.getBoundingClientRect(), rr = el.tBankR.getBoundingClientRect();
    var top = Math.min(rl.top, rr.top), bot = Math.max(rl.bottom, rr.bottom);
    if (y >= top && y <= bot) {
      if (x < rl.left + rl.width / 2) return 'left';
      if (x > rr.left + rr.width / 2) return 'right';
    }
    return null;
  }
  /* 训练里「数」可以自由拖：x 不动；能不能搬看它在这个式子里的位置（保证等价） */
  function movableOn(side, idx) {
    var t = side[idx];
    if (!t || t.t === 'var') return false;
    var rest = side.slice(idx + 1);
    if (t.t === 'mul' || t.t === 'div') {
      /* 乘除项：后面还有加减项 → 它只作用于一部分，搬走会不等价 */
      return !rest.some(function (x) { return x.t === 'add' || x.t === 'sub'; });
    }
    /* 加减项 / 常数：后面还有乘除项 → 搬走会不等价 */
    return !rest.some(function (x) { return x.t === 'mul' || x.t === 'div'; });
  }
  function trainSolved() {
    var L = S.train.tLeft, R = S.train.tRight;
    return L.length === 1 && L[0].t === 'var' && (L[0].coef || 1) === 1 && !L[0].neg && R.length > 0;
  }
  function doTrainMove(term, from, to) {
    var src = from === 'left' ? S.train.tLeft : S.train.tRight;
    var dst = to === 'left' ? S.train.tLeft : S.train.tRight;
    var idx = -1;
    src.forEach(function (t, i) { if (t.id === term.id) idx = i; });
    if (idx < 0) return;
    if (term.t === 'var') { sayTo(el.tFeedback, 'tip', '咦？x 不用搬', '只搬数，x 留在原地'); return; }
    if (!movableOn(src, idx)) {
      if (term.t === 'mul' || term.t === 'div') sayTo(el.tFeedback, 'tip', '先搬加减项', '乘除要最后搬');
      else sayTo(el.tFeedback, 'tip', '乘除挡着', '先把乘除搬走');
      return;
    }
    var t = src.splice(idx, 1)[0];
    var wasAdd = (t.t === 'add' || t.t === 'sub' || t.t === 'const');
    var nt = {};
    for (var k in t) nt[k] = t[k];
    if (nt.t === 'const') {
      /* 常数跨桥：正数变「减」、负数变「加」 */
      var v = (t.neg ? -1 : 1) * t.n;
      nt = { id: t.id, t: v < 0 ? 'add' : 'sub', n: Math.abs(v) };
    } else if (nt.t === 'var') nt.neg = !nt.neg;
    else nt.t = OPP[nt.t];
    S.train.tUnit = wasAdd ? '0' : '1';
    dst.push(nt);
    syncOrd();
    renderTrain();
    pulse(to === 'left' ? el.tBankL : el.tBankR);
    sayTo(el.tFeedback, 'ok', '啪！' + termText(t) + ' 过桥变 ' + termText(nt), '跨过 = 就变号');
    if (trainSolved()) {
      setTimeout(function () {
        if (S.train.stage === 'see' || S.train.cardDone) return;
        renderTrain();
        sayTo(el.tFeedback, 'tip', 'x 单独一边了', '算算另一边等于几');
      }, 500);
    }
  }
  function trainToSolo() {
    var c = TRAIN.cards[S.train.i];
    S.train.stage = 'solo';
    S.train.step = 0;
    S.train.input = ''; S.train.judged = ''; S.train.inputKey = '';
    clearTimeout(S.train.judgeT); S.train.judgeT = null;
    S.train.steps = c.kind === 'flip' ? (c.solo.steps || []).slice() : [];
    resetTrain(true);
    renderTrain();
    sayTo(el.tFeedback, 'tip', '换你了', '这一步要自己来');
  }
  function trainCardDone() {
    S.train.cardDone = true;
    hideTrainInput();
    var id = TRAIN.cards[S.train.i].id;
    if (PASS.indexOf(id) < 0) { PASS.push(id); sset(K_TRAIN, PASS); }
    renderP0();
    if (trainAll()) {
      sayTo(el.tFeedback, 'ok', '🎉 学会啦！', '开始过桥');
      setTimeout(function () { startLevel(0); }, 1500);
    } else {
      sayTo(el.tFeedback, 'ok', '这张过了', '下一张');
      setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1400);
    }
  }

  /* ================= 正式关：直接算答案 ================= */
  function startLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.input = ''; S.done = false; S.stars = 3; S.errors = 0; S.hintUsed = false; S.judged = '';
    clearTimeout(S.judgeT);
    clearSay(el.feedback);
    show('p1');
    renderLevel();
  }
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }
  function renderLevel() {
    var L = S.L;
    if (!L) return;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.lvLamp.textContent = L.pill || '';
    renderStars();
    el.receipt.innerHTML = '<b>' + L.story.item + '</b>：' + L.story.deal + '　<b>' + L.story.ask + '</b>';
    el.qExpr.textContent = L.expr;
    el.qAns.textContent = S.input || '?';
    el.qAns.classList.toggle('filled', !!S.input);
    el.keypad.classList.toggle('locked', S.done);
    el.btnNext.hidden = !S.done;
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '全部完成 🎉';
  }
  function pressKey(k) {
    if (S.done) return;
    if (k === 'del') S.input = S.input.slice(0, -1);
    else if (k === 'ok') { judge(true); return; }
    else if (/^[0-9]$/.test(k)) { if (S.input.length < 3) S.input += k; }
    renderLevel();
    armJudge();
  }
  function armJudge() {
    clearTimeout(S.judgeT);
    if (!S.input || S.input === S.judged) return;
    S.judgeT = setTimeout(function () { judge(false); }, 900);
  }
  function judge(force) {
    if (S.done || !S.L) return;
    clearTimeout(S.judgeT);
    var v = S.input;
    if (!v) return;
    var ans = String(S.L.ans);
    if (v !== S.judged) {
      if (ans.indexOf(v) === 0 && v !== ans && !force) return;   /* 还没输完，先不判 */
      if (v === ans) { levelCorrect(); return; }
      levelWrong(v);
      return;
    }
  }
  function levelCorrect() {
    var L = S.L;
    S.done = true;
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    renderLevel();
    pulse(el.stars);
    sayTo(el.feedback, 'ok', '🎉 x = ' + L.ans + '！', L.why + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' +
      (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
  }
  function levelWrong(v) {
    var L = S.L;
    S.judged = v;
    S.errors++;
    S.stars = Math.max(1, Math.min(S.stars, 2));
    renderStars();
    var why = '';
    (L.wrongs || []).forEach(function (w) { if (String(w[0]) === String(v)) why = w[1]; });
    el.qAns.classList.add('shake');
    setTimeout(function () { el.qAns.classList.remove('shake'); }, 340);
    sayTo(el.feedback, 'no', '咦？x = ' + v + ' 不对', why || '再想想：先算右边，再算 x');
  }

  /* ================= 按钮 ================= */
  el.btnStart.onclick = function () {
    if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
    startLevel(firstUnfinishedLevel());
  };
  el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); };
  el.tSkip.onclick = function () { renderP0(); show('p0'); };
  el.tNext.onclick = function () {
    if (S.train.stage !== 'see') return;
    var c = TRAIN.cards[S.train.i];
    S.train.stage = 'solo';
    S.train.step = 0;
    S.train.steps = c.kind === 'flip' ? ((c.solo && c.solo.steps) || []).slice() : [];
    resetTrain(true);
    clearSay(el.tFeedback);
    renderTrain();
  };
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(el.feedback); };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) startLevel(S.i + 1);
    else { renderP0(); show('p0'); sayTo(el.feedback, 'ok', '🏆 全部过完！', '可以再来一轮'); }
  };
  el.btnReset.onclick = function () {
    startLevel(S.i);
    sayTo(el.feedback, 'tip', '重来本关', '星级回到三颗星');
  };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && window.MM.hintByCoin && window.MM.hintByCoin());
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    sayTo(el.feedback, 'tip', '💡 提示' + (paid ? '（花了 3 币）' : '（本关最多 1 星）'), S.L.hint || '');
  };
  el.keypad.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.kbtn') : null;
    if (!b) return;
    pressKey(b.dataset.k);
  });
  el.tKeypad.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.kbtn') : null;
    if (!b) return;
    trainKey(b.dataset.k);
  });
  el.btnClear.onclick = function () {
    if (el.btnClear.dataset.arm !== '1') {
      el.btnClear.dataset.arm = '1'; el.btnClear.textContent = '再点一次确认';
      setTimeout(function () { el.btnClear.dataset.arm = ''; el.btnClear.textContent = '清除进度'; }, 4000);
      return;
    }
    el.btnClear.dataset.arm = ''; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, PASS);
    renderP0();
  };

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    function chk(cond, msg) { if (!cond) errs.push(msg); }
    function chkCard(id, d) {
      chk(d.left && d.right, id + ' 缺 left/right');
      chk(d.x !== undefined, id + ' 缺 x');
      if (d.x === undefined || !d.left || !d.right) return;
      chk(Number.isInteger(d.x), id + ' x 不是整数');
      chk(Math.abs(sideValue(d.left, d.x) - sideValue(d.right, d.x)) < 1e-9, id + ' 代入 x=' + d.x + ' 两边不等');
      chk(d.moves && d.moves.length, id + ' 缺 moves');
      var L = clone(d.left), R = clone(d.right);
      (d.moves || []).forEach(function (mid, i) {
        var k = -1;
        L.forEach(function (t, j) { if (t.id === mid) k = j; });
        if (k < 0) { errs.push(id + ' 第 ' + (i + 1) + ' 步要拖的 ' + mid + ' 不在左岸'); return; }
        var t = L.splice(k, 1)[0];
        var wasAdd = (t.t === 'add' || t.t === 'sub');
        var nt = {};
        for (var q in t) nt[q] = t[q];
        if (nt.t === 'var') nt.neg = !nt.neg; else nt.t = OPP[nt.t];
        if (!wasAdd && R.length >= 1) { /* 需要括号，由 sideText 处理 */ }
        R.push(nt);
      });
      chk(L.length === 1 && L[0].t === 'var' && (L[0].coef || 1) === 1 && !L[0].neg,
        id + ' 按 moves 搬完，左岸不是单独的 x');
      chk(Math.abs(sideValue(R, 0) - d.x) < 1e-9, id + ' 搬完右边算出 ' + sideValue(R, 0) + ' ≠ x=' + d.x);
      chk(d.calc && d.calc.opts && String(d.calc.ok) === String(d.x), id + ' 算的答案应为 x=' + d.x);
      if (d.calc && d.calc.opts) {
        chk(d.calc.opts.map(String).indexOf(String(d.calc.ok)) >= 0, id + ' 算的选项里没有答案');
        chk(uniq(d.calc.opts.map(String)).length === d.calc.opts.length, id + ' 算的选项有重复');
      }
    }
    (training && training.cards || []).forEach(function (c) {
      chk(!!c.pill, c.id + ' 缺黄灯 pill');
      if (c.kind === 'flip') {
        (c.rows || []).forEach(function (r, i) {
          chk(r.from && r.to && r.from[0] !== r.to[0], c.id + ' 第 ' + (i + 1) + ' 行没变号');
        });
        if (c.solo) {
          chk(c.rows.map(function (r) { return r.from; }).join() !== c.solo.rows.map(function (r) { return r.from; }).join(),
            c.id + ' 变号卡跟做与自己来是同一组');
          (c.solo.steps || []).forEach(function (s, i) { chk(!!s.q && !!s.ok, c.id + ' 自己来第 ' + (i + 1) + ' 问缺 q/ok'); });
        }
        (c.steps || []).forEach(function (s, i) { chk(!!s.q && !!s.ok, c.id + ' 第 ' + (i + 1) + ' 问缺 q/ok'); });
        return;
      }
      chkCard(c.id + '/跟做', c);
      chk(c.solo, c.id + ' 缺 solo');
      if (c.solo) {
        chkCard(c.id + '/自己来', c.solo);
        chk(String(c.expr) !== String(c.solo.expr), c.id + ' 自己来和跟做是同一个算式');
        chk(String(c.x) !== String(c.solo.x), c.id + ' 两轮答案相同（' + c.x + '）');
      }
    });
    chk((training && training.cards || []).length === 7, '训练卡应为 7 张，实际 ' + ((training && training.cards || []).length));
    (levels || []).forEach(function (L) {
      chk(!!L.pill, L.id + ' 缺黄灯 pill');
      chk(L.story && L.story.item, L.id + ' 缺故事');
      chk(!!L.expr && String(L.expr).indexOf('x') >= 0, L.id + ' expr 里没有 x');
      chk(Number.isInteger(L.ans), L.id + ' ans 不是整数');
      chk(Math.abs(sideValue(L.left, L.ans) - sideValue(L.right, L.ans)) < 1e-9, L.id + ' 代入 ans 两边不等');
      chk(L.wrongs && L.wrongs.length === 3, L.id + ' wrongs 应为 3 条');
      if (L.wrongs) {
        var vals = L.wrongs.map(function (w) { return String(w[0]); });
        chk(vals.indexOf(String(L.ans)) < 0, L.id + ' wrongs 含正确答案');
        chk(uniq(vals).length === 3, L.id + ' wrongs 有重复');
      }
      chk(!!L.hint && !!L.why, L.id + ' 缺 hint/why');
    });
    /* AX-24：正式关不得重复训练题（含「自己来」） */
    var used = {};
    ((training && training.cards) || []).forEach(function (c) {
      if (c.expr) used[c.expr] = c.id;
      if (c.solo && c.solo.expr) used[c.solo.expr] = c.id + '/自己来';
    });
    (levels || []).forEach(function (L) {
      if (used[L.expr]) errs.push(L.id + ' 的 ' + L.expr + ' 与训练卡 ' + used[L.expr] + ' 重复（正式关要用新题）');
    });
    if (errs.length && window.console) console.warn('[A3 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');
  window.addEventListener('resize', function () { if (S.train.stage !== 'see') renderTrainBanks(); });

  try {
    fetch('../../levels/A3.json?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training || TRAIN; renderP0(); }
      }
    }).catch(function () { });
  } catch (e) { }

  /* ================= 验收接口 ================= */
  window.A3 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel, openTrain: openTrain,
    trainNext: function () { el.tNext.click(); },
    trainKey: function (k) { trainKey(String(k)); },
    /* 同侧换位（验收用）：把某张卡排到第 idx 位；返回是否真的换了 */
    trainReorder: function (id, idx) {
      var sideName = null;
      if (chips(S.train.tLeft).some(function (c) { return c.id === id; })) sideName = 'left';
      else if (chips(S.train.tRight).some(function (c) { return c.id === id; })) sideName = 'right';
      if (!sideName) return false;
      var side = sideName === 'left' ? S.train.tLeft : S.train.tRight;
      if (!reorderable(side)) return false;
      if (!applyReorder(sideName, id, idx)) return false;
      renderTrain();
      return true;
    },
    sideOrder: function () {
      return { left: orderedChips(S.train.tLeft, S.train.ordL).map(function (c) { return c.id; }),
        right: orderedChips(S.train.tRight, S.train.ordR).map(function (c) { return c.id; }) };
    },
    sideText: function (sideName) { return sideText(sideName === 'left' ? S.train.tLeft : S.train.tRight, ordOf(sideName)); },
    reorderable: function (sideName) { return reorderable(sideName === 'left' ? S.train.tLeft : S.train.tRight); },
    trainDrag: function (id, side) {
      var all = S.train.tLeft.concat(S.train.tRight), t = null;
      all.forEach(function (x) { if (x.id === id) t = x; });
      if (!t) return false;
      var from = S.train.tLeft.indexOf(t) >= 0 ? 'left' : 'right';
      doTrainMove(t, from, side); return true;
    },
    trainType: function (v) { S.train.input = String(v); el.tAns.textContent = S.train.input || '?'; el.tAns.classList.toggle('filled', !!S.train.input); },
    trainSubmit: function () { judgeTrain(true); },
    trainAnswerNow: function () { return trainAnswerText(); },
    press: function (k) { pressKey(String(k)); },
    type: function (v) { S.input = String(v); renderLevel(); },
    submit: function () { pressKey('ok'); },
    hint: function () { el.btnHint.click(); },
    next: function () { el.btnNext.click(); },
    screen: function () { return ['p0', 'pTrain', 'p1'].filter(function (id) { var e = $(id); return e && e.classList.contains('on'); })[0]; },
    DONE: function () { return DONE.slice(); },
    STARS: function () { return Object.assign({}, STARS); },
    PASS: function () { return PASS.slice(); }
  };

  /* 从入口页（?from=hub）进来、训练还没学完：直接上训练卡（家长 2026-12-11 定的） */
  (function () {
    function goTrain() {
      if (location.search.indexOf('from=hub') >= 0 && !trainAll()) openTrain(firstUnfinishedCard());
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', goTrain);
    else goTrain();
  })();

})();
