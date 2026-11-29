/* =========================================================
   A3 移项过桥 · 逻辑
   - 纯原生 JS（ES5 语法 + IIFE），无依赖
   - file:// 双击打开时用内置兜底题库；http 打开时优先读 ../../levels/A3.json
   - 设计文档：docs/games/A3-equation-bridge.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底关卡数据 =================
     必须与 levels/A3.json 完全一致（字段、顺序、数值）。
     启动时会做数据自检：answer 必须等于逐步移项后的计算值。 */
  var FALLBACK = {
    "version": 2,
    "game": "A3",
    "title": "移项过桥",
    "display": {
      "op": {
        "add": "+",
        "sub": "−",
        "mul": "×",
        "div": "÷"
      }
    },
    "levels": [
      {
        "id": "A3-1",
        "title": "x + 3 = 8",
        "answer": 5,
        "training": "加变减",
        "hint": "左边的 ＋3 挡着 x。要让 ＋3 消失，两边同时减 3。",
        "principle": "两边同时减 3",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 1
          },
          {
            "id": "c",
            "t": "add",
            "n": 3
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 8
          }
        ],
        "steps": [
          {
            "id": "c",
            "flip": "sub",
            "n": 3,
            "why": "两边同时减 3"
          }
        ]
      },
      {
        "id": "A3-2",
        "title": "x − 4 = 7",
        "answer": 11,
        "training": "减变加",
        "hint": "左边是「减 4」。要把它消掉，两边同时加 4。",
        "principle": "两边同时加 4",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 1
          },
          {
            "id": "c",
            "t": "sub",
            "n": 4
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 7
          }
        ],
        "steps": [
          {
            "id": "c",
            "flip": "add",
            "n": 4,
            "why": "两边同时加 4"
          }
        ]
      },
      {
        "id": "A3-3",
        "title": "3x = 12",
        "answer": 4,
        "training": "乘变除",
        "hint": "3x 表示 x 乘了 3。要把 3 去掉，两边同时除以 3。",
        "principle": "两边同时除以 3",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 3
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 12
          }
        ],
        "steps": [
          {
            "id": "x",
            "flip": "div",
            "n": 3,
            "why": "两边同时除以 3"
          }
        ]
      },
      {
        "id": "A3-4",
        "title": "x ÷ 5 = 2",
        "answer": 10,
        "training": "除变乘",
        "hint": "左边是「除以 5」。要把它消掉，两边同时乘 5。",
        "principle": "两边同时乘 5",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 1
          },
          {
            "id": "d",
            "t": "div",
            "n": 5
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 2
          }
        ],
        "steps": [
          {
            "id": "d",
            "flip": "mul",
            "n": 5,
            "why": "两边同时乘 5"
          }
        ]
      },
      {
        "id": "A3-5",
        "title": "2x + 3 = 11",
        "answer": 4,
        "training": "两步：先加减后乘除，且右边先合并",
        "hint": "分两步：先把 ＋3 移过去，再把 2x 里的 ×2 移过去。",
        "principle": "先两边同时减 3，再两边同时除以 2",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 2
          },
          {
            "id": "c",
            "t": "add",
            "n": 3
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 11
          }
        ],
        "steps": [
          {
            "id": "c",
            "flip": "sub",
            "n": 3,
            "why": "两边同时减 3"
          },
          {
            "id": "x",
            "flip": "div",
            "n": 2,
            "why": "两边同时除以 2"
          }
        ]
      },
      {
        "id": "A3-6",
        "title": "x ÷ 3 − 2 = 4",
        "answer": 18,
        "training": "两步：先移最右边的项，再处理乘除",
        "hint": "分两步：先把 −2 移过去（变 +2），再把 ÷3 移过去（变 ×3）。",
        "principle": "先两边同时加 2，再两边同时乘 3",
        "left": [
          {
            "id": "x",
            "t": "var",
            "coef": 1
          },
          {
            "id": "d",
            "t": "div",
            "n": 3
          },
          {
            "id": "c",
            "t": "sub",
            "n": 2
          }
        ],
        "right": [
          {
            "id": "r",
            "t": "const",
            "n": 4
          }
        ],
        "steps": [
          {
            "id": "c",
            "flip": "add",
            "n": 2,
            "why": "两边同时加 2"
          },
          {
            "id": "d",
            "flip": "mul",
            "n": 3,
            "why": "两边同时乘 3"
          }
        ]
      }
    ],
    "training": {
      "intro": "学一学：6 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "calc",
          "title": "加变减",
          "expr": "x + 3 = 8",
          "rhs": 8,
          "x": 5,
          "steps": [
            {
              "from": "add",
              "n": 3
            }
          ],
          "why": [
            "＋3 挡着 x",
            "过桥要变号：加变减",
            "两边同时减 3",
            "x = 8 − 3 = 5"
          ],
          "solo": {
            "expr": "x + 5 = 12",
            "rhs": 12,
            "x": 7,
            "steps": [
              {
                "from": "add",
                "n": 5
              }
            ]
          }
        },
        {
          "id": "T2",
          "kind": "calc",
          "title": "减变加",
          "expr": "x − 4 = 7",
          "rhs": 7,
          "x": 11,
          "steps": [
            {
              "from": "sub",
              "n": 4
            }
          ],
          "why": [
            "−4 挡着 x",
            "过桥要变号：减变加",
            "两边同时加 4",
            "x = 7 + 4 = 11"
          ],
          "solo": {
            "expr": "x − 6 = 9",
            "rhs": 9,
            "x": 15,
            "steps": [
              {
                "from": "sub",
                "n": 6
              }
            ]
          }
        },
        {
          "id": "T3",
          "kind": "calc",
          "title": "乘变除",
          "expr": "3x = 12",
          "rhs": 12,
          "x": 4,
          "steps": [
            {
              "from": "mul",
              "n": 3
            }
          ],
          "why": [
            "3x 就是 x 乘 3",
            "过桥要变号：乘变除",
            "两边同时除以 3",
            "x = 12 ÷ 3 = 4"
          ],
          "solo": {
            "expr": "4x = 20",
            "rhs": 20,
            "x": 5,
            "steps": [
              {
                "from": "mul",
                "n": 4
              }
            ]
          }
        },
        {
          "id": "T4",
          "kind": "calc",
          "title": "除变乘",
          "expr": "x ÷ 5 = 2",
          "rhs": 2,
          "x": 10,
          "steps": [
            {
              "from": "div",
              "n": 5
            }
          ],
          "why": [
            "÷5 挡着 x",
            "过桥要变号：除变乘",
            "两边同时乘 5",
            "x = 2 × 5 = 10"
          ],
          "solo": {
            "expr": "x ÷ 4 = 3",
            "rhs": 3,
            "x": 12,
            "steps": [
              {
                "from": "div",
                "n": 4
              }
            ]
          }
        },
        {
          "id": "T5",
          "kind": "calc",
          "title": "两步：先减后除",
          "expr": "2x + 3 = 11",
          "rhs": 11,
          "x": 4,
          "steps": [
            {
              "from": "add",
              "n": 3
            },
            {
              "from": "mul",
              "n": 2
            }
          ],
          "why": [
            "两步：先移 ＋3",
            "两边同时减 3 → 8",
            "再移 2x 里的 ×2",
            "两边同时除以 2",
            "x = 8 ÷ 2 = 4"
          ],
          "solo": {
            "expr": "3x + 2 = 17",
            "rhs": 17,
            "x": 5,
            "steps": [
              {
                "from": "add",
                "n": 2
              },
              {
                "from": "mul",
                "n": 3
              }
            ]
          }
        },
        {
          "id": "T6",
          "kind": "calc",
          "title": "两步：先移最右边",
          "expr": "x ÷ 3 − 2 = 4",
          "rhs": 4,
          "x": 18,
          "steps": [
            {
              "from": "sub",
              "n": 2
            },
            {
              "from": "div",
              "n": 3
            }
          ],
          "why": [
            "先移最右边的 −2",
            "两边同时加 2 → 6",
            "再移 ÷3",
            "两边同时乘 3",
            "x = 6 × 3 = 18"
          ],
          "solo": {
            "expr": "x ÷ 2 − 3 = 4",
            "rhs": 4,
            "x": 14,
            "steps": [
              {
                "from": "sub",
                "n": 3
              },
              {
                "from": "div",
                "n": 2
              }
            ]
          }
        }
      ]
    }
  };

  var OP = { add: '+', sub: '−', mul: '×', div: '÷' };
  var FLIP = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
  /* 顶栏药丸的短标签（AX-11：≤5 字；长篇留在 trainPill 之外的原理/提示里） */
  var PILL = { 'A3-5': '两步·先减', 'A3-6': '两步·先移右' };
  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ================= 进度（localStorage，可一键清除） ================= */
  var KEY_DONE = 'a3.done', KEY_TRAIN = 'a3.train';
  /* AX-21：进度走当前档案（window.MM）；没有 profiles.js 时退回本机单档 */
  function storeGet(k, d) { try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function storeSet(k, v) { try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = storeGet(KEY_DONE, []);            // 已通关的关卡 id 数组
  if (!(DONE instanceof Array)) DONE = [];
  var TRAIN_PASS = storeGet(KEY_TRAIN, []);     // 已通过的训练卡 id 数组（AX-07：不记星）
  if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];
  function trainCount() { return TRAIN_PASS.length; }
  function trainAll() { return !!TRAIN.cards && trainCount() >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    p0: $('p0'), p1: $('p1'), pTrain: $('pTrain'),
    btnTrain: $('btnTrain'), btnStart: $('btnStart'), p0Line: $('p0Line'), p0grid: $('p0grid'),
    ver: $('ver'), btnClear0: $('btnClear0'), btnBack: $('btnBack'),
    tPill: $('tPill'), tStagePill: $('tStagePill'), tSteps: $('tSteps'),
    tTitle: $('tTitle'), tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'), tBody: $('tBody'),
    tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'), trainBack: $('trainBack'),
    stars: $('stars'), levelPill: $('levelPill'), trainPill: $('trainPill'), stepPill: $('stepPill'),
    lvchips: $('lvchips'), clearBtn: $('clearBtn'),
    stage: $('stage'), leftSide: $('leftSide'), rightSide: $('rightSide'), bridge: $('bridge'),
    eqline: $('eqline'), eqTraces: $('eqTraces'), principle: $('principle'),
    chooser: $('chooser'), cq: $('cq'), cbtns: $('cbtns'),
    calcBox: $('calcBox'), calcQ: $('calcQ'), calcBtns: $('calcBtns'),
    feedback: $('feedback'), calcBtn: $('calcBtn'), nextBtn: $('nextBtn'),
    undoBtn: $('undoBtn'), resetBtn: $('resetBtn'), hintBtn: $('hintBtn')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    left: [], right: [],
    step: 0,
    stars: 3, hintUsed: false, errors: 0,
    phase: 'move',            // move | calc | done
    pending: null,            // {term, st} 等待变号确认
    hideTimer: null,
    history: [],
    drag: null,
    clearArm: false,
    train: null               // 训练屏状态（AX-02/04）
  };

  /* ================= 数学小工具 ================= */
  function deep(o) { return JSON.parse(JSON.stringify(o)); }
  function termVal(t) { return t.t === 'var' ? t.coef : t.n; }
  function isPM(t) { return t.t === 'add' || t.t === 'sub'; }
  function evalSide(side) {
    var v = termVal(side[0]);
    for (var i = 1; i < side.length; i++) {
      var t = side[i];
      v = t.t === 'add' ? v + t.n : t.t === 'sub' ? v - t.n : t.t === 'mul' ? v * t.n : v / t.n;
    }
    return v;
  }
  /* 把最后一个运算符取反后的值：用来造"运算搞反"的干扰项 */
  function evalFlipLast(side) {
    if (side.length < 2) return null;
    var v = termVal(side[0]);
    for (var i = 1; i < side.length; i++) {
      var t = side[i];
      var tt = (i === side.length - 1) ? FLIP[t.t] : t.t;
      v = tt === 'add' ? v + t.n : tt === 'sub' ? v - t.n : tt === 'mul' ? v * t.n : v / t.n;
    }
    return v;
  }
  function round6(v) { return Math.round(v * 1e6) / 1e6; }

  /* ---- 显示规则 ----
     平时按教材写法：首位的正项不写 +（x、3、2x、8）；其余带自己的运算符（+3、−4、÷5、×2）。
     拿起卡片时一定显式带符号（+x、+3、×3）。 */
  function mag(t) {
    if (t.t === 'var') return (t.coef > 1 ? t.coef + 'x' : 'x');
    return String(Math.abs(t.n));
  }
  function opChar(t) {
    if (t.t === 'add') return '+';
    if (t.t === 'sub') return '−';
    if (t.t === 'mul') return '×';
    if (t.t === 'div') return '÷';
    return (t.n >= 0) ? '+' : '−';       // const
  }
  /* 首位且为正号语义的项：不写运算符 */
  function plainAtFirst(t) {
    return t.t === 'var' || t.t === 'add' || t.t === 'mul' || (t.t === 'const' && t.n >= 0);
  }
  function chipText(t, idx) {
    if (idx === 0 && plainAtFirst(t)) return mag(t);
    return opChar(t) + mag(t);
  }
  /* 显式带符号：+x、+3、−4、÷5；系数写成 ×3（因为移走的是"乘 3"这个动作） */
  function signedText(t) {
    if (t.t === 'var') return t.coef > 1 ? ('×' + t.coef) : '+x';
    return opChar(t) + mag(t);
  }
  /* 提示里给项起名字："2x 里的 ×2" / "+3" */
  function moveName(t) {
    if (t.t === 'var' && t.coef > 1) return '<b>' + mag(t) + '</b> 里的 <b>×' + t.coef + '</b>';
    return '<b>' + signedText(t) + '</b>';
  }
  function sideLine(arr) {
    if (!arr.length) return '0';
    return arr.map(function (t, i) {
      if (i === 0) return (plainAtFirst(t) ? '' : opChar(t)) + mag(t);
      return opChar(t) + ' ' + mag(t);
    }).join(' ');
  }
  /* 颜色：未知数蓝；正号语义绿；负号语义红 */
  function colorClass(t) {
    if (t.t === 'var') return 'var';
    return plainAtFirst(t) ? 'pos' : 'neg';
  }
  /* 移项源：var 的系数当作 ×n */
  function srcOf(term) {
    return term.t === 'var'
      ? { sym: '×', n: term.coef, isVar: true }
      : { sym: OP[term.t], n: term.n, isVar: false };
  }
  function pmSym(s) { return s === '+' || s === '−'; }

  /* ================= 反馈 ================= */
  function say(kind, title, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + title + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }

  /* ================= 渲染 ================= */
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }
  function isUnlocked(idx) { return idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0; }
  function renderChips() {
    el.lvchips.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvchip';
      b.dataset.idx = String(idx);
      b.textContent = String(idx + 1);
      b.title = L.id + ' · ' + L.title;
      if (DONE.indexOf(L.id) >= 0) b.classList.add('done');
      if (idx === S.i) b.classList.add('on');
      if (!isUnlocked(idx)) b.classList.add('lock');
      el.lvchips.appendChild(b);
    });
  }
  function renderHud() {
    el.levelPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    /* AX-11：顶栏药丸只放短标签（训练点是整句，留给提示与原理栏） */
    el.trainPill.textContent = PILL[S.L.id] || S.L.training;
    var total = S.L.steps.length;
    el.stepPill.textContent = S.phase === 'move'
      ? '第 ' + Math.min(S.step + 1, total) + ' / ' + total + ' 步'
      : (S.phase === 'calc' ? '可以算 x 了' : '完成');
  }
  function renderSides() {
    el.leftSide.innerHTML = '';
    el.rightSide.innerHTML = '';
    S.left.forEach(function (t, i) {
      var d = document.createElement('div');
      d.className = 'card ' + colorClass(t) +
        ((t.t === 'var' && t.coef === 1) ? ' locked' : ' grab');
      d.dataset.id = t.id;
      d.textContent = chipText(t, i);
      el.leftSide.appendChild(d);
    });
    S.right.forEach(function (t, i) {
      var d = document.createElement('div');
      d.className = 'card ' + colorClass(t);
      d.textContent = chipText(t, i);
      el.rightSide.appendChild(d);
    });
  }
  function render() {
    renderHud();
    renderSides();
    el.eqline.textContent = sideLine(S.left) + ' = ' + sideLine(S.right);
    renderStars();
    renderChips();
    el.calcBtn.disabled = S.phase !== 'calc';
    el.nextBtn.hidden = S.phase !== 'done';
    el.nextBtn.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '再来一轮 ↺';
    if (S.phase === 'move' && !S.pending) {
      var st = S.L.steps[S.step];
      var t = st ? S.left.filter(function (x) { return x.id === st.id; })[0] : null;
      if (t) el.principle.innerHTML = '想一想：要让 <b>' + signedText(t) + '</b> 从左边消失，两边要同时做什么运算？';
    }
  }

  /* ================= 屏幕切换（AX-01/03） ================= */
  function show(id) {
    [el.p0, el.p1, el.pTrain].forEach(function (x) { if (x) x.classList.toggle('on', x.id === id); });
    if (id !== 'p0') { try { location.hash = id; } catch (e) {} }
  }

  /* ================= 开始页（通用项 P0） ================= */
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var done = DONE.length, all = done >= LEVELS.length;
    el.p0.dataset.state = all ? 'cleared' : (done > 0 ? 'ongoing' : 'fresh');
    var next = firstUnfinished();
    var allT = trainAll(), kT = trainCount(), nCards = (TRAIN.cards || []).length;

    /* 训练没做完：只留一个入口（AX-03） */
    el.btnTrain.hidden = !allT;
    if (allT) el.btnTrain.innerHTML = '🎓 学一学 ✅';
    el.btnStart.innerHTML = !allT
      ? ('🎓 学一学 ' + kT + '/' + nCards)
      : (all ? '↺ 再来一轮' : (done > 0 ? '▶ 继续第 ' + (next + 1) + ' 关' : '▶ 开始过桥'));
    el.p0Line.innerHTML = !allT
      ? '先学完 <b>' + nCards + ' 张卡</b>，再过桥'
      : (all
        ? '六座桥都过了，厉害！<br><b>再来一轮练速度？</b>'
        : (done > 0
          ? '上次到了第 ' + (next + 1) + ' 座桥。<br><b>过桥记得变号。</b>'
          : '今天你当摆渡人。<br><b>过桥要变号：加变减、乘变除。</b>'));

    el.p0grid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var unlocked = allT && isUnlocked(idx);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (DONE.indexOf(L.id) >= 0 ? ' done' : '') + (unlocked ? '' : ' lock');
      b.innerHTML = '<span class="no">' + (idx + 1) + '</span>' +
        '<span class="ico">' + (DONE.indexOf(L.id) >= 0 ? '✅' : (unlocked ? '🌉' : '🔒')) + '</span>' +
        '<span class="nm">' + (L.title || '').replace(/ /g, '') + '</span>';
      b.onclick = function () {
        if (!allT) { say('tip', '先把 ' + nCards + ' 张卡学完', ''); return; }
        if (!isUnlocked(idx)) { say('tip', '先过第 ' + idx + ' 关', ''); return; }
        loadLevel(idx); show('p1'); clearSay();
      };
      el.p0grid.appendChild(b);
    });
    /* 版本号以 index.html 里的为准；只有从 Hub 带 GRADES 时才覆盖（避免写死旧版本） */
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练阶段（通用项 AX-02/04/05/06/20） ================= */
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fmtN(v) { return String(Math.round(v * 1e6) / 1e6); }
  /* 右值按 steps 依次取反运算 → 剩下的就是 x */
  function runFlips(rhs, steps) {
    var v = rhs;
    steps.forEach(function (s) {
      var f = FLIP[s.from];
      v = f === 'add' ? v + s.n : f === 'sub' ? v - s.n : f === 'mul' ? v * s.n : v / s.n;
    });
    return round6(v);
  }
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;   /* AX-20：数据与显示一起切 */
    var out = [];
    d.steps.forEach(function (s, k) {
      var ok = OP[FLIP[s.from]] + s.n;
      var opts = shuffleArr(uniq(['+', '−', '×', '÷'].map(function (sym) { return sym + s.n; })));
      out.push({
        q: d.steps.length > 1 ? ('第 ' + (k + 1) + ' 步：两边同时做什么？') : '两边同时做什么？',
        opts: opts, ok: ok,
        tip: '这里移的是 ' + (s.from === 'mul' || s.from === 'div' ? '乘除' : '加减') + '，过桥要变号：' + ok
      });
    });
    var x = d.x;
    var pool = [x, d.rhs, d.rhs + 1, x + 1, x - 1, x + 2, d.rhs + 2, x * 2];
    var o2 = uniq(pool.filter(function (v) { return isFinite(v) && Number(v) >= 0 && v === Math.round(v); })).slice(0, 4);
    while (o2.length < 4) o2.push(o2.length + 7);
    out.push({
      q: 'x 等于几？', opts: shuffleArr(o2.map(String)), ok: String(x),
      tip: '把右边算出来：x = ' + x
    });
    return out;
  }
  function numWrap(text) {
    var w = document.createElement('span');
    w.className = 'numwrap';
    var r = document.createElement('span');
    r.className = 'tagrow';
    w.appendChild(r);
    var x = document.createElement('span');
    x.className = 'curnum';
    x.textContent = text;
    w.appendChild(x);
    return w;
  }
  function opSpan(t2) {
    var e = document.createElement('span');
    e.className = 'opnum';
    e.textContent = t2;
    return e;
  }
  function badgeSpan(text, done) {
    var b = document.createElement('span');
    b.className = 'exprbadge' + (done ? ' done' : '');
    b.textContent = text;
    return b;
  }
  function chip(text) {
    var b = document.createElement('span');
    b.className = 'tracechip';
    b.textContent = text;
    return b;
  }
  /* 变号写法：＋3 → −3 */
  function flipText(from, nn) {
    return OP[from] + nn + ' → ' + OP[FLIP[from]] + nn;
  }
  /* 算式四件套（AX-04）：原题 → 当前算式 +〔变号〕徽章 → 痕迹 */
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var st = S.train.stage;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    el.tExprOrig.textContent = '原题：' + d.expr;
    el.tExprCur.innerHTML = '';
    el.tTraces.innerHTML = '';
    var done = !!(S.train.cardDone || S.train.stageDone);
    var used = st === 'see' ? 0 : (done ? d.steps.length : S.train.step);
    var row = document.createElement('span');
    row.className = 'currow';
    row.appendChild(opSpan('x'));
    row.appendChild(opSpan('='));
    var v = d.rhs;
    row.appendChild(numWrap(String(v)));
    for (var i = 0; i < used; i++) {
      var s = d.steps[i];
      row.appendChild(opSpan(OP[FLIP[s.from]]));
      row.appendChild(numWrap(String(s.n)));
    }
    if (done) {
      row.appendChild(opSpan('='));
      row.appendChild(numWrap(String(d.x)));
    } else {
      row.appendChild(opSpan('?'));
    }
    if (used > 0) {
      var last = d.steps[Math.min(used, d.steps.length) - 1];
      row.appendChild(badgeSpan(flipText(last.from, last.n), done));
    }
    el.tExprCur.appendChild(row);
    for (var k = 0; k < used; k++) {
      var sk = d.steps[k];
      el.tTraces.appendChild(chip(OP[sk.from] + sk.n + ' 过桥 → ' + OP[FLIP[sk.from]] + sk.n));
    }
    if (done) el.tTraces.appendChild(chip('x = ' + d.x));
  }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  function openTrain(idx) {
    S.train = {
      i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)),
      card: null, stage: 'see', step: 0, steps: [], cardDone: false
    };
    S.train.card = TRAIN.cards[S.train.i];
    S.train.steps = trainSteps(S.train.card, false);
    tClear();
    show('pTrain');
    renderTrain();
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    /* 训练屏按钮：只有「看」这一步需要（跟做/自己来点卡片里的选项） */
    var tActs = document.querySelector('#pTrain .actions');
    if (tActs) tActs.hidden = (st !== 'see');
    var d = (st === 'solo' && c.solo) ? c.solo : c;      /* AX-20 */
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : (st === 'guided' ? '② 跟做' : '③ 自己来');
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', (st === 'guided' && k === 'see') || (st === 'solo' && k !== 'solo'));
    });
    el.tTitle.textContent = c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';

    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (line) { var li = document.createElement('li'); li.innerHTML = line; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      el.tNext.hidden = false;
      el.tNext.textContent = '跟我做';
      return;
    }
    var step = S.train.steps[S.train.step];
    if (!step) { el.tNext.hidden = false; el.tNext.textContent = '下一步'; return; }
    var q = document.createElement('p');
    q.className = 'tq';
    q.textContent = step.q;
    el.tBody.appendChild(q);
    var box = document.createElement('div');
    box.className = 'opts' + (step.opts.length === 3 ? ' three' : '');
    el.tBody.appendChild(box);
    step.opts.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt small';
      b.textContent = v;
      b.onclick = function () { trainAnswer(v, b); };
      box.appendChild(b);
    });
    el.tNext.hidden = true;
  }
  function trainAnswer(v, btn) {
    if (!btn || !btn.classList) btn = { classList: { add: function () {}, remove: function () {} } };
    var step = S.train.steps[S.train.step];
    if (!step) return;
    if (String(v) === String(step.ok)) {
      btn.classList.add('right');
      var last = S.train.step >= S.train.steps.length - 1;
      if (!last) {
        tSay('ok', '对了！');
        S.train.step++;
        setTimeout(renderTrain, 480);
        return;
      }
      if (S.train.stage === 'guided') {
        var cr = S.train.card;
        S.train.stageDone = true;
        renderTrainExpr();
        S.train.stage = 'solo';
        S.train.step = 0;
        S.train.steps = trainSteps(cr, true);
        tSay('ok', '换一题，你来！');
        setTimeout(function () { S.train.stageDone = false; renderTrain(); }, 1400);
        return;
      }
      S.train.cardDone = true;
      renderTrainExpr();
      el.tNext.hidden = true;
      if (TRAIN_PASS.indexOf(S.train.card.id) < 0) {
        TRAIN_PASS.push(S.train.card.id);
        storeSet(KEY_TRAIN, TRAIN_PASS);
      }
      if (trainAll()) {
        tSay('ok', '🎉 学会啦！开始过桥');
        setTimeout(function () { loadLevel(0); show('p1'); }, 1600);   /* AX-06 */
      } else {
        tSay('ok', '这张过了');
        setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1500);
      }
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    tSay('no', '再想想<span class="why">' + step.tip + '</span>');
  }
  function trainNext() {
    if (S.train.stage === 'see') {
      S.train.stage = 'guided';
      S.train.step = 0;
      tClear();
      renderTrain();
      return;
    }
    openTrain(firstUnfinishedCard());
  }

  /* ================= 载入关卡 ================= */
  function loadLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.left = deep(S.L.left);
    S.right = deep(S.L.right);
    S.step = 0;
    S.stars = 3;
    S.hintUsed = false;
    S.errors = 0;
    S.phase = 'move';
    S.pending = null;
    S.history = [];
    S.drag = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    el.chooser.hidden = true;
    el.calcBox.hidden = true;
    if (el.eqTraces) el.eqTraces.innerHTML = '';
    clearSay();
    render();
  }

  /* ================= 拖动 ================= */
  function bridgeCX() {
    var r = el.bridge.getBoundingClientRect();
    return r.left + r.width / 2;
  }
  el.leftSide.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'move' || S.pending) return;
    var card = e.target.closest ? e.target.closest('.card') : null;
    if (!card || !card.dataset.id) return;
    var term = S.left.filter(function (t) { return t.id === card.dataset.id; })[0];
    if (!term) return;

    /* 裸 x 拖不走：它不是"挡路的项" */
    if (term.t === 'var' && term.coef === 1) {
      say('tip', 'x 要留在左边', '把挡着 x 的那个数或符号先移过去，别把 x 自己搬走。');
      return;
    }
    e.preventDefault();
    var r = card.getBoundingClientRect();
    var ghost = card.cloneNode(true);
    ghost.classList.add('drag');
    ghost.textContent = signedText(term);            // 拿起来才显出符号：x → +x、3 → +3
    ghost.style.width = r.width + 'px';
    ghost.style.height = r.height + 'px';
    ghost.style.left = r.left + 'px';
    ghost.style.top = (r.top - 12) + 'px';   /* 上移 12px，避免被手指盖住 */
    document.body.appendChild(ghost);
    card.style.visibility = 'hidden';
    S.drag = {
      term: term, card: card, ghost: ghost,
      dx: e.clientX - r.left, dy: e.clientY - r.top,
      startX: e.clientX, startY: e.clientY, cross: false
    };
    try { card.setPointerCapture(e.pointerId); } catch (err) {}
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onUp);
  });

  function onMove(e) {
    var d = S.drag;
    if (!d) return;
    e.preventDefault();
    d.ghost.style.left = (e.clientX - d.dx) + 'px';
    d.ghost.style.top = (e.clientY - d.dy - 12) + 'px';
    var cross = e.clientX > bridgeCX() - 8;
    if (cross !== d.cross) {
      d.cross = cross;
      d.ghost.classList.toggle('cross', cross);
      /* 过桥瞬间预览"变号后的样子" */
      d.ghost.textContent = cross ? flipPreview(d.term) : signedText(d.term);
    }
  }
  function flipPreview(term) {
    if (term.t === 'var') return '÷' + term.coef;      // 3x 过桥 → ÷3
    var f = FLIP[term.t];
    return OP[f] + term.n;
  }
  function onUp(e) {
    var d = S.drag;
    if (!d) return;
    S.drag = null;
    d.card.removeEventListener('pointermove', onMove);
    d.card.removeEventListener('pointerup', onUp);
    d.card.removeEventListener('pointercancel', onUp);
    if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    d.card.style.visibility = '';

    var moved = Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY);
    if (!d.cross) {
      if (moved < 12) say('tip', '按住往对面拖', '按住这张卡片，拖到等号另一边，它就会自动变号。');
      else say('tip', '还没过桥哦', '要拖到等号另一半去，才会变号。');
      return;
    }
    var st = S.L.steps[S.step];
    if (!st) return;
    if (st.id !== d.term.id) {
      S.errors++;
      loseStar(2);
      var should = S.left.filter(function (t) { return t.id === st.id; })[0];
      say('no', '❌ 移错项了',
        (should ? '这一步应该移 <b>' + signedText(should) + '</b>。' : '') +
        '顺序很重要：先搬<b>最右边</b>那一项（离 x 最远的），一层层把运算脱掉，x 才会单独留下。');
      d.card.classList.add('shake');
      setTimeout(function () { d.card.classList.remove('shake'); }, 400);
      return;
    }
    openChooser(d.term, st);
  }

  /* ================= 变号确认 ================= */
  function openChooser(term, st) {
    S.pending = { term: term, st: st };
    var ask = (term.t === 'var' && term.coef > 1)
      ? '把 <b>' + mag(term) + '</b> 里的 <b>×' + term.coef + '</b> 移过桥，它变成下面哪一个？'
      : '「<b>' + signedText(term) + '</b>」过桥以后，变成下面哪一个？';
    el.cq.innerHTML = ask +
      '<br><span style="font-size:12px;color:#6b7aa1;font-weight:700">过桥要变号：加变减、减变加、乘变除、除变乘</span>';
    el.cbtns.innerHTML = '';
    var okSym = OP[st.flip];
    ['+', '−', '×', '÷'].forEach(function (sym) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.sym = sym;
      b.textContent = sym + st.n;
      if (sym === okSym) b.dataset.ok = '1';
      b.onclick = function () { choose(b); };
      el.cbtns.appendChild(b);
    });
    el.chooser.hidden = false;
    render();
  }

  function choose(btn) {
    if (!S.pending) return;
    var term = S.pending.term, st = S.pending.st;
    var src = srcOf(term);
    var okSym = OP[st.flip];
    var pick = btn.dataset.sym;

    if (pick === okSym) {
      btn.classList.add('right');
      applyMove(term, st);
      return;
    }

    /* 错误：符号没变 / 运算类型错 */
    S.errors++;
    loseStar(2);
    Array.prototype.forEach.call(el.cbtns.children, function (b) {
      b.classList.add('dim');
      if (b.dataset.ok) b.classList.add('right');
    });
    btn.classList.remove('dim');
    btn.classList.add('wrong');

    var isMD = src.isVar || !pmSym(src.sym);
    if (pick === src.sym) {
      say('no', '❌ 符号没变',
        '「' + signedText(term) + '」过桥以后不能还是 <b>' + src.sym + '</b>。记住：' +
        (isMD ? '<b>乘变除、除变乘</b>' : '<b>加变减、减变加</b>') +
        ' —— 正确写法是 <b>' + okSym + st.n + '</b>。');
    } else {
      say('no', '❌ 运算类型弄错了',
        '这里移的是 <b>' + (isMD ? '乘/除' : '加/减') + '</b>，过桥以后还是同一类运算，只是方向相反：' +
        (isMD ? '× 变 ÷、÷ 变 ×' : '＋ 变 −、− 变 ＋') +
        '。正确写法是 <b>' + okSym + st.n + '</b>。');
    }
    if (S.hideTimer) clearTimeout(S.hideTimer);
    var myPend = S.pending;
    S.hideTimer = setTimeout(function () {
      S.hideTimer = null;
      if (S.pending !== myPend) return;
      el.chooser.hidden = true;
      S.pending = null;
      clearSay();
      render();
    }, 1800);
  }

  /* ================= 执行移项 ================= */
  function applyMove(term, st) {
    S.history.push({ left: deep(S.left), right: deep(S.right), step: S.step, phase: S.phase });
    var flipped = { id: 'm' + st.id + '_' + S.step, t: st.flip, n: st.n };

    /* 1. 从左边去掉这一项（var：去掉系数，x 留在左边） */
    if (term.t === 'var') {
      var k = -1;
      for (var i = 0; i < S.left.length; i++) if (S.left[i].id === term.id) k = i;
      if (k >= 0) S.left[k] = { id: term.id, t: 'var', coef: 1 };
    } else {
      S.left = S.left.filter(function (t) { return t.id !== term.id; });
    }

    /* 2. 乘除过桥 + 目的边有多项 → 先合并成一个数 */
    if ((st.flip === 'mul' || st.flip === 'div') && S.right.length > 1) {
      S.right = [{ id: 'v', t: 'const', n: round6(evalSide(S.right)) }];
    }

    /* 3. 追加到右边 */
    S.right.push(flipped);

    S.step++;
    S.phase = (S.step >= S.L.steps.length) ? 'calc' : 'move';
    el.chooser.hidden = true;
    S.pending = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    render();

    el.principle.innerHTML = '✔ <b>' + st.why + '</b> —— 左边这样就去掉了 ' + signedText(term) +
      '，右边也要做同样的事，所以右边变成了 ' + sideLine(S.right);
    if (S.phase === 'calc') {
      say('ok', '✅ 移项完成！', '现在左边只剩 x 了，点下面的「🧮 计算」算出 x 是多少。');
    } else {
      say('ok', '✅ 这一步对了！', '继续把下一个挡路的项移过去。');
    }
    if (el.eqTraces) {
      el.eqTraces.innerHTML = '';
      for (var q = 0; q < S.step; q++) {
        var sq = S.L.steps[q];
        el.eqTraces.appendChild(chip(OP[sq.flip] + sq.n + ' 已移项'));
      }
    }
    var cards = el.rightSide.querySelectorAll('.card');
    var last = cards[cards.length - 1];
    if (last) { last.classList.add('flash'); setTimeout(function () { last.classList.remove('flash'); }, 560); }
  }

  /* ================= 计算 ================= */
  el.calcBtn.onclick = function () {
    if (S.phase !== 'calc') return;
    var v = round6(evalSide(S.right));
    var pool = [v];
    [evalFlipLast(S.right), v + 1, v - 1, v + 2, v - 2, v * 2, v + 10].forEach(function (x) {
      if (x != null && isFinite(x) && pool.length < 4 && pool.indexOf(round6(x)) < 0) pool.push(round6(x));
    });
    while (pool.length < 4) pool.push(pool.length * 7 + v + 3);
    pool = pool.slice(0, 4);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    el.calcQ.innerHTML = 'x = <b>' + sideLine(S.right) + '</b> = ？';
    el.calcBtns.innerHTML = '';
    pool.forEach(function (num) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.v = String(num);
      b.textContent = String(num);
      if (num === v) b.dataset.ok = '1';
      b.onclick = function () { pickCalc(b, v); };
      el.calcBtns.appendChild(b);
    });
    el.calcBox.hidden = false;
    say('tip', '🧮 算一算', '先看看右边写的是什么算式，再算它的结果。');
  };

  function pickCalc(btn, right) {
    var pick = Number(btn.dataset.v);
    if (pick === right) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      var isNew = DONE.indexOf(S.L.id) < 0;
    if (isNew) { DONE.push(S.L.id); storeSet(KEY_DONE, DONE); }
      renderStars();
      render();
      el.calcBox.hidden = true;
      el.eqline.textContent = 'x = ' + sideLine(S.right) + ' = ' + right;
      el.principle.innerHTML = '最终结果：<b>x = ' + right + '</b>';
      say('ok', '🎉 x = ' + right + '！',
        '检验：把 x = ' + right + ' 代回原方程 ' + S.L.title + '，两边是相等的。得分 <b>' +
        '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
    } else {
      S.errors++;
      loseStar(2);
      btn.classList.add('wrong');
      setTimeout(function () { btn.classList.remove('wrong'); }, 420);
      var lastT = S.right[S.right.length - 1];
      var flipVal = evalFlipLast(S.right);
      var isPMlast = lastT && pmSym(OP[lastT.t]);
      say('no', '❌ 计算错误',
        '你算的是 <b>' + pick + '</b>。右边是 ' + sideLine(S.right) + '，' +
        (flipVal != null && round6(pick) === round6(flipVal)
          ? '把运算搞反了（该' + (isPMlast ? '减' : '除') + '的算成了' + (isPMlast ? '加' : '乘') + '）。'
          : '再算一遍。') +
        '正确答案是 <b>' + right + '</b>。');
      Array.prototype.forEach.call(el.calcBtns.children, function (b) {
        if (b.dataset.ok) b.classList.add('right');
      });
    }
  }

  /* ================= 按钮 ================= */
  el.undoBtn.onclick = function () {
    if (!S.history.length) { say('tip', '没有可撤销的步骤', '还没有移过项呢。'); return; }
    var h = S.history.pop();
    S.left = h.left; S.right = h.right; S.step = h.step; S.phase = h.phase;
    S.pending = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    el.chooser.hidden = true;
    el.calcBox.hidden = true;
    render();
    say('tip', '已撤销一步', '回到上一步重新想一想。');
  };
  el.resetBtn.onclick = function () {
    loadLevel(S.i);
    say('tip', '已重来本关', '星级也回到三颗星，加油！');
  };
  el.hintBtn.onclick = function () {
    var paid = !!(window.MM && MM.hintByCoin());   /* 花 3 币换提示，不降星 */
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    say('tip', paid ? '💡 提示（花了 3 币）' : '💡 提示（本关最多 1 星）', S.L.hint);
  };
  el.nextBtn.onclick = function () {
    loadLevel(S.i + 1 < LEVELS.length ? S.i + 1 : 0);
    if (S.i === 0) say('tip', '全部通关 🎉 再来一轮', '每关都试一遍，速度会越来越快。');
  };

  /* 关卡点：点击切换（未解锁无效） */
  el.lvchips.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lvchip') : null;
    if (!b) return;
    var idx = Number(b.dataset.idx);
    if (!isUnlocked(idx)) {
      say('tip', '这一关还没解锁', '先通过第 ' + idx + ' 关（第 ' + (idx + 1) + ' 关），它就会打开。');
      return;
    }
    loadLevel(idx);
    clearSay();
  });

  /* 清除进度（点两次确认） */
  function clearAll() {
    DONE = [];
    storeSet(KEY_DONE, DONE);
    TRAIN_PASS = [];
    storeSet(KEY_TRAIN, TRAIN_PASS);
    loadLevel(0);
  }
  function armClear(btn) {
    if (!S.clearArm) {
      S.clearArm = true;
      btn.textContent = '再点一次确认';
      setTimeout(function () {
        if (!S.clearArm) return;
        S.clearArm = false;
        btn.textContent = '清除进度';
      }, 4000);
      return false;
    }
    S.clearArm = false;
    btn.textContent = '清除进度';
    return true;
  }
  el.clearBtn.onclick = function () {
    if (!armClear(el.clearBtn)) { say('tip', '确定要清除吗？', '再点一次「再点一次确认」，关卡勾选会清空。'); return; }
    clearAll();
    say('tip', '进度已清除', '从第 1 关重新开始。');
  };
  el.btnClear0.onclick = function () {
    if (!armClear(el.btnClear0)) { el.p0Line.innerHTML = '再点一次「再点一次确认」，进度会清空。'; return; }
    clearAll();
    renderP0();
  };

  /* ================= P0 / 训练屏按钮 ================= */
  el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
  el.btnStart.onclick = function () {
    if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
    loadLevel(firstUnfinished());      /* AX-03：训练完直接进游戏 */
    show('p1');
    clearSay();
  };
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.tSkip.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.tNext.onclick = trainNext;

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    /* 训练卡：两轮必须是不同的新题，且数值自洽（AX-05/20） */
    function chkCard(id, d) {
      if (!d || !d.steps || !d.steps.length) { errs.push(id + ' 缺 steps'); return; }
      d.steps.forEach(function (s, k) {
        if (FLIP[s.from] === undefined) errs.push(id + ' 第 ' + (k + 1) + ' 步 from 非法：' + s.from);
        if (!(Number(s.n) > 0)) errs.push(id + ' 第 ' + (k + 1) + ' 步 n 应为正数');
      });
      var v = runFlips(Number(d.rhs), d.steps);
      if (v !== Number(d.x)) errs.push(id + ' 移项后得 ' + v + '，与 x=' + d.x + ' 不符');
      var f = Number(d.x);
      for (var i = d.steps.length - 1; i >= 0; i--) {
        var s2 = d.steps[i], o = s2.from;
        f = o === 'add' ? f + s2.n : o === 'sub' ? f - s2.n : o === 'mul' ? f * s2.n : f / s2.n;
      }
      if (round6(f) !== Number(d.rhs)) errs.push(id + ' 代回原方程得 ' + round6(f) + '，与右边 ' + d.rhs + ' 不符');
      if (!d.expr || String(d.expr).indexOf('x') < 0) errs.push(id + ' expr 里没有 x');
    }
    if (training && training.cards) {
      if (training.cards.length !== 6) errs.push('训练卡应为 6 张（覆盖 6 关），实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        chkCard(C.id + '/跟做', C);
        if (!C.solo) { errs.push(C.id + ' 缺 solo（自己来要换新题）'); return; }
        chkCard(C.id + '/自己来', C.solo);
        if (C.solo.expr === C.expr) errs.push(C.id + ' 「跟做」与「自己来」是同一个算式');
        if (C.solo.x === C.x) errs.push(C.id + ' 两轮答案相同（' + C.x + '）');
      });
    }
    levels.forEach(function (L) {
      var left = deep(L.left), right = deep(L.right);
      L.steps.forEach(function (st, k) {
        if (FLIP[st.flip] === undefined) { errs.push(L.id + ' 第 ' + (k + 1) + ' 步 flip 非法：' + st.flip); return; }
        var ti = -1;
        for (var i = 0; i < left.length; i++) if (left[i].id === st.id) ti = i;
        if (ti < 0) { errs.push(L.id + ' 第 ' + (k + 1) + ' 步左侧找不到项 ' + st.id); return; }
        var t = left[ti];
        if (t.t === 'var') left[ti] = { id: t.id, t: 'var', coef: 1 };
        else left.splice(ti, 1);
        if ((st.flip === 'mul' || st.flip === 'div') && right.length > 1) right = [{ id: 'v', t: 'const', n: round6(evalSide(right)) }];
        right.push({ id: 'm' + st.id, t: st.flip, n: st.n });
      });
      var onlyX = left.length === 1 && left[0].t === 'var' && left[0].coef === 1;
      if (!onlyX) errs.push(L.id + ' 移项后左边不是单独的 x');
      var v = round6(evalSide(right));
      if (v !== L.answer) errs.push(L.id + ' 逐步计算得 ' + v + '，与 answer=' + L.answer + ' 不符');
    });
    if (errs.length && window.console) console.warn('[A3 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS, TRAIN);
  /* 若上次通过过，先从第一个未通关的关卡开始；全部通过则从第 1 关 */
  var start = 0;
  for (var s = 0; s < LEVELS.length; s++) {
    if (DONE.indexOf(LEVELS[s].id) < 0) { start = s; break; }
  }
  loadLevel(start);
  renderP0();
  show('p0');        /* AX-01：先到开始页，训练做完才进游戏 */

  /* http 打开时优先读 levels/A3.json（方便改题库）；file:// 下会失败，用兜底数据 */
  try {
    fetch('../../levels/A3.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training; loadLevel(Math.min(S.i, LEVELS.length - 1)); renderP0(); }
      }
    }).catch(function () {});
  } catch (e) {}

  /* 供自动化验收使用的最小调试接口（不影响孩子使用） */
  window.A3 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    loadLevel: loadLevel,
    line: sideLine,
    evalSide: evalSide,
    renderP0: renderP0,
    show: show,
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: function () { el.tNext.click(); },
    trainExpr: function () {
      var cur = el.tExprCur ? [].map.call(el.tExprCur.querySelectorAll('.curnum,.opnum'), function (x) { return x.textContent; }).join('') : '';
      if (!cur && el.tExprCur) cur = el.tExprCur.textContent;
      return { orig: el.tExprOrig ? el.tExprOrig.textContent : '', cur: cur, chips: el.tTraces ? [].map.call(el.tTraces.children, function (b) { return b.textContent; }) : [] };
    },
    eqTraces: function () { return el.eqTraces ? [].map.call(el.eqTraces.children, function (b) { return b.textContent; }) : []; },
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    DONE: function () { return DONE.slice(); },
    screen: function () { return ['p0', 'p1', 'pTrain'].filter(function (id) { var e = $(id); return e && e.classList.contains('on'); })[0]; }
  };
})();
