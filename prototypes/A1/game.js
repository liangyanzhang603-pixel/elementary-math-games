/* =========================================================
   A1 小数点借还 · 逻辑（v0.6.0：新增训练阶段 / 开始页 / 心算模式）
   - 三屏：P0 开始页 → 训练（5 张例题卡）→ 实战（四步）
   - 实战四步：借（拖 ×10 借条）→ 算（整数积）→ 还（拖回 ÷10 桶）→ 选（最终积）
   - 熟练（本轮 3 星）后该关自动进「心算」：一步直达；答错自动展开四步
   - 纯原生 JS、无依赖；file:// 双击用内置兜底数据，http 打开优先读 ../../levels/A1.json
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底数据（必须与 levels/A1.json 完全一致） ================= */
  var FALLBACK = {
    "version": 2,
    "game": "A1",
    "title": "小数点借还",
    "rule": "小数乘法：先把两个数都当整数乘（各借几位就各去掉小数点），乘完再按「一共借了几位」把小数点还回去。",
    "training": {
      "intro": "学一学：5 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "calc",
          "title": "例1 小数乘整数",
          "a": "3.5",
          "b": "3",
          "da": 1,
          "db": 0,
          "ia": 35,
          "ib": 3,
          "ip": 105,
          "answer": "10.5",
          "why": [
            "3.5 借 1 位（×10）→ 35",
            "35 × 3 = 105",
            "还 1 位（÷10）→ 10.5"
          ],
          "solo": {
            "a": "2.4",
            "b": "3",
            "da": 1,
            "db": 0,
            "ia": 24,
            "ib": 3,
            "ip": 72,
            "answer": "7.2"
          },
          "pill": "借 1 位"
        },
        {
          "id": "T2",
          "kind": "calc",
          "title": "例2 小数乘小数",
          "a": "1.2",
          "b": "0.8",
          "da": 1,
          "db": 1,
          "ia": 12,
          "ib": 8,
          "ip": 96,
          "answer": "0.96",
          "why": [
            "各借 1 位（共 2 位）",
            "12 × 8 = 96",
            "还 2 位：÷100 → 0.96"
          ],
          "solo": {
            "a": "0.9",
            "b": "0.6",
            "da": 1,
            "db": 1,
            "ia": 9,
            "ib": 6,
            "ip": 54,
            "answer": "0.54"
          },
          "pill": "借 2 位"
        },
        {
          "id": "T3",
          "kind": "calc",
          "title": "例3 位数不够补 0",
          "a": "0.56",
          "b": "0.04",
          "da": 2,
          "db": 2,
          "ia": 56,
          "ib": 4,
          "ip": 224,
          "answer": "0.0224",
          "why": [
            "各借 2 位（共 4 位）",
            "56 × 4 = 224",
            "还 4 位：÷10000 → 0.0224"
          ],
          "solo": {
            "a": "0.35",
            "b": "0.02",
            "da": 2,
            "db": 2,
            "ia": 35,
            "ib": 2,
            "ip": 70,
            "answer": "0.007"
          },
          "pill": "借 4 位"
        },
        {
          "id": "T4",
          "kind": "pair",
          "pill": "乘除跟 1",
          "title": "跟 1 比大小",
          "rows": [
            {
              "base": "5",
              "op": "×",
              "d": "0.7",
              "res": "3.5",
              "dir": "small"
            },
            {
              "base": "7",
              "op": "×",
              "d": "1.2",
              "res": "8.4",
              "dir": "big"
            },
            {
              "base": "8",
              "op": "÷",
              "d": "0.5",
              "res": "16",
              "dir": "big"
            },
            {
              "base": "8",
              "op": "÷",
              "d": "2",
              "res": "4",
              "dir": "small"
            }
          ],
          "why": [
            "乘数比 1 小，积就变小",
            "乘数比 1 大，积就变大",
            "除数比 1 小，商就变大",
            "除数比 1 大，商就变小"
          ],
          "steps": [
            {
              "q": "5 × 0.7 的积比 5 大还是小？",
              "opts": [
                "大",
                "小"
              ],
              "ok": "小",
              "tip": "乘数 0.7 比 1 小，积变小"
            },
            {
              "q": "7 × 1.2 的积比 7 大还是小？",
              "opts": [
                "大",
                "小"
              ],
              "ok": "大",
              "tip": "乘数 1.2 比 1 大，积变大"
            },
            {
              "q": "8 ÷ 0.5 的商比 8 大还是小？",
              "opts": [
                "大",
                "小"
              ],
              "ok": "大",
              "tip": "除数 0.5 比 1 小，商变大"
            },
            {
              "q": "8 ÷ 2 的商比 8 大还是小？",
              "opts": [
                "大",
                "小"
              ],
              "ok": "小",
              "tip": "除数 2 比 1 大，商变小"
            }
          ],
          "solo": {
            "rows": [
              {
                "base": "12",
                "op": "×",
                "d": "0.9",
                "res": "10.8",
                "dir": "small"
              },
              {
                "base": "12",
                "op": "×",
                "d": "1.1",
                "res": "13.2",
                "dir": "big"
              },
              {
                "base": "10",
                "op": "÷",
                "d": "0.4",
                "res": "25",
                "dir": "big"
              },
              {
                "base": "10",
                "op": "÷",
                "d": "4",
                "res": "2.5",
                "dir": "small"
              }
            ],
            "steps": [
              {
                "q": "12 × 0.9 的积比 12 大还是小？",
                "opts": [
                  "大",
                  "小"
                ],
                "ok": "小",
                "tip": "乘数 0.9 比 1 小，积变小"
              },
              {
                "q": "12 × 1.1 的积比 12 大还是小？",
                "opts": [
                  "大",
                  "小"
                ],
                "ok": "大",
                "tip": "乘数 1.1 比 1 大，积变大"
              },
              {
                "q": "10 ÷ 0.4 的商比 10 大还是小？",
                "opts": [
                  "大",
                  "小"
                ],
                "ok": "大",
                "tip": "除数 0.4 比 1 小，商变大"
              },
              {
                "q": "10 ÷ 4 的商比 10 大还是小？",
                "opts": [
                  "大",
                  "小"
                ],
                "ok": "小",
                "tip": "除数 4 比 1 大，商变小"
              }
            ]
          }
        },
        {
          "id": "T5",
          "kind": "calc",
          "title": "热身：一位小数 × 整数",
          "a": "0.3",
          "b": "4",
          "da": 1,
          "db": 0,
          "ia": 3,
          "ib": 4,
          "ip": 12,
          "answer": "1.2",
          "why": [
            "0.3 借 1 位 → 3",
            "3 × 4 = 12",
            "还 1 位：÷10 → 1.2"
          ],
          "solo": {
            "a": "0.6",
            "b": "4",
            "da": 1,
            "db": 0,
            "ia": 6,
            "ib": 4,
            "ip": 24,
            "answer": "2.4"
          },
          "pill": "借 1 位"
        }
      ]
    },
    "levels": [
      {
        "id": "A1-1",
        "pill": "借 1 位",
        "a": "3.6",
        "b": "4",
        "da": 1,
        "db": 0,
        "ia": 36,
        "ib": 4,
        "ip": 144,
        "answer": "14.4",
        "training": "一位小数 × 整数",
        "hint": "3.6 借 1 位 → 36，4 借 0 位 → 4；36 × 4 = 144；还 1 位 → 14.4",
        "nm": "借 1 位"
      },
      {
        "id": "A1-2",
        "pill": "借 2 位",
        "a": "2.4",
        "b": "1.5",
        "da": 1,
        "db": 1,
        "ia": 24,
        "ib": 15,
        "ip": 360,
        "answer": "3.6",
        "training": "两位小数 × 一位小数",
        "hint": "2.4 借 1 位 → 24，1.5 借 1 位 → 15；24 × 15 = 360；还 2 位 → 3.6",
        "nm": ""
      },
      {
        "id": "A1-3",
        "pill": "借 2 位",
        "a": "2.4",
        "b": "0.5",
        "da": 1,
        "db": 1,
        "ia": 24,
        "ib": 5,
        "ip": 120,
        "answer": "1.2",
        "training": "两位小数 × 一位小数",
        "hint": "2.4 借 1 位 → 24，0.5 借 1 位 → 5；24 × 5 = 120；还 2 位 → 1.2",
        "nm": ""
      },
      {
        "id": "A1-4",
        "pill": "借 2 位",
        "a": "0.75",
        "b": "4",
        "da": 2,
        "db": 0,
        "ia": 75,
        "ib": 4,
        "ip": 300,
        "answer": "3",
        "training": "两位小数 × 整数",
        "hint": "0.75 借 2 位 → 75，4 借 0 位 → 4；75 × 4 = 300；还 2 位 → 3",
        "nm": "借 2 位"
      },
      {
        "id": "A1-5",
        "pill": "借 3 位",
        "a": "0.15",
        "b": "0.6",
        "da": 2,
        "db": 1,
        "ia": 15,
        "ib": 6,
        "ip": 90,
        "answer": "0.09",
        "training": "两位小数 × 一位小数",
        "hint": "0.15 借 2 位 → 15，0.6 借 1 位 → 6；15 × 6 = 90；还 3 位 → 0.09",
        "nm": "借 3 位"
      },
      {
        "id": "A1-6",
        "pill": "借 4 位",
        "a": "0.25",
        "b": "0.08",
        "da": 2,
        "db": 2,
        "ia": 25,
        "ib": 8,
        "ip": 200,
        "answer": "0.02",
        "training": "两位小数 × 两位小数：要补 0",
        "hint": "0.25 借 2 位 → 25，0.08 借 2 位 → 8；25 × 8 = 200；还 4 位 → 0.02",
        "nm": "借 4 位"
      }
    ]
  };

var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ================= 进度 ================= */
  var K_DONE = 'a1.done', K_MODE = 'a1.mode', K_TRAIN = 'a1.train', K_STARS = 'a1.stars';
  /* AX-21：进度走当前档案（window.MM）；没有 profiles.js 时退回本机单档 */
  function storeGet(k, d) { try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function storeSet(k, v) { try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = storeGet(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var MODE = storeGet(K_MODE, {}); if (!MODE || typeof MODE !== 'object') MODE = {};
  var BEST = storeGet(K_STARS, {}); if (!BEST || typeof BEST !== 'object') BEST = {};
  var TRAIN_PASS = storeGet(K_TRAIN, []);
  if (TRAIN_PASS === true) TRAIN_PASS = TRAIN.cards.map(function (c) { return c.id; });   /* 兼容旧格式 */
  if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];
  function trainCount() { return TRAIN_PASS.length; }
  function trainAll() { return trainCount() >= TRAIN.cards.length; }

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {};
  function bindEls() {
    el = {
      /* P0 */
      p0: $('p0'), p0grid: $('p0grid'), p0Line: $('p0Line'), btnTrain: $('btnTrain'), btnStart: $('btnStart'),
      clearBtn0: $('clearBtn0'), ver: $('ver'),
      /* 训练 */
      pTrain: $('pTrain'), trainBack: $('trainBack'), trainPill2: $('trainPill2'), trainStagePill2: $('trainStagePill2'),
      trainSteps: $('trainSteps'), tTitle: $('tTitle'), tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'), tBody: $('tBody'), tPair: $('tPair'),
      tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'),
      /* 实战 */
      pg: $('pg'), gameBack: $('gameBack'),
      stars: $('stars'), levelPill: $('levelPill'), trainPill: $('trainPill'),
      lvchips: $('lvchips'), clearBtn: $('clearBtn'),
      qExpr: $('qExpr'), qAns: $('qAns'), keypad: $('keypad'), okBtn: $('okBtn'),
      feedback: $('feedback'), nextBtn: $('nextBtn')
    };
  }

  /* ================= 状态 ================= */
  var S = {
    screen: 'p0',
    i: 0, L: null,
    a: null, b: null,
    n: 0, ip: 0, prod: 0, remaining: 0,
    phase: 'borrow',                 // borrow | multiply | return | pick | fast | done
    mulOpts: null, pickOpts: null, fastOpts: null,
    stars: 3, errors: 0, hintUsed: false,
    history: [], drag: null, clearArm: false, clearArm0: false,
    fast: false,
    train: { i: 0, card: null, stage: 'see', step: 0, steps: [], locked: false, cardDone: false, stageDone: false, trace: [] }
  };

  /* ================= 数字 ================= */
  function pow10(k) { return Math.pow(10, k); }
  function fmt(v) { return String(Math.round(v * 1e10) / 1e10); }
  function fixed(v, d) { return Number(v).toFixed(d); }
  function factorText(f) { var d = f.dec - f.borrowed; return d > 0 ? fixed(f.int / pow10(d), d) : String(f.int); }
  function totalBorrowed() { return S.a.borrowed + S.b.borrowed; }
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ================= 反馈 / 星级 ================= */
  function say(kind, title, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + title + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function pulse(node, cls) { if (!node) return; node.classList.add(cls || 'pop'); setTimeout(function () { node.classList.remove(cls || 'pop'); }, 430); }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }

  /* ================= 屏幕切换 ================= */
  function showScreen(name) {
    S.screen = name;
    el.p0.classList.toggle('on', name === 'p0');
    el.pTrain.classList.toggle('on', name === 'train');
    el.pg.classList.toggle('on', name === 'pg');
    document.body.classList.remove('fast');
    if (name === 'pg') document.body.classList.toggle('fast', S.fast);
    window.scrollTo && window.scrollTo(0, 0);
  }

  /* ================= P0 ================= */
  function firstUnfinishedCard() {
    for (var i = 0; i < TRAIN.cards.length; i++) {
      if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    }
    return 0;
  }
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return -1;
  }
  function renderP0() {
    var st = DONE.length >= LEVELS.length ? 'cleared' : (DONE.length ? 'ongoing' : 'fresh');
    el.p0.setAttribute('data-state', st);
    var allT = trainAll(), k = trainCount(), nCards = TRAIN.cards.length;
    /* 训练没做完时只留一个入口（主按钮），避免两个按钮说的是同一件事 */
    el.btnTrain.hidden = !allT;
    el.btnTrain.textContent = '🎓 复习训练卡';
    var next = firstUnfinished();
    el.btnStart.hidden = !allT;
    el.btnStart.textContent = (st === 'cleared' ? '↺ 再来' : (st === 'ongoing' ? '▶ 接着玩' : '▶ 开始'));
    el.p0grid.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var done = DONE.indexOf(L.id) >= 0;
      var unlocked = allT && (i === 0 || DONE.indexOf(LEVELS[i - 1].id) >= 0);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (done ? ' done' : '') + (unlocked ? '' : ' lock');
      var star = BEST[L.id] ? '⭐'.repeat(BEST[L.id]) : (done ? '✅' : (unlocked ? '📐' : '🔒'));
      b.innerHTML = '<span class="no">第 ' + (i + 1) + ' 关</span><span class="ico">' + (unlocked ? star : '🔒') +
        '</span><span class="nm' + (L.nm ? ' act' : '') + '">' + (L.nm || '') + '</span>';
      b.onclick = function () {
        if (!allT) { openTrain(firstUnfinishedCard()); return; }
        if (!unlocked) { el.p0Line.innerHTML = '先过第 ' + i + ' 关'; return; }
        startGame(i);
      };
      el.p0grid.appendChild(b);
    });
    if (!allT) el.p0Line.innerHTML = '先学完 <b>' + nCards + ' 张卡</b>才能开始';
    else el.p0Line.innerHTML = '<b>学会啦，开始吧！</b>';
  }

  /* ================= 训练 ================= */
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;
    /* 对比卡（v0.11.1）：题目写在数据里 */
    if (card.kind === 'pair') return (d.steps || []).slice();
    if (card.kind === 'concept') return [{ q: d.q, opts: d.opts, ok: String(d.opts[d.ok]), tip: d.why }];
    var n = d.da + d.db, ip = d.ia * d.ib, p = pow10(n);
    var borrowOpts = uniq([n, n - 1, n + 1]).filter(function (v) { return Number(v) >= 0; }).slice(0, 3);
    if (borrowOpts.length < 3) borrowOpts = uniq(borrowOpts.concat([n + 2]));
    var mulOpts = uniq([ip, ip + d.ia, d.ia + d.ib, ip * 10]).slice(0, 4);
    var finOpts = uniq([d.answer, String(ip), fmt(Number(d.answer) * 10), fmt(Number(d.answer) / 10), fmt(ip / pow10(n - 1))]).slice(0, 4);
    if (finOpts.indexOf(d.answer) < 0) finOpts[0] = d.answer;
    /* 只问借几位 / 整数积 / 真正的积；不比积大小（家长 2026-12-11：无需比积大小） */
    return [
      { q: '要借几位？', opts: buildBorrowOpts(n), ok: String(n), tip: '小数位相加 ' + d.da + ' + ' + d.db },
      { q: '整数积是多少？', opts: shuffle(mulOpts), ok: String(ip), tip: d.ia + ' × ' + d.ib + ' = ' + ip },
      { q: '真正的积？', opts: shuffle(finOpts), ok: d.answer, tip: '借 ' + n + ' 位 → ÷' + p }
    ];
  }
  function buildBorrowOpts(n) {
    var set = uniq([String(n), String(n - 1), String(n + 1)]);
    while (set.length < 3) set.push(String(Number(set[set.length - 1]) + 1));
    var arr = set.slice(0, 3).map(Number).filter(function (v) { return v >= 0; }).map(String);
    if (arr.indexOf(String(n)) < 0) arr[0] = String(n);
    return shuffle(arr);
  }
  function openTrain(idx) {
    S.train.i = Math.max(0, Math.min(idx == null ? 0 : idx, TRAIN.cards.length - 1));
    S.train.card = TRAIN.cards[S.train.i];
    S.train.stage = 'see';
    S.train.step = 0;
    S.train.steps = trainSteps(S.train.card, true);
    S.train.locked = false;
    S.train.cardDone = false;
    S.train.stageDone = false;
    S.train.trace = [];
    tClear();
    showScreen('train');
    renderTrain();
  }
  /* 算式零件（训练与实战共用） */
  function numWrap(text) {
    var w = document.createElement('span');
    w.className = 'numwrap';
    var row = document.createElement('span');
    row.className = 'tagrow';
    w.appendChild(row);
    var n = document.createElement('span');
    n.className = 'curnum';
    n.textContent = text;
    w.appendChild(n);
    return w;
  }
  function opSpan(t) {
    var e = document.createElement('span');
    e.className = 'opnum';
    e.textContent = t;
    return e;
  }
  function badgeSpan(text, done) {
    var b = document.createElement('span');
    b.className = 'exprbadge' + (done ? ' done' : '');
    b.textContent = text;
    return b;
  }
  var TRAIN_LABELS = ['借几位', '整数积', '真正的积'];
  /* 痕迹三片直接摆在原来「借 1 位」徽章的位置（算式右边），单独那一行不再用 */
  function renderTraces() {
    if (!el.tTraces) return;
    el.tTraces.innerHTML = '';
    el.tTraces.hidden = true;
    var cur = document.querySelector('#tExprCur .currow');
    if (!cur) return;
    var old = cur.querySelector('.chipslot');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!(S.train.trace || []).length) return;
    var box = document.createElement('span');
    box.className = 'chipslot';
    S.train.trace.forEach(function (t) {
      var b = document.createElement('span');
      b.className = 'tracechip';
      b.textContent = (t.i + 1) + ' ' + TRAIN_LABELS[t.i] + '：' + t.a;
      box.appendChild(b);
    });
    cur.appendChild(box);
  }
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var d = (S.train.stage === 'solo' && c.solo) ? c.solo : c;
    /* 对比卡（v0.11.1）：不摆借还算式，改摆左右对照表 */
    if (c.kind === 'pair') {
      el.tExprOrig.hidden = true;
      el.tExprCur.hidden = true;
      el.tPair.hidden = false;
      el.tPair.innerHTML = (d.rows || []).map(function (r) {
        return '<span class="pb">' + r.base + '</span><span class="po">' + r.op + '</span>' +
          '<span class="pb">' + r.d + '</span><span class="po">=</span>' +
          '<span class="pres">' + r.res + '</span>' +
          '<span class="pdir ' + r.dir + '">' + (r.dir === 'big' ? '↑ 变大' : '↓ 变小') + '</span>';
      }).join('');
      renderTraces();
      return;
    }
    el.tExprOrig.hidden = false;
    el.tExprCur.hidden = false;
    el.tPair.hidden = true;
    el.tExprOrig.textContent = (S.train.stage === 'solo' ? '换一题：' : '原题：') + d.a + ' × ' + d.b + ' = ?';
    var cur = el.tExprCur;
    cur.innerHTML = '';
    var lv;
    if (S.train.stage === 'see') lv = 0;
    else if (S.train.stageDone || S.train.cardDone) lv = 3;
    else lv = S.train.step;          /* 0 原题 / 1 借完 / 2 算完 */
    var row = document.createElement('span');
    row.className = 'currow';
    var n = d.da + d.db, ip = d.ia * d.ib, p = pow10(n);
    if (lv === 0) {
      row.appendChild(numWrap(d.a, 0, 0));
      row.appendChild(opSpan('×'));
      row.appendChild(numWrap(d.b, 0, 0));
      row.appendChild(opSpan('='));
      row.appendChild(opSpan('?'));
    } else if (lv === 1) {
      row.appendChild(numWrap(String(d.ia), d.da, 0));
      row.appendChild(opSpan('×'));
      row.appendChild(numWrap(String(d.ib), d.db, 0));
      row.appendChild(opSpan('='));
      row.appendChild(opSpan('?'));
    } else if (lv === 2) {
      row.appendChild(numWrap(String(d.ia), d.da, 0));
      row.appendChild(opSpan('×'));
      row.appendChild(numWrap(String(d.ib), d.db, 0));
      row.appendChild(opSpan('='));
      row.appendChild(opSpan(String(ip)));
    } else {
      row.appendChild(numWrap(String(ip), n, n));
      row.appendChild(opSpan('÷'));
      row.appendChild(opSpan(String(p)));
      row.appendChild(opSpan('='));
      row.appendChild(opSpan(d.answer));
    }
    cur.appendChild(row);
    renderTraces();
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    /* 训练屏按钮：只有「看」这一步需要（跟做/自己来点卡片里的选项） */
    var tActs = document.querySelector('#pTrain .actions');
    if (tActs) tActs.hidden = (st !== 'see');
    el.trainPill2.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.trainStagePill2.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.trainSteps.querySelectorAll('.sdot'), function (d) {
      var k = d.dataset.s;
      var cur = k === st;
      d.classList.toggle('on', cur);
      d.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.pill || c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';

    if (st === 'see') {
      if (c.kind === 'concept') {
        var p1 = document.createElement('p');
        p1.className = 'tq';
        p1.textContent = c.q;
        el.tBody.appendChild(p1);
        var ul0 = document.createElement('ul');
        ul0.className = 'twhy';
        var li0 = document.createElement('li');
        li0.innerHTML = c.why.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
        ul0.appendChild(li0);
        el.tBody.appendChild(ul0);
      } else {
        var ul = document.createElement('ul');
        ul.className = 'twhy';
        c.why.forEach(function (t) {
          var li = document.createElement('li');
          li.innerHTML = t;
          ul.appendChild(li);
        });
        el.tBody.appendChild(ul);
      }
      el.tNext.hidden = false;
      el.tNext.textContent = '自己做';
      return;
    }

    /* 跟做 / 自己来：一题一题来 */
    var step = S.train.steps[S.train.step];
    if (!step) { el.tNext.hidden = false; el.tNext.textContent = '下一步'; return; }
    var q = document.createElement('p');
    q.className = 'tq';
    q.textContent = '①②③④⑤⑥⑦⑧⑨⑩'[S.train.step] + ' ' + step.q;
    el.tBody.appendChild(q);
    var box = document.createElement('div');
    box.className = 'opts';
    el.tBody.appendChild(box);
    step.opts.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.textContent = v;
      b.onclick = function () { trainAnswer(v, b); };
      box.appendChild(b);
    });
    el.tNext.hidden = true;
  }
  function trainAnswer(v, btn) {
    if (!btn || !btn.classList) btn = { classList: { add: function () { }, remove: function () { } } };
    var step = S.train.steps[S.train.step];
    if (!step) return;
    if (String(v) === String(step.ok)) {
      btn.classList.add('right');
      S.train.trace = (S.train.trace || []).filter(function (t) { return t.i !== S.train.step; });
      S.train.trace.push({ i: S.train.step, a: String(v) });
      if (el.tTraces) renderTraces();
      var last = S.train.step >= S.train.steps.length - 1;
      if (last) {
        if (S.train.stage === 'guided') {
          S.train.stageDone = true;
          renderTrainExpr();
          tSay('ok', '这题做完啦！换一题，你来');
          setTimeout(function () {
            S.train.stage = 'solo';
            S.train.step = 0;
            S.train.trace = [];
            S.train.stageDone = false;
            S.train.steps = trainSteps(S.train.card, true);
            renderTrain();
          }, 1400);
        } else {
          /* 自己来完成 */
          S.train.cardDone = true;
          S.train.stageDone = true;
          renderTrainExpr();
          /* 每完成一张卡就记进度（不是只有最后一张） */
          if (TRAIN_PASS.indexOf(S.train.card.id) < 0) {
            TRAIN_PASS.push(S.train.card.id);
            storeSet(K_TRAIN, TRAIN_PASS);
          }
          el.tNext.hidden = true;                 /* 答对不点按钮，自动往下 */
          if (trainAll()) {
            /* 5 张全过了（最后一张是热身）→ 直接进正式开始 */
            tSay('ok', '🎉 学会啦！开始吧');
            S.train.locked = true;
            setTimeout(function () { startGame(0); }, 1600);
          } else {
            tSay('ok', '这张过了');
            setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1500);
          }
        }
      } else {
        tSay('ok', '对了！');
        S.train.step++;
        setTimeout(renderTrain, 480);
      }
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    tSay('no', '再想想<span class="why">' + step.tip + '</span>');
  }
  function trainNext() {
    var st = S.train.stage;
    if (st === 'see') {
      S.train.stage = 'solo';
      S.train.step = 0;
      tClear();
      renderTrain();
      return;
    }
    if (S.train.locked) {           /* 训练全部完成 → 去玩 */
      startGame(0);
      return;
    }
    /* 下一张卡 */
    openTrain(S.train.i + 1);
  }

  /* ================= 实战：出算式 → 写答案 → 判结果 ================= */
  var autoT = null;
  function clearAuto() { if (autoT) { clearTimeout(autoT); autoT = null; } }
  function armAuto() {
    clearAuto();
    if (S.phase === 'done') return;
    if (S.ans === '' || S.ans === '.' || S.ans === '-') return;
    autoT = setTimeout(function () { autoT = null; autoCheck(); }, 900);
  }
  function autoCheck() {
    if (S.phase === 'done' || !S.L) return;
    if (Number(S.ans) === Number(S.L.answer)) { checkAnswer(); return; }
    if (S.L.answer.indexOf(S.ans) === 0) return;   /* 可能还没输完，先不判 */
    checkAnswer();
  }
  function loadLevel(idx) {
    clearAuto();
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.ans = '';
    S.phase = 'quiz';
    S.stars = 3; S.errors = 0; S.hintUsed = false;
    clearSay();
    showScreen('pg');
    renderHud(); renderChips(); renderStars(); renderQuiz();
    say('tip', '算一算', '');
  }
  function startGame(idx) { loadLevel(idx); }

  function renderHud() {
    el.levelPill.textContent = (S.i + 1) + ' / ' + LEVELS.length;
    el.trainPill.textContent = S.L.pill || S.L.training;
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
      if (DONE.indexOf(L.id) >= 0) b.classList.add('done');
      if (idx === S.i) b.classList.add('on');
      if (!isUnlocked(idx)) b.classList.add('lock');
      el.lvchips.appendChild(b);
    });
  }
  function renderQuiz() {
    el.qExpr.textContent = S.L.a + ' × ' + S.L.b + ' = ?';
    el.qAns.textContent = S.ans === '' ? '?' : S.ans;
    el.qAns.classList.toggle('empty', S.ans === '');
    el.nextBtn.hidden = S.phase !== 'done';
    el.nextBtn.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '全部通关 ↺';
  }
  function pressKey(k) {
    if (S.phase === 'done') return;
    if (k === 'del') { S.ans = S.ans.slice(0, -1); }
    else if (k === '.') { if (S.ans.indexOf('.') < 0) S.ans += '.'; }
    else if (/^[0-9]$/.test(k)) { if (S.ans.length < 8) S.ans += k; }
    else if (k === 'ok') { checkAnswer(); return; }
    renderQuiz();
    armAuto();
  }
  function checkAnswer() {
    if (S.phase === 'done') return;
    if (S.ans === '' || S.ans === '.') { say('tip', '先写个数', ''); return; }
    var L = S.L;
    if (Number(S.ans) === Number(L.answer)) {
      S.phase = 'done';
      finishLevel();
      return;
    }
    S.errors++; loseStar(2);
    el.qAns.classList.add('wrong');
    setTimeout(function () { el.qAns.classList.remove('wrong'); }, 420);
    say('no', '咦？', wrongWhy(S.ans));
  }
  function wrongWhy(v) {
    var L = S.L, ip = L.ip, n = L.da + L.db, p = pow10(n);
    var x = Number(v);
    if (x === ip) return '还没点小数点';
    if (Math.abs(x * 10 - Number(L.answer)) < 1e-9) return '小数点少挪 1 位';
    if (Math.abs(x / 10 - Number(L.answer)) < 1e-9) return '小数点多挪 1 位';
    if (Math.abs(x * 100 - Number(L.answer)) < 1e-9) return '小数点少挪 2 位';
    if (Math.abs(x / 100 - Number(L.answer)) < 1e-9) return '小数点多挪 2 位';
    return '再算算：' + L.a + ' × ' + L.b;
  }
  function finishLevel() {
    clearAuto();
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(S.L.id) < 0;
    if (isNew) { DONE.push(S.L.id); storeSet(K_DONE, DONE); }
    if (!BEST[S.L.id] || S.stars > BEST[S.L.id]) { BEST[S.L.id] = S.stars; storeSet(K_STARS, BEST); }
    renderStars();
    renderQuiz();
    say('ok', '🎉 ' + S.L.answer + '！', '⭐'.repeat(S.stars) + (isNew ? '<br>🏅 +1 币' : ''));
    pulse(el.stars, 'pop');
  }
  function clearAns() { clearAuto(); S.ans = ''; renderQuiz(); }

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    levels.forEach(function (L) {
      var da = (String(L.a).split('.')[1] || '').length;
      var db = (String(L.b).split('.')[1] || '').length;
      if (da !== L.da) errs.push(L.id + ' da 与小数位不符（' + L.da + ' vs ' + da + '）');
      if (db !== L.db) errs.push(L.id + ' db 与小数位不符（' + L.db + ' vs ' + db + '）');
      var ia = Math.round(Number(L.a) * pow10(da));
      var ib = Math.round(Number(L.b) * pow10(db));
      if (ia !== L.ia) errs.push(L.id + ' ia 不符（' + L.ia + ' vs ' + ia + '）');
      if (ib !== L.ib) errs.push(L.id + ' ib 不符（' + L.ib + ' vs ' + ib + '）');
      if (L.ia * L.ib !== L.ip) errs.push(L.id + ' ip 不等于 ia×ib');
      var n = L.da + L.db;
      if (fmt(L.ip / pow10(n)) !== L.answer) errs.push(L.id + ' answer 不符（' + L.answer + ' vs ' + fmt(L.ip / pow10(n)) + '）');
    });
    if (training && training.cards) {
      var ids = {};
      training.cards.forEach(function (C) {
        if (ids[C.id]) errs.push('训练卡 id 重复：' + C.id);
        ids[C.id] = 1;
        if (C.kind === 'calc') {
          var da2 = (String(C.a).split('.')[1] || '').length;
          var db2 = (String(C.b).split('.')[1] || '').length;
          if (da2 !== C.da) errs.push(C.id + ' da 不符');
          if (db2 !== C.db) errs.push(C.id + ' db 不符');
          if (Math.round(Number(C.a) * pow10(C.da)) !== C.ia) errs.push(C.id + ' ia 不符');
          if (Math.round(Number(C.b) * pow10(C.db)) !== C.ib) errs.push(C.id + ' ib 不符');
          if (C.ia * C.ib !== C.ip) errs.push(C.id + ' ip 不等于 ia×ib（' + C.ip + ' vs ' + (C.ia * C.ib) + '）');
          if (fmt(C.ip / pow10(C.da + C.db)) !== C.answer) errs.push(C.id + ' answer 不符');
          if (!C.why || C.why.length !== 3) errs.push(C.id + ' why 应为 3 条');
        }
        if (C.kind === 'concept') {
          if (!C.opts || C.opts.length < 3) errs.push(C.id + ' opts 至少 3 项');
          if (!(C.ok >= 0 && C.ok < C.opts.length)) errs.push(C.id + ' ok 越界');
          if (!C.why) errs.push(C.id + ' 缺 why');
        }
        /* 对比卡（v0.11.1）：rows 每行算式要算对，方向要对 */
        if (C.kind === 'pair') {
          var rws = C.rows || [];
          if (rws.length < 2) errs.push(C.id + ' 对比卡至少 2 行');
          rws.forEach(function (r, i) {
            var got = (r.op === '×') ? Number(r.base) * Number(r.d) : Number(r.base) / Number(r.d);
            if (Math.abs(got - Number(r.res)) > 1e-9) errs.push(C.id + ' 第 ' + (i + 1) + ' 行 ' + r.base + r.op + r.d + ' 应得 ' + r.res + '，实为 ' + got);
            if (r.dir !== (Number(r.res) > Number(r.base) ? 'big' : 'small')) errs.push(C.id + ' 第 ' + (i + 1) + ' 行 dir 应为 ' + (Number(r.res) > Number(r.base) ? 'big' : 'small'));
          });
          (C.steps || []).forEach(function (st, i) {
            if (!st.opts || st.opts.indexOf(String(st.ok)) < 0) errs.push(C.id + ' 第 ' + (i + 1) + ' 问 ok 不在选项里');
          });
          if (!C.why || C.why.length !== 3) errs.push(C.id + ' why 应为 3 条');
        }
        /* 自己来用的新题（solo）也要校验 */
        if (C.solo) {
          if (C.kind === 'concept') {
            if (!C.solo.opts || C.solo.opts.length < 3) errs.push(C.id + ' solo.opts 至少 3 项');
            if (!(C.solo.ok >= 0 && C.solo.ok < C.solo.opts.length)) errs.push(C.id + ' solo.ok 越界');
            if (!C.solo.why) errs.push(C.id + ' solo 缺 why');
          } else if (C.kind === 'pair') {
            var srows = C.solo.rows || [];
            if (srows.length < 2) errs.push(C.id + ' solo 至少 2 行');
            srows.forEach(function (r, i) {
              var g2 = (r.op === '×') ? Number(r.base) * Number(r.d) : Number(r.base) / Number(r.d);
              if (Math.abs(g2 - Number(r.res)) > 1e-9) errs.push(C.id + ' solo 第 ' + (i + 1) + ' 行算错');
              if (r.dir !== (Number(r.res) > Number(r.base) ? 'big' : 'small')) errs.push(C.id + ' solo 第 ' + (i + 1) + ' 行 dir 错');
            });
          } else {
            var sd = (String(C.solo.a).split('.')[1] || '').length;
            if (sd !== C.solo.da) errs.push(C.id + ' solo.da 不符');
            if (Math.round(Number(C.solo.a) * pow10(C.solo.da)) !== C.solo.ia) errs.push(C.id + ' solo.ia 不符');
            if (Math.round(Number(C.solo.b) * pow10(C.solo.db)) !== C.solo.ib) errs.push(C.id + ' solo.ib 不符');
            if (C.solo.ia * C.solo.ib !== C.solo.ip) errs.push(C.id + ' solo.ip 不对');
            if (fmt(C.solo.ip / pow10(C.solo.da + C.solo.db)) !== C.solo.answer) errs.push(C.id + ' solo.answer 不符');
          }
        }
      });
      if (training.cards.length !== 5) errs.push('训练卡应为 5 张，实际 ' + training.cards.length);
    }
    if (errs.length && window.console) console.warn('[A1 数据自检]', errs);
    return errs;
  }

  /* ================= 启动与事件 ================= */
  function boot() {
    bindEls();

    /* 训练 / 开始页 */
    el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
    el.btnStart.onclick = function () {
      if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
      var next = firstUnfinished();
      startGame(next < 0 ? 0 : next);
    };
    el.trainBack.onclick = function () { renderP0(); showScreen('p0'); };
    el.tSkip.onclick = function () { renderP0(); showScreen('p0'); };
    el.tNext.onclick = trainNext;
    el.gameBack.onclick = function () { renderP0(); showScreen('p0'); };
    el.clearBtn0.onclick = clearAll;
    el.clearBtn.onclick = clearAll;

    /* 实战：答题盘 */
    el.keypad.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.kbtn') : null;
      if (!b) return;
      pressKey(b.dataset.k);
    });
    el.okBtn.onclick = function () { checkAnswer(); };
    el.nextBtn.onclick = function () {
      var last = S.i + 1 >= LEVELS.length;
      if (last) { renderP0(); showScreen('p0'); }
      else loadLevel(S.i + 1);
    };
    el.lvchips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.lvchip') : null;
      if (!b) return;
      var idx = Number(b.dataset.idx);
      if (!isUnlocked(idx)) { say('tip', '先过第 ' + idx + ' 关', ''); return; }
      loadLevel(idx);
    });
    var ub = document.getElementById('undoBtn'), rb = document.getElementById('resetBtn'), hb = document.getElementById('hintBtn');
    if (ub) ub.onclick = function () { clearAns(); say('tip', '清空了', ''); };
    if (rb) rb.onclick = function () { loadLevel(S.i); say('tip', '重来', '还是 3 星'); };
    if (hb) hb.onclick = function () {
      var paid = !!(window.MM && MM.hintByCoin());   /* 花 3 币换提示，不降星 */
      if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
      say('tip', paid ? '💡 提示（花了 3 币）' : '💡 提示（本关最多 1 星）', S.L.hint);
    };

    validate(LEVELS, TRAIN);
    renderP0();
    showScreen('p0');

    /* 读真数据（http 打开时） */
    try {
      fetch('../../levels/A1.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.levels && d.levels.length) {
          var errs = validate(d.levels, d.training);
          if (!errs.length) {
            LEVELS = d.levels;
            if (d.training && d.training.cards && d.training.cards.length) TRAIN = d.training;
            renderP0();
          }
        }
      }).catch(function () { });
    } catch (e) { }
    if (window.GRADES && window.GRADES.appVersion && el.ver) el.ver.textContent = window.GRADES.appVersion;
  }

  function undo() {
    if (S.phase === 'done') return;
    clearAns();
    say('tip', '清空了', '');
  }
  function clearAll() {
    var btn = el.clearBtn, btn0 = el.clearBtn0;
    if (!S.clearArm) {
      S.clearArm = true;
      btn.textContent = '再点确认';
      btn0.textContent = '再点确认';
      setTimeout(function () {
        if (!S.clearArm) return;
        S.clearArm = false;
        btn.textContent = '清进度'; btn0.textContent = '清进度';
      }, 4000);
      return;
    }
    S.clearArm = false;
    btn.textContent = '清进度'; btn0.textContent = '清进度';
    DONE = []; MODE = {}; BEST = {}; TRAIN_PASS = [];
    storeSet(K_DONE, DONE); storeSet(K_MODE, MODE); storeSet(K_STARS, BEST); storeSet(K_TRAIN, TRAIN_PASS);
    renderP0();
    showScreen('p0');
  }

  /* ================= 调试接口（验收用） ================= */
  window.A1 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    screens: function () { return [S.screen]; },
    screen: function () { return S.screen; },
    renderP0: renderP0,
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: function () { el.tNext.click(); },
    trainStage: function () { return S.train.stage; },
    trainIndex: function () { return S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    startGame: startGame,
    loadLevel: loadLevel,
    press: function (k) { pressKey(String(k)); },
    type: function (v) { clearAuto(); S.ans = String(v); renderQuiz(); armAuto(); },
    clearAns: function () { clearAns(); },
    check: function () { checkAnswer(); },
    answer: function () { return S.ans; },
    phase: function () { return S.phase; },
    done: function () { return DONE.slice(); },
    trainCards: function () { return TRAIN.cards; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 从入口页（?from=hub）进来、训练还没学完：直接上训练卡（家长 2026-12-11 定的） */
  (function () {
    function goTrain() {
      if (location.search.indexOf('from=hub') >= 0 && !trainAll()) openTrain(firstUnfinishedCard());
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', goTrain);
    else goTrain();
  })();

})();
