/* =========================================================
   D1 种树规划师 · 逻辑
   三步骨架：① 定间隔（拖卷尺）→ ② 摆树（选摆法 + 拖树苗）→ ③ 交卷
   通用项按 docs/07-game-architecture.md v1.4：P0 / 训练 6 卡 / 门槛 / 三星 / 进度键 / FALLBACK / validate()
   file:// 双击用内置兜底数据；http 打开优先读 ../../levels/D1.json
   设计文档：docs/games/D1-planting-trees.md
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 兜底数据（与 levels/D1.json 逐字一致） ---------- */
  var FALLBACK = {
    "version": 1,
    "game": "D1",
    "title": "种树规划师",
    "subtitle": "一路花木苗圃",
    "rule": "先算间隔数，再看头尾种不种：直路是 +1 / 不变 / −1，绕着圈的跟段数一样多。",
    "training": {
      "intro": "学一学：6 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "both",
          "title": "两端都种",
          "length": 20,
          "gap": 5,
          "segments": 4,
          "trees": 5,
          "why": [
            "先算间隔：20 ÷ 5 = 4",
            "4 段，两头各种一棵",
            "棵数 = 4 + 1 = 5"
          ],
          "solo": {
            "kind": "both",
            "length": 30,
            "gap": 6,
            "segments": 5,
            "trees": 6
          }
        },
        {
          "id": "T2",
          "kind": "one",
          "title": "只种一端",
          "length": 20,
          "gap": 5,
          "segments": 4,
          "trees": 4,
          "why": [
            "桥头那端立界桩",
            "一头封住，一段一棵",
            "棵数 = 4"
          ],
          "solo": {
            "kind": "one",
            "length": 18,
            "gap": 6,
            "segments": 3,
            "trees": 3
          }
        },
        {
          "id": "T3",
          "kind": "none",
          "title": "两端都不种",
          "length": 20,
          "gap": 5,
          "segments": 4,
          "trees": 3,
          "why": [
            "两头都是出入口",
            "4 段减 1",
            "棵数 = 3"
          ],
          "solo": {
            "kind": "none",
            "length": 25,
            "gap": 5,
            "segments": 5,
            "trees": 4
          }
        },
        {
          "id": "T4",
          "kind": "close",
          "title": "圆形花坛种一圈",
          "length": 20,
          "gap": 5,
          "segments": 4,
          "trees": 4,
          "why": [
            "圆环首尾是同一个点",
            "没有头也没有尾",
            "棵数 = 段数 = 4"
          ],
          "solo": {
            "kind": "close",
            "length": 30,
            "gap": 5,
            "segments": 6,
            "trees": 6
          }
        },
        {
          "id": "T5",
          "kind": "reverse",
          "title": "反着求全长",
          "length": 42,
          "gap": 6,
          "segments": 7,
          "trees": 8,
          "why": [
            "8 棵树中间是 7 段",
            "7 × 6 = 42 米"
          ],
          "solo": {
            "kind": "reverse",
            "length": 45,
            "gap": 5,
            "segments": 9,
            "trees": 10
          }
        },
        {
          "id": "T6",
          "kind": "concept",
          "title": "对照一下",
          "q": "哪种情况棵数 = 间隔数？",
          "opts": [
            "两端都种",
            "只种一端",
            "两端都不种"
          ],
          "ok": 1,
          "why": "一头封住，正好一段一棵",
          "solo": {
            "q": "哪种情况棵数比间隔数少 1？",
            "opts": [
              "两端都种",
              "只种一端",
              "两端都不种"
            ],
            "ok": 2,
            "why": "两头都封住，每段一棵还多出一棵"
          }
        }
      ]
    },
    "levels": [
      {
        "id": "D1-1",
        "kind": "both",
        "customer": "校长",
        "item": "学校门口的小路",
        "order": "校门口要种一排树：24 米，每 4 米一棵，两头都要种。",
        "length": 24,
        "gap": 4,
        "segments": 6,
        "trees": 7,
        "blocked": [],
        "slots": [0, 4, 8, 12, 16, 20, 24],
        "ask": { "q": "一共要种几棵？", "unit": "棵", "answer": 7 },
        "wrongs": [
          [6, "只数了间隔，头尾还空着"],
          [8, "24 米每 4 米最多 7 棵"],
          [24, "24 是米数，不是棵数"]
        ],
        "why": "6 段 + 头尾 = 7 棵",
        "hint": "先算 24 ÷ 4 = 6 段；两头都要有树",
        "tag": "两端种"
      },
      {
        "id": "D1-2",
        "kind": "one",
        "customer": "渡口大叔",
        "item": "河边步道",
        "order": "河边步道 36 米，每 6 米一棵；桥头那端不能种。",
        "length": 36,
        "gap": 6,
        "segments": 6,
        "trees": 6,
        "blocked": ["left"],
        "slots": [6, 12, 18, 24, 30, 36],
        "ask": { "q": "一共要种几棵？", "unit": "棵", "answer": 6 },
        "wrongs": [
          [7, "当成两端都种了"],
          [5, "当成两端都不种了"],
          [12, "把 6 段又翻了一倍"]
        ],
        "why": "一头封住，一段一棵",
        "hint": "桥头立着界桩；那头空出来",
        "tag": "只种一端"
      },
      {
        "id": "D1-3",
        "kind": "none",
        "customer": "花坛管理员",
        "item": "商场门口花坛边",
        "order": "商场门口 35 米，每 5 米一棵；两头都是出入口。",
        "length": 35,
        "gap": 5,
        "segments": 7,
        "trees": 6,
        "blocked": ["left", "right"],
        "slots": [5, 10, 15, 20, 25, 30],
        "ask": { "q": "一共要种几棵？", "unit": "棵", "answer": 6 },
        "wrongs": [
          [7, "当成只种一端了"],
          [8, "当成两端都种了"],
          [4, "中间又少算了两棵"]
        ],
        "why": "两头让出来，7 段减 1",
        "hint": "两头都让出来；7 段减 1",
        "tag": "都不种"
      },
      {
        "id": "D1-4",
        "kind": "close",
        "customer": "园艺师傅",
        "item": "圆形花坛",
        "order": "镇中心圆形花坛种一圈：一圈 32 米，每 4 米一棵。",
        "length": 32,
        "gap": 4,
        "segments": 8,
        "trees": 8,
        "blocked": ["loop"],
        "slots": [0, 4, 8, 12, 16, 20, 24, 28],
        "ask": { "q": "一圈要种几棵？", "unit": "棵", "answer": 8 },
        "wrongs": [
          [9, "直路才 +1，环路没有头尾"],
          [7, "环路不能减 1"],
          [16, "把 8 段又翻了一倍"]
        ],
        "why": "首尾碰上了，段数就是棵数",
        "hint": "首尾是同一个点；数数几个间隔",
        "tag": "种一圈"
      },
      {
        "id": "D1-5",
        "kind": "reverse",
        "customer": "镇长",
        "item": "林荫道验收",
        "order": "林荫道每隔 7 米一棵，两头都种，一共 9 棵 —— 这条路多长？",
        "length": 56,
        "gap": 7,
        "segments": 8,
        "trees": 9,
        "blocked": [],
        "slots": [],
        "ask": { "q": "这条路全长多少米？", "unit": "米", "answer": 56, "opts": [56, 63, 49, 48] },
        "wrongs": [
          [63, "9 × 7，忘了先减 1"],
          [49, "只算了 7 段"],
          [48, "把 7 米看成 6 米"]
        ],
        "why": "9 − 1 = 8 段，8 × 7 = 56",
        "hint": "先 9 − 1 = 8 段，再乘 7",
        "tag": "反着求"
      }
    ]
  };

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ---------- 存储（AX-15） ---------- */
  var K_DONE = 'd1.done', K_STARS = 'd1.stars', K_TRAIN = 'd1.train';
  /* AX-21：进度走当前档案（window.MM） */
  function sget(k, d) {
    try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { }
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var TRAIN_PASS = sget(K_TRAIN, []); if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];
  function trainCount() { return TRAIN_PASS.length; }
  function trainAll() { return !!TRAIN.cards && trainCount() >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }

  /* ---------- 小工具 ---------- */
  function $(id) { return document.getElementById(id); }
  function uniq(a) {
    var seen = {}, out = [];
    a.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pulse(node, cls) {
    if (!node) return;
    node.classList.remove(cls || 'pop');
    void node.offsetWidth;
    node.classList.add(cls || 'pop');
    setTimeout(function () { node.classList.remove(cls || 'pop'); }, 520);
  }
  function threeOpts(v, cands) {
    var out = [v];
    (cands || []).forEach(function (c) { if (out.length < 3 && Number(c) > 0 && out.indexOf(c) < 0) out.push(Number(c)); });
    var d = 1;
    while (out.length < 3) {
      [v + d, v - d].forEach(function (c) { if (out.length < 3 && c > 0 && out.indexOf(c) < 0) out.push(c); });
      d++;
    }
    return shuffle(out.map(String));
  }
  var TREES_OF = function (kind, seg) {
    return kind === 'both' ? seg + 1 : kind === 'one' ? seg : kind === 'none' ? seg - 1 : seg;
  };
  var RULE_OF = { both: 'both', one: 'one', none: 'none' };
  var NAMES = { 'D1-1': '小路', 'D1-2': '步道', 'D1-3': '花坛边', 'D1-4': '圆花坛', 'D1-5': '林荫道' };
  var ICONS = { 'D1-1': '🌳', 'D1-2': '🌿', 'D1-3': '🪴', 'D1-4': '🌸', 'D1-5': '🏁' };

  /* ---------- DOM ---------- */
  var el = {};
  function bindEl() {
    el = {
      p0: $('p0'), p1: $('p1'), p2: $('p2'), pTrain: $('pTrain'),
      btnTrain: $('btnTrain'), btnStart: $('btnStart'), npcLine: $('npcLine'),
      lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
      trainBack: $('trainBack'), tPill: $('tPill'), tStagePill: $('tStagePill'),
      tSteps: $('tSteps'), tTitle: $('tTitle'), tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'), tBody: $('tBody'),
      tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'),
      btnBack: $('btnBack'), lvPill: $('lvPill'), tagPill: $('tagPill'), stars: $('stars'),
      order: $('order'), stepbar: $('stepbar'), stage: $('stage'), roadbox: $('roadbox'), stageTip: $('stageTip'),
      pSeg: $('pSeg'), lenTxt: $('lenTxt'), gapTxt: $('gapTxt'), segNote: $('segNote'),
      btnMeasure: $('btnMeasure'), btnCalcSeg: $('btnCalcSeg'), segOpts: $('segOpts'),
      pPlace: $('pPlace'), rulebar: $('rulebar'), placeNote: $('placeNote'),
      nursery: $('nursery'), treeSrc: $('treeSrc'), btnSubmit: $('btnSubmit'),
      pAsk: $('pAsk'), askQ: $('askQ'), askOpts: $('askOpts'), btnHowIt: $('btnHowIt'),
      feedback: $('feedback'),
      btnUndo: $('btnUndo'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext'),
      p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'),
      btnAgain: $('btnAgain'), btnHome: $('btnHome'),
      hintLayer: $('hintLayer'), hintText: $('hintText'), btnHintOk: $('btnHintOk'),
      howLayer: $('howLayer'), howRoad: $('howRoad'), howLine: $('howLine'), btnHowOk: $('btnHowOk')
    };
  }

  /* ---------- 状态 ---------- */
  var S = {
    i: 0, L: null,
    phase: 'seg',          // seg | place | ask | done
    ruler: 0,              // 卷尺右端停在几个刻度（0~segments）
    segDone: false,
    rule: null,            // both | one | none
    trees: [],             // 已种在哪些刻度序号上
    stars: 3, hintUsed: false, errors: 0,
    hist: [], drag: null, clearArm: false,
    train: null
  };

  bindEl();          /* 后面要在 module 顶层给 el 挂事件，先绑定 DOM */

  /* ---------- 屏幕切换（AX-01） ---------- */
  function show(id) {
    ['p0', 'p1', 'p2', 'pTrain'].forEach(function (s) { if ($(s)) $(s).classList.toggle('on', s === id); });
    try { location.hash = id; } catch (e) { }
  }

  /* ---------- 反馈 ---------- */
  function say(kind, big, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + big + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }
  function isUnlocked(idx) { return idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0; }

  /* ================= P0 ================= */
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var done = DONE.length, all = done >= LEVELS.length;
    el.p0.dataset.state = all ? 'cleared' : (done > 0 ? 'ongoing' : 'fresh');
    var next = firstUnfinished();
    var allT = trainAll(), kT = trainCount(), n = (TRAIN.cards || []).length;

    el.btnTrain.hidden = !allT;
    el.btnTrain.textContent = '🎓 复习训练卡';
    el.btnStart.hidden = !allT;
    el.btnStart.textContent = (all ? '↺ 再来一轮' : (done > 0 ? '▶ 继续第 ' + (next + 1) + ' 关' : '▶ 开工'));
    el.npcLine.innerHTML = !allT
      ? '先学完 <b>' + n + ' 张卡</b>，再接单'
      : (all ? '五张订单都交完了，厉害！<br><b>再来一轮练速度？</b>'
        : (done > 0 ? '上次做到第 ' + (next + 1) + ' 张。<br><b>接着来吧。</b>'
          : '今天你来当园林规划师。<br><b>先数间隔，再数树。</b>'));

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var ok = DONE.indexOf(L.id) >= 0;
      var unlocked = allT && isUnlocked(i);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (ok ? ' done' : '') + (unlocked ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (i + 1) + ' 关</span>' +
        '<span class="ico">' + (ok ? '✅' : (unlocked ? ICONS[L.id] : '🔒')) + '</span>' +
        '<span class="nm">' + (NAMES[L.id] || L.item) + '</span>';
      b.onclick = function () {
        if (!allT) { openTrain(firstUnfinishedCard()); return; }
        if (!unlocked) { el.npcLine.innerHTML = '先过第 ' + i + ' 关，这张单才轮到你。'; return; }
        startLevel(i);
      };
      el.lvgrid.appendChild(b);
    });
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练（AX-02~07/20） ================= */
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;   /* AX-20 */
    if (card.kind === 'concept') {
      return [{ q: d.q, opts: d.opts.slice(), ok: String(d.opts[d.ok]), tip: d.why }];
    }
    var seg = d.segments;
    var out = [{
      q: '一共几段？',
      opts: threeOpts(seg, [seg + 1, seg - 1]),
      ok: String(seg),
      tip: '全长 ÷ 每段长 = ' + d.length + ' ÷ ' + d.gap + ' = ' + seg
    }];
    if (d.kind === 'reverse') {
      out.push({
        q: '这条路全长几米？',
        opts: threeOpts(d.length, [d.trees * d.gap, d.length - d.gap]),
        ok: String(d.length),
        tip: '棵数 − 1 = 段数；' + seg + ' × ' + d.gap + ' = ' + d.length
      });
    } else {
      out.push({
        q: '一共种几棵？',
        opts: threeOpts(d.trees, [seg, d.trees + 1]),
        ok: String(d.trees),
        tip: '段数 ' + seg + ' → 棵数 ' + d.trees
      });
    }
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
  var KIND_TAG = { both: '两端都种', one: '只种一端', none: '两端都不种', close: '绕着圈种', reverse: '反着求' };
  function badgeOf(d) {
    if (d.kind === 'both') return '+1';
    if (d.kind === 'one' || d.kind === 'close') return '同段数';
    return '−1';
  }
  /* 算式四件套（AX-04）：原题 → 算式 + 〔+1/−1〕徽章 → 痕迹 */
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var st = S.train.stage;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    var used = (S.train.cardDone || S.train.stageDone) ? 2 : (st === 'see' ? 0 : S.train.step);
    if (c.kind === 'concept') {
      el.tExprOrig.textContent = '比一比';
      el.tExprCur.innerHTML = '';
      el.tTraces.innerHTML = '';
      el.tExprCur.textContent = '棵数和段数的关系';
      return;
    }
    el.tExprOrig.textContent = c.kind === 'reverse'
      ? ((st === 'solo' ? '换一题：' : '原题：') + '每 ' + d.gap + ' 米一棵，共 ' + d.trees + ' 棵')
      : (c.kind === 'close'
        ? ((st === 'solo' ? '换一题：' : '原题：') + '一圈 ' + d.length + ' 米，每 ' + d.gap + ' 米')
        : ((st === 'solo' ? '换一题：' : '原题：') + '长 ' + d.length + ' 米，每 ' + d.gap + ' 米一棵'));
    el.tExprCur.innerHTML = '';
    el.tTraces.innerHTML = '';
    if (!used) return;
    var row = document.createElement('span');
    row.className = 'currow';
    if (used === 1 && c.kind === 'reverse') {
      row.appendChild(opSpan('(')); row.appendChild(numWrap(String(d.trees))); row.appendChild(opSpan('−')); row.appendChild(numWrap('1'));
      row.appendChild(opSpan(')')); row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.segments))); row.appendChild(opSpan('段'));
    } else if (used === 1) {
      row.appendChild(numWrap(String(d.length))); row.appendChild(opSpan('÷')); row.appendChild(numWrap(String(d.gap)));
      row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.segments))); row.appendChild(opSpan('段'));
    } else if (c.kind === 'reverse') {
      row.appendChild(opSpan('(')); row.appendChild(numWrap(String(d.trees))); row.appendChild(opSpan('−')); row.appendChild(numWrap('1'));
      row.appendChild(opSpan(')')); row.appendChild(opSpan('×')); row.appendChild(numWrap(String(d.gap)));
      row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.length))); row.appendChild(opSpan('米'));
    } else if (c.kind === 'both') {
      row.appendChild(numWrap(String(d.segments))); row.appendChild(opSpan('+')); row.appendChild(numWrap('1'));
      row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.trees))); row.appendChild(opSpan('棵'));
    } else if (c.kind === 'none') {
      row.appendChild(numWrap(String(d.segments))); row.appendChild(opSpan('−')); row.appendChild(numWrap('1'));
      row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.trees))); row.appendChild(opSpan('棵'));
    } else {
      row.appendChild(numWrap(String(d.segments))); row.appendChild(opSpan('=')); row.appendChild(numWrap(String(d.trees))); row.appendChild(opSpan('棵'));
    }
    row.appendChild(badgeSpan(badgeOf(d), used >= 2));
    el.tExprCur.appendChild(row);
    el.tTraces.appendChild(chip('间隔 ' + d.segments));
    el.tTraces.appendChild(chip(KIND_TAG[d.kind] + ' → ' + badgeOf(d)));
    if (used >= 2) el.tTraces.appendChild(chip((c.kind === 'reverse' ? '全长 ' + d.length + ' 米' : '棵数 ' + d.trees)));
  }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  function openTrain(idx) {
    S.train = {
      i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)),
      card: null, stage: 'see', step: 0, steps: []
    };
    S.train.card = TRAIN.cards[S.train.i];
    S.train.steps = trainSteps(S.train.card, true);
    tClear();
    show('pTrain');
    renderTrain();
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    /* 训练屏按钮：只有「看」这一步需要（跟做/自己来点卡片里的选项） */
    var tActs = document.querySelector('#pTrain .actions');
    if (tActs) tActs.hidden = (st !== 'see');
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';

    if (st === 'see') {
      if (c.kind === 'concept') {
        var p0 = document.createElement('p');
        p0.className = 'tq';
        p0.textContent = c.q;
        el.tBody.appendChild(p0);
      }
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      var whys = c.kind === 'concept' ? [c.why] : (c.why || []);
      whys.forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      el.tNext.hidden = false;
      el.tNext.textContent = '自己做';
      return;
    }
    var step = S.train.steps[S.train.step];
    if (!step) { el.tNext.hidden = false; el.tNext.textContent = '下一步'; return; }
    var q = document.createElement('p');
    q.className = 'tq';
    q.textContent = '①②③④⑤⑥⑦⑧⑨⑩'[S.train.step] + ' ' + step.q;
    el.tBody.appendChild(q);
    var box = document.createElement('div');
    box.className = 'opts three';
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
    if (!btn || !btn.classList) btn = { classList: { add: function () { }, remove: function () { } } };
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
      S.train.stageDone = true;
      renderTrainExpr();
      el.tNext.hidden = true;
      if (TRAIN_PASS.indexOf(S.train.card.id) < 0) {
        TRAIN_PASS.push(S.train.card.id);
        sset(K_TRAIN, TRAIN_PASS);
      }
      if (trainAll()) {
        tSay('ok', '🎉 学会啦！开工');
        setTimeout(function () { startLevel(0); }, 1600);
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
      S.train.stage = 'solo';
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
    S.phase = S.L.kind === 'reverse' ? 'ask' : 'seg';
    S.ruler = 0; S.segDone = false; S.rule = (S.L.kind === 'close' ? 'close' : null); S.trees = [];
    S.stars = 3; S.hintUsed = false; S.errors = 0;
    S.hist = []; S.drag = null;
    el.segOpts.innerHTML = '';
    el.segOpts.hidden = true;
    el.askOpts.innerHTML = '';
    clearSay();
    show('p1');
    render();
  }

  function render() {
    var L = S.L;
    if (!L) return;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.tagPill.textContent = L.tag || '';
    renderStars();
    el.order.innerHTML =
      '<div><span class="who">' + L.customer + '</span> · <span class="item">' + L.item + '</span></div>' +
      '<div class="ask">' + L.order + '</div>';

    var cur = S.phase === 'seg' ? 'seg' : (S.phase === 'place' ? 'place' : 'ask');
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === cur);
      d.classList.toggle('done', (cur === 'place' && k === 'seg') || (cur === 'ask' && k !== 'ask') || S.phase === 'done');
      d.hidden = (S.phase === 'done' || L.kind === 'reverse') && k !== 'ask';
    });

    renderRoad();
    renderPanels();
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看记录 →';
  }

  /* ---------- 画路 / 圆环 ---------- */
  function renderRoad() {
    var L = S.L;
    if (!L) return;
    if (L.kind === 'reverse') {
      el.roadbox.innerHTML = '<div class="road flat"><div class="bar"></div>' +
        '<span class="rlabel">每隔 ' + L.gap + ' 米一棵 · 共 ' + L.trees + ' 棵</span>' +
        '<div class="ticks">' + ticksHtml(L.trees - 1, L.gap, '米') + '</div></div>';
      el.stageTip.textContent = '两头都种，' + L.trees + ' 棵树中间有 ' + (L.trees - 1) + ' 段';
      return;
    }
    if (L.kind === 'close') {
      var n = L.segments;
      var dots = '';
      for (var i = 0; i < n; i++) {
        var ang = (-90 + i * (360 / n)) * Math.PI / 180;
        var x = 50 + 42 * Math.cos(ang), y = 50 + 42 * Math.sin(ang);
        var on = S.trees.indexOf(i) >= 0;
        dots += '<button class="slot' + (on ? ' on' : '') + '" data-i="' + i + '" style="left:' + x + '%;top:' + y + '%"' +
          ' aria-label="第 ' + (i + 1) + ' 个点">' + (on ? '🌳' : '') + '</button>';
      }
      el.roadbox.innerHTML = '<div class="ring"><div class="ringline"></div>' + dots +
        '<span class="ringc">一圈 ' + L.length + ' 米</span></div>';
      el.stageTip.textContent = '首尾碰上了：' + n + ' 段就是 ' + n + ' 棵';
      return;
    }
    var segs = L.segments;
    var slots = '';
    L.slots.forEach(function (m, k) {
      var on = S.trees.indexOf(Number(m)) >= 0;
      slots += '<button class="slot' + (on ? ' on' : '') + '" data-m="' + m + '" style="left:' + pctExpr(m / L.length) + '"' +
        ' aria-label="' + m + ' 米">' + (on ? '🌳' : '') + '</button>';
    });
    var posts = '';
    if ((L.blocked || []).indexOf('left') >= 0) posts += '<span class="post left">🚧</span>';
    if ((L.blocked || []).indexOf('right') >= 0) posts += '<span class="post right">🚧</span>';
    var rulerW = 100 / segs;
    el.roadbox.innerHTML =
      '<div class="road">' +
      '<div class="bar"></div>' + posts +
      '<div class="ticks">' + ticksHtml(segs, L.gap, '米') + '</div>' +
      '<div class="ruler" id="ruler" style="width:calc((100% - 32px) * ' + (1 / segs) + ');left:' + pctExpr(S.ruler / segs) + '">' +
      '<span>📏</span></div>' + slots +
      '<span class="meter" id="meter">' + (S.ruler > 0 ? ('量到 ' + (S.ruler * L.gap) + ' 米') : '拖卷尺量一段') + '</span>' +
      '</div>';
    el.stageTip.textContent = '树要站在刻度点上；界桩那一端不能种';
    bindRuler();
  }
  function ticksHtml(segs, gap, unit) {
    var h = '';
    for (var i = 0; i <= segs; i++) {
      h += '<i class="tick" style="left:' + (i / segs * 100) + '%">' + (i * gap) + '</i>';
    }
    return h;
  }
  function pctExpr(ratio) { return 'calc(16px + (100% - 32px) * ' + ratio + ')'; }
  function slotPos(m) { return (m / S.L.length) * 100; }

  function bindRuler() {
    var r = $('ruler');
    if (!r) return;
    r.addEventListener('pointerdown', function (e) {
      if (S.phase !== 'seg') return;
      e.preventDefault();
      try { r.setPointerCapture(e.pointerId); } catch (err) { }
      var box = el.roadbox.querySelector('.bar').getBoundingClientRect();
      S.drag = { box: box };
      r.classList.add('drag');
      r.addEventListener('pointermove', onRulerMove);
      r.addEventListener('pointerup', onRulerUp);
      r.addEventListener('pointercancel', onRulerUp);
    });
  }
  function onRulerMove(e) {
    if (!S.drag) return;
    var box = S.drag.box;
    var raw = Math.round(((e.clientX - box.left) / box.width) * S.L.segments);
    setRuler(Math.max(1, Math.min(S.L.segments, raw)));
  }
  function onRulerUp() {
    var r = $('ruler');
    S.drag = null;
    if (r) {
      r.classList.remove('drag');
      r.removeEventListener('pointermove', onRulerMove);
      r.removeEventListener('pointerup', onRulerUp);
      r.removeEventListener('pointercancel', onRulerUp);
    }
    if (S.ruler > 0) el.btnCalcSeg.disabled = false;
  }
  function setRuler(k) {
    S.ruler = k;
    renderRoad();
    if (k > 0) {
      el.segNote.textContent = '量到 ' + (k * S.L.gap) + ' 米，用了几段？';
      el.btnCalcSeg.disabled = false;
    }
  }

  /* ---------- 面板 ---------- */
  function renderPanels() {
    var L = S.L;
    el.pSeg.hidden = S.phase !== 'seg';
    el.pPlace.hidden = S.phase !== 'place';
    el.pAsk.hidden = S.phase !== 'ask';
    el.btnHowIt.hidden = !(L.kind === 'reverse' && S.phase === 'ask');

    if (S.phase === 'seg') {
      el.lenTxt.textContent = L.length;
      el.gapTxt.textContent = L.gap;
      el.btnCalcSeg.disabled = S.ruler <= 0;
      if (S.ruler <= 0) el.segNote.textContent = '拖卷尺量一段，看看要量几次';
    }
    if (S.phase === 'place') {
      [].forEach.call(el.rulebar.querySelectorAll('.opt'), function (b) {
        b.classList.toggle('right', b.dataset.v === S.rule);
      });
      el.rulebar.hidden = L.kind === 'close';
      el.placeNote.textContent = L.kind === 'close'
        ? '点圆点就能种树；首尾是同一个点'
        : (S.rule ? ('已选：' + ruleText(S.rule) + '；已经放了 ' + S.trees.length + ' 棵')
          : '先选摆法，再把树苗拖上去');
      el.btnSubmit.disabled = S.trees.length === 0;
      el.nursery.hidden = L.kind === 'close';
    }
    if (S.phase === 'ask') {
      el.askQ.textContent = L.ask.q;
      if (!el.askOpts.children.length) {
        var opts = (L.ask.opts || []).slice();
        shuffle(opts).forEach(function (v) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt';
          b.textContent = String(v);
          if (Number(v) === L.ask.answer) b.dataset.ok = '1';
          b.onclick = function () { pickAsk(Number(v), b); };
          el.askOpts.appendChild(b);
        });
      }
    }
    if (S.phase === 'done') { el.pSeg.hidden = true; el.pPlace.hidden = true; }
  }
  function ruleText(v) { return v === 'both' ? '两端都种' : (v === 'one' ? '只种一端' : '都不种'); }

  /* ---------- ① 定间隔 ---------- */
  el.btnCalcSeg.onclick = function () {
    if (S.phase !== 'seg') return;
    var L = S.L;
    if (!el.segOpts.children.length) {
      threeOpts(L.segments, [L.segments + 1, L.segments - 1]).forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = v + ' 段';
        if (Number(v) === L.segments) b.dataset.ok = '1';
        b.onclick = function () { answerSeg(Number(v), b); };
        el.segOpts.appendChild(b);
      });
    }
    el.segOpts.hidden = false;
    el.btnCalcSeg.disabled = true;
    say('tip', '算一算', '全长 ÷ 每段长 = 段数');
  };
  function answerSeg(n, btn) {
    var L = S.L;
    if (n === L.segments) {
      btn.classList.add('right');
      S.segDone = true;
      el.segOpts.hidden = true;
      pulse(el.roadbox, 'gotit');
      say('ok', '啪！' + n + ' 段', L.length + ' ÷ ' + L.gap + ' = ' + n);
      setTimeout(function () {
        S.phase = 'place';
        render();
        say('tip', '② 摆树', '先选摆法，再拖树苗');
      }, 700);
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    el.segOpts.querySelectorAll('.opt').forEach(function (b) { if (b.dataset.ok) b.classList.add('right'); });
    say('no', '咦？段数不对', L.length + ' 里面有几个 ' + L.gap + '？');
  }

  /* ---------- ② 摆树 ---------- */
  el.rulebar.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.opt') : null;
    if (!b || S.phase !== 'place') return;
    S.rule = b.dataset.v;
    renderPanels();
  });

  function endBlocked(m) {
    var L = S.L;
    if (m === 0 && (L.blocked || []).indexOf('left') >= 0) return true;
    if (m === L.length && (L.blocked || []).indexOf('right') >= 0) return true;
    return false;
  }
  function ruleAllows(m) {
    var L = S.L;
    if (S.rule === 'both') return true;
    if (S.rule === 'none') return m !== 0 && m !== L.length;
    return true;   // one：由界桩决定哪端
  }
  function placeTree(m) {
    var L = S.L;
    if (S.phase !== 'place') return;
    if (!S.rule) { say('tip', '先选摆法', '三选一：两端都种 / 只种一端 / 都不种'); return; }
    if (S.trees.indexOf(m) >= 0) { removeTree(m); return; }
    if (endBlocked(m)) { say('tip', '这端有界桩', '换另一端种'); return; }
    if (!ruleAllows(m)) { say('tip', '这端空出来', '你选的是「' + ruleText(S.rule) + '」'); return; }
    S.hist.push({ trees: S.trees.slice(), rule: S.rule, phase: S.phase });
    S.trees.push(m);
    S.trees.sort(function (a, b) { return a - b; });
    render();
    pulse(el.roadbox, 'pop');
    say('tip', '已放 ' + S.trees.length + ' 棵', '');
  }
  function removeTree(m) {
    var k = S.trees.indexOf(m);
    if (k < 0) return;
    S.hist.push({ trees: S.trees.slice(), rule: S.rule, phase: S.phase });
    S.trees.splice(k, 1);
    render();
  }

  /* 点刻度点：种 / 拔 */
  el.roadbox.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.slot') : null;
    if (!b) return;
    if (S.phase !== 'place') return;
    var m = b.dataset.m !== undefined ? Number(b.dataset.m) : Number(b.dataset.i);
    if (S.L.kind === 'close') {
      if (S.trees.indexOf(m) >= 0) removeTree(m);
      else {
        S.hist.push({ trees: S.trees.slice(), rule: S.rule, phase: S.phase });
        S.trees.push(m);
        render();
        pulse(el.roadbox, 'pop');
      }
      return;
    }
    placeTree(m);
  });

  /* 从苗圃拖树苗 */
  el.treeSrc.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'place' || S.L.kind === 'close') return;
    e.preventDefault();
    var ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.textContent = '🌳';
    document.body.appendChild(ghost);
    S.drag = { ghost: ghost };
    moveGhost(e.clientX, e.clientY);
    el.treeSrc.setPointerCapture(e.pointerId);
    el.treeSrc.addEventListener('pointermove', onTreeMove);
    el.treeSrc.addEventListener('pointerup', onTreeUp);
    el.treeSrc.addEventListener('pointercancel', onTreeUp);
  });
  function moveGhost(x, y) {
    if (!S.drag || !S.drag.ghost) return;
    S.drag.ghost.style.left = (x - 18) + 'px';
    S.drag.ghost.style.top = (y - 40) + 'px';
  }
  function onTreeMove(e) { moveGhost(e.clientX, e.clientY); }
  function onTreeUp(e) {
    el.treeSrc.removeEventListener('pointermove', onTreeMove);
    el.treeSrc.removeEventListener('pointerup', onTreeUp);
    el.treeSrc.removeEventListener('pointercancel', onTreeUp);
    if (S.drag && S.drag.ghost && S.drag.ghost.parentNode) S.drag.ghost.parentNode.removeChild(S.drag.ghost);
    S.drag = null;
    var target = document.elementFromPoint(e.clientX, e.clientY);
    var slot = target && target.closest ? target.closest('.slot') : null;
    if (!slot) { say('tip', '要站在刻度上', '拖到刻度点再松手'); return; }
    var m = slot.dataset.m !== undefined ? Number(slot.dataset.m) : Number(slot.dataset.i);
    placeTree(m);
  }

  /* ---------- ③ 交卷 ---------- */
  el.btnSubmit.onclick = function () {
    if (S.phase !== 'place') return;
    var L = S.L;
    var want = RULE_OF[L.kind];
    if (want && S.rule !== want) {
      S.errors++; loseStar(2);
      if (want === 'one') say('no', '咦？桥头不能种', '那端立着界桩');
      else if (want === 'none') say('no', '咦？两头都要空出来', '看看界桩');
      else say('no', '咦？两头都要有树', L.segments + ' 段 + 头尾');
      pulse(el.feedback, 'bump');
      return;
    }
    if (S.trees.length !== L.trees) {
      S.errors++; loseStar(2);
      var why = '';
      (L.wrongs || []).forEach(function (w) { if (Number(w[0]) === S.trees.length) why = w[1]; });
      say('no', '咦？' + (S.trees.length < L.trees ? '树少' + (L.trees - S.trees.length) + ' 棵' : '树多' + (S.trees.length - L.trees) + ' 棵'),
        why || '再看看间隔和两头');
      pulse(el.feedback, 'bump');
      return;
    }
    finishLevel(L.trees + ' 棵', L.why);
  };

  function pickAsk(v, btn) {
    var L = S.L;
    if (S.phase !== 'ask') return;
    if (v === L.ask.answer) {
      btn.classList.add('right');
      finishLevel(v + ' 米', L.why);
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    el.askOpts.querySelectorAll('.opt').forEach(function (b) { if (b.dataset.ok) b.classList.add('right'); });
    var why = '';
    (L.wrongs || []).forEach(function (w) { if (Number(w[0]) === v) why = w[1]; });
    say('no', '咦？再想想', why || '先算段数，再乘每段长');
  }

  function finishLevel(ansTxt, whyTxt) {
    var L = S.L;
    S.phase = 'done';
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    render();
    pulse(el.stars, 'pop');
    say('ok', '🎉 ' + ansTxt + '！', whyTxt + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
  }

  /* ---------- 底部按钮 ---------- */
  el.btnUndo.onclick = function () {
    if (!S.hist.length) {
      if (S.phase === 'place' && S.rule) { S.rule = null; renderPanels(); say('tip', '已撤销一步', '摆法也清掉了'); return; }
      say('tip', '没有可撤销的', '还没动过呢');
      return;
    }
    var h = S.hist.pop();
    S.trees = h.trees; S.rule = h.rule;
    render();
    say('tip', '已撤销一步', '');
  };
  el.btnReset.onclick = function () {
    startLevel(S.i);
    say('tip', '已重来本关', '星级也回到三颗星');
  };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && MM.hintByCoin());   /* 花 3 币换提示，不降星 */
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    el.hintText.innerHTML = S.L.hint + '<br><br>原理：' + S.L.why +
      '<br><br><span style="font-size:12px;color:#8b97b6">' + (paid ? '花了 3 币，本关星保住' : '用过提示，本关最多 1 星') + '</span>';
    el.hintLayer.hidden = false;
  };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  };
  el.btnHintOk.onclick = function () { el.hintLayer.hidden = true; };
  el.btnHowOk.onclick = function () { el.howLayer.hidden = true; };
  el.btnHowIt.onclick = function () {
    var L = S.L;
    var segs = L.trees - 1;
    el.howRoad.innerHTML = '<div class="road flat"><div class="bar"></div>' +
      '<div class="ticks">' + ticksHtml(segs, L.gap, '米') + '</div></div>';
    el.howLine.innerHTML = L.trees + ' 棵树站成 ' + segs + ' 段，每段 ' + L.gap + ' 米<br><b>' +
      segs + ' × ' + L.gap + ' = ' + L.length + ' 米</b>';
    el.howLayer.hidden = false;
  };
  el.hintLayer.onclick = function (e) { if (e.target === el.hintLayer) el.hintLayer.hidden = true; };
  el.howLayer.onclick = function (e) { if (e.target === el.howLayer) el.howLayer.hidden = true; };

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
  el.btnAgain.onclick = function () { startLevel(0); };
  el.btnHome.onclick = function () { renderP0(); show('p0'); };
  el.btnClear.onclick = function () {
    if (!S.clearArm) {
      S.clearArm = true; el.btnClear.textContent = '再点一次确认';
      setTimeout(function () { if (S.clearArm) { S.clearArm = false; el.btnClear.textContent = '清除进度'; } }, 4000);
      return;
    }
    S.clearArm = false; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; TRAIN_PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, TRAIN_PASS);
    renderP0();
  };

  /* ---------- P2 ---------- */
  function renderP2() {
    var total = 0;
    el.slipList.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0;
      total += st;
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + L.customer + '</span>' +
        '<span class="ans">' + (L.kind === 'reverse' ? ('全长 ' + L.length + ' 米') : (L.trees + ' 棵')) + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 规划师出师' : '');
  }

  /* ---------- 数据自检（§8.4） ---------- */
  function validate(levels, training) {
    var errs = [];
    function chkTraining(id, d) {
      if (!d || !d.kind) { errs.push(id + ' 缺 kind'); return; }
      if (d.kind === 'reverse') {
        if (Number(d.segments) !== Number(d.trees) - 1) errs.push(id + ' 反求时 段数 ≠ 棵数 − 1');
        if (Number(d.length) !== Number(d.segments) * Number(d.gap)) errs.push(id + ' 反求时 全长 ≠ 段数 × 每段');
      } else {
        if (!(Number(d.gap) > 0) || Number(d.length) % Number(d.gap) !== 0) errs.push(id + ' 全长不能被每段整除');
        if (Number(d.segments) !== Number(d.length) / Number(d.gap)) errs.push(id + ' 段数 ≠ 全长 ÷ 每段');
        if (Number(d.trees) !== TREES_OF(d.kind, Number(d.segments))) errs.push(id + ' 棵数与情况不符');
      }
    }
    if (training && training.cards) {
      if (training.cards.length !== 6) errs.push('训练卡应为 6 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        if (!C.solo) { errs.push(C.id + ' 缺 solo（自己来要换新题）'); return; }
        if (C.kind === 'concept') {
          if (!C.opts || !C.solo.opts) errs.push(C.id + ' 概念卡缺 opts');
          else {
            if (!(C.ok >= 0 && C.ok < C.opts.length) || !(C.solo.ok >= 0 && C.solo.ok < C.solo.opts.length)) errs.push(C.id + ' 概念卡 ok 越界');
            if (C.q === C.solo.q && C.ok === C.solo.ok) errs.push(C.id + ' 概念卡两轮相同');
          }
          return;
        }
        chkTraining(C.id + '/跟做', C);
        chkTraining(C.id + '/自己来', C.solo);
        if (C.length === C.solo.length && C.gap === C.solo.gap) errs.push(C.id + ' 「跟做」与「自己来」是同一道题');
        var a1 = C.kind === 'reverse' ? C.length : C.trees;
        var a2 = C.solo.kind === 'reverse' ? C.solo.length : C.solo.trees;
        if (String(a1) === String(a2)) errs.push(C.id + ' 两轮答案相同（' + a1 + '）');
      });
    }
    levels.forEach(function (L) {
      var id = L.id;
      if (L.kind === 'reverse') {
        if (Number(L.length) !== (Number(L.trees) - 1) * Number(L.gap)) errs.push(id + ' 反求全长不自洽');
        if ((L.slots || []).length) errs.push(id + ' 反向关不应有可种点');
      } else {
        if (Number(L.length) % Number(L.gap) !== 0) errs.push(id + ' 全长不能被每段整除');
        if (Number(L.segments) !== Number(L.length) / Number(L.gap)) errs.push(id + ' 段数 ≠ 全长 ÷ 每段');
        if (Number(L.trees) !== TREES_OF(L.kind, Number(L.segments))) errs.push(id + ' 棵数与情况不符');
        var want = L.kind === 'close' ? L.segments : L.trees;
        if (L.slots.length !== want) errs.push(id + ' 可种点数 ' + L.slots.length + ' ≠ ' + want);
        L.slots.forEach(function (m, k) {
          if (m < 0 || m > L.length) errs.push(id + ' 可种点越界 ' + m);
          if (k && m - L.slots[k - 1] !== L.gap) errs.push(id + ' 可种点间距 ≠ 每段');
        });
        if (L.kind === 'because') errs.push(id + ' kind 非法');
        if (L.kind === 'one') {
          if ((L.blocked || []).length !== 1) errs.push(id + ' 只种一端应有 1 个界桩端');
          else if (L.blocked[0] === 'left' && L.slots.indexOf(0) >= 0) errs.push(id + ' 左端有界桩却仍可种 0 米');
          else if (L.blocked[0] === 'right' && L.slots.indexOf(L.length) >= 0) errs.push(id + ' 右端有界桩却仍可种终点');
        }
        if (L.kind === 'none' && (L.slots.indexOf(0) >= 0 || L.slots.indexOf(L.length) >= 0)) errs.push(id + ' 两端都不种却仍可种端点');
        if (L.kind === 'both' && (L.blocked || []).length) errs.push(id + ' 两端都种不应有界桩端');
        if (L.kind === 'close' && (!L.blocked || L.blocked[0] !== 'loop')) errs.push(id + ' 封闭关应标 loop');
      }
      var ans = L.kind === 'reverse' ? L.length : L.trees;
      if (!L.ask || L.ask.answer !== ans) errs.push(id + ' 答案与 ask.answer 不一致');
      if (!L.wrongs || L.wrongs.length !== 3) errs.push(id + ' wrongs 应为 3 条');
      else {
        var vals = L.wrongs.map(function (w) { return String(w[0]); });
        if (vals.indexOf(String(ans)) >= 0) errs.push(id + ' wrongs 含正确答案');
        if (uniq(vals).length !== 3) errs.push(id + ' wrongs 有重复');
        if (L.kind === 'reverse') {
          if (!L.ask.opts || L.ask.opts.length !== 4) errs.push(id + ' 反向关需 4 个选项');
          else if (L.ask.opts.indexOf(ans) < 0) errs.push(id + ' 选项里没有正确答案');
        }
      }
      if (!L.tag || L.tag.length > 5) errs.push(id + ' tag 应 ≤5 字');
      if (!L.why || !L.hint) errs.push(id + ' 缺 why / hint');
    });
    /* AX-24：正式关不得重复训练题（键 = 全长 ÷ 间隔，含「自己来」） */
    var used = {};
    if (training && training.cards) {
      training.cards.forEach(function (C) {
        [C, C.solo].forEach(function (d) {
          if (!d || d.length === undefined || d.gap === undefined) return;
          used[Number(d.length) + '÷' + Number(d.gap)] = C.id + (d === C ? '/跟做' : '/自己来');
        });
      });
      levels.forEach(function (L) {
        var k = Number(L.length) + '÷' + Number(L.gap);
        if (used[k]) errs.push(L.id + ' 的 ' + L.length + ' 米每 ' + L.gap + ' 米 与训练卡 ' + used[k] + ' 重复（正式关要用新题）');
      });
    }
    if (errs.length && window.console) console.warn('[D1 数据自检]', errs);
    return errs;
  }

  /* ---------- 启动 ---------- */
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');
  window.addEventListener('resize', function () {
    if (S.L && el.p1.classList.contains('on')) render();
  });

  try {
    fetch('../../levels/D1.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training; renderP0(); }
      }
    }).catch(function () { });
  } catch (e) { }

  /* ---------- 验收接口 ---------- */
  window.D1 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel,
    renderP0: renderP0,
    show: show,
    screen: function () {
      return ['p0', 'p1', 'p2', 'pTrain'].filter(function (s) { return $(s) && $(s).classList.contains('on'); })[0];
    },
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: function () { el.tNext.click(); },
    trainExpr: function () {
      var cur = el.tExprCur ? [].map.call(el.tExprCur.querySelectorAll('.curnum,.opnum'), function (x) { return x.textContent; }).join('') : '';
      if (!cur && el.tExprCur) cur = el.tExprCur.textContent;
      return { orig: el.tExprOrig ? el.tExprOrig.textContent : '', cur: cur, chips: el.tTraces ? [].map.call(el.tTraces.children, function (b) { return b.textContent; }) : [] };
    },
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    /* 关卡便捷入口（给验收脚本用，不影响孩子使用） */
    setRuler: setRuler,
    answerSeg: function (n) {
      var btns = [].slice.call(el.segOpts.querySelectorAll('.opt'));
      var b = btns.filter(function (x) { return x.textContent === n + ' 段'; })[0];
      if (b) b.click();
      return !!b;
    },
    setRule: function (v) {
      var b = [].slice.call(el.rulebar.querySelectorAll('.opt')).filter(function (x) { return x.dataset.v === v; })[0];
      if (b) b.click();
      return !!b;
    },
    placeTree: placeTree,
    removeTree: removeTree,
    submit: function () { el.btnSubmit.click(); },
    pickAsk: function (v) {
      var b = [].slice.call(el.askOpts.querySelectorAll('.opt')).filter(function (x) { return x.textContent === String(v); })[0];
      if (b) b.click();
      return !!b;
    },
    hint: function () { el.btnHint.click(); },
    next: function () { el.btnNext.click(); },
    DONE: function () { return DONE.slice(); },
    STARS: function () { return JSON.parse(JSON.stringify(STARS)); }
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
