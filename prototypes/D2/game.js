/* =========================================================
   D2 天平找次品 · 逻辑
   三步：① 分堆（拖硬币到左右盘 / 台面）→ ② 称一称 → ③ 收走好的、继续，点出次品
   通用项按 docs/07 v1.6：P0 / 训练 6 卡 + 四件套 / 门槛 / 三星 / 进度键 / FALLBACK / validate()
   file:// 双击用内置兜底数据；http 打开优先读 ../../levels/D2.json
   设计文档：docs/games/D2-find-the-defective.md
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 兜底数据（与 levels/D2.json 逐字一致） ---------- */
  var FALLBACK = {
    "version": 1,
    "game": "D2",
    "title": "天平找次品",
    "subtitle": "叮当铸币厂",
    "rule": "每称一次，把候选尽量平均分成三份；分得越匀，称得越少。",
    "training": {
      "intro": "学一学：6 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "read",
          "pill": "哪边轻在哪边",
          "title": "读天平",
          "given": "左盘 3 枚，右盘 3 枚",
          "chain": "左边轻",
          "badge": "左轻",
          "traces": [],
          "questions": [
            {
              "q": "左边轻，次品在哪？",
              "opts": [
                "左边那堆",
                "右边那堆",
                "没上秤那堆"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "左右各 3 枚，一样重",
            "chain": "一样重",
            "badge": "平衡",
            "traces": [],
            "questions": [
              {
                "q": "两边一样重，次品在哪？",
                "opts": [
                  "左边那堆",
                  "右边那堆",
                  "没上秤那堆"
                ],
                "ok": 2
              }
            ]
          }
        },
        {
          "id": "T2",
          "kind": "count",
          "pill": "分三份，别对半",
          "title": "5 枚怎么分",
          "given": "5 枚硬币，1 枚偏轻",
          "chain": "5 → 2 → 1",
          "badge": "3 份",
          "traces": [
            "2 ⚖ 2"
          ],
          "questions": [
            {
              "q": "最少称几次？",
              "opts": [
                "2 次",
                "3 次",
                "4 次"
              ],
              "ok": 0
            },
            {
              "q": "第一次怎么分？",
              "opts": [
                "2 / 2 / 1",
                "1 / 1 / 3",
                "2 / 3 / 0"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "3 枚硬币，1 枚偏轻",
            "chain": "3 → 1",
            "badge": "3 份",
            "traces": [
              "1 ⚖ 1"
            ],
            "questions": [
              {
                "q": "最少称几次？",
                "opts": [
                  "1 次",
                  "2 次",
                  "3 次"
                ],
                "ok": 0
              },
              {
                "q": "第一次怎么分？",
                "opts": [
                  "1 / 1 / 1",
                  "2 / 1 / 0",
                  "1 / 2 / 0"
                ],
                "ok": 0
              }
            ],
            "coins": 3,
            "best": 1
          },
          "coins": 5,
          "best": 2
        },
        {
          "id": "T3",
          "kind": "count",
          "pill": "三份一样多",
          "title": "9 枚怎么分",
          "given": "9 枚硬币，1 枚偏轻",
          "chain": "9 → 3 → 1",
          "badge": "3 份",
          "traces": [
            "3 ⚖ 3"
          ],
          "questions": [
            {
              "q": "最少称几次？",
              "opts": [
                "2 次",
                "3 次",
                "4 次"
              ],
              "ok": 0
            },
            {
              "q": "第一次怎么分？",
              "opts": [
                "3 / 3 / 3",
                "4 / 4 / 1",
                "2 / 2 / 5"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "10 枚硬币，1 枚偏轻",
            "chain": "10 → 4 → 2 → 1",
            "badge": "3 份",
            "traces": [
              "4 ⚖ 3"
            ],
            "questions": [
              {
                "q": "最少称几次？",
                "opts": [
                  "3 次",
                  "2 次",
                  "4 次"
                ],
                "ok": 0
              }
            ],
            "coins": 10,
            "best": 3
          },
          "coins": 9,
          "best": 2
        },
        {
          "id": "T4",
          "kind": "count",
          "pill": "平了在台面",
          "title": "为什么分 3 份",
          "given": "分 4 / 4 / 1，秤上平了",
          "chain": "4 枚 → 还要 2 次",
          "badge": "+2",
          "traces": [],
          "questions": [
            {
              "q": "平了以后，4 枚还要几次？",
              "opts": [
                "2 次",
                "1 次",
                "3 次"
              ],
              "ok": 0
            },
            {
              "q": "总共几次？",
              "opts": [
                "3 次",
                "2 次",
                "4 次"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "分 3 / 3 / 3，秤上平了",
            "chain": "3 枚 → 还要 1 次",
            "badge": "+1",
            "traces": [],
            "questions": [
              {
                "q": "平了以后，3 枚还要几次？",
                "opts": [
                  "1 次",
                  "2 次",
                  "3 次"
                ],
                "ok": 0
              },
              {
                "q": "总共几次？",
                "opts": [
                  "2 次",
                  "3 次",
                  "4 次"
                ],
                "ok": 0
              }
            ],
            "coins": 3,
            "best": 1
          },
          "coins": 4,
          "best": 2
        },
        {
          "id": "T5",
          "kind": "split",
          "pill": "三份三份地分",
          "title": "第一次怎么分",
          "given": "27 枚硬币，1 枚偏轻",
          "chain": "27 → 9 / 9 / 9",
          "badge": "3 份",
          "traces": [
            "9 ⚖ 9"
          ],
          "questions": [
            {
              "q": "第一次怎么分最省？",
              "opts": [
                "9 / 9 / 9",
                "13 / 13 / 1",
                "对半 13 / 14"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "18 枚硬币，1 枚偏轻",
            "chain": "18 → 6 / 6 / 6",
            "badge": "3 份",
            "traces": [
              "6 ⚖ 6"
            ],
            "questions": [
              {
                "q": "第一次怎么分最省？",
                "opts": [
                  "6 / 6 / 6",
                  "9 / 9 / 0",
                  "对半 9 / 9"
                ],
                "ok": 0
              }
            ],
            "coins": 18,
            "best": 3
          },
          "coins": 27,
          "best": 3
        },
        {
          "id": "T6",
          "kind": "power",
          "pill": "几次乘几个 3",
          "title": "称几次能测多少",
          "given": "称 1 次最多能测几枚？",
          "chain": "3¹ = 3 枚",
          "badge": "3ⁿ",
          "traces": [],
          "questions": [
            {
              "q": "称 1 次最多几枚？",
              "opts": [
                "3 枚",
                "9 枚",
                "1 枚"
              ],
              "ok": 0
            }
          ],
          "solo": {
            "given": "称 4 次最多能测几枚？",
            "chain": "3⁴ = 81 枚",
            "badge": "3ⁿ",
            "traces": [],
            "questions": [
              {
                "q": "称 4 次最多几枚？",
                "opts": [
                  "81 枚",
                  "12 枚",
                  "27 枚"
                ],
                "ok": 0
              }
            ],
            "times": 4,
            "max": 81
          },
          "times": 1,
          "max": 3
        }
      ]
    },
    "levels": [
      {
        "id": "D2-1",
        "kind": "find",
        "pill": "先分三份",
        "customer": "玩具车间 · 阿镁",
        "item": "5 枚玩具币",
        "order": "5 枚玩具币里有 1 枚偏轻，帮我挑出来。",
        "coins": 5,
        "light": 3,
        "best": 2,
        "tag": "5 枚",
        "why": "2 段 + 1 枚，2 次就够",
        "hint": "先分三份；2 ⚖ 2 平了就是台面那一枚",
        "wrongs": [
          [
            3,
            "4 枚一堆，平了还要再称 2 次"
          ],
          [
            4,
            "对半只能排除一半"
          ],
          [
            5,
            "一枚一枚试太慢"
          ]
        ]
      },
      {
        "id": "D2-2",
        "kind": "find",
        "pill": "三份一样多",
        "customer": "厂长 · 重点订单",
        "item": "9 枚订单币",
        "order": "9 枚！这次是重点订单，分法你自己定。",
        "coins": 9,
        "light": 7,
        "best": 2,
        "tag": "9 枚",
        "why": "3 份一样多，2 次就够",
        "hint": "3 ⚖ 3，剩下的 3 枚再 1 ⚖ 1",
        "wrongs": [
          [
            3,
            "4 枚一堆，平了还要再称 2 次"
          ],
          [
            4,
            "5 枚那堆太大"
          ],
          [
            5,
            "一枚一枚试太慢"
          ]
        ]
      },
      {
        "id": "D2-3",
        "kind": "find",
        "pill": "三份尽量接近",
        "customer": "会计 · 零钱盒",
        "item": "8 枚零钱",
        "order": "8 枚 —— 不是整 3 份呀，你说怎么分最省事？",
        "coins": 8,
        "light": 2,
        "best": 2,
        "tag": "8 枚",
        "why": "3 / 3 / 2，三份尽量接近",
        "hint": "不能均分就让三份尽量接近",
        "wrongs": [
          [
            3,
            "4 枚一堆要再称 2 次"
          ],
          [
            4,
            "两半只能排除一半"
          ],
          [
            5,
            "一枚一枚试太慢"
          ]
        ]
      },
      {
        "id": "D2-4",
        "kind": "find",
        "pill": "一次缩到三份",
        "customer": "厂长 · 整箱",
        "item": "27 枚整箱",
        "order": "一整箱 27 枚！厂长问你能不能在 3 次之内搞定。",
        "coins": 27,
        "light": 20,
        "best": 3,
        "tag": "27 枚",
        "why": "每称一次缩到三分之一，3 次",
        "hint": "27 → 9 → 3 → 1",
        "wrongs": [
          [
            4,
            "13 枚一堆太大"
          ],
          [
            5,
            "对半只能排除一半"
          ],
          [
            6,
            "一枚一枚试太慢"
          ]
        ]
      },
      {
        "id": "D2-5",
        "kind": "reverse",
        "pill": "几次乘几个 3",
        "customer": "厂长 · 考考你",
        "item": "反推上限",
        "order": "只许你称 4 次 —— 最多能从多少枚里找出那枚偏轻的？",
        "coins": 0,
        "light": 0,
        "best": 4,
        "tag": "反推",
        "why": "3 × 3 × 3 × 3 = 81 枚",
        "hint": "1 次 3 枚、2 次 9 枚、3 次 27 枚，再乘一次 3",
        "ask": {
          "q": "称 4 次最多能从几枚里找出？",
          "opts": [
            81,
            12,
            27,
            243
          ],
          "answer": 81
        },
        "wrongs": [
          [
            12,
            "是乘不是加：4 × 3 不对"
          ],
          [
            27,
            "少乘一次 3"
          ],
          [
            243,
            "多乘一次 3"
          ]
        ]
      }
    ]
  };

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ---------- 存储（AX-15） ---------- */
  var K_DONE = 'd2.done', K_STARS = 'd2.stars', K_TRAIN = 'd2.train';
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
  function pulse(node, cls) {
    if (!node) return;
    node.classList.remove(cls || 'pop');
    void node.offsetWidth;
    node.classList.add(cls || 'pop');
    setTimeout(function () { node.classList.remove(cls || 'pop'); }, 520);
  }
  function ceilLog3(n) { var k = 0, v = 1; while (v < n) { v *= 3; k++; } return k; }
  var NAMES = { 'D2-1': '5 枚', 'D2-2': '9 枚', 'D2-3': '8 枚', 'D2-4': '27 枚', 'D2-5': '反推' };
  var ICONS = { 'D2-1': '🪙', 'D2-2': '🪙', 'D2-3': '🪙', 'D2-4': '📦', 'D2-5': '🏅' };

  /* ---------- DOM ---------- */
  var el = {};
  function bindEl() {
    el = {
      p0: $('p0'), p1: $('p1'), p2: $('p2'), pTrain: $('pTrain'),
      btnTrain: $('btnTrain'), btnStart: $('btnStart'), npcLine: $('npcLine'),
      lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
      trainBack: $('trainBack'), tPill: $('tPill'), tStagePill: $('tStagePill'),
      tSteps: $('tSteps'), tTitle: $('tTitle'),
      tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'), tBody: $('tBody'),
      tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'),
      btnBack: $('btnBack'), lvPill: $('lvPill'), lvLamp: $('lvLamp'), tagPill: $('tagPill'), stars: $('stars'),
      order: $('order'), stepbar: $('stepbar'), stage: $('stage'),
      balance: $('balance'), beam: $('beam'), panL: $('panL'), panR: $('panR'),
      numL: $('numL'), numR: $('numR'), verdict: $('verdict'), stageTip: $('stageTip'),
      tray: $('tray'), trayCount: $('trayCount'),
      pAct: $('pAct'), btnWeigh: $('btnWeigh'), btnCollect: $('btnCollect'), actNote: $('actNote'),
      pAsk: $('pAsk'), askQ: $('askQ'), askOpts: $('askOpts'), btnHowIt: $('btnHowIt'),
      records: $('records'), feedback: $('feedback'),
      btnUndo: $('btnUndo'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext'),
      p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'),
      btnAgain: $('btnAgain'), btnHome: $('btnHome'),
      hintLayer: $('hintLayer'), hintText: $('hintText'), btnHintOk: $('btnHintOk'),
      howLayer: $('howLayer'), howLine: $('howLine'), btnHowOk: $('btnHowOk')
    };
  }

  /* ---------- 状态 ---------- */
  var S = {
    i: 0, L: null,
    where: {},           // 1..coins → 'tray' | 'L' | 'R' | 'good'
    weighs: [],          // [{l, r, res}]  res: 'L' | 'R' | 'tie'
    phase: 'split',      // split | weighed | ask | done
    stars: 3, hintUsed: false, errors: 0,
    hist: [], drag: null, clearArm: false,
    train: null
  };

  bindEl();          /* 后面要在 module 顶层挂事件，先绑定 DOM */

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
      : (all ? '五张单都交完了，厉害！<br><b>再来一轮练速度？</b>'
        : (done > 0 ? '上次做到第 ' + (next + 1) + ' 张。<br><b>接着来吧。</b>'
          : '今天你来当质检员。<br><b>分得越匀，称得越少。</b>'));

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var ok = DONE.indexOf(L.id) >= 0;
      var unlocked = allT && isUnlocked(i);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (ok ? ' done' : '') + (unlocked ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (i + 1) + ' 关</span>' +
        '<span class="ico">' + (ok ? '✅' : (unlocked ? ICONS[L.id] : '🔒')) + '</span>' +
        '<span class="nm">' + (NAMES[L.id] || L.tag) + '</span>';
      b.onclick = function () {
        if (!allT) { openTrain(firstUnfinishedCard()); return; }
        if (!unlocked) { el.npcLine.innerHTML = '先过第 ' + i + ' 关，这张单才轮到你。'; return; }
        startLevel(i);
      };
      el.lvgrid.appendChild(b);
    });
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练（AX-02~07/20 + 四件套） ================= */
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
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;   /* AX-20 */
    return (d.questions || []).map(function (q) {
      return { q: q.q, opts: q.opts.slice(), ok: String(q.opts[q.ok]), tip: d.chain + '（' + d.badge + '）' };
    });
  }
  /* 四件套：原题 → 缩小链 + 徽章 → 痕迹 */
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var st = S.train.stage;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    var done = !!(S.train.cardDone || S.train.stageDone);
    el.tExprOrig.textContent = (S.train.stage === 'solo' ? '换一题：' : '原题：') + d.given;
    el.tExprCur.innerHTML = '';
    el.tTraces.innerHTML = '';
    if (st === 'see') return;
    var row = document.createElement('span');
    row.className = 'currow';
    row.appendChild(numWrap(d.chain));
    row.appendChild(badgeSpan(d.badge, done));
    el.tExprCur.appendChild(row);
    (d.traces || []).forEach(function (t) { el.tTraces.appendChild(chip(t)); });
  }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  function openTrain(idx) {
    S.train = {
      i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)),
      card: null, stage: 'see', step: 0, steps: [], cardDone: false, stageDone: false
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
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.pill || c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';
    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      var d = (st === 'solo' && c.solo) ? c.solo : c;
      [d.given, d.chain].forEach(function (line) {
        if (line) { var li = document.createElement('li'); li.textContent = line; ul.appendChild(li); }
      });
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
      S.train.cardDone = true;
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
    S.where = {};
    for (var k = 1; k <= (S.L.coins || 0); k++) S.where[k] = 'tray';
    S.weighs = [];
    S.phase = S.L.kind === 'reverse' ? 'ask' : 'split';
    S.stars = 3; S.hintUsed = false; S.errors = 0;
    S.hist = []; S.drag = null;
    el.askOpts.innerHTML = '';
    clearSay();
    show('p1');
    render();
  }

  function coinsWhere(w) {
    var out = [];
    Object.keys(S.where).forEach(function (k) { if (S.where[k] === w) out.push(Number(k)); });
    return out.sort(function (a, b) { return a - b; });
  }
  function candidates() { return Object.keys(S.where).filter(function (k) { return S.where[k] !== 'good'; }).map(Number); }
  function canWeigh() {
    var L = coinsWhere('L').length, R = coinsWhere('R').length;
    return L >= 1 && L === R;
  }

  function render() {
    var L = S.L;
    if (!L) return;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.tagPill.textContent = L.tag || '';
    if (el.lvLamp) el.lvLamp.textContent = L.pill || L.tag || '';
    renderStars();
    el.order.innerHTML =
      '<div><span class="who">' + L.customer + '</span> · <span class="item">' + L.item + '</span></div>' +
      '<div class="ask">' + L.order + '</div>';

    var cur = S.phase === 'weighed' ? 'weigh' : (S.phase === 'done' || S.phase === 'ask' ? 'claim' : 'split');
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === cur && S.phase !== 'done');
      d.classList.toggle('done', S.phase === 'done' || (cur === 'weigh' && k === 'split') || (cur === 'claim' && k !== 'claim'));
      d.hidden = S.phase === 'done' && k !== 'claim';
    });

    el.pAct.hidden = S.phase === 'ask' || S.phase === 'done';
    el.pAsk.hidden = S.phase !== 'ask';

    if (S.phase === 'ask') {
      el.askQ.textContent = L.ask.q;
      if (!el.askOpts.children.length) {
        L.ask.opts.slice().forEach(function (v) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt';
          b.textContent = String(v);
          if (Number(v) === L.ask.answer) b.dataset.ok = '1';
          b.onclick = function () { pickAsk(Number(v), b); };
          el.askOpts.appendChild(b);
        });
      }
      el.btnHowIt.hidden = false;
      el.btnNext.hidden = S.phase !== 'done';
      return;
    }
    if (L.kind === 'reverse') { el.btnNext.hidden = S.phase !== 'done'; return; }

    renderBalance();
    renderTray();
    renderRecords();

    el.btnWeigh.disabled = !(S.phase === 'split' && canWeigh());
    el.btnWeigh.hidden = S.phase === 'weighed';
    el.btnCollect.hidden = S.phase !== 'weighed';
    var cand = candidates().length;
    el.actNote.textContent = S.phase === 'weighed'
      ? '点「把好的收走」，再接着分'
      : (cand <= 1 ? '只剩 1 枚了 —— 点它' : ('还可能：' + cand + ' 枚 · 两边要一样多'));
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看报告 →';
  }

  function renderBalance() {
    var left = coinsWhere('L'), right = coinsWhere('R');
    el.panL.innerHTML = '';
    left.forEach(function (i) { el.panL.appendChild(coinEl(i)); });
    var nl = document.createElement('span');
    nl.className = 'pannum';
    nl.textContent = left.length ? left.length + ' 枚' : '空';
    el.panL.appendChild(nl);
    el.panR.innerHTML = '';
    right.forEach(function (i) { el.panR.appendChild(coinEl(i)); });
    var nr = document.createElement('span');
    nr.className = 'pannum';
    nr.textContent = right.length ? right.length + ' 枚' : '空';
    el.panR.appendChild(nr);
    el.numL.textContent = left.length;
    el.numR.textContent = right.length;

    el.balance.classList.remove('tiltL', 'tiltR');
    el.beam.classList.remove('tiltL', 'tiltR');
    el.verdict.className = 'verdict';
    if (S.phase !== 'weighed') {
      el.verdict.textContent = '';
      return;
    }
    var res = S.weighs[S.weighs.length - 1].res;
    if (res === 'L') { el.balance.classList.add('tiltL'); el.beam.classList.add('tiltL'); el.verdict.textContent = '左边轻'; el.verdict.className = 'verdict lite'; }
    else if (res === 'R') { el.balance.classList.add('tiltR'); el.beam.classList.add('tiltR'); el.verdict.textContent = '右边轻'; el.verdict.className = 'verdict lite'; }
    else { el.verdict.textContent = '一样重'; el.verdict.className = 'verdict same'; }
  }

  function coinEl(i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'coin';
    b.dataset.i = String(i);
    b.textContent = String(i);
    return b;
  }
  function renderTray() {
    var tray = coinsWhere('tray');
    el.tray.innerHTML = '';
    tray.forEach(function (i) { el.tray.appendChild(coinEl(i)); });
    var good = coinsWhere('good').length;
    el.trayCount.textContent = '台面 ' + tray.length + ' 枚' + (good ? ' · 已排除 ' + good + ' 枚' : '');
    el.stageTip.textContent = good ? '已排除的硬币不再上秤' : '把硬币拖到左盘 / 右盘，剩下的留在台面';
  }
  function renderRecords() {
    el.records.innerHTML = '';
    S.weighs.forEach(function (w, k) {
      var d = document.createElement('span');
      d.className = 'rec';
      d.textContent = '①②③④⑤⑥⑦⑧⑨⑩'[k] + ' ' + w.l + ' ⚖ ' + w.r + ' → ' +
        (w.res === 'L' ? '左轻' : (w.res === 'R' ? '右轻' : '一样重'));
      el.records.appendChild(d);
    });
  }

  /* ---------- 放硬币 ---------- */
  function snapshot() {
    S.hist.push({ where: JSON.parse(JSON.stringify(S.where)), weighs: JSON.parse(JSON.stringify(S.weighs)), phase: S.phase });
    if (S.hist.length > 40) S.hist.shift();
  }
  function place(i, target) {
    var L = S.L;
    if (!L || L.kind === 'reverse') return false;
    if (S.phase === 'weighed' || S.phase === 'done') { say('tip', '先收走好的', '称完了才能再动硬币'); return false; }
    if (!(i >= 1 && i <= L.coins)) return false;
    if (S.where[i] === 'good') { say('tip', '这枚是好的', '别再上秤啦'); return false; }
    if (S.where[i] === target) return false;
    snapshot();
    S.where[i] = target;
    clearSay();
    render();
    return true;
  }

  /* ---------- 称一称 ---------- */
  el.btnWeigh.onclick = function () { weigh(); };
  function weigh() {
    var L = S.L;
    if (!L || S.phase !== 'split') return;
    var left = coinsWhere('L'), right = coinsWhere('R');
    if (!left.length && !right.length) { say('tip', '托盘不能空', '两边各放几枚'); return; }
    if (left.length !== right.length) { say('tip', '两边要一样多', '天平才肯称'); return; }
    snapshot();
    var light = L.light;
    var res = 'tie';
    if (left.indexOf(light) >= 0) res = 'L';
    else if (right.indexOf(light) >= 0) res = 'R';
    S.weighs.push({ l: left.length, r: right.length, res: res });
    S.phase = 'weighed';
    render();
    pulse(el.balance, 'gotit');
    if (res === 'L') say('ok', '叮！左边轻', '次品在左边那堆');
    else if (res === 'R') say('ok', '叮！右边轻', '次品在右边那堆');
    else say('ok', '叮！一样重', '次品在台面上');
  }

  /* ---------- 收走好的 ---------- */
  el.btnCollect.onclick = function () { collect(); };
  function collect() {
    var L = S.L;
    if (!L || S.phase !== 'weighed') return;
    var w = S.weighs[S.weighs.length - 1];
    var left = coinsWhere('L'), right = coinsWhere('R'), tray = coinsWhere('tray');
    snapshot();
    var good = [];
    if (w.res === 'L') good = right.concat(tray);
    else if (w.res === 'R') good = left.concat(tray);
    else good = left.concat(right);
    good.forEach(function (i) { S.where[i] = 'good'; });
    /* 没被排除的硬币回台面 */
    Object.keys(S.where).forEach(function (k) { if (S.where[k] === 'L' || S.where[k] === 'R') S.where[k] = 'tray'; });
    S.phase = 'split';
    render();
    say('tip', '收走 ' + good.length + ' 枚好的', '还可能：' + candidates().length + ' 枚');
    if (candidates().length === 1) {
      say('ok', '只剩 1 枚', '点它就能交单');
    }
  }

  /* ---------- 点硬币 = 认领次品 ---------- */
  function claim(i) {
    var L = S.L;
    if (!L || L.kind === 'reverse') return;
    if (S.phase === 'done') return;
    if (S.where[i] === 'good') { say('tip', '这枚是好的', '回看看记录'); return; }
    if (Number(i) === Number(L.light)) {
      win();
      return;
    }
    S.errors++; loseStar(2);
    say('no', '咦？这枚是好的', '回看看记录：次品在' + (S.weighs.length ? '上一次的结论里' : '你还没称呢'));
    pulse(el.feedback, 'bump');
  }

  function win() {
    var L = S.L;
    S.phase = 'done';
    var n = S.weighs.length;
    S.stars = S.hintUsed ? 1 : (n <= L.best ? 3 : 2);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    render();
    pulse(el.stars, 'pop');
    if (n <= L.best) {
      say('ok', '🎉 找到了！' + n + ' 次', '最快就是 ' + L.best + ' 次<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
    } else {
      say('ok', '🎉 找到了！' + n + ' 次', '最快 ' + L.best + ' 次，再试试？<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
    }
    var why = '';
    (L.wrongs || []).forEach(function (w) { if (Number(w[0]) === n) why = w[1]; });
    if (why && n > L.best) say('ok', '🎉 找到了！' + n + ' 次', '最快 ' + L.best + ' 次：' + why + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>');
  }

  /* ---------- 反推关 ---------- */
  function pickAsk(v, btn) {
    var L = S.L;
    if (S.phase !== 'ask') return;
    if (Number(v) === Number(L.ask.answer)) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      var isNewA = DONE.indexOf(L.id) < 0;
      if (isNewA) DONE.push(L.id);
      STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
      sset(K_DONE, DONE); sset(K_STARS, STARS);
      render();
      pulse(el.stars, 'pop');
      say('ok', '🎉 ' + v + ' 枚！', '3 × 3 × 3 × 3 = 81<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (isNewA ? '<br>🏅 +1 币' : ''));
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    el.askOpts.querySelectorAll('.opt').forEach(function (b) { if (b.dataset.ok) b.classList.add('right'); });
    var why = '';
    (L.wrongs || []).forEach(function (w) { if (Number(w[0]) === v) why = w[1]; });
    say('no', '咦？再想想', why || '每次都乘 3');
  }

  /* ---------- 拖拽硬币 ---------- */
  document.addEventListener('pointerdown', function (e) {
    var c = e.target.closest ? e.target.closest('.coin') : null;
    if (!c || S.phase === 'weighed' || S.phase === 'done' || S.phase === 'ask') return;
    if (!S.L || S.L.kind === 'reverse') return;
    if (S.where[Number(c.dataset.i)] === 'good') return;
    e.preventDefault();
    var ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.textContent = c.dataset.i;
    document.body.appendChild(ghost);
    moveGhost(e.clientX, e.clientY);
    S.drag = { i: Number(c.dataset.i), ghost: ghost, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    try { c.setPointerCapture(e.pointerId); } catch (err) { }
  });
  function moveGhost(x, y) {
    if (!S.drag || !S.drag.ghost) return;
    S.drag.ghost.style.left = (x - 18) + 'px';
    S.drag.ghost.style.top = (y - 18) + 'px';
  }
  document.addEventListener('pointermove', function (e) {
    if (!S.drag) return;
    if (Math.abs(e.clientX - S.drag.x0) + Math.abs(e.clientY - S.drag.y0) > 8) S.drag.moved = true;
    moveGhost(e.clientX, e.clientY);
  });
  document.addEventListener('pointerup', function (e) {
    if (!S.drag) return;
    var d = S.drag;
    S.drag = null;
    if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    if (!d.moved) { claim(d.i); return; }
    var target = document.elementFromPoint(e.clientX, e.clientY);
    var slot = target && target.closest ? target.closest('[data-where]') : null;
    if (!slot) { say('tip', '放到盘里或台面', ''); return; }
    place(d.i, slot.dataset.where);
  });
  document.addEventListener('pointercancel', function () {
    if (!S.drag) return;
    if (S.drag.ghost && S.drag.ghost.parentNode) S.drag.ghost.parentNode.removeChild(S.drag.ghost);
    S.drag = null;
  });

  /* ---------- 底部按钮 ---------- */
  el.btnUndo.onclick = function () {
    if (!S.hist.length) { say('tip', '没有可撤销的', '还没动过呢'); return; }
    var h = S.hist.pop();
    S.where = h.where; S.weighs = h.weighs; S.phase = h.phase;
    clearSay();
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
  el.btnHintOk.onclick = function () { el.hintLayer.hidden = true; };
  el.btnHowOk.onclick = function () { el.howLayer.hidden = true; };
  el.btnHowIt.onclick = function () { el.howLayer.hidden = false; };
  el.hintLayer.onclick = function (e) { if (e.target === el.hintLayer) el.hintLayer.hidden = true; };
  el.howLayer.onclick = function (e) { if (e.target === el.howLayer) el.howLayer.hidden = true; };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  };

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
  function flashClearBtn() {
    el.btnClear.textContent = '已清空 ✓';
    setTimeout(function () { el.btnClear.textContent = '清除进度'; }, 1600);
  }
  el.btnClear.onclick = function () {
    if (!S.clearArm) {
      S.clearArm = true; el.btnClear.textContent = '再点一次确认';
      setTimeout(function () { if (S.clearArm) { S.clearArm = false; el.btnClear.textContent = '清除进度'; } }, 4000);
      return;
    }
    S.clearArm = false;
    DONE = []; STARS = {}; TRAIN_PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, TRAIN_PASS);
    renderP0();
    flashClearBtn();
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
      var ans = L.kind === 'reverse' ? '81 枚' : (L.best + ' 次最快');
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + L.customer + '</span>' +
        '<span class="ans">' + ans + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 一级质检员' : '');
  }

  /* ---------- 数据自检（§8.4） ---------- */
  function validate(levels, training) {
    var errs = [];
    function chkCard(id, d) {
      if (!d) { errs.push(id + ' 缺数据'); return; }
      if (d.coins !== undefined && Number(d.best) !== ceilLog3(Number(d.coins))) {
        errs.push(id + ' best ' + d.best + ' ≠ ⌈log₃ ' + d.coins + '⌉ = ' + ceilLog3(Number(d.coins)));
      }
      if (d.times !== undefined && Number(d.max) !== Math.pow(3, Number(d.times))) {
        errs.push(id + ' max ' + d.max + ' ≠ 3^' + d.times);
      }
      if (!Array.isArray(d.traces)) errs.push(id + ' traces 应为数组');
      if (!d.given || !d.chain || !d.badge) errs.push(id + ' 缺 given / chain / badge');
      (d.questions || []).forEach(function (q, k) {
        if (!q.opts || q.opts.length < 3 || q.opts.length > 4) errs.push(id + ' 第' + (k + 1) + '问 opts 应为 3~4 个');
        else if (!(q.ok >= 0 && q.ok < q.opts.length)) errs.push(id + ' 第' + (k + 1) + '问 ok 越界');
      });
    }
    if (training && training.cards) {
      if (training.cards.length !== 6) errs.push('训练卡应为 6 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        if (!C.solo) { errs.push(C.id + ' 缺 solo（自己来要换新题）'); return; }
        if (!C.pill) errs.push(C.id + ' 缺黄灯文字 pill');
        else if (String(C.pill).replace(/\s+/g, '').length > 10) errs.push(C.id + ' 黄灯文字超过 10 字：' + C.pill);
        chkCard(C.id + '/跟做', C);
        chkCard(C.id + '/自己来', C.solo);
        var key = function (d) { return (d.questions || []).map(function (q) { return q.q + '|' + q.opts[q.ok]; }).join('//'); };
        if (key(C) === key(C.solo)) errs.push(C.id + ' 「跟做」与「自己来」题目与答案全同');
      });
    }
    levels.forEach(function (L) {
      if (!L.pill) errs.push(L.id + ' 缺黄灯文字 pill');
      else if (String(L.pill).replace(/\s+/g, '').length > 10) errs.push(L.id + ' 黄灯文字超过 10 字：' + L.pill);
      if (L.kind !== 'find' && L.kind !== 'reverse') errs.push(L.id + ' kind 非法：' + L.kind);
      if (L.kind === 'find') {
        if (!(Number(L.coins) >= 3)) errs.push(L.id + ' coins 应 ≥3');
        if (!(Number(L.light) >= 1 && Number(L.light) <= Number(L.coins))) errs.push(L.id + ' light 越界');
        if (Number(L.best) !== ceilLog3(Number(L.coins))) errs.push(L.id + ' best 与 ⌈log₃ coins⌉ 不符');
      } else {
        if (Number(L.ask.answer) !== Math.pow(3, Number(L.best))) errs.push(L.id + ' 反推答案 ≠ 3^best');
        if (!L.ask.opts || L.ask.opts.length !== 4) errs.push(L.id + ' 反推关需 4 个选项');
        else if (L.ask.opts.indexOf(L.ask.answer) < 0) errs.push(L.id + ' 选项里没有正确答案');
      }
      if (!L.tag || L.tag.length > 5) errs.push(L.id + ' tag 应 ≤5 字');
      if (!L.hint || !L.why) errs.push(L.id + ' 缺 hint / why');
      if (!L.wrongs || L.wrongs.length !== 3) errs.push(L.id + ' wrongs 应为 3 条');
      else {
        var vals = L.wrongs.map(function (w) { return String(w[0]); });
        var right = String(L.kind === 'reverse' ? L.ask.answer : L.best);
        if (vals.indexOf(right) >= 0) errs.push(L.id + ' wrongs 含正确值');
        if (uniq(vals).length !== 3) errs.push(L.id + ' wrongs 有重复');
      }
    });
    if (errs.length && window.console) console.warn('[D2 数据自检]', errs);
    return errs;
  }

  /* ---------- 启动 ---------- */
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');

  try {
    fetch('../../levels/D2.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training; renderP0(); }
      }
    }).catch(function () { });
  } catch (e) { }

  /* ---------- 验收接口 ---------- */
  window.D2 = {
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
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    trainExpr: function () {
      var cur = el.tExprCur ? [].map.call(el.tExprCur.querySelectorAll('.curnum,.opnum'), function (x) { return x.textContent; }).join('') : '';
      if (!cur && el.tExprCur) cur = el.tExprCur.textContent;
      return {
        orig: el.tExprOrig ? el.tExprOrig.textContent : '',
        cur: cur,
        chips: el.tTraces ? [].map.call(el.tTraces.children, function (b) { return b.textContent; }) : []
      };
    },
    /* 关卡便捷入口（给验收脚本用） */
    place: place,
    weigh: function () { weigh(); },
    collect: function () { collect(); },
    claim: function (i) { claim(i); },
    pickAsk: function (v) {
      var b = [].slice.call(el.askOpts.querySelectorAll('.opt')).filter(function (x) { return x.textContent === String(v); })[0];
      if (b) b.click();
      return !!b;
    },
    coins: function (w) { return coinsWhere(w); },
    candidates: function () { return candidates(); },
    records: function () { return S.weighs.map(function (w) { return w.l + '⚖' + w.r + '→' + w.res; }); },
    verdict: function () { return el.verdict.textContent; },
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
