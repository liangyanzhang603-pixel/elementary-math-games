/* =========================================================
   A9 拆符号 · 拆包台
   通用项按 docs/07-game-architecture.md v1.21：
   P0 / 训练 6 卡 / 门槛 / 三星 / 黄灯 / 四件套 / 币 / 提示 / FALLBACK / validate()
   ========================================================= */
(function () {
  'use strict';

  var FALLBACK = {
  "version": 1,
  "game": "A9",
  "title": "拆符号",
  "subtitle": "拆包台",
  "rule": "括号前是 ＋ 照抄；是 − 全反；是 × 每件都乘。",
  "training": {
    "intro": "学一学：6 张卡",
    "cards": [
      {
        "id": "T1",
        "kind": "sign",
        "pill": "没写就是 ＋",
        "title": "正号隐身",
        "n": 7,
        "show": "7 ↔ ＋7",
        "why": [
          "7 前面有个看不见的 ＋",
          "＋7 和 7 一样大",
          "−7 不能写成 7"
        ],
        "steps": [
          {
            "q": "7 前面看不见的符号是？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "＋",
            "tip": "没写符号，就是 ＋"
          },
          {
            "q": "＋7 和 7 一样大吗？",
            "opts": [
              "一样",
              "不一样"
            ],
            "ok": "一样",
            "tip": "正号写不写都一样"
          },
          {
            "q": "−7 能写成 7 吗？",
            "opts": [
              "能",
              "不能"
            ],
            "ok": "不能",
            "tip": "− 是掉头，不能省"
          }
        ],
        "solo": {
          "n": 12,
          "show": "12 ↔ ＋12",
          "steps": [
            {
              "q": "12 前面看不见的符号是？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "＋",
              "tip": "没写符号，就是 ＋"
            },
            {
              "q": "＋12 和 12 一样大吗？",
              "opts": [
                "一样",
                "不一样"
              ],
              "ok": "一样",
              "tip": "正号写不写都一样"
            },
            {
              "q": "−12 能写成 12 吗？",
              "opts": [
                "能",
                "不能"
              ],
              "ok": "不能",
              "tip": "− 是掉头，不能省"
            }
          ]
        }
      },
      {
        "id": "T2",
        "kind": "find",
        "pill": "补上 ＋",
        "title": "补出符号",
        "terms": [
          {
            "n": 3,
            "s": "+"
          },
          {
            "n": 4,
            "s": "+"
          },
          {
            "n": 2,
            "s": "−"
          }
        ],
        "show": "3 ＋ 4 − 2",
        "why": [
          "每一项前面都有符号",
          "3 和 4 补上 ＋",
          "2 前面是 −"
        ],
        "steps": [
          {
            "q": "3 前面补上符号是？",
            "opts": [
              "＋ 3",
              "− 3"
            ],
            "ok": "＋ 3",
            "tip": "没写就是 ＋"
          },
          {
            "q": "4 前面补上符号是？",
            "opts": [
              "＋ 4",
              "− 4"
            ],
            "ok": "＋ 4",
            "tip": "没写就是 ＋"
          },
          {
            "q": "2 前面是？",
            "opts": [
              "＋ 2",
              "− 2"
            ],
            "ok": "− 2",
            "tip": "2 前面写着 −"
          }
        ],
        "solo": {
          "terms": [
            {
              "n": 6,
              "s": "+"
            },
            {
              "n": 5,
              "s": "+"
            },
            {
              "n": 3,
              "s": "−"
            }
          ],
          "show": "6 ＋ 5 − 3",
          "steps": [
            {
              "q": "6 前面补上符号是？",
              "opts": [
                "＋ 6",
                "− 6"
              ],
              "ok": "＋ 6",
              "tip": "没写就是 ＋"
            },
            {
              "q": "5 前面补上符号是？",
              "opts": [
                "＋ 5",
                "− 5"
              ],
              "ok": "＋ 5",
              "tip": "没写就是 ＋"
            },
            {
              "q": "3 前面是？",
              "opts": [
                "＋ 3",
                "− 3"
              ],
              "ok": "− 3",
              "tip": "3 前面写着 −"
            }
          ]
        }
      },
      {
        "id": "T3",
        "kind": "pair",
        "pill": "同号得正",
        "title": "同号得正",
        "pairs": [
          [
            "＋",
            "＋",
            "＋"
          ],
          [
            "−",
            "−",
            "＋"
          ]
        ],
        "show": "＋碰＋ / −碰−",
        "why": [
          "＋ 碰 ＋ 得 ＋",
          "− 碰 − 得 ＋",
          "两个一样 → 得正"
        ],
        "steps": [
          {
            "q": "＋ 碰 ＋ 得？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "＋",
            "tip": "两个一样，得正"
          },
          {
            "q": "− 碰 − 得？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "＋",
            "tip": "两个一样，得正"
          },
          {
            "q": "同号得什么？",
            "opts": [
              "正（＋）",
              "负（−）"
            ],
            "ok": "正（＋）",
            "tip": "同号得正"
          }
        ],
        "solo": {
          "pairs": [
            [
              "−",
              "−",
              "＋"
            ],
            [
              "＋",
              "＋",
              "＋"
            ]
          ],
          "steps": [
            {
              "q": "两个 − 碰在一起，得？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "＋",
              "tip": "同号得正"
            },
            {
              "q": "两个 ＋ 碰在一起，得？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "＋",
              "tip": "同号得正"
            },
            {
              "q": "同号的两个牌，得正还是负？",
              "opts": [
                "正",
                "负"
              ],
              "ok": "正",
              "tip": "同号得正"
            }
          ]
        }
      },
      {
        "id": "T4",
        "kind": "pair",
        "pill": "异号得负",
        "title": "异号得负",
        "pairs": [
          [
            "＋",
            "−",
            "−"
          ],
          [
            "−",
            "＋",
            "−"
          ]
        ],
        "show": "＋碰− / −碰＋",
        "why": [
          "＋ 碰 − 得 −",
          "− 碰 ＋ 得 −",
          "两个不一样 → 得负"
        ],
        "steps": [
          {
            "q": "＋ 碰 − 得？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "−",
            "tip": "两个不一样，得负"
          },
          {
            "q": "− 碰 ＋ 得？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "−",
            "tip": "两个不一样，得负"
          },
          {
            "q": "异号得什么？",
            "opts": [
              "正（＋）",
              "负（−）"
            ],
            "ok": "负（−）",
            "tip": "异号得负"
          }
        ],
        "solo": {
          "pairs": [
            [
              "−",
              "＋",
              "−"
            ],
            [
              "＋",
              "−",
              "−"
            ]
          ],
          "steps": [
            {
              "q": "一个 ＋ 一个 − 碰在一起，得？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "−",
              "tip": "异号得负"
            },
            {
              "q": "一个 − 一个 ＋ 碰在一起，得？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "−",
              "tip": "异号得负"
            },
            {
              "q": "异号的两个牌，得正还是负？",
              "opts": [
                "正",
                "负"
              ],
              "ok": "负",
              "tip": "异号得负"
            }
          ]
        }
      },
      {
        "id": "T7",
        "kind": "whole",
        "pill": "整体",
        "title": "拆开是三块整体",
        "show": "10 − ( 6×2 − 2×5 )",
        "terms": [
          {
            "t": "10",
            "s": "＋"
          },
          {
            "t": "6×2",
            "s": "−"
          },
          {
            "t": "2×5",
            "s": "＋"
          }
        ],
        "why": [
          "拆完括号，每项连乘号一起走",
          "6×2 一块，2×5 一块",
          "减号让它俩翻面"
        ],
        "steps": [
          {
            "q": "拆完括号，是几块整体？",
            "opts": [
              "两",
              "三"
            ],
            "ok": "三",
            "tip": "10、6×2、2×5 三块"
          },
          {
            "q": "6×2 这块前面是哪个符号？",
            "opts": [
              "＋",
              "−"
            ],
            "ok": "−",
            "tip": "减号让它翻面"
          },
          {
            "q": "拆完等于几？",
            "opts": [
              "8",
              "28"
            ],
            "ok": "8",
            "tip": "10 − 12 ＋ 10 = 8"
          }
        ],
        "solo": {
          "kind": "whole",
          "show": "20 − ( 4×3 − 2×4 )",
          "terms": [
            {
              "t": "20",
              "s": "＋"
            },
            {
              "t": "4×3",
              "s": "−"
            },
            {
              "t": "2×4",
              "s": "＋"
            }
          ],
          "steps": [
            {
              "q": "20 − ( 4×3 − 2×4 ) 拆完是几块？",
              "opts": [
                "两",
                "三"
              ],
              "ok": "三",
              "tip": "20、4×3、2×4 三块"
            },
            {
              "q": "4×3 这块前面的符号？",
              "opts": [
                "＋",
                "−"
              ],
              "ok": "−",
              "tip": "减号让它翻面"
            },
            {
              "q": "拆完等于几？",
              "opts": [
                "16",
                "4"
              ],
              "ok": "16",
              "tip": "20 − 12 ＋ 8 = 16"
            }
          ]
        }
      }
    ]
  },
  "levels": [
    {
      "id": "A9-1",
      "kind": "plus",
      "pill": "括号前是 ＋",
      "scene": "加号出库",
      "customer": "包叔",
      "left": 56,
      "op": "+",
      "inner": [
        {
          "n": 24,
          "sign": "+"
        },
        {
          "n": 9,
          "sign": "−"
        }
      ],
      "value": 71,
      "badge": "照抄",
      "why": "括号前是 ＋，符号照抄：56 ＋ 24 − 9 = 71",
      "hint": "箱前是 ＋，别翻牌"
    },
    {
      "id": "A9-2",
      "kind": "minus",
      "pill": "括号前是 −",
      "scene": "减号·加变减",
      "customer": "包叔",
      "left": 120,
      "op": "−",
      "inner": [
        {
          "n": 35,
          "sign": "+"
        },
        {
          "n": 45,
          "sign": "+"
        }
      ],
      "value": 40,
      "badge": "全反",
      "why": "括号前是 −，每件都反过来：120 − 35 − 45 = 40",
      "hint": "出来一件翻一件"
    },
    {
      "id": "A9-3",
      "kind": "minus",
      "pill": "减 变 加",
      "scene": "减号·减变加",
      "customer": "包叔",
      "left": 95,
      "op": "−",
      "inner": [
        {
          "n": 28,
          "sign": "+"
        },
        {
          "n": 12,
          "sign": "−"
        }
      ],
      "value": 79,
      "badge": "全反",
      "why": "括号前是 −，− 出来要变 ＋：95 − 28 ＋ 12 = 79",
      "hint": "− 号出门就是 ＋ 号"
    },
    {
      "id": "A9-4",
      "kind": "minus",
      "pill": "三件都要翻",
      "scene": "三件箱子",
      "customer": "包叔",
      "left": 150,
      "op": "−",
      "inner": [
        {
          "n": 40,
          "sign": "+"
        },
        {
          "n": 25,
          "sign": "+"
        },
        {
          "n": 15,
          "sign": "−"
        }
      ],
      "value": 100,
      "badge": "全反",
      "why": "三件全翻：150 − 40 − 25 ＋ 15 = 100",
      "hint": "数一数箱子里有几件"
    },
    {
      "id": "A9-5",
      "kind": "plus",
      "pill": "＋ 也照抄",
      "scene": "加号·连减",
      "customer": "包叔",
      "left": 88,
      "op": "+",
      "inner": [
        {
          "n": 30,
          "sign": "+"
        },
        {
          "n": 12,
          "sign": "−"
        },
        {
          "n": 8,
          "sign": "−"
        }
      ],
      "value": 98,
      "badge": "照抄",
      "why": "括号前是 ＋，符号照抄：88 ＋ 30 − 12 − 8 = 98",
      "hint": "看到括号别乱翻"
    },
    {
      "id": "A9-6",
      "kind": "minus",
      "pill": "两块都变加",
      "scene": "减号·两块变加",
      "customer": "包叔",
      "left": 140,
      "op": "−",
      "inner": [
        {
          "n": 60,
          "sign": "+"
        },
        {
          "n": 25,
          "sign": "−"
        },
        {
          "n": 15,
          "sign": "−"
        }
      ],
      "value": 120,
      "badge": "全反",
      "why": "两个 − 出来都变 ＋：140 − 60 ＋ 25 ＋ 15 = 120",
      "hint": "两个减号都要翻"
    },
    {
      "id": "A9-7",
      "kind": "minus",
      "pill": "整体出库",
      "scene": "整体·减号",
      "customer": "包叔",
      "left": 10,
      "op": "−",
      "inner": [
        {
          "n": 12,
          "sign": "+",
          "disp": "6×2"
        },
        {
          "n": 10,
          "sign": "−",
          "disp": "2×5"
        }
      ],
      "value": 8,
      "badge": "三块整体",
      "why": "减号翻面：10 − 6×2 ＋ 2×5 = 8",
      "hint": "每块连乘号一起走"
    }
  ]
};

  /* ---------- 符号与规则 ---------- */
  var SIG = { '+': '＋', '−': '−', '×': '×' };
  /* 题号用圈号：1. 会被看成小数（家长 2026-12-06 指出，A3 也踩过） */
  var NOS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
  var FLIP = { '+': '−', '−': '+' };
  var KINDS = ['plus', 'minus', 'times'];
  var RULE_TEXT = '括号前是 ＋ 照抄；是 − 全反；是 × 每件都乘。';

  function innerSum(d) {
    return d.inner.reduce(function (a, x) { return a + (x.sign === '−' ? -1 : 1) * x.n; }, 0);
  }
  function valueOf(d) {
    var s = innerSum(d);
    return d.op === '×' ? d.left * s : d.op === '−' ? d.left - s : d.left + s;
  }
  function expectedSign(d, k) {
    return d.op === '−' ? FLIP[d.inner[k].sign] : d.inner[k].sign;
  }
  function itemLabel(x) { return (x && x.disp) ? String(x.disp) : String(x && x.n); }
  function innerText(d) {
    return d.inner.map(function (x, i) { return (i ? SIG[x.sign] + ' ' : '') + itemLabel(x); }).join('');
  }
  function origText(d) {
    return d.left + ' ' + SIG[d.op] + ' ( ' + innerText(d) + ' )';
  }
  function itemText(d, it, k) {
    var n = d.inner[k].n;
    var body = (d.op === '×' ? '× ' : '') + n;
    if (d.op === '×') body = it.mult ? (d.left + ' × ' + n) : String(n);
    var first = k === 0;
    if (first) return it.sign === '−' ? '− ' + body : body;
    return SIG[it.sign] + ' ' + body;
  }
  function splitText(d, items) {
    if (!items || !items.length) return '？';
    if (d.op === '×') {
      var head = (items[0].mult ? d.left + ' × ' : '') + itemLabel(d.inner[0]);
      var rest = items.slice(1).map(function (it, k) {
        var n = itemLabel(d.inner[k + 1]);
        var body = it.mult ? (d.left + ' × ' + n) : String(n);
        return ' ' + SIG[it.sign] + ' ' + body;
      }).join('');
      return head + rest;
    }
    return d.left + items.map(function (it, k) { return ' ' + SIG[it.sign] + ' ' + itemLabel(d.inner[k]); }).join('');
  }
  function childValue(d, items) {
    var s = 0;
    items.forEach(function (it, k) {
      var base = d.op === '×' ? (it.mult ? d.left * d.inner[k].n : d.inner[k].n) : d.inner[k].n;
      s += (it.sign === '−' ? -1 : 1) * base;
    });
    return d.op === '×' ? s : d.left + s;
  }
  function defaultItems(d) {
    return d.inner.map(function (x) { return { sign: x.sign, mult: false }; });
  }
  function diagnose(d, items) {
    for (var k = 0; k < items.length; k++) {
      if (d.op === '×' && !items[k].mult) return { idx: k, kind: 'mult' };
      if (items[k].sign !== expectedSign(d, k)) {
        return { idx: k, kind: d.op === '+' ? 'overflip' : (d.op === '−' ? 'noflip' : 'signlost') };
      }
    }
    return null;
  }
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
    var c = cls || 'bump';
    node.classList.remove(c); void node.offsetWidth; node.classList.add(c);
    setTimeout(function () { node.classList.remove(c); }, 520);
  }

  /* ---------- 存储（AX-15 / AX-21） ---------- */
  var K_DONE = 'a9.done', K_STARS = 'a9.stars', K_TRAIN = 'a9.train';
  function sget(k, d) {
    try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { }
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var TRAIN_PASS = sget(K_TRAIN, []); if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  function trainCount() { return TRAIN_PASS.length; }
  function trainAll() { return !!TRAIN.cards && trainCount() >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }

  /* ---------- DOM ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var el = {};
  function bindEl() {
    el = {
      p0: $('p0'), p1: $('p1'), p2: $('p2'), pTrain: $('pTrain'),
      btnTrain: $('btnTrain'), btnStart: $('btnStart'), npcLine: $('npcLine'),
      lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
      trainBack: $('trainBack'), tPill: $('tPill'), tStagePill: $('tStagePill'), tSteps: $('tSteps'),
      tTitle: $('tTitle'), tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'),
      tBody: $('tBody'), tFeedback: $('tFeedback'), tNext: $('tNext'),
      btnBack: $('btnBack'), lvPill: $('lvPill'), stars: $('stars'), lvLamp: $('lvLamp'),
      exprOrig: $('exprOrig'), exprNow: $('exprNow'), exprArrow: $('exprArrow'), exprBadge: $('exprBadge'),
      stepbar: $('stepbar'),
      pSee: $('pSee'), seeHead: $('seeHead'), seeArt: $('seeArt'), seeCap: $('seeCap'), seeWhole: $('seeWhole'),
      seeTip: $('seeTip'), btnGoSplit: $('btnGoSplit'),
      pSplit: $('pSplit'), splitQ: $('splitQ'), bag: $('bag'), splitNote: $('splitNote'), btnOut: $('btnOut'),
      pCheck: $('pCheck'), calcOrig: $('calcOrig'), calcOrigRes: $('calcOrigRes'),
      calcNow: $('calcNow'), calcNowRes: $('calcNowRes'), checkNote: $('checkNote'),
      feedback: $('feedback'),
      btnUndo: $('btnUndo'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext'),
      p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'),
      btnAgain: $('btnAgain'), btnHome: $('btnHome'),
      hintLayer: $('hintLayer'), hintText: $('hintText'), hintNote: $('hintNote'), btnHintOk: $('btnHintOk')
    };
  }

  var S = {
    i: 0, L: null, phase: 'see',          /* see | split | check | done */
    items: [], errors: 0, hintUsed: false, stars: 3,
    hist: [], frame: 0, clearArm: false, train: null
  };
  var seeTimer = null;

  bindEl();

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
      ? ('先学完 <b>' + n + ' 张卡</b>，再接单')
      : (all ? '六张单都拆完了，厉害！<br><b>再来一轮练手速？</b>'
        : (done > 0 ? ('上次拆到第 ' + (next + 1) + ' 张。<br><b>接着来吧。</b>')
          : '六张单等你拆。<br><b>先看箱子上写的符号。</b>'));

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var dn = DONE.indexOf(L.id) >= 0;
      var open = allT && isUnlocked(idx);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (dn ? ' done' : '') + (open ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (idx + 1) + ' 关</span>' +
        '<span class="ico">' + (dn ? '✅' : (open ? '📦' : '🔒')) + '</span>' +
        '<span class="nm">' + L.scene + '</span>';
      b.onclick = function () {
        if (!allT) { openTrain(firstUnfinishedCard()); return; }
        if (!open) { el.npcLine.innerHTML = '先过第 ' + idx + ' 关'; return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });

    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练 ================= */
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;
    /* 基本功卡：题目写在数据里 */
    if (card.steps) {
      var src = (d.steps && d.steps.length) ? d.steps : card.steps;
      return src.map(function (s) { return { q: s.q, opts: s.opts.slice(), ok: String(s.ok), tip: s.tip || '' }; });
    }
    var n = d.inner.length;
    var out = [];
    for (var k = 0; k < n; k++) {
      var x = d.inner[k];
      if (d.op === '×') {
        out.push({
          q: '第 ' + (k + 1) + ' 件 ' + x.n + ' 出来是什么？',
          opts: [d.left + ' × ' + x.n, String(x.n)],
          ok: d.left + ' × ' + x.n,
          tip: '外面那个数要乘每一件'
        });
      }
      var exp = expectedSign(d, k);
      out.push({
        q: '第 ' + (k + 1) + ' 件 ' + x.n + '：' + SIG[d.op] + ' 碰 ' + SIG[x.sign] + ' 得？',
        opts: ['＋', '−'],
        ok: SIG[exp],
        tip: d.op === '−' ? '括号前是 −，每件都要反过来' : '括号前是 ＋，符号照抄'
      });
    }
    var v = valueOf(d);
    out.push({
      q: '拆开以后等于几？',
      opts: shuffle(uniq([String(v), String(v + 4), String(v - 3)])),
      ok: String(v),
      tip: '先把括号拆开，再算'
    });
    return out;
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
  function renderTrainExpr() {
    var c = S.train.card, st = S.train.stage;
    if (!c) return;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    if (c.steps) {
      el.tExprOrig.classList.add('focus');
      el.tExprOrig.textContent = '看这里：' + (d.show || c.show || '');
      el.tExprCur.textContent = '';
      el.tTraces.innerHTML = '';
      return;
    }
    el.tExprOrig.classList.remove('focus');
    el.tExprOrig.textContent = (st === 'solo' ? '换一题：' : '原题：') + origText(d);
    var done = !!(S.train.cardDone || S.train.stageDone);
    el.tExprCur.textContent = (done || st === 'see') ? splitText(d, defaultItems(d)) : '？';
    el.tTraces.innerHTML = '';
    if (done) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = (st === 'solo' || S.train.cardDone ? '' : '') + '两边都等于 ' + valueOf(d);
      el.tTraces.appendChild(chip);
    }
  }
  /* ①看：每件跟括号前的牌「碰」一次（不用乘号） */
  function trainMap(d) {
    var box = document.createElement('div');
    box.className = 'tmap';
    var head = document.createElement('div');
    head.className = 'tmhead';
    head.textContent = '括号前是 ' + SIG[d.op] + '：每一件都跟它碰一次';
    box.appendChild(head);
    d.inner.forEach(function (x, k) {
      var exp = expectedSign(d, k);
      var row = document.createElement('div');
      row.className = 'tmrow';
      row.innerHTML =
        '<span class="tmtag">' + x.n + '</span>' +
        '<span class="cardsym ' + (d.op === '−' ? 'm' : 'p') + '">' + SIG[d.op] + '</span>' +
        '<span class="bump">💥</span>' +
        '<span class="cardsym ' + (x.sign === '−' ? 'm' : 'p') + '">' + SIG[x.sign] + '</span>' +
        '<span class="eq">得</span>' +
        '<span class="cardsym res ' + (exp === '−' ? 'm' : 'p') + '">' + SIG[exp] + '</span>' +
        '<span class="tmnote">' + x.n + ' 出来是 ' + SIG[exp] + x.n + '</span>';
      box.appendChild(row);
    });
    var rule = document.createElement('div');
    rule.className = 'tmrule';
    rule.innerHTML = '同号得正，异号得负' + (d.inner[0].sign === '+' ? '　（没写符号 = ＋）' : '');
    box.appendChild(rule);
    return box;
  }

  /* 基本功卡 ①看 的图（先图后字，AX-27） */
  function basicsArt(c) {
    var box = document.createElement('div');
    box.className = 'bart';
    if (c.kind === 'sign') {
      box.innerHTML =
        '<div class="bsrow"><span class="bghost">＋</span><span class="bnum">' + c.n + '</span><span class="bnote">前面有个看不见的 ＋</span></div>' +
        '<div class="bsrow"><span class="bnum">＋' + c.n + '</span><span class="beq">＝</span><span class="bnum">' + c.n + '</span><span class="bnote">正号写不写都一样</span></div>' +
        '<div class="bsrow"><span class="bnum neg">−' + c.n + '</span><span class="beq">≠</span><span class="bnum">' + c.n + '</span><span class="bnote">− 是掉头，不能省</span></div>';
    } else if (c.kind === 'find') {
      box.innerHTML = '<div class="bfind">' + (c.terms || []).map(function (t) {
        return '<div class="bfcol"><span class="bnum">' + t.n + '</span>' +
          '<span class="cardsym ' + (t.s === '−' ? 'm' : 'p') + '">' + t.s + '</span></div>';
      }).join('') + '</div><div class="bnote2">每一项前面都有符号（没写 = ＋）</div>';
    } else if (c.kind === 'whole') {
      box.innerHTML = '<div class="bwhole">' + (c.terms || []).map(function (t) {
        return '<span class="bw ' + (t.s === '−' ? 'm' : 'p') + '"><i>' + t.s + '</i>' + t.t + '</span>';
      }).join('<span class="bwsep">｜</span>') + '</div><div class="bnote2">每项连乘号一起走，是一整块</div>';
    } else if (c.kind === 'pair') {
      box.innerHTML = '<div class="bpair">' + (c.pairs || []).map(function (p) {
        return '<div class="bprow">' +
          '<span class="cardsym ' + (p[0] === '−' ? 'm' : 'p') + '">' + p[0] + '</span>' +
          '<span class="bump">💥</span>' +
          '<span class="cardsym ' + (p[1] === '−' ? 'm' : 'p') + '">' + p[1] + '</span>' +
          '<span class="eq">得</span>' +
          '<span class="cardsym ' + (p[2] === '−' ? 'm' : 'p') + '">' + p[2] + '</span>' +
          '</div>';
      }).join('') + '</div>';
    } else {
      box.innerHTML = '<div class="bfast">' + (c.lines || []).map(function (l) {
        var parts = String(l).split('=');
        return '<div class="bfline"><span>' + String(parts[0] || '').trim() + '</span><b>= ' + String(parts[1] || '').trim() + '</b></div>';
      }).join('') + '</div>';
    }
    return box;
  }

  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    if (!c) return;
    var tActs = document.querySelector('#pTrain .actions');
    if (tActs) tActs.hidden = (st !== 'see');
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', (st === 'solo' && k === 'see'));
    });
    el.tTitle.textContent = c.pill || c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';

    if (st === 'see') {
      if (c.steps) el.tBody.appendChild(basicsArt(st === 'solo' && c.solo && c.solo.kind ? c.solo : c));
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      if (!c.steps) el.tBody.appendChild(trainMap(c));
      el.tNext.hidden = false;
      el.tNext.textContent = '自己做';
      return;
    }
    var step = S.train.steps[S.train.step];
    if (!step) { el.tNext.hidden = false; el.tNext.textContent = '下一步'; return; }
    var q = document.createElement('p');
    q.className = 'tq';
    q.textContent = NOS[S.train.step] + ' ' + step.q;
    el.tBody.appendChild(q);
    var box = document.createElement('div');
    box.className = step.opts.length > 2 ? 'opts three' : 'opts';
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
        setTimeout(renderTrain, 460);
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
        setTimeout(function () { startLevel(0); }, 1500);
      } else {
        tSay('ok', '这张过了');
        setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1400);
      }
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    tSay('no', '再想想<span class="why">' + step.tip + '</span>');
  }
  function trainNext() {
    if (!S.train) return;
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
    stopSee();
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.phase = 'see';
    S.items = S.L.inner.map(function () { return { out: false, flipped: false, stuck: false }; });
    S.errors = 0; S.hintUsed = false; S.stars = 3; S.hist = [];
    S.frame = 0; S.seeStop = false;
    clearSay();
    show('p1');
    render();
    playSee();
  }

  function nowSign(d, it, k) { return it.flipped ? FLIP[d.inner[k].sign] : d.inner[k].sign; }
  function outCards(d) {
    var outs = [];
    S.items.forEach(function (it, k) { if (it.out) outs.push({ it: it, k: k }); });
    return outs;
  }
  function outText(d) {
    var outs = outCards(d);
    if (!outs.length) return '';
    if (d.op === '×') {
      return outs.map(function (o, j) {
        var body = o.it.stuck ? (d.left + ' × ' + itemLabel(d.inner[o.k])) : String(itemLabel(d.inner[o.k]));
        var sg = nowSign(d, o.it, o.k);
        if (j === 0) return sg === '−' ? '− ' + body : body;
        return ' ' + SIG[sg] + ' ' + body;
      }).join('');
    }
    return d.left + outs.map(function (o) {
      return ' ' + SIG[nowSign(d, o.it, o.k)] + ' ' + itemLabel(d.inner[o.k]);
    }).join('');
  }
  function allOut() { return S.items.every(function (x) { return x.out; }); }
  /* 整体关：把「现在」这一行画成一块一块的整体（10 ｜ −6×2 ｜ ＋2×5） */
  function wholeBlocks(d) {
    var outs = outCards(d);
    var html = '<span class="wholeterm">' + d.left + '</span>';
    outs.forEach(function (o) {
      var sg = SIG[nowSign(d, o.it, o.k)];
      var pos = nowSign(d, o.it, o.k) !== '−';
      html += '<span class="wholeterm ' + (pos ? 'pos' : 'neg') + '">' + sg + itemLabel(d.inner[o.k]) + '</span>';
    });
    return html;
  }
  function childValueNow(d) {
    var s = 0;
    S.items.forEach(function (it, k) {
      if (!it.out) return;
      var base = d.op === '×' ? (it.stuck ? d.left * d.inner[k].n : d.inner[k].n) : d.inner[k].n;
      s += (nowSign(d, it, k) === '−' ? -1 : 1) * base;
    });
    return d.op === '×' ? s : d.left + s;
  }
  function pushHist() {
    S.hist.push(S.items.map(function (x) { return { out: x.out, flipped: x.flipped, stuck: x.stuck }; }));
    if (S.hist.length > 40) S.hist.shift();
  }
  function cardNode(k) { return el.bag.querySelector('.pcard[data-i="' + k + '"]'); }

  /* ---------- 渲染 ---------- */
  function render() {
    var L = S.L;
    if (!L) return;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.lvLamp.textContent = L.pill || '拆括号';
    renderStars();
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === S.phase);
      d.classList.toggle('done', (S.phase === 'split' && k === 'see') ||
        (S.phase === 'check' && k !== 'check') || S.phase === 'done');
    });

    el.exprOrig.textContent = origText(L);
    if (S.phase === 'see') el.exprNow.textContent = '';
    else if (L.inner.some(function (x) { return x.disp; })) el.exprNow.innerHTML = wholeBlocks(L);
    else el.exprNow.textContent = outText(L);
    el.exprArrow.hidden = S.phase === 'see';
    el.exprBadge.hidden = S.phase !== 'done';
    if (S.phase === 'done') el.exprBadge.textContent = L.badge || '';

    el.pSee.hidden = S.phase !== 'see';
    el.pSplit.hidden = S.phase !== 'split';
    el.pCheck.hidden = S.phase !== 'check' && S.phase !== 'done';
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看记录 →';

    if (S.phase === 'see') renderSee();
    if (S.phase === 'split') renderBag();
    el.btnOut.disabled = !allOut();
  }

  /* ---------- ①看：数轴 / 面积图 ---------- */
  function stopsOf(d) {
    var cur = Number(d.left), stops = [cur], steps = [];
    d.inner.forEach(function (x, k) {
      var sg = expectedSign(d, k);
      var delta = (sg === '−' ? -1 : 1) * x.n;
      cur += delta;
      steps.push({ delta: delta, sg: sg, n: x.n, to: cur });
      stops.push(cur);
    });
    return { stops: stops, steps: steps };
  }
  function numberLineSVG(d, upto) {
    var o = stopsOf(d), stops = o.stops, steps = o.steps;
    var W = 320, H = 108, y = 64, x0 = 24, x1 = W - 24;
    var min = Math.min.apply(null, stops), max = Math.max.apply(null, stops);
    if (max === min) max = min + 1;
    function X(v) { return x0 + (v - min) / (max - min) * (x1 - x0); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="nlsvg" role="img" aria-label="数轴">';
    s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#c9d3ee" stroke-width="2"/>';
    for (var i = 0; i <= upto; i++) {
      var x = X(stops[i]);
      s += '<line x1="' + x + '" y1="' + (y - 6) + '" x2="' + x + '" y2="' + (y + 6) + '" stroke="#4f6ef7" stroke-width="2"/>';
      s += '<text x="' + x + '" y="' + (y + 24) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#22306b">' + stops[i] + '</text>';
    }
    s += '<circle cx="' + X(stops[0]) + '" cy="' + y + '" r="4.5" fill="#4f6ef7"/>';
    for (var j = 1; j <= upto; j++) {
      var xa = X(stops[j - 1]), xb = X(stops[j]);
      var dir = xb >= xa ? 1 : -1;
      var col = steps[j - 1].delta < 0 ? '#e5484d' : '#16a34a';
      var ay = y - 30;
      s += '<line x1="' + xa + '" y1="' + ay + '" x2="' + (xb - dir * 7) + '" y2="' + ay + '" stroke="' + col + '" stroke-width="2.4"/>';
      s += '<polygon points="' + xb + ',' + ay + ' ' + (xb - dir * 7) + ',' + (ay - 4.5) + ' ' + (xb - dir * 7) + ',' + (ay + 4.5) + '" fill="' + col + '"/>';
      s += '<text x="' + ((xa + xb) / 2) + '" y="' + (ay - 10) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + col + '">' +
        (steps[j - 1].delta < 0 ? '− ' : '＋ ') + steps[j - 1].n + '</text>';
    }
    s += '</svg>';
    return s;
  }
  function areaSVG(d, frame) {
    var parts = d.inner.map(function (x) { return { n: x.n, sign: x.sign }; });
    var total = parts.reduce(function (a, p) { return a + p.n; }, 0);
    var W = 320, H = 158, x0 = 44, x1 = W - 14, y0 = 32, y1 = 120;
    var scale = (x1 - x0) / total;
    var acc = 0;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="areasvg" role="img" aria-label="面积图">';
    parts.forEach(function (p) {
      var xa = x0 + acc * scale, xb = xa + p.n * scale; acc += p.n;
      var neg = p.sign === '−';
      var fill = neg ? (frame >= 1 ? '#fdecec' : '#f7f9ff') : '#eef3ff';
      s += '<rect x="' + xa + '" y="' + y0 + '" width="' + (xb - xa) + '" height="' + (y1 - y0) +
        '" fill="' + fill + '" stroke="' + (neg ? '#e5484d' : '#4f6ef7') + '" stroke-width="1.6"' +
        (neg && frame >= 1 ? ' stroke-dasharray="5 3"' : '') + '/>';
      if (frame >= 2) {
        s += '<text x="' + ((xa + xb) / 2) + '" y="' + ((y0 + y1) / 2 + 4) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' +
          (neg ? '#b02a2f' : '#22306b') + '">' + d.left + ' × ' + p.n + '</text>';
      }
    });
    s += '<text x="' + (x0 - 6) + '" y="' + ((y0 + y1) / 2) + '" text-anchor="end" font-size="12" font-weight="800" fill="#41527d">' + d.left + ' 行</text>';
    s += '<text x="' + x0 + '" y="' + (y1 + 22) + '" font-size="11.5" font-weight="800" fill="#8b97b6">每行的宽度 = ' + innerText(d) + '</text>';
    s += '</svg>';
    return s;
  }
  function seeMaxFrame(d) { return d.op === '×' ? 2 : d.inner.length; }
  function renderSee() {
    var d = S.L, f = S.frame;
    if (d.op === '×') {
      el.seeArt.innerHTML = areaSVG(d, f);
      el.seeCap.innerHTML = f === 0 ? ('每行 ' + innerText(d) + '，一共 ' + d.left + ' 行')
        : f === 1 ? '右边那段要减掉（每行都要减）'
          : (d.left + ' × ' + innerText(d) + ' = <b>' + valueOf(d) + '</b>');
    } else {
      el.seeArt.innerHTML = numberLineSVG(d, f);
      var o = stopsOf(d);
      if (f === 0) el.seeCap.innerHTML = '从 <b>' + d.left + '</b> 出发';
      else if (f < o.steps.length) {
        var st = o.steps[f - 1];
        el.seeCap.innerHTML = (st.delta < 0 ? '往左 ' : '往右 ') + '<b>' + st.n + '</b> → ' + st.to;
      } else {
        el.seeCap.innerHTML = '到 <b>' + valueOf(d) + '</b> 啦：' + (d.op === '−' ? '括号里多的要还回来' : '括号前是 ＋，照抄');
      }
    }
    el.seeHead.textContent = d.op === '×' ? '每件都要乘' : (d.op === '−' ? '减号：出来全反' : '加号：照抄');
    el.seeTip.textContent = '点图重播（' + (S.frame + 1) + ' / ' + (seeMaxFrame(d) + 1) + '）';
    /* 整体关：①看 就把「拆完是三块整体」画出来（2026-12-11） */
    if (d.inner.some(function (x) { return x.disp; })) {
      el.seeWhole.hidden = false;
      el.seeWhole.innerHTML = '<span class="seewholenote">拆完就是三块整体</span>' +
        '<span class="wholeterm">' + d.left + '</span>' +
        d.inner.map(function (x, k) {
          var exp = expectedSign(d, k);
          return '<span class="wholeterm ' + (exp === '−' ? 'neg' : 'pos') + '">' + SIG[exp] + itemLabel(x) + '</span>';
        }).join('');
    } else {
      el.seeWhole.hidden = true;
      el.seeWhole.innerHTML = '';
    }
  }
  function stopSee() { if (seeTimer) { clearTimeout(seeTimer); seeTimer = null; } }
  function playSee() {
    stopSee();
    S.frame = 0;
    if (S.phase === 'see') renderSee();
    var max = seeMaxFrame(S.L);
    var tick = function () {
      if (S.phase !== 'see') return;
      if (S.frame >= max) { seeTimer = null; return; }
      S.frame++;
      renderSee();
      if (S.frame < max) seeTimer = setTimeout(tick, 900);
      else seeTimer = null;
    };
    seeTimer = setTimeout(tick, 900);
  }

  /* ---------- ②拆：翻牌 / 贴纸 ---------- */
  function renderBag() {
    var d = S.L;
    el.bag.innerHTML = '';
    S.items.forEach(function (it, k) {
      var sg = nowSign(d, it, k);
      var card = document.createElement('div');
      card.className = 'pcard' + (it.out ? ' out' : '') + (it.flipped ? ' flipped' : '') + (it.stuck ? ' stuck' : '');
      card.dataset.i = String(k);
      card.innerHTML =
        '<button type="button" class="pcbody" aria-label="拿出来或放回去">' +
          '<span class="pcsign">' + SIG[sg] + '</span><span class="pcn">' + itemLabel(d.inner[k]) + '</span>' +
        '</button>' +
        (it.out ? '<button type="button" class="pcbtn pflip">↺ 翻面</button>' : '<span class="pchint">拿出来</span>') +
        (it.out && d.op === '×' ? '<button type="button" class="pcbtn pstk' + (it.stuck ? ' on' : '') + '">' + (it.stuck ? '✓ ×' + d.left : '贴 ×' + d.left) + '</button>' : '');
      card.querySelector('.pcbody').onclick = function () { takeCard(k); };
      var fb = card.querySelector('.pflip');
      if (fb) fb.onclick = function () { flipCard(k); };
      var sb = card.querySelector('.pstk');
      if (sb) sb.onclick = function () { stickCard(k); };
      el.bag.appendChild(card);
    });
    var n = outCards(d).length;
    el.splitQ.innerHTML = n < S.items.length
      ? ('袋子里还有 <b>' + (S.items.length - n) + '</b> 件')
      : '都拿出来了，看看对不对';
    el.splitNote.textContent = d.op === '×' ? '点卡片拿出来，再点「贴 ×' + d.left + '」' : '点卡片拿出来；要翻面的点「翻面」';
  }
  function takeCard(k) {
    if (S.phase !== 'split') return;
    pushHist();
    S.items[k].out = !S.items[k].out;
    render();
    pulse(cardNode(k), 'bump');
  }
  function flipCard(k) {
    if (S.phase !== 'split' || !S.items[k] || !S.items[k].out) return;
    pushHist();
    S.items[k].flipped = !S.items[k].flipped;
    render();
    pulse(cardNode(k), 'bump');
  }
  function stickCard(k) {
    if (S.phase !== 'split' || !S.items[k] || !S.items[k].out) return;
    pushHist();
    S.items[k].stuck = !S.items[k].stuck;
    render();
    pulse(cardNode(k), 'bump');
  }
  function goSplit() {
    if (S.phase !== 'see') return;
    stopSee();
    S.phase = 'split';
    render();
    clearSay();
    say('tip', '拆吧', S.L.op === '×' ? '每件都要拿出来、贴上 ×' + S.L.left : '每件都要拿出来，该翻的翻过去');
  }

  /* ---------- ③验：两边各算一遍 ---------- */
  function diagnose(d) {
    for (var k = 0; k < S.items.length; k++) {
      if (d.op === '×' && !S.items[k].stuck) return { k: k, kind: 'mult' };
      if (nowSign(d, S.items[k], k) !== expectedSign(d, k)) {
        return { k: k, kind: d.op === '+' ? 'overflip' : (d.op === '−' ? 'noflip' : 'signlost') };
      }
    }
    return null;
  }
  function submit() {
    var L = S.L;
    if (S.phase !== 'split') return;
    if (!allOut()) { say('tip', '还有件在袋子里', '每件都拿出来再出库'); return; }
    var got = childValueNow(L), want = valueOf(L);
    var why = diagnose(L);
    if (got !== want || why) {
      S.errors++;
      loseStar(2);
      if (why) { var node = cardNode(why.k); if (node) node.classList.add('bad'); }
      var big = '咦？再想想', text = '每件都要处理';
      if (why && why.kind === 'noflip') { big = '咦？这件没翻'; text = '括号前是减号，出来要反着走'; }
      else if (why && why.kind === 'overflip') { big = '咦？这件不用翻'; text = '括号前是 ＋，照抄就行'; }
      else if (why && why.kind === 'mult') { big = '咦？这件没乘'; text = '乘数要乘括号里每一件'; }
      else if (why && why.kind === 'signlost') { big = '咦？符号跟丢了'; text = '括号里是减，出来还是减'; }
      say('no', big, text + '（两边差了 ' + Math.abs(got - want) + '）');
      pulse(el.feedback, 'bump');
      return;
    }
    S.phase = 'check';
    render();
    el.calcOrig.textContent = L.inner.some(function (x) { return x.disp; })
      ? (origText(L) + ' = ' + want)
      : (L.op === '×' ? (L.left + ' × ' + innerSum(L) + ' = ' + want) : (L.left + ' ' + SIG[L.op] + ' ' + Math.abs(innerSum(L)) + ' = ' + want));
    el.calcNow.innerHTML = L.inner.some(function (x) { return x.disp; })
      ? (wholeBlocks(L) + ' <span class="eqs">= ' + got + '</span>')
      : (outText(L) + ' = ' + got);
    el.calcOrigRes.textContent = want;
    el.calcNowRes.textContent = got;
    el.calcOrigRes.className = 'cr same';
    el.calcNowRes.className = 'cr same';
    el.checkNote.textContent = '两边一样多 ✓';
    say('ok', '咔！两边都是 ' + want, L.op === '−' ? '括号前是 −，每件都翻过来了' : (L.op === '×' ? '每件都乘了 ' + L.left : '括号前是 ＋，符号照抄'));
    setTimeout(finish, 950);
  }
  function finish() {
    var L = S.L;
    if (!L) return;
    S.phase = 'done';
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    render();
    pulse(el.stars, 'pop');
    say('ok', '🎉 ' + valueOf(L) + '！', L.why + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' +
      (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
  }

  /* ---------- 底部按钮 ---------- */
  el.btnUndo.onclick = function () {
    if (!S.hist.length) { say('tip', '没有可撤销的', '还没动过呢'); return; }
    S.items = S.hist.pop();
    render();
    say('tip', '已撤销一步', '');
  };
  el.btnReset.onclick = function () {
    startLevel(S.i);
    say('tip', '已重来本关', '星级也回到三颗星');
  };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && window.MM.hintByCoin && window.MM.hintByCoin());
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    el.hintText.innerHTML = S.L.hint + '<br><br>原理：' + S.L.why + '<br><br>' + RULE_TEXT;
    el.hintNote.textContent = paid ? '花了 3 币，本关星保住' : '用过提示，本关最多 1 星';
    el.hintLayer.hidden = false;
  };
  el.btnHintOk.onclick = function () { el.hintLayer.hidden = true; };
  el.hintLayer.onclick = function (e) { if (e.target === el.hintLayer) el.hintLayer.hidden = true; };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  };
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.btnGoSplit.onclick = goSplit;
  el.btnOut.onclick = submit;
  el.seeArt.onclick = function () { if (S.phase === 'see') playSee(); };
  el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); };
  el.tNext.onclick = trainNext;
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
  el.btnStart.onclick = function () {
    if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
    var all = DONE.length >= LEVELS.length;
    startLevel(all ? 0 : firstUnfinished());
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
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + L.scene + '</span>' +
        '<span class="ans">' + valueOf(L) + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 拆包员出师' : '');
  }

  /* ---------- 数据自检 ---------- */
  function validate(levels, training) {
    var errs = [];
    function chkNum(id, d) {
      if (KINDS.indexOf(d.kind) < 0) { errs.push(id + ' kind 非法：' + d.kind); return; }
      if (['+', '−', '×'].indexOf(d.op) < 0) { errs.push(id + ' op 非法：' + d.op); return; }
      if (!(Number(d.left) > 0)) errs.push(id + ' left 应为正数');
      if (d.op === '×' && !(Number(d.left) > 1)) errs.push(id + ' 乘法关 left 应 >1');
      if (!(d.inner || []).length) { errs.push(id + ' inner 不能为空'); return; }
      d.inner.forEach(function (x, k) {
        if (!(Number(x.n) > 0)) errs.push(id + ' 第 ' + (k + 1) + ' 件 n 应为正数');
        if (x.sign !== '+' && x.sign !== '−') errs.push(id + ' 第 ' + (k + 1) + ' 件 sign 非法');
      });
      var v = valueOf(d);
      if (Number(d.value) !== v) errs.push(id + ' value ' + d.value + ' ≠ 复算 ' + v);
      if (valueOf(d) !== v) errs.push(id + ' 拆开值与原式不等');
      // 拆开值：按规则拿正确 items 复算
      var items = d.inner.map(function (x, k) { return { sign: expectedSign(d, k), mult: d.op === '×' }; });
      if (childValue(d, items) !== v) errs.push(id + ' 正确拆法的值 ' + childValue(d, items) + ' ≠ ' + v);
      if (!d.pill || d.pill.length > 10) errs.push(id + ' 黄灯 pill 应 1~10 字');
    }
    if (training && training.cards) {
      if (training.cards.length !== 6) errs.push('训练卡应为 6 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        /* 基本功卡（正号 / 补符号 / 同号 / 异号 / 速乘）：题目在数据里 */
        if (C.steps) {
          if (!C.pill || C.pill.length > 10) errs.push(C.id + ' 黄灯 pill 应 1~10 字');
          if (!Array.isArray(C.steps) || !C.steps.length) errs.push(C.id + ' 缺 steps');
          if (!C.solo || !Array.isArray(C.solo.steps) || !C.solo.steps.length) { errs.push(C.id + ' 自己来缺 steps'); return; }
          var chkSteps = function (tag, list) {
            list.forEach(function (s, i) {
              if (!s.q) errs.push(tag + ' 第 ' + (i + 1) + ' 问缺 q');
              if (!Array.isArray(s.opts) || s.opts.length < 2) errs.push(tag + ' 第 ' + (i + 1) + ' 问缺 opts');
              else if (s.opts.map(String).indexOf(String(s.ok)) < 0) errs.push(tag + ' 第 ' + (i + 1) + ' 问 ok 不在选项里');
            });
          };
          chkSteps(C.id + '/跟做', C.steps);
          chkSteps(C.id + '/自己来', C.solo.steps);
          var k1 = C.steps.map(function (s) { return s.q + '|' + s.ok; }).join('//');
          var k2 = C.solo.steps.map(function (s) { return s.q + '|' + s.ok; }).join('//');
          if (k1 === k2) errs.push(C.id + ' 跟做与自己来完全相同');
          return;
        }
        chkNum(C.id + '/跟做', C);
        if (!C.solo) { errs.push(C.id + ' 缺 solo'); return; }
        chkNum(C.id + '/自己来', C.solo);
        if (String(C.left) === String(C.solo.left) && JSON.stringify(C.inner) === JSON.stringify(C.solo.inner)) {
          errs.push(C.id + ' 跟做与自己来是同一道题');
        }
        if (Number(C.value) === Number(C.solo.value)) errs.push(C.id + ' 两轮答案相同（' + C.value + '）');
      });
    }
    levels.forEach(function (L) {
      chkNum(L.id, L);
      if (!L.scene) errs.push(L.id + ' 缺 scene');
      if (!L.why || !L.hint) errs.push(L.id + ' 缺 why / hint');
      if (!L.badge) errs.push(L.id + ' 缺 badge');
    });
    /* AX-24：正式关不得与训练卡（含自己来）重复 */
    var used = {};
    if (training && training.cards) {
      training.cards.forEach(function (C) {
        [C, C.solo].forEach(function (d) {
          if (!d || d.left === undefined) return;
          used[d.left + '|' + d.op + '|' + JSON.stringify(d.inner)] = C.id + (d === C ? '/跟做' : '/自己来');
        });
      });
    }
    levels.forEach(function (L) {
      var k = L.left + '|' + L.op + '|' + JSON.stringify(L.inner);
      if (used[k]) errs.push(L.id + ' 与训练卡 ' + used[k] + ' 是同一道题（正式关要用新题）');
    });
    if (errs.length && window.console) console.warn('[A9 数据自检]', errs);
    return errs;
  }

  /* ---------- 启动 ---------- */
  renderP0();
  try {
    fetch('../../levels/A9.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training; renderP0(); }
      }
    }).catch(function () { });
  } catch (e) { }

  /* ---------- 验收接口（无头浏览器用） ---------- */
  window.A9 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel,
    renderP0: renderP0,
    show: show,
    screen: function () { return ['p0', 'p1', 'p2', 'pTrain'].filter(function (s) { return $(s) && $(s).classList.contains('on'); })[0]; },
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: trainNext,
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    goSplit: goSplit,
    takeCard: takeCard,
    flipCard: flipCard,
    stickCard: stickCard,
    setSign: function (k, sign) {
      if (!S.items[k]) return;
      if (!S.items[k].out) takeCard(k);
      if (S.items[k].flipped !== (sign !== S.L.inner[k].sign)) flipCard(k);
    },
    toggleMult: function (k) {
      if (!S.items[k]) return;
      if (!S.items[k].out) takeCard(k);
      if (!S.items[k].stuck) stickCard(k);
    },
    submit: submit,
    items: function () { return S.items.map(function (x) { return { out: x.out, flipped: x.flipped, stuck: x.stuck }; }); },
    nowText: function () { return outText(S.L); },
    valueNow: function () { return childValueNow(S.L); },
    origText: function () { return origText(S.L); },
    undo: function () { el.btnUndo.click(); },
    reset: function () { el.btnReset.click(); },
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
