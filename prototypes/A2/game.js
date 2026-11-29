/* =========================================================
   A2 除号搬家 · 逻辑
   四步：① 看（搬几位）② 搬（拖把手，两个数一起移）③ 算（选商）④ 验（商比被除数大/小）
   三屏：P0 开始页 / P1 主屏 / P2 结算
   设计文档：docs/games/A2-decimal-divide.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底题库（必须与 levels/A2.json 一致） ================= */
  var FALLBACK = {
    "version": 1,
    "game": "A2",
    "title": "除号搬家",
    "rule": "除数是小数：被除数和除数同时向右移同样多位，商不变；搬完就变成整数除法。借了几位就要搬几位，位数不够要补 0。",
    "levels": [
      {
        "id": "A2-1",
        "story": {
          "item": "铅笔",
          "deal": "3 支，一共 12.6 元",
          "ask": "每支多少钱？"
        },
        "a": "12.6",
        "b": "3",
        "k": 0,
        "movedA": "12.6",
        "movedB": "3",
        "q": "4.2",
        "bigger": false,
        "training": "除数是整数：商的小数点要和被除数对齐",
        "hint": "除数是整数，不用搬家；直接算 12.6 ÷ 3，商的小数点和被除数对齐。",
        "wrongs": [
          [
            "42",
            "商的小数点要和被除数对齐"
          ],
          [
            "0.42",
            "小数点退多了，4.2 才对"
          ],
          [
            "4.02",
            "小数点往前挪一位，是 4.2"
          ]
        ]
      },
      {
        "id": "A2-2",
        "story": {
          "item": "泡泡糖",
          "deal": "一颗 0.5 元，小朋友付了 2.5 元",
          "ask": "能买几颗？"
        },
        "a": "2.5",
        "b": "0.5",
        "k": 1,
        "movedA": "25",
        "movedB": "5",
        "q": "5",
        "bigger": true,
        "training": "两个数一起搬 1 位",
        "hint": "0.5 有一位小数，两个数一起往右搬 1 位：25 ÷ 5。",
        "wrongs": [
          [
            "0.5",
            "只搬了除数，两个数要一起搬"
          ],
          [
            "50",
            "被除数多搬了一位"
          ],
          [
            "2.5",
            "把 0.5 当成 1 了"
          ]
        ]
      },
      {
        "id": "A2-3",
        "story": {
          "item": "果冻",
          "deal": "一盒 0.25 元，阿姨有 6 元",
          "ask": "能买几盒？"
        },
        "a": "6",
        "b": "0.25",
        "k": 2,
        "movedA": "600",
        "movedB": "25",
        "q": "24",
        "bigger": true,
        "training": "被除数位数不够，要补 0",
        "hint": "0.25 要搬 2 位；6 是整数，要补两个 0 变成 600 → 600 ÷ 25。",
        "wrongs": [
          [
            "0.24",
            "只搬了除数，两个数要一起搬"
          ],
          [
            "240",
            "被除数多搬了一位"
          ],
          [
            "2.4",
            "6 要补两个 0 变成 600"
          ]
        ]
      },
      {
        "id": "A2-4",
        "story": {
          "item": "橙汁",
          "deal": "3 瓶，一共 1.8 元",
          "ask": "一瓶多少钱？"
        },
        "a": "1.8",
        "b": "3",
        "k": 0,
        "movedA": "1.8",
        "movedB": "3",
        "q": "0.6",
        "bigger": false,
        "training": "商比 1 小：整数部分写 0",
        "hint": "除数是整数，不用搬。商的整数部分不够 1，要写 0，小数点对齐。",
        "wrongs": [
          [
            "6",
            "商的小数点要和被除数对齐"
          ],
          [
            "0.06",
            "小数点退多了，0.6 才对"
          ],
          [
            "0.18",
            "1.8 ÷ 3 = 0.6，再算一次"
          ]
        ]
      },
      {
        "id": "A2-5",
        "story": {
          "item": "橡皮",
          "deal": "一块 0.05 元，同学有 1.5 元",
          "ask": "能买几块？"
        },
        "a": "1.5",
        "b": "0.05",
        "k": 2,
        "movedA": "150",
        "movedB": "5",
        "q": "30",
        "bigger": true,
        "training": "搬 2 位 + 被除数补 0",
        "hint": "0.05 要搬 2 位；1.5 只有一位小数，补一个 0 变成 150 → 150 ÷ 5。",
        "wrongs": [
          [
            "3",
            "0.05 要搬 2 位"
          ],
          [
            "300",
            "被除数多搬了一位"
          ],
          [
            "0.3",
            "150 ÷ 5 = 30"
          ]
        ]
      }
    ],
    "training": {
      "intro": "学一学：5 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "calc",
          "title": "除数是整数",
          "a": "12.6",
          "b": "3",
          "k": 0,
          "movedA": "12.6",
          "movedB": "3",
          "q": "4.2",
          "why": [
            "除数是整数 → 不用搬",
            "直接算 12.6 ÷ 3",
            "商的小数点对齐：4.2"
          ],
          "solo": {
            "a": "8.4",
            "b": "4",
            "k": 0,
            "movedA": "8.4",
            "movedB": "4",
            "q": "2.1"
          }
        },
        {
          "id": "T2",
          "kind": "calc",
          "title": "除数是小数（搬 1 位）",
          "a": "2.5",
          "b": "0.5",
          "k": 1,
          "movedA": "25",
          "movedB": "5",
          "q": "5",
          "why": [
            "0.5 有 1 位小数 → 搬 1 位",
            "两个数一起搬：25 ÷ 5",
            "商不变：5"
          ],
          "solo": {
            "a": "3.6",
            "b": "0.4",
            "k": 1,
            "movedA": "36",
            "movedB": "4",
            "q": "9"
          }
        },
        {
          "id": "T3",
          "kind": "calc",
          "title": "搬 2 位 + 补 0",
          "a": "6",
          "b": "0.25",
          "k": 2,
          "movedA": "600",
          "movedB": "25",
          "q": "24",
          "why": [
            "0.25 有 2 位小数 → 搬 2 位",
            "6 位数不够，补 2 个 0 → 600",
            "600 ÷ 25 = 24"
          ],
          "solo": {
            "a": "3.6",
            "b": "0.04",
            "k": 2,
            "movedA": "360",
            "movedB": "4",
            "q": "90"
          }
        },
        {
          "id": "T4",
          "kind": "concept",
          "title": "商比被除数大还是小",
          "q": "一个数除以 0.5，商比它大还是小？",
          "opts": [
            "大",
            "小",
            "一样"
          ],
          "ok": 0,
          "why": "除以小于 1 的数，商变大",
          "solo": {
            "q": "一个数除以 2，商比它大还是小？",
            "opts": [
              "大",
              "小",
              "一样"
            ],
            "ok": 1,
            "why": "除以大于 1 的数，商变小"
          }
        },
        {
          "id": "T5",
          "kind": "calc",
          "title": "热身 第 1 关就是它",
          "a": "1.8",
          "b": "3",
          "k": 0,
          "movedA": "1.8",
          "movedB": "3",
          "q": "0.6",
          "why": [
            "除数是整数 → 不用搬",
            "1.8 ÷ 3",
            "整数部分不够 1 → 商 0.6"
          ],
          "solo": {
            "a": "0.9",
            "b": "3",
            "k": 0,
            "movedA": "0.9",
            "movedB": "3",
            "q": "0.3"
          }
        }
      ]
    }
  };
  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;
  var NAMES = ['铅笔', '泡泡糖', '果冻', '橙汁', '橡皮'];
  var ICONS = ['✏️', '🍬', '🍮', '🧃', '🧽'];

  /* ================= 存储 ================= */
  var K_DONE = 'a2.done', K_STARS = 'a2.stars', K_TRAIN = 'a2.train';
  /* AX-21：进度走当前档案（window.MM）；没有 profiles.js 时退回本机单档 */
  function sget(k, d) { try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
var TRAIN_PASS = sget(K_TRAIN, []); if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];
function trainCount() { return TRAIN_PASS.length; }
function trainAll() { return TRAIN.cards && trainCount() >= TRAIN.cards.length; }
function firstUnfinishedCard() {
  for (var i = 0; i < (TRAIN.cards || []).length; i++) if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
  return 0;
}

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    p0: $('p0'), p1: $('p1'), p2: $('p2'), pTrain: $('pTrain'),
    btnTrain: $('btnTrain'), trainBack: $('trainBack'), trainPill: $('trainPill'), trainStagePill: $('trainStagePill'),
    trainSteps: $('trainSteps'), tTitle: $('tTitle'),
    tGrid: $('tGrid'), tOrigLabel: $('tOrigLabel'),
    tOrigA: $('tOrigA'), tOrigB: $('tOrigB'), tArrA: $('tArrA'), tArrB: $('tArrB'), tArrBadge: $('tArrBadge'),
    tNowA: $('tNowA'), tNowB: $('tNowB'), tNowQ: $('tNowQ'),
    tExprBox: $('tExprBox'), tTraces: $('tTraces'), tBody: $('tBody'),
    tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'),
    npcLine: $('npcLine'), btnStart: $('btnStart'), lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
    btnBack: $('btnBack'), lvPill: $('lvPill'), trPill: $('trPill'), stars: $('stars'),
    receipt: $('receipt'), stepbar: $('stepbar'),
    exprBlock: $('exprBlock'), exprGrid: $('exprGrid'), exprOrigLabel: $('exprOrigLabel'),
    origA: $('origA'), origB: $('origB'), arrA: $('arrA'), arrB: $('arrB'), arrBadge: $('arrBadge'),
    nowA: $('nowA'), nowB: $('nowB'), nowQ: $('nowQ'),
    expr: $('nowA'), exprTraces: $('exprTraces'),
    pCheck: $('pCheck'), bTxt: $('bTxt'), checkOpts: $('checkOpts'),
    pMove: $('pMove'), track: $('track'), knob: $('knob'), moveStatus: $('moveStatus'),
    pCalc: $('pCalc'), calcQ: $('calcQ'), calcOpts: $('calcOpts'),
    pVerify: $('pVerify'), aTxt: $('aTxt'), verOpts: $('verOpts'),
    feedback: $('feedback'), btnUndo: $('btnUndo'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext'),
    p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'), btnAgain: $('btnAgain'), btnHome: $('btnHome')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    phase: 'check',        // check | move | calc | verify | done
    steps: 0,              // 搬家杠当前搬了几位（拖动中实时变化）
    stars: 3, hintUsed: false, errors: 0,
    hist: [], drag: null, clearArm: false
  };
  var PHASES = ['check', 'move', 'calc', 'verify'];

  /* ================= 小工具 ================= */
  function dec(s) { var p = String(s).split('.'); return p.length > 1 ? p[1].length : 0; }
  function pow10(k) { return Math.pow(10, k); }
  function movedText(orig, steps) {
    var v = Number((Number(orig) * pow10(steps)).toFixed(6));
    return String(v);
  }
  function extraZeros(orig, steps) {
    var d = dec(orig);
    return Math.max(0, steps - d);
  }
  function numWrap(text) {
    var w = document.createElement('span');
    w.className = 'numwrap';
    var row = document.createElement('span');
    row.className = 'tagrow';
    w.appendChild(row);
    var nEl = document.createElement('span');
    nEl.className = 'curnum';
    nEl.textContent = text;
    w.appendChild(nEl);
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
  function chip(text) {
    var b = document.createElement('span');
    b.className = 'tracechip';
    b.textContent = text;
    return b;
  }
  function say(kind, title, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + title + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }
  function isUnlocked(idx) { return idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0; }

  /* ================= 屏幕切换 ================= */
  function show(id) {
    [el.p0, el.p1, el.p2, el.pTrain].forEach(function (x) { if (x) x.classList.toggle('on', x.id === id); });
    if (id !== 'p0' && location.hash !== '#' + id) { try { location.hash = id; } catch (e) { } }
  }

  /* ================= P0 渲染 ================= */
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var done = DONE.length, all = done >= LEVELS.length;
    var state = all ? 'cleared' : (done > 0 ? 'ongoing' : 'fresh');
    el.p0.dataset.state = state;
    var next = firstUnfinished();
    var allT = trainAll(), kT = trainCount(), nCards = (TRAIN.cards || []).length;

    /* 训练没做完：只留一个入口（主按钮） */
    el.btnTrain.hidden = !allT;
    if (allT) el.btnTrain.innerHTML = '🎓 学一学 ✅';
    el.btnStart.innerHTML = !allT
      ? ('🎓 学一学 ' + kT + '/' + nCards)
      : (all ? '↺ 再来一轮' : (done > 0 ? '▶ 继续第 ' + (next + 1) + ' 关' : '▶ 开始上班'));
    el.npcLine.innerHTML = !allT
      ? '先学完 <b>' + nCards + ' 张卡</b>，才能上班'
      : (all
        ? '今天的单都结完了，厉害！<br><b>再来一轮练速度？</b>'
        : (done > 0
          ? '上次做到第 ' + (next + 1) + ' 张。<br><b>两个数要一起搬，搬得一样多。</b>'
          : '今天你当收银员。<br><b>两个数要一起搬，搬得一样多。</b>'));

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var unlocked = allT && isUnlocked(idx);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (DONE.indexOf(L.id) >= 0 ? ' done' : '') + (unlocked ? '' : ' lock');
      b.dataset.i = String(idx);
      b.innerHTML = '<span class="no">' + (idx + 1) + '</span>' +
        '<span class="ico">' + (DONE.indexOf(L.id) >= 0 ? '✅' : (unlocked ? ICONS[idx] : '🔒')) + '</span>' +
        '<span class="nm">' + NAMES[idx] + '</span>';
      b.onclick = function () {
        if (!allT) { say('tip', '先把 ' + nCards + ' 张卡学完', ''); return; }
        if (!isUnlocked(idx)) { say('tip', '先过第 ' + idx + ' 关', ''); return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });
    /* 版本号以 index.html 里的为准；只有从 Hub 带 GRADES 时才覆盖（避免写死旧版本） */
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练阶段（v0.6.0） ================= */
  function fmtS(v) { return String(Math.round(v * 1e10) / 1e10); }
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;
    if (card.kind === 'concept') {
      return [{ q: d.q, opts: d.opts, ok: String(d.opts[d.ok]), tip: d.why }];
    }
    var k = d.k;
    /* ① 除数搬几位 */
    var o1 = uniq([k, k + 1, k - 1]).filter(function (v) { return Number(v) >= 0; }).slice(0, 3);
    var add = 2;
    while (o1.length < 3) { if (o1.indexOf(k + add) < 0) o1.push(k + add); add++; }
    /* ② 搬完是哪个算式 */
    var correct = d.movedA + ' ÷ ' + d.movedB;
    var cands = [correct, d.a + ' ÷ ' + d.b];
    if (d.k > 0) {
      cands.push(d.movedA + ' ÷ ' + fmtS(Number(d.movedB) * 10));
      cands.push(fmtS(Number(d.movedA) * 10) + ' ÷ ' + d.movedB);
    } else {
      cands.push(d.movedB + ' ÷ ' + d.movedA);
      cands.push(d.movedA + ' ÷ ' + fmtS(Number(d.movedB) * 10));
    }
    var o2 = uniq(cands).slice(0, 4);
    /* ③ 商 */
    var q = d.q;
    var o3 = uniq([q, fmtS(Number(q) * 10), fmtS(Number(q) / 10), fmtS(Number(q) / 100)]).slice(0, 4);
    return [
      { q: '除数要搬几位？', opts: shuffle(o1.map(String)), ok: String(k), tip: '除数有 ' + k + ' 位小数 → 搬 ' + k + ' 位' },
      { q: '搬完是哪个算式？', opts: shuffle(o2), ok: correct, tip: '两个数一起往右搬 ' + k + ' 位：' + correct },
      { q: '商是多少？', opts: shuffle(o3), ok: String(q), tip: correct + ' = ' + q }
    ];
  }
  function openTrain(idx) {
    S.train = {
      i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)),
      card: null, stage: 'see', step: 0, steps: [], trace: [], cardDone: false, locked: false
    };
    S.train.card = TRAIN.cards[S.train.i];
    S.train.steps = trainSteps(S.train.card, false);
    tClear();
    show('pTrain');
    renderTrain();
  }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  /* 训练算式：和正式关同一套「原题 → 箭头 → 现在 → 痕迹」（v0.9.6） */
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var st = S.train.stage;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    var concept = c.kind === 'concept';
    var doneCard = !!(S.train.cardDone || S.train.stageDone);
    if (concept) {
      el.tOrigLabel.hidden = true;
      el.tGrid.classList.add('orig-off');
      fillRow('tOrig', '—', '', '');
      el.tNowA.textContent = '比一比';
      el.tNowB.textContent = '';
      el.tNowQ.textContent = '';
      fillArrows('tArr', false, '', '', false);
      el.tTraces.hidden = true;
      el.tTraces.textContent = '';
      return;
    }
    var lv = st === 'see' ? 0 : (doneCard ? 2 : (S.train.step >= 1 ? 1 : 0));
    var moved = lv >= 1;
    /* 原题行（①看 时不显示，下面大字就是原题） */
    el.tOrigLabel.hidden = (lv === 0);
    el.tGrid.classList.toggle('orig-off', lv === 0);   /* 原题整行收起 */
    fillRow('tOrig', d.a, d.b, '?');
    /* 现在行 */
    if (moved) fillRow('tNow', d.movedA, d.movedB, (lv === 2) ? d.q : '?');
    else fillRow('tNow', d.a, d.b, '?');
    /* 箭头行：搬完才出现 */
    if (moved && Number(d.k) > 0) {
      var z0t = extraZeros(d.a, d.k);
      fillArrows('tArr', true, z0t > 0 ? ('补 ' + z0t + ' 个 0') : '', '搬 ' + d.k + ' 位', doneCard);
    } else {
      fillArrows('tArr', false, '', '', false);
    }
    /* 痕迹：整卡完成时缩成一行 */
    if (doneCard && Number(d.k) > 0) {
      var z = extraZeros(d.a, d.k);
      el.tTraces.hidden = false;
      el.tTraces.textContent = d.a + ' ─▶ ' + d.movedA + '　' + d.b + ' ─▶ ' + d.movedB + (z > 0 ? '　补 ' + z + ' 个 0' : '');
    } else {
      el.tTraces.hidden = true;
      el.tTraces.textContent = '';
    }
  }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    /* 训练屏按钮：只有「看」这一步需要（跟做/自己来点卡片里的选项） */
    var tActs = document.querySelector('#pTrain .actions');
    if (tActs) tActs.hidden = (st !== 'see');
    var d = (st === 'solo' && c.solo) ? c.solo : c;   /* 自己来用新题的算式 */
    el.trainPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.trainStagePill.textContent = st === 'see' ? '① 看' : (st === 'guided' ? '② 跟做' : '③ 自己来');
    [].forEach.call(el.trainSteps.querySelectorAll('.psdot'), function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === st);
      d.classList.toggle('done', (st === 'guided' && k === 'see') || (st === 'solo' && (k === 'see' || k === 'guided')));
    });
    el.tTitle.textContent = c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';
    if (st === 'see') {
      if (c.kind === 'concept') {
        var p1 = document.createElement('p');
        p1.className = 'tq'; p1.textContent = c.q;
        el.tBody.appendChild(p1);
      }
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      var whys = c.kind === 'concept' ? [c.why] : c.why;
      whys.forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      el.tNext.hidden = false;
      el.tNext.textContent = '跟我做';
      return;
    }
    var step = S.train.steps[S.train.step];
    if (!step) { el.tNext.hidden = false; el.tNext.textContent = '下一步'; return; }
    var q = document.createElement('p');
    q.className = 'tq'; q.textContent = (S.train.step + 1) + '. ' + step.q;
    el.tBody.appendChild(q);
    var box = document.createElement('div');
    box.className = 'opts';
    el.tBody.appendChild(box);
    step.opts.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt small'; b.textContent = v;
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
      var last = S.train.step >= S.train.steps.length - 1;
      if (last) {
        if (S.train.stage === 'guided') {
          var cr = S.train.card;
          S.train.stageDone = true;
          renderTrainExpr();
          S.train.stage = 'solo';
          S.train.step = 0;
          S.train.trace = [];
          S.train.steps = trainSteps(cr, true);
          tSay('ok', '换一题，你来！');
          setTimeout(function () { S.train.stageDone = false; renderTrain(); }, 1400);
        } else {
          S.train.cardDone = true;
        renderTrainExpr();
          el.tNext.hidden = true;
          if (TRAIN_PASS.indexOf(S.train.card.id) < 0) {
            TRAIN_PASS.push(S.train.card.id);
            sset(K_TRAIN, TRAIN_PASS);
          }
          if (trainAll()) {
            tSay('ok', '🎉 学会啦！开始吧');
            setTimeout(function () { startLevel(0); }, 1600);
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
    if (S.train.stage === 'see') {
      S.train.stage = 'guided';
      S.train.step = 0;
      tClear();
      renderTrain();
      return;
    }
    openTrain(firstUnfinishedCard());
  }

  /* ================= 关卡 ================= */
  function startLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.phase = 'check';
    S.steps = 0;
    S.stars = 3;
    S.errors = 0;
    S.hintUsed = false;
    S.hist = [];
    S.drag = null;
    clearSay();
    show('p1');
    render();
    say('tip', '第 ' + (S.i + 1) + ' 关 · 先看除数', '除数 ' + S.L.b + ' 有几位小数？要搬几位？');
  }
  function snapshot() {
    return { phase: S.phase, steps: S.steps };
  }
  function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 30) S.hist.shift(); }

  /* 算式块（v0.9.4）：原题 → 箭头（搬完长出）→ 现在 → ③④ 缩成一行痕迹 */
  /* 把一行数字写进固定的 5 个格子（保证和箭头列对齐） */
  function fillRow(k, a, b, tail) {
    var A = el[k + 'A'], B = el[k + 'B'], Q = el[k + 'Q'];
    if (A) A.textContent = a;
    if (B) B.textContent = b;
    if (Q) Q.textContent = tail;
  }
  /* 箭头格子：on=true 长出实线箭头；offset 时给被除数加「补 N 个 0」小标签 */
  function fillArrows(k, on, pad, badge, done) {
    var A = el[k + 'A'], B = el[k + 'B'], BD = el[k + 'Badge'];
    if (A) A.innerHTML = on ? ('<i class="arrline"></i>' + (pad ? '<b class="padchip">' + pad + '</b>' : '')) : '<i class="arrline ghost"></i>';
    if (B) B.innerHTML = on ? '<i class="arrline"></i>' : '<i class="arrline ghost"></i>';
    if (BD) BD.innerHTML = badge ? ('<span class="exprbadge' + (done ? ' done' : '') + '">' + badge + '</span>') : '';
  }
  function arrowRow(L, on, badgeTxt) {
    var z = extraZeros(L.a, L.k);
    var up = on ? '<span class="arrline"></span>' : '<span class="arrline ghost"></span>';
    var chipPad = on && z > 0 ? '<span class="padchip">补 ' + z + ' 个 0</span>' : '';
    return '<span class="arrownum">' + up + chipPad + '</span>' +
      '<span class="arrop"></span>' +
      '<span class="arrownum">' + (on ? '<span class="arrline"></span>' : '<span class="arrline ghost"></span>') + '</span>' +
      '<span class="arrop"></span>' +
      '<span class="arrownum"></span>' +
      (badgeTxt ? '<span class="exprbadge' + (on ? '' : ' ghost') + '">' + badgeTxt + '</span>' : '');
  }
  function renderExprBlock() {
    var L = S.L;
    var ph = S.phase;
    var moved = (ph === 'calc' || ph === 'verify' || ph === 'done');
    var landing = (ph === 'move' && S.steps >= L.k && L.k > 0);
    var dragging = (ph === 'move' && S.steps > 0);      /* 已经拖动过 */
    var showOrig = (ph !== 'check') && (ph !== 'move' || dragging);
    /* 原题行（①看 时不显示，下面大字就是原题） */
    el.exprOrigLabel.hidden = !showOrig;
    el.exprGrid.classList.toggle('orig-off', !showOrig);   /* 原题整行收起 */
    fillRow('orig', L.a, L.b, '?');
    /* 现在行 */
    if (moved || landing) fillRow('now', L.movedA, L.movedB, ph === 'done' ? L.q : '?');
    else fillRow('now', L.a, L.b, ph === 'done' ? L.q : '?');
    /* 箭头行：②搬 时显示；搬到位才变实线 */
    var showArrow = (ph === 'move' && L.k > 0 && dragging);
    if (showArrow) {
      var z0 = extraZeros(L.a, L.k);
      fillArrows('arr', landing, landing && z0 > 0 ? ('补 ' + z0 + ' 个 0') : '', landing ? ('搬 ' + L.k + ' 位') : ('拖 ' + L.k + ' 格'), false);
    } else {
      fillArrows('arr', false, '', '', false);
    }
    el.arrA.parentNode.style.display = '';   /* 占位不变 */
    /* ③④ 的痕迹：缩成一行灰字 */
    if (moved && L.k > 0) {
      el.exprTraces.hidden = false;
      var z2 = extraZeros(L.a, L.k);
      el.exprTraces.textContent = L.a + ' ─▶ ' + L.movedA + '　' + L.b + ' ─▶ ' + L.movedB + (z2 > 0 ? '　补 ' + z2 + ' 个 0' : '');
    } else {
      el.exprTraces.hidden = true;
      el.exprTraces.textContent = '';
    }
  }

  function render() {
    var L = S.L;
    if (!L) return;
    /* 顶栏（AX-11：药丸只放 ≤5 字短标签，长句留给小票） */
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.trPill.textContent = L.k === 0 ? '直接算' : ('搬 ' + L.k + ' 位');
    renderStars();
    /* 小票 */
    el.receipt.innerHTML =
      '<div class="row"><span>' + (ICONS[S.i] || '🧾') + ' <b>' + L.story.item + '</b></span><span>' + L.story.deal + '</span></div>' +
      '<div class="ask">→ ' + L.story.ask + '</div>';
    /* 步骤条 */
    var cur = PHASES.indexOf(S.phase);
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var i = PHASES.indexOf(d.dataset.s);
      d.classList.toggle('done', S.phase === 'done' || i < cur);
      d.classList.toggle('on', i === cur);
    });
    /* 式子 / 面板 */
    renderExprBlock();
    el.pCheck.hidden = S.phase !== 'check';
    el.pMove.hidden = S.phase !== 'move';
    el.pCalc.hidden = S.phase !== 'calc';
    el.pVerify.hidden = S.phase !== 'verify';
    if (S.phase === 'done') { el.pCheck.hidden = true; el.pMove.hidden = true; el.pCalc.hidden = true; el.pVerify.hidden = true; }

    /* ① 看 */
    el.bTxt.textContent = L.b;
    if (S.phase === 'check') {
      el.checkOpts.innerHTML = '';
      [0, 1, 2].forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = n + ' 位';
        b.dataset.v = String(n);
        b.onclick = function () { ansCheck(n, b); };
        el.checkOpts.appendChild(b);
      });
    }
    /* ② 搬 */
    if (S.phase === 'move') {
      layoutTrack();
      setKnobPos(S.steps, false);
    }
    /* ③ 算 */
    if (S.phase === 'calc') {
      el.calcQ.textContent = L.movedA + ' ÷ ' + L.movedB + ' = ?';
      el.calcOpts.innerHTML = '';
      buildCalcOptions().forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = v;
        b.dataset.v = v;
        if (v === L.q) b.dataset.ok = '1';
        b.onclick = function () { ansCalc(v, b); };
        el.calcOpts.appendChild(b);
      });
    }
    /* ④ 验 */
    if (S.phase === 'verify') {
      el.aTxt.textContent = L.a;
      [].forEach.call(el.verOpts.querySelectorAll('.opt'), function (b) {
        b.classList.remove('right', 'wrong', 'dim');
        b.onclick = function () { ansVerify(b.dataset.v, b); };
      });
    }
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看成绩 →';
  }

  /* ================= 选项生成 ================= */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildCalcOptions() {
    var out = [S.L.q];
    S.L.wrongs.forEach(function (w) { if (out.indexOf(String(w[0])) < 0 && out.length < 4) out.push(String(w[0])); });
    return shuffle(out).slice(0, 4);
  }

  /* ================= ① 看 ================= */
  function pulse(node, cls) {
    if (!node) return;
    node.classList.remove(cls || 'pop');
    void node.offsetWidth;
    node.classList.add(cls || 'pop');
    setTimeout(function () { node.classList.remove(cls || 'pop'); }, 520);
  }
  function ansCheck(n, btn) {
    if (S.phase !== 'check') return;
    var ok = (n === S.L.k);
    if (ok) {
      btn.classList.add('right');
      pushHist();
      el.checkOpts.querySelectorAll('.opt').forEach(function (b) { if (b !== btn) b.classList.add('dim'); });
      pulse(el.expr, 'pop');
      say('ok', S.L.k === 0 ? '啪！不用搬' : ('啪！搬 ' + S.L.k + ' 位'),
        S.L.k === 0 ? '除数是整数，直接算。<br>商的小数点要对齐。' : ('除数 ' + S.L.b + ' 有 ' + S.L.k + ' 位小数，两个数一起搬。'));
      setTimeout(function () {
        if (S.L.k === 0) { S.phase = 'calc'; render(); say('tip', '直接算', ''); }
        else { S.phase = 'move'; render(); say('tip', '② 一起搬', '按住把手往右拖 ' + S.L.k + ' 格。'); }
      }, 700);
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    say('no', '咦？小数位看错', S.L.b + ' 有 ' + S.L.k + ' 位小数，就搬 ' + S.L.k + ' 位。');
  }

  /* ================= ② 搬（拖把手） ================= */
  var TRACK_PAD = 44, TRACK_MAX = 3;
  function trackGeom() {
    var w = el.track.clientWidth;
    var left = TRACK_PAD / 2, right = w - TRACK_PAD / 2;
    return { left: left, right: right, step: (right - left) / TRACK_MAX };
  }
  function layoutTrack() {
    var g = trackGeom();
    el.track.querySelectorAll('.tick').forEach(function (t) {
      var i = Number(t.dataset.i);
      t.style.left = (g.left + g.step * i) + 'px';
    });
  }
  function setKnobPos(steps, live) {
    var g = trackGeom();
    el.knob.style.left = (g.left + g.step * steps) + 'px';
    if (live) {
      el.nowA.textContent = movedText(S.L.a, steps);
      el.nowB.textContent = movedText(S.L.b, steps);
      var z = extraZeros(S.L.a, steps);
      el.moveStatus.textContent = '已搬 ' + steps + ' 位' + (z > 0 ? '（被除数补了 ' + z + ' 个 0）' : '');
    }
  }
  function stepFromX(x) {
    var r = el.track.getBoundingClientRect(), g = trackGeom();
    var local = x - r.left - g.left;
    var raw = local / g.step;
    return Math.max(0, Math.min(TRACK_MAX, Math.round(raw)));
  }
  el.knob.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'move') return;
    e.preventDefault();
    S.drag = { x0: e.clientX, base: S.steps, id: e.pointerId };
    el.knob.classList.add('drag');
    try { el.knob.setPointerCapture(e.pointerId); } catch (err) {}
    el.knob.addEventListener('pointermove', onKnobMove);
    el.knob.addEventListener('pointerup', onKnobUp);
    el.knob.addEventListener('pointercancel', onKnobUp);
  });
  function onKnobMove(e) {
    if (!S.drag) return;
    e.preventDefault();
    var st = stepFromX(e.clientX);
    if (st !== S.steps) { S.steps = st; setKnobPos(st, true); if (S.phase === 'move') renderExprBlock(); }
  }
  function onKnobUp(e) {
    if (!S.drag) return;
    S.drag = null;
    el.knob.classList.remove('drag');
    el.knob.removeEventListener('pointermove', onKnobMove);
    el.knob.removeEventListener('pointerup', onKnobUp);
    el.knob.removeEventListener('pointercancel', onKnobUp);
    var st = S.steps;
    if (st === S.L.k) {
      pushHist();
      render();                    /* 搬到位：现在行换数、箭头长出 */
      pulse(el.nowA, 'bump'); pulse(el.nowB, 'bump');
      say('ok', '啪！两个数一起搬 ' + S.L.k + ' 位',
        S.L.a + ' → ' + S.L.movedA + '，' + S.L.b + ' → ' + S.L.movedB);
      setTimeout(function () { S.phase = 'calc'; render(); }, 800);
      return;
    }
    if (st < S.L.k) {
      say('tip', '还差 ' + (S.L.k - st) + ' 位', '再往右拖一点');
    } else {
      say('tip', '搬多了', '商就变了，拉回原处');
    }
    S.steps = 0;
    setKnobPos(0, true);
  }

  /* ================= ③ 算 ================= */
  function ansCalc(v, btn) {
    if (S.phase !== 'calc') return;
    if (v === S.L.q) {
      btn.classList.add('right');
      pushHist();
      S.phase = 'verify';
      render();
      pulse(el.expr, 'gotit');
      say('ok', '啪！商是 ' + S.L.q, '再看看：商比被除数大还是小？');
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    var why = '';
    S.L.wrongs.forEach(function (w) { if (String(w[0]) === v) why = w[1]; });
    el.calcOpts.querySelectorAll('.opt').forEach(function (b) { if (b.dataset.ok) b.classList.add('right'); });
    say('no', '咦？商不对', why + (why ? '。' : '') + '对的是 <b>' + S.L.q + '</b>');
  }

  /* ================= ④ 验 ================= */
  function ansVerify(v, btn) {
    if (S.phase !== 'verify') return;
    var want = S.L.bigger ? 'big' : 'small';
    if (v === want) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      var isNew = DONE.indexOf(S.L.id) < 0;
      if (isNew) DONE.push(S.L.id);
      STARS[S.L.id] = Math.max(STARS[S.L.id] || 0, S.stars);
      sset(K_DONE, DONE); sset(K_STARS, STARS);
      render();
      pulse(el.stars, 'pop');
      var chain = S.L.k > 0
        ? '搬 ' + S.L.k + ' 位 → ' + S.L.movedA + ' ÷ ' + S.L.movedB + ' = ' + S.L.q
        : '除数是整数，商的小数点对齐';
      say('ok', '🎉 ' + S.L.a + ' ÷ ' + S.L.b + ' = ' + S.L.q + '！',
        chain + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    say('no', '咦？大小反了', S.L.b + (S.L.bigger
      ? ' 比 1 小，商就变大'
      : ' 比 1 大，商就变小') + '<br>' + S.L.q + (S.L.bigger ? ' > ' : ' < ') + S.L.a);
  }

  /* ================= 按钮 ================= */
  el.btnStart.onclick = function () {
    if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
    var all = DONE.length >= LEVELS.length;
    startLevel(all ? 0 : firstUnfinished());
  };
  el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); };
  el.tSkip.onclick = function () { renderP0(); show('p0'); };
  el.tNext.onclick = trainNext;
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.btnUndo.onclick = function () {
    if (!S.hist.length) { say('tip', '没有可撤销的步骤', '还没有动过呢。'); return; }
    var h = S.hist.pop();
    S.phase = h.phase; S.steps = 0;
    if (S.phase === 'done') S.phase = 'verify';
    render();
    say('tip', '已撤销一步', '回到上一步再想一想。');
  };
  el.btnReset.onclick = function () { startLevel(S.i); say('tip', '已重来本关', '星级也回到三颗星，加油！'); };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && MM.hintByCoin());   /* 花 3 币换提示，不降星 */
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    say('tip', paid ? '💡 提示（花了 3 币）' : '💡 提示（本关最多 1 星）',
      S.L.hint + '<br><span style="font-size:12px">' + (paid ? '这 3 币保住了星' : '用过提示，本关最多 1 星') + '</span>');
  };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  };
  function flashClearBtn() {
    el.btnClear.textContent = '已清空 ✓';
    setTimeout(function () { el.btnClear.textContent = '清除进度'; }, 1600);
  }
  el.btnClear.onclick = function () {
    if (!S.clearArm) {
      S.clearArm = true; el.btnClear.textContent = '再点一次确认';
      say('tip', '要清空进度吗？', '再点一次就清（含训练）');
      setTimeout(function () { if (S.clearArm) { S.clearArm = false; el.btnClear.textContent = '清除进度'; } }, 4000);
      return;
    }
    S.clearArm = false; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; TRAIN_PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, TRAIN_PASS);
    renderP0(); clearSay();
    flashClearBtn();
    say('tip', '进度已清除', '训练和关卡都回到开头');
  };
  el.btnAgain.onclick = function () { startLevel(0); };
  el.btnHome.onclick = function () { renderP0(); show('p0'); clearSay(); };

  /* ================= P2 结算 ================= */
  function renderP2() {
    var total = 0;
    el.slipList.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0;
      total += st;
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + NAMES[i] + '</span>' +
        '<span>' + L.a + ' ÷ ' + L.b + '</span>' +
        '<span class="ans">= ' + L.q + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 优秀收银员' : '');
  }

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    function chkCalc(id, d) {
      var db = dec(d.b), kk = db;
      if (kk !== d.k) errs.push(id + ' k(' + d.k + ') ≠ 除数小数位(' + db + ')');
      var mvA = Number((Number(d.a) * pow10(d.k)).toFixed(6));
      var mvB = Number((Number(d.b) * pow10(d.k)).toFixed(6));
      if (Number(d.movedA) !== mvA) errs.push(id + ' movedA ' + d.movedA + ' ≠ ' + mvA);
      if (Number(d.movedB) !== mvB) errs.push(id + ' movedB ' + d.movedB + ' ≠ ' + mvB);
      var q = mvA / mvB;
      if (Math.abs(Number(d.q) - q) > 1e-9) errs.push(id + ' q ' + d.q + ' ≠ ' + q);
    }
    if (training && training.cards) {
      if (training.cards.length !== 5) errs.push('训练卡应为 5 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        if (C.kind === 'calc') { chkCalc(C.id, C); chkCalc(C.id + '/solo', C.solo); }
        else {
          if (!C.opts || C.opts.length < 3) errs.push(C.id + ' opts 至少 3 项');
          if (!(C.ok >= 0 && C.ok < C.opts.length)) errs.push(C.id + ' ok 越界');
          if (C.solo) {
            if (!C.solo.opts || C.solo.opts.length < 3) errs.push(C.id + '/solo opts 至少 3 项');
            if (!(C.solo.ok >= 0 && C.solo.ok < C.solo.opts.length)) errs.push(C.id + '/solo ok 越界');
          }
        }
      });
    }
    levels.forEach(function (L) {
      var db = dec(L.b), da = dec(L.a);
      if (db !== L.k) errs.push(L.id + ' k(' + L.k + ') ≠ 除数小数位(' + db + ')');
      var mvA = Number((Number(L.a) * pow10(L.k)).toFixed(6));
      var mvB = Number((Number(L.b) * pow10(L.k)).toFixed(6));
      if (Number(L.movedA) !== mvA) errs.push(L.id + ' movedA ' + L.movedA + ' ≠ ' + mvA);
      if (Number(L.movedB) !== mvB) errs.push(L.id + ' movedB ' + L.movedB + ' ≠ ' + mvB);
      if (!Number.isInteger(mvB)) errs.push(L.id + ' movedB 不是整数');
      var q = mvA / mvB;
      if (Math.abs(Number(L.q) - q) > 1e-9) errs.push(L.id + ' q ' + L.q + ' ≠ ' + q);
      if (L.k > 0 && !Number.isInteger(q)) errs.push(L.id + ' k>0 时商应为整数');
      var shouldBig = Number(L.q) > Number(L.a);
      if (L.bigger !== shouldBig) errs.push(L.id + ' bigger 应为 ' + shouldBig);
      if (!L.wrongs || L.wrongs.length !== 3) errs.push(L.id + ' wrongs 应为 3 条');
      else {
        var vals = L.wrongs.map(function (w) { return String(w[0]); });
        if (vals.indexOf(String(L.q)) >= 0) errs.push(L.id + ' wrongs 含正确答案');
        if (new Set(vals).size !== 3) errs.push(L.id + ' wrongs 有重复');
      }
      if (typeof da !== 'number') errs.push(L.id + ' 被除数写法异常');
    });
    if (errs.length && window.console) console.warn('[A2 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');
  window.addEventListener('resize', function () {
    if (S.phase === 'move' && S.L) { layoutTrack(); setKnobPos(S.steps, false); }
  });

  try {
    fetch('../../levels/A2.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels);
        if (!errs.length) { LEVELS = d.levels; renderP0(); }
      }
    }).catch(function () {});
  } catch (e) {}

  window.A2 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel,
    renderP0: renderP0,
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: function () { el.tNext.click(); },
    trainExpr: function () {
      var cur = el.tExprCur ? [].map.call(el.tExprCur.querySelectorAll('.num,.op,.eq,.qm'), function (x) { return x.textContent; }).join('') : '';
      if (!cur && el.tExprCur) cur = el.tExprCur.textContent;
      return { orig: el.tExprOrig ? el.tExprOrig.textContent : '', cur: cur, chips: el.tTraces ? [].map.call(el.tTraces.children, function (b) { return b.textContent; }) : [] };
    },
    moveExpr: function () { return { badge: el.moveBadge ? el.moveBadge.textContent : '', done: el.moveBadge ? el.moveBadge.classList.contains('done') : false, chips: el.moveTags ? [].map.call(el.moveTags.children, function (b) { return b.textContent; }) : [] }; },
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    screen: function () { return ['p0','p1','p2','pTrain'].filter(function (id) { var e = $(id); return e && e.classList.contains('on'); })[0]; },
    DONE: function () { return DONE.slice(); },
    STARS: function () { return Object.assign({}, STARS); }
  };
})();
