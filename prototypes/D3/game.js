/* =========================================================
   D3 爱心超市 · 收银员与记账员
   通用项按 docs/07-game-architecture.md v1.13：P0 / 训练 7 卡 / 门槛 / 三星 / 币 /
   进度键 / 黄灯 / FALLBACK / validate() / file://。
   ========================================================= */
(function () {
  'use strict';

  var FALLBACK = {
  "version": 2,
  "game": "D3",
  "title": "爱心超市",
  "subtitle": "收银员与记账员",
  "rule": "照着顾客要的拿，自己算一共多少钱；价签没写数字，就用字母记。",
  "shelf": {
    "蔬菜": [
      {
        "name": "白菜",
        "emoji": "🥬",
        "price": 2.5,
        "unit": "斤"
      },
      {
        "name": "土豆",
        "emoji": "🥔",
        "price": 3.2,
        "unit": "斤"
      },
      {
        "name": "番茄",
        "emoji": "🍅",
        "price": 4.8,
        "unit": "斤"
      },
      {
        "name": "青菜",
        "emoji": "🌿",
        "price": 2.5,
        "unit": "把"
      }
    ],
    "水果": [
      {
        "name": "苹果",
        "emoji": "🍎",
        "price": 6.5,
        "unit": "斤"
      },
      {
        "name": "香蕉",
        "emoji": "🍌",
        "price": 4.5,
        "unit": "斤"
      },
      {
        "name": "橘子",
        "emoji": "🍊",
        "price": 5.5,
        "unit": "斤"
      },
      {
        "name": "葡萄",
        "emoji": "🍇",
        "price": 8,
        "unit": "斤"
      }
    ],
    "肉类": [
      {
        "name": "猪肉",
        "emoji": "🥩",
        "price": 18,
        "unit": "斤"
      },
      {
        "name": "鸡翅",
        "emoji": "🍗",
        "price": 22,
        "unit": "斤"
      },
      {
        "name": "排骨",
        "emoji": "🍖",
        "price": 32,
        "unit": "斤"
      }
    ],
    "蛋奶": [
      {
        "name": "鸡蛋",
        "emoji": "🥚",
        "price": 1.5,
        "unit": "个"
      },
      {
        "name": "牛奶",
        "emoji": "🥛",
        "price": 4.5,
        "unit": "盒"
      },
      {
        "name": "酸奶",
        "emoji": "🍶",
        "price": 3.5,
        "unit": "杯"
      }
    ],
    "甜点": [
      {
        "name": "蛋糕",
        "emoji": "🍰",
        "price": 12.8,
        "unit": "个"
      },
      {
        "name": "面包",
        "emoji": "🍞",
        "price": 5.5,
        "unit": "个"
      },
      {
        "name": "蛋挞",
        "emoji": "🥧",
        "price": 3.5,
        "unit": "个"
      }
    ],
    "零食": [
      {
        "name": "薯片",
        "emoji": "🍟",
        "price": 6.5,
        "unit": "袋"
      },
      {
        "name": "饼干",
        "emoji": "🍪",
        "price": 8.8,
        "unit": "袋"
      },
      {
        "name": "果冻",
        "emoji": "🍮",
        "price": 2.5,
        "unit": "个"
      }
    ],
    "文具": [
      {
        "name": "铅笔",
        "emoji": "✏️",
        "price": 1.5,
        "unit": "支"
      },
      {
        "name": "本子",
        "emoji": "📒",
        "price": 3.5,
        "unit": "本"
      },
      {
        "name": "橡皮",
        "emoji": "🧽",
        "price": 1,
        "unit": "块"
      }
    ]
  },
  "training": {
    "intro": "学一学：7 张卡",
    "cards": [
      {
        "id": "T1",
        "mode": "cash",
        "title": "单价 × 数量",
        "pill": "单价 × 数量",
        "ask": "sub",
        "items": [
          {
            "name": "蛋挞",
            "emoji": "🥧",
            "price": 3.5,
            "qty": 2,
            "unit": "个"
          }
        ],
        "pay": null,
        "why": [
          "蛋挞 3.5 元一个",
          "买 2 个 = 2 个 3.5",
          "3.5 × 2 = 7 元"
        ],
        "solo": {
          "items": [
            {
              "name": "白菜",
              "emoji": "🥬",
              "price": 2.5,
              "qty": 4,
              "unit": "斤"
            }
          ],
          "pay": null,
          "ask": "sub"
        }
      },
      {
        "id": "T2",
        "mode": "cash",
        "title": "小计加起来",
        "pill": "小计加起来",
        "ask": "total",
        "items": [
          {
            "name": "蛋挞",
            "emoji": "🥧",
            "price": 3.5,
            "qty": 2,
            "unit": "个"
          },
          {
            "name": "面包",
            "emoji": "🍞",
            "price": 5.5,
            "qty": 2,
            "unit": "个"
          }
        ],
        "pay": null,
        "why": [
          "先算两样的小计",
          "7 元 + 11 元",
          "合计 = 18 元"
        ],
        "solo": {
          "items": [
            {
              "name": "白菜",
              "emoji": "🥬",
              "price": 2.5,
              "qty": 4,
              "unit": "斤"
            },
            {
              "name": "苹果",
              "emoji": "🍎",
              "price": 6.5,
              "qty": 1,
              "unit": "斤"
            }
          ],
          "pay": null,
          "ask": "total"
        }
      },
      {
        "id": "T3",
        "mode": "cash",
        "title": "付钱减总价",
        "pill": "付钱减总价",
        "ask": "change",
        "items": [
          {
            "name": "蛋挞",
            "emoji": "🥧",
            "price": 3.5,
            "qty": 2,
            "unit": "个"
          },
          {
            "name": "面包",
            "emoji": "🍞",
            "price": 5.5,
            "qty": 2,
            "unit": "个"
          }
        ],
        "pay": 20,
        "why": [
          "合计 18 元",
          "付 20 元",
          "20 − 18 = 2 元"
        ],
        "solo": {
          "items": [
            {
              "name": "排骨",
              "emoji": "🍖",
              "price": 32,
              "qty": 2,
              "unit": "斤"
            },
            {
              "name": "鸡翅",
              "emoji": "🍗",
              "price": 22,
              "qty": 1,
              "unit": "斤"
            }
          ],
          "pay": 100,
          "ask": "change"
        }
      },
      {
        "id": "T4",
        "mode": "ledger",
        "title": "几个就乘几",
        "pill": "几个就乘几",
        "order": "每样 n 元，买 2 个，一共多少元？",
        "opts": [
          "2n",
          "n + 2",
          "2 + n",
          "2 − n"
        ],
        "ok": "2n",
        "why": [
          "2 个 n 就是 2 × n",
          "乘号可以省掉",
          "写成 2n"
        ],
        "solo": {
          "order": "每样 m 元，买 4 个，一共多少元？",
          "opts": [
            "4m",
            "m + 4",
            "4 + m",
            "4 − m"
          ],
          "ok": "4m"
        }
      },
      {
        "id": "T5",
        "mode": "ledger",
        "title": "先乘再加",
        "pill": "先乘再加",
        "order": "每样 a 元，买 3 个，另加 5 元运费，一共多少元？",
        "opts": [
          "3a + 5",
          "3a − 5",
          "a + 3 + 5",
          "3(a + 5)"
        ],
        "ok": "3a + 5",
        "why": [
          "先算 3 个的价钱 3a",
          "运费 5 元另加",
          "合起来 3a + 5"
        ],
        "solo": {
          "order": "每块 b 元，买 4 块，另加 6 元袋子钱，一共多少元？",
          "opts": [
            "4b + 6",
            "4b − 6",
            "b + 4 + 6",
            "4(b + 6)"
          ],
          "ok": "4b + 6"
        }
      },
      {
        "id": "T6",
        "mode": "ledger",
        "title": "先乘再减",
        "pill": "先乘再减",
        "order": "买 3 样东西，每样 n 元，付 50 元，找回多少元？",
        "opts": [
          "50 − 3n",
          "3n − 50",
          "50 + 3n",
          "3n"
        ],
        "ok": "50 − 3n",
        "why": [
          "先算花掉 3n 元",
          "找回 = 付的 − 花的",
          "50 − 3n"
        ],
        "solo": {
          "order": "买 4 样东西，每样 b 元，付 20 元，找回多少元？",
          "opts": [
            "20 − 4b",
            "4b − 20",
            "20 + 4b",
            "4b"
          ],
          "ok": "20 − 4b"
        }
      },
      {
        "id": "T7",
        "mode": "pair",
        "title": "数字 → 字母",
        "pill": "数字 → 字母",
        "rows": [
          {
            "what": "5 个果冻",
            "num": "每个 2.5 元 → 12.5 元",
            "letter": "每个 k 元 → 5k"
          }
        ],
        "ask": {
          "q": "5 个果冻，每个 k 元，一共多少元？",
          "opts": [
            "5k",
            "5 + k",
            "k + 5",
            "5 − k"
          ],
          "ok": "5k"
        },
        "why": [
          "价签写了数字：直接乘",
          "价签没写数字：用字母",
          "同一件事，两种写法"
        ],
        "solo": {
          "rows": [
            {
              "what": "4 张票",
              "num": "每张 4.5 元 → 18 元",
              "letter": "每张 t 元 → 4t"
            }
          ],
          "ask": {
            "q": "4 张票，每张 t 元，一共多少元？",
            "opts": [
              "4t",
              "4 + t",
              "t + 4",
              "4 − t"
            ],
            "ok": "4t"
          }
        }
      }
    ]
  },
  "levels": [
    {
      "id": "D3-1",
      "mode": "cash",
      "customer": "李阿姨",
      "avatar": "👩",
      "item": "家常菜",
      "order": "帮我买 2 斤土豆、3 个鸡蛋。",
      "items": [
        {
          "name": "土豆",
          "emoji": "🥔",
          "price": 3.2,
          "qty": 2,
          "unit": "斤"
        },
        {
          "name": "鸡蛋",
          "emoji": "🥚",
          "price": 1.5,
          "qty": 3,
          "unit": "个"
        }
      ],
      "pay": 20,
      "subs": [
        6.4,
        4.5
      ],
      "total": 10.9,
      "change": 9.1,
      "pill": "单价 × 数量",
      "hint": "每样先乘，再相加",
      "why": "6.4 + 4.5 = 10.9；20 − 10.9 = 9.1",
      "tag": "买菜"
    },
    {
      "id": "D3-2",
      "mode": "cash",
      "customer": "王叔叔",
      "avatar": "👨",
      "item": "水果",
      "order": "1 斤番茄、2 斤苹果，谢谢。",
      "items": [
        {
          "name": "番茄",
          "emoji": "🍅",
          "price": 4.8,
          "qty": 1,
          "unit": "斤"
        },
        {
          "name": "苹果",
          "emoji": "🍎",
          "price": 6.5,
          "qty": 2,
          "unit": "斤"
        }
      ],
      "pay": 20,
      "subs": [
        4.8,
        13
      ],
      "total": 17.8,
      "change": 2.2,
      "pill": "单价 × 数量",
      "hint": "苹果是 6.5 × 2",
      "why": "4.8 + 13 = 17.8；20 − 17.8 = 2.2",
      "tag": "买果"
    },
    {
      "id": "D3-3",
      "mode": "cash",
      "customer": "张奶奶",
      "avatar": "👵",
      "item": "早饭和青菜",
      "order": "3 个面包、1 盒牛奶、1 把青菜。",
      "items": [
        {
          "name": "面包",
          "emoji": "🍞",
          "price": 5.5,
          "qty": 3,
          "unit": "个"
        },
        {
          "name": "牛奶",
          "emoji": "🥛",
          "price": 4.5,
          "qty": 1,
          "unit": "盒"
        },
        {
          "name": "青菜",
          "emoji": "🌿",
          "price": 2.5,
          "qty": 1,
          "unit": "把"
        }
      ],
      "pay": 50,
      "subs": [
        16.5,
        4.5,
        2.5
      ],
      "total": 23.5,
      "change": 26.5,
      "pill": "小计加起来",
      "hint": "三样都要加进去",
      "why": "16.5 + 4.5 + 2.5 = 23.5；50 − 23.5 = 26.5",
      "tag": "三样"
    },
    {
      "id": "D3-4",
      "mode": "cash",
      "customer": "菜摊大叔",
      "avatar": "👨‍🍳",
      "item": "补货",
      "order": "猪肉半斤、香蕉 2 斤。",
      "items": [
        {
          "name": "猪肉",
          "emoji": "🥩",
          "price": 18,
          "qty": 0.5,
          "unit": "斤"
        },
        {
          "name": "香蕉",
          "emoji": "🍌",
          "price": 4.5,
          "qty": 2,
          "unit": "斤"
        }
      ],
      "pay": 50,
      "subs": [
        9,
        9
      ],
      "total": 18,
      "change": 32,
      "pill": "半斤也要乘",
      "hint": "半斤就是 0.5 斤",
      "why": "9 + 9 = 18；50 − 18 = 32",
      "tag": "半斤"
    },
    {
      "id": "D3-5",
      "mode": "cash",
      "customer": "小同学",
      "avatar": "🧑",
      "item": "文具",
      "order": "2 支铅笔、1 本本子、1 块橡皮。",
      "items": [
        {
          "name": "铅笔",
          "emoji": "✏️",
          "price": 1.5,
          "qty": 2,
          "unit": "支"
        },
        {
          "name": "本子",
          "emoji": "📒",
          "price": 3.5,
          "qty": 1,
          "unit": "本"
        },
        {
          "name": "橡皮",
          "emoji": "🧽",
          "price": 1,
          "qty": 1,
          "unit": "块"
        }
      ],
      "pay": 20,
      "subs": [
        3,
        3.5,
        1
      ],
      "total": 7.5,
      "change": 12.5,
      "pill": "小计加起来",
      "hint": "3 + 3.5 + 1",
      "why": "3 + 3.5 + 1 = 7.5；20 − 7.5 = 12.5",
      "tag": "文具"
    },
    {
      "id": "D3-6",
      "mode": "ledger",
      "customer": "阿福爷爷",
      "avatar": "👴",
      "item": "爱心角新货",
      "order": "新到的爱心物资还没写价签：每样 t 元，卖出 6 个，先付了 100 元。",
      "opts": [
        "100 − 6t",
        "6t − 100",
        "100 + 6t",
        "6t"
      ],
      "ok": "100 − 6t",
      "wrongs": {
        "6t − 100": "顺序反了：找回 = 付的 − 花的",
        "100 + 6t": "花的钱要减掉：100 − 6t",
        "6t": "6t 是花掉的，还要从 100 减"
      },
      "pill": "先乘再减",
      "hint": "找回 = 付的 − 花的",
      "why": "找回 = 100 − 6t",
      "tag": "记账"
    }
  ]
};

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;
  var SHELF = FALLBACK.shelf;

  /* ---------- 存储（AX-15 / AX-21） ---------- */
  var K_DONE = 'd3.done', K_STARS = 'd3.stars', K_TRAIN = 'd3.train';
  function sget(k, d) {
    try {
      if (window.MM) return window.MM.get(k, d);
      var v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch (e) { return d; }
  }
  function sset(k, v) {
    try {
      if (window.MM) return window.MM.set(k, v);
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { }
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var PASS = sget(K_TRAIN, []); if (!(PASS instanceof Array)) PASS = [];

  function trainAll() { return PASS.length >= (TRAIN.cards || []).length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }
  function firstUnfinishedLevel() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function isUnlocked(i) { return i === 0 || DONE.indexOf(LEVELS[i - 1].id) >= 0; }

  /* ---------- 工具 ---------- */
  function $(id) { return document.getElementById(id); }
  function fmt(v) {
    if (typeof v === 'string') return v;
    var s = Math.round(Number(v) * 1e6) / 1e6;
    return String(s);
  }
  function same(a, b) { return Math.abs(Number(a) - Number(b)) < 1e-6; }
  var money = function (v) { return fmt(v) + ' 元'; };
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
  function starsHtml(n) {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < n ? '⭐' : '<span class="off">⭐</span>';
    return h;
  }

  /* ---------- 屏幕 ---------- */
  var SCREENS = ['p0', 'pTrain', 'p1', 'p2'];
  function show(id) {
    SCREENS.forEach(function (s) { if ($(s)) $(s).classList.toggle('on', s === id); });
    try { window.scrollTo(0, 0); } catch (e) { }
  }

  /* ---------- 反馈 ---------- */
  function say(sel, kind, big, why) {
    var n = typeof sel === 'string' ? $(sel) : sel;
    if (!n) return;
    n.className = 'feedback ' + kind;
    n.innerHTML = '<span class="big">' + big + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay(sel) {
    var n = typeof sel === 'string' ? $(sel) : sel;
    if (!n) return;
    n.className = 'feedback';
    n.innerHTML = '';
  }

  /* ================= 按键输入 ================= */
  var KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];
  /* 键盘：数字 + 退格 + 「确认」大按钮（家长 2026-12-06 定：按确认才判，不自动判） */
  function buildKeypad(box, onKey) {
    box.innerHTML = '';
    KEYS.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kbtn' + (k === '⌫' ? ' fn' : '');
      b.textContent = k === '⌫' ? '⌫' : k;
      b.setAttribute('aria-label', k === '⌫' ? '退格' : k);
      b.onclick = function () { onKey(k); };
      box.appendChild(b);
    });
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'kbtn ok';
    ok.textContent = '✓ 确认';
    ok.setAttribute('aria-label', '确认答案');
    ok.onclick = function () { onKey('✓'); };
    box.appendChild(ok);
  }
  function evalInput(text) {
    if (text === '' || text === '.' || text === '-') return NaN;
    var v = Number(text);
    return isFinite(v) ? v : NaN;
  }

  /* ================= P0 ================= */
  function renderP0() {
    var done = DONE.length, all = done >= LEVELS.length && trainAll();
    $('p0').dataset.state = all ? 'cleared' : (done > 0 ? 'ongoing' : 'fresh');
    var n = TRAIN.cards.length, k = PASS.length;
    $('btnTrain').hidden = !trainAll();
    $('btnTrain').textContent = '🎓 复习训练卡';
    $('btnStart').hidden = !trainAll();
    $('btnStart').textContent = (done >= LEVELS.length ? '↺ 再来一轮' : (done > 0 ? '▶ 继续第 ' + (firstUnfinishedLevel() + 1) + ' 关' : '▶ 开工'));
    $('npcLine').innerHTML = !trainAll()
      ? ('先学完 <b>' + n + ' 张卡</b>，再接单。<br>前台算钱，后台记账。')
      : (done >= LEVELS.length
        ? '今天的单子都做完啦！<br><b>爱心箱满了 ❤</b>'
        : (done > 0 ? ('上次做到第 ' + (firstUnfinishedLevel() + 1) + ' 单。<br><b>接着来吧。</b>')
          : '今天你来当小帮手。<br><b>先算每样多少钱。</b>'));

    var g = $('lvgrid');
    g.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var d = DONE.indexOf(L.id) >= 0;
      var open = trainAll() && isUnlocked(idx);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (d ? ' done' : '') + (open ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (idx + 1) + ' 关</span>' +
        '<span class="ico">' + (d ? '✅' : (open ? (L.mode === 'cash' ? '🏪' : '📒') : '🔒')) + '</span>' +
        '<span class="nm">' + L.customer + '</span>';
      b.onclick = function () {
        if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
        if (!open) { $('npcLine').innerHTML = '先过第 ' + idx + ' 单'; return; }
        startLevel(idx);
      };
      g.appendChild(b);
    });
    $('ver').textContent = (window.GRADES && window.GRADES.appVersion) || 'v0.14.0';
  }

  /* ================= 训练 ================= */
  var T = { i: 0, card: null, stage: 'see', step: 0, cardDone: false, input: '', timer: null, timer2: null };

  function trainData(card, useSolo) {
    if (useSolo && card.solo) return card.solo;
    return card;
  }
  function cashSubs(items) {
    return (items || []).map(function (it) { return Math.round(Number(it.price) * Number(it.qty) * 100) / 100; });
  }
  function cashInfo(d) {
    var subs = cashSubs(d.items);
    var total = Math.round(subs.reduce(function (a, b) { return a + b; }, 0) * 100) / 100;
    var pay = d.pay == null ? null : Number(d.pay);
    return { subs: subs, total: total, pay: pay, change: pay == null ? null : Math.round((pay - total) * 100) / 100 };
  }
  function trainQuestion(card, useSolo) {
    var d = trainData(card, useSolo);
    if (card.mode === 'ledger') {
      return { type: 'opt', q: d.order, opts: d.opts.slice(), ok: d.ok, why: '想一想：几个就乘几，再看得加还是减。' };
    }
    if (card.mode === 'pair') {
      var a = d.ask;
      return { type: 'opt', q: a.q, opts: a.opts.slice(), ok: a.ok, why: '价签没写数字，就用字母表示。' };
    }
    var info = cashInfo(d);
    if (d.ask === 'sub') {
      var it = d.items[0];
      var sub = Math.round(Number(it.price) * Number(it.qty) * 100) / 100;
      return { type: 'num', q: fmt(it.price) + ' × ' + fmt(it.qty) + ' = ?', target: sub, why: fmt(it.price) + ' 元一个，买 ' + fmt(it.qty) + ' 个。' };
    }
    if (d.ask === 'total') {
      return { type: 'num', q: '小计加起来 = ?', target: info.total, why: '把每样的小计加起来（每样先 单价 × 数量）。' };
    }
    return { type: 'num', q: '付 ' + fmt(info.pay) + ' − ' + fmt(info.total) + ' = ?', target: info.change, why: '找回 = 付的钱 − 总价。' };
  }

  function openTrain(i) {
    T.i = Math.max(0, Math.min(i, TRAIN.cards.length - 1));
    T.card = TRAIN.cards[T.i];
    T.stage = 'see'; T.step = 0; T.cardDone = false; T.input = '';
    clearTimeout(T.timer); clearTimeout(T.timer2);
    clearSay('tFeedback');
    show('pTrain');
    renderTrain();
  }
  function renderTrain() {
    var c = T.card;
    if (!c) return;
    $('tPill').textContent = (T.i + 1) + ' / ' + TRAIN.cards.length;
    $('tStagePill').textContent = T.stage === 'see' ? '① 看' : '② 自己做';
    [].forEach.call($('tSteps').querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === T.stage);
      p.classList.toggle('done', T.stage === 'solo' && k === 'see');
    });
    $('tTitle').textContent = c.pill || c.title;

    /* 算式区 */
    var d = trainData(c, T.stage === 'solo');   /* AX-20：只有「自己来」才用 solo 数据 */
    var orig = $('tExprOrig'), cur = $('tExprCur'), pair = $('tPair');
    orig.hidden = false; cur.hidden = false; pair.hidden = true;
    if (c.mode === 'pair') {
      orig.hidden = true; cur.hidden = true; pair.hidden = false;
      pair.innerHTML = (d.rows || []).map(function (r) {
        return '<div class="prow"><span>' + r.what + '：</span><span class="num">' + r.num + '</span>' +
          '<span>｜</span><span class="let">' + r.letter + '</span></div>';
      }).join('');
    } else if (c.mode === 'ledger') {
      orig.textContent = '单子：' + d.order;
      cur.textContent = T.stage === 'see' ? '' : '写法：?';
    } else {
      var info = cashInfo(d);
      orig.textContent = '顾客要：' + (d.items || []).map(function (it) {
        return it.emoji + ' ' + it.name + ' ' + fmt(it.price) + ' 元/' + it.unit + ' × ' + fmt(it.qty) + ' ' + it.unit;
      }).join('；');
      var q = '';
      if (T.stage !== 'see') {
        var qq = trainQuestion(c, T.stage === 'solo');
        q = qq.q;
      }
      cur.textContent = q;
    }

    /* 主体 */
    var body = $('tBody');
    body.innerHTML = '';
    var act = document.querySelector('#pTrain .actions');
    if (act) act.hidden = (T.stage !== 'see');
    if (T.stage === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      body.appendChild(ul);
      $('tNext').hidden = false;
      $('tNext').textContent = '自己做';
      return;
    }
    var step = trainQuestion(c, T.stage === 'solo');
    if (step.type === 'opt') {
      var box = document.createElement('div');
      box.className = 'opts two';
      step.opts.forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = v;
        b.onclick = function () { ansTrainOpt(v, b, step); };
        box.appendChild(b);
      });
      body.appendChild(box);
    } else {
      T.input = '';
      var ib = document.createElement('div');
      ib.className = 'inputbox';
      ib.innerHTML = '<span class="ibval" id="tIbVal"></span><span class="caret"></span>';
      body.appendChild(ib);
      var kp = document.createElement('div');
      kp.className = 'keypad';
      body.appendChild(kp);
      buildKeypad(kp, function (k) { trainKey(k); });
      $('tNext').hidden = true;
      updateTrainInput();
    }
  }
  function updateTrainInput() {
    var v = $('tIbVal');
    if (v) v.textContent = T.input;
  }
  function trainKey(k) {
    if (k === '✓') { gradeTrain(); return; }
    if (k === '⌫') T.input = T.input.slice(0, -1);
    else if (k === '.' && T.input.indexOf('.') >= 0) { /* 忽略 */ }
    else if (T.input.length < 9) T.input += k;
    updateTrainInput();
  }
  function gradeTrain() {
    var step = trainQuestion(T.card, T.stage === 'solo');
    if (T.input === '') { say('tFeedback', 'tip', '先输入答案', '写完再点确认'); return; }
    if (same(evalInput(T.input), step.target)) { ansTrainNum(step); return; }
    ansTrainWrong(step);
  }
  function ansTrainNum(step) {
    clearTimeout(T.timer); clearTimeout(T.timer2);
    T.input = '';
    updateTrainInput();
    say('tFeedback', 'ok', '对了！', fmt(step.target));
    trainAdvance();
  }
  function ansTrainWrong(step) {
    clearTimeout(T.timer); clearTimeout(T.timer2);
    say('tFeedback', 'no', '再想想', step.why || '再算一次');
    pulse($('tFeedback'), 'bump');
  }
  function ansTrainOpt(v, btn, step) {
    if (String(v) === String(step.ok)) {
      btn.classList.add('right');
      say('tFeedback', 'ok', '对了！', step.why || '');
      trainAdvance();
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    say('tFeedback', 'no', '再想想', step.why || '先想清楚是乘还是加。');
  }
  function trainAdvance() {
    var c = T.card;
    if (T.stage === 'guided') {
      T.stage = 'solo'; T.step = 0; T.cardDone = false;
      setTimeout(function () {
        say('tFeedback', 'tip', '换一题，你来！');
        renderTrain();
      }, 1100);
      return;
    }
    T.cardDone = true;
    if (PASS.indexOf(c.id) < 0) { PASS.push(c.id); sset(K_TRAIN, PASS); }
    if (trainAll()) {
      say('tFeedback', 'ok', '🎉 学会啦！上岗', '');
      setTimeout(function () { startLevel(firstUnfinishedLevel()); }, 1600);
    } else {
      say('tFeedback', 'ok', '这张过了', '');
      setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1500);
    }
  }
  function trainNext() {
    if (T.stage === 'see') { T.stage = 'solo'; T.step = 0; renderTrain(); return; }
    openTrain(firstUnfinishedCard());
  }

  /* ================= 关卡 ================= */
  var S = {
    i: 0, L: null, mode: 'cash', phase: 'pick',
    tab: 0, cart: [], stage: 'sub', cur: 0,
    filled: {}, input: '', timer: null, timer2: null,
    stars: 3, hintUsed: false, errors: 0, hist: [], done: false
  };

  function startLevel(i) {
    S.i = Math.max(0, Math.min(i, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.mode = S.L.mode;
    S.phase = S.mode === 'cash' ? 'pick' : 'read';
    S.tab = 0;
    S.cart = []; S.stage = 'total'; S.cur = 0; S.filled = {};
    S.input = ''; S.stars = 3; S.hintUsed = false; S.errors = 0; S.hist = []; S.done = false;
    clearTimeout(S.timer); clearTimeout(S.timer2);
    clearSay('feedback');
    show('p1');
    render();
  }

  function render() {
    var L = S.L;
    if (!L) return;
    $('lvPill').textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 单';
    $('tagPill').textContent = L.tag || '';
    $('lvLamp').textContent = L.pill || '';
    $('stars').innerHTML = starsHtml(S.stars);
    /* 顾客：头像 + 气泡（他说要买什么 + 手里多少钱） */
    var wants = (L.items || []).map(function (it) {
      return '<span class="oi"><b>' + it.emoji + '</b>' + it.name +
        ' <em>×' + fmt(it.qty) + ' ' + it.unit + '</em></span>';
    }).join('');
    if ($('ava')) $('ava').textContent = L.avatar || '🧑';
    if ($('cname')) $('cname').textContent = L.customer || '顾客';
    $('order').innerHTML =
      '<p class="say">' + L.order + '</p>' +
      (wants ? '<div class="wants">' + wants + '</div>' : '') +
      (S.mode === 'cash'
        ? '<span class="money">💵 手里 ' + fmt(L.pay) + ' 元</span>'
        : '<span class="money doc">📒 价签还没写</span>');

    /* 步骤条 */
    var sd = $('stepbar').querySelectorAll('.sd');
    var labels = S.mode === 'cash' ? ['① 逛超市', '② 算钱', '③ 交小票'] : ['① 读单子', '② 写式子', '③ 记上'];
    [].forEach.call(sd, function (d, k) { d.textContent = labels[k]; d.hidden = false; });
    var cur = S.mode === 'cash'
      ? (S.phase === 'pick' ? 'pick' : (S.phase === 'calc' ? 'calc' : 'submit'))
      : (S.phase === 'read' ? 'pick' : (S.phase === 'choose' ? 'calc' : 'submit'));
    [].forEach.call(sd, function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === cur);
      d.classList.toggle('done', (cur === 'calc' && k === 'pick') || (cur === 'submit' && k !== 'submit') || S.phase === 'done');
    });

    if (S.mode === 'cash') {
      $('pPick').hidden = S.phase !== 'pick';
      $('pCalc').hidden = S.phase !== 'calc';
      $('pLedger').hidden = true;
      if (S.phase === 'pick') renderMarket();
      if (S.phase === 'calc') renderCashCalc();
    } else {
      $('pPick').hidden = true;
      $('pCalc').hidden = true;
      $('pLedger').hidden = S.phase === 'done';
      if (S.phase === 'read' || S.phase === 'choose') renderLedger();
    }
    if ($('cartbar')) $('cartbar').hidden = !(S.mode === 'cash' && S.phase === 'pick');

    $('btnSubmit').hidden = S.phase !== 'submit';
    $('btnSubmit').textContent = S.mode === 'cash' ? '🧾 交小票' : '✔ 记上';
    $('btnNext').hidden = S.phase !== 'done';
    $('btnNext').textContent = (S.i + 1 < LEVELS.length) ? '下一单 →' : '看小票 →';
  }

  /* ---------- 收银台 ① 逛超市挑货 ---------- */
  var CAT_EMO = { '蔬菜': '🥬', '水果': '🍎', '肉类': '🥩', '蛋奶': '🥛', '甜点': '🍰', '零食': '🍪', '文具': '✏️' };
  function renderMarket() {
    var box = $('aisles');
    if (!box) return;
    box.innerHTML = '';
    Object.keys(SHELF).forEach(function (cat) {
      var sec = document.createElement('section');
      sec.className = 'aisle';
      sec.innerHTML = '<div class="aisleSign">' + (CAT_EMO[cat] || '🛒') + ' ' + cat + '</div>';
      var rack = document.createElement('div');
      rack.className = 'rack';
      (SHELF[cat] || []).forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'goods';
        var got = S.cart.filter(function (c) { return c.name === g.name; })[0];
        b.innerHTML = '<span class="emo">' + g.emoji + '</span><span class="nm">' + g.name + '</span>' +
          '<span class="tag">' + fmt(g.price) + '<span class="u">元/' + g.unit + '</span></span>' +
          (got ? '<span class="incart">×' + fmt(got.qty) + '</span>' : '');
        b.onclick = function () { askQty(g); };
        rack.appendChild(b);
      });
      sec.appendChild(rack);
      box.appendChild(sec);
    });
    renderCart();
    $('btnToCalc').disabled = S.cart.length === 0;
  }
  function askQty(goods) {
    var L = S.L;
    var onList = (L.items || []).some(function (it) { return it.name === goods.name; });
    if (!onList) { say('feedback', 'tip', '清单上没有这个', '看看顾客要买什么'); return; }
    var opts = goods.unit === '斤' ? [0.5, 1, 1.5, 2] : [1, 2, 3, 4];
    $('qtyTitle').textContent = goods.emoji + ' ' + goods.name + ' · 要多少？';
    var box = $('qtyOpts');
    box.innerHTML = '';
    opts.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = fmt(q) + ' ' + goods.unit;
      b.onclick = function () { addToCart(goods, q); $('qtyLayer').hidden = true; };
      box.appendChild(b);
    });
    $('qtyLayer').hidden = false;
  }
  function addToCart(goods, qty) {
    var ex = null;
    S.cart.forEach(function (c) { if (c.name === goods.name) ex = c; });
    if (ex) ex.qty = qty;
    else S.cart.push({ name: goods.name, emoji: goods.emoji, price: Number(goods.price), qty: Number(qty), unit: goods.unit });
    S.hist.push({ cart: JSON.parse(JSON.stringify(S.cart)) });
    clearSay('feedback');
    renderMarket();
  }
  function removeFromCart(name) {
    S.cart = S.cart.filter(function (c) { return c.name !== name; });
    S.hist.push({ cart: JSON.parse(JSON.stringify(S.cart)) });
    renderMarket();
  }
  function renderCart() {
    var cart = $('cart');
    if (!S.cart.length) { cart.innerHTML = '🛒 还没拿东西'; return; }
    cart.innerHTML = S.cart.map(function (c) {
      return '<div class="ci"><span><span class="ce">' + c.emoji + '</span>' + c.name +
        ' <span class="cq">× ' + fmt(c.qty) + ' ' + c.unit + '</span></span>' +
        '<button class="rm" data-n="' + c.name + '" type="button">✕</button></div>';
    }).join('');
    [].forEach.call(cart.querySelectorAll('.rm'), function (b) {
      b.onclick = function () { removeFromCart(b.dataset.n); };
    });
  }
  function cartMatches() {
    var L = S.L;
    if (S.cart.length !== (L.items || []).length) return false;
    return (L.items || []).every(function (it) {
      return S.cart.some(function (c) { return c.name === it.name && same(c.qty, it.qty); });
    });
  }
  function cartTotals() {
    var subs = S.cart.map(function (c) { return Math.round(Number(c.price) * Number(c.qty) * 100) / 100; });
    var total = Math.round(subs.reduce(function (a, b) { return a + b; }, 0) * 100) / 100;
    var change = Math.round((Number(S.L.pay) - total) * 100) / 100;
    return { subs: subs, total: total, change: change };
  }

  /* ---------- 收银台 ② 算钱（收银机） ---------- */
  function renderCashCalc() {
    var L = S.L, t = cartTotals();
    var h = '<div class="rhead">🧾 收银机</div>';
    S.cart.forEach(function (c) {
      h += '<div class="rline"><span class="emo">' + c.emoji + '</span>' +
        '<span class="rn">' + c.name + '</span>' +
        '<span class="rq">' + fmt(c.price) + ' × ' + fmt(c.qty) + ' ' + c.unit + '</span></div>';
    });
    h += '<div class="el"><span class="num">一共</span><span class="eq">=</span>' +
      '<span class="blank' + (S.filled.total ? ' fill' : ' act') + '">' +
      (S.filled.total ? fmt(t.total) : (S.stage === 'total' ? (S.input || '') : '')) + '</span></div>';
    if (S.filled.total) {
      h += '<div class="el"><span class="num">付 ' + fmt(L.pay) + '</span><span class="op">−</span>' +
        '<span class="num">' + fmt(t.total) + '</span><span class="eq">=</span>' +
        '<span class="blank' + (S.filled.change ? ' fill' : ' act') + '">' +
        (S.filled.change ? fmt(t.change) : (S.stage === 'change' ? (S.input || '') : '')) + '</span></div>';
    }
    $('exprBlock').innerHTML = h;
    $('ibVal').textContent = S.input;
    buildKeypad($('keypad'), function (k) { levelKey(k); });
  }
  function levelKey(k) {
    if (k === '✓') { gradeCash(); return; }
    if (k === '⌫') S.input = S.input.slice(0, -1);
    else if (k === '.' && S.input.indexOf('.') >= 0) { /* 忽略 */ }
    else if (S.input.length < 9) S.input += k;
    renderCashCalc();
  }
  function gradeCash() {
    var L = S.L, t = cartTotals();
    var kind = S.stage === 'total' ? 'total' : 'change';
    var target = kind === 'total' ? t.total : t.change;
    if (S.input === '') { say('feedback', 'tip', '先输入答案', '写完再点确认'); return; }
    var v = evalInput(S.input);
    if (!isNaN(v) && same(v, target)) {
      S.input = '';
      if (kind === 'total') {
        S.filled.total = true;
        if (L.pay == null) { S.phase = 'submit'; }
        else { S.stage = 'change'; }
        say('feedback', 'ok', '一共 ' + fmt(target) + ' 元', L.pay == null ? '点「交小票」' : ('付 ' + fmt(L.pay) + ' − ' + fmt(target) + ' = ?'));
      } else {
        S.filled.change = true;
        S.phase = 'submit';
        say('feedback', 'ok', '找零 ' + fmt(target) + ' 元', '点「交小票」就好');
      }
      render();
      return;
    }
    cashWrong(kind, v);
  }
  function cashWrong(kind, v) {
    S.errors++;
    S.stars = Math.max(1, Math.min(S.stars, 2));
    $('stars').innerHTML = starsHtml(S.stars);
    var L = S.L, t = cartTotals(), msg;
    /* 家长定的口径：答错只说「再想想」和方向，不报答案、不列小计结果 */
    if (kind === 'total') {
      if (t.subs.some(function (s) { return same(v, s); })) msg = ['咦？这只是一样的钱', '每样都要乘，再把几样加起来'];
      else if (!isNaN(v) && v > t.total) msg = ['咦？算多了', '再对一遍每样的钱'];
      else msg = ['咦？再想想', '每样先算 单价 × 数量，再加起来'];
    } else {
      if (same(v, Number(L.pay) + t.total)) msg = ['咦？找零是减法', '付的钱 − 一共'];
      else if (same(v, t.total - Number(L.pay))) msg = ['咦？反了', '付的钱 − 一共'];
      else if (fmt(v).replace('.', '').split('').sort().join('') === fmt(t.change).replace('.', '').split('').sort().join('')) {
        msg = ['咦？数字对了、数位反了', '再想一次：付的钱 − 一共'];
      } else msg = ['咦？再想想', '找零 = 付的钱 − 一共'];
    }
    say('feedback', 'no', msg[0], msg[1]);
    pulse($('feedback'), 'bump');
    render();
  }

  /* ---------- 记账台 ---------- */
  function renderLedger() {
    var L = S.L;
    $('ldQ').textContent = S.phase === 'read' ? '先看清单子：要买几样、每样多少、要不要加/减。' : '这笔账怎么记？';
    var box = $('ldOpts');
    box.innerHTML = '';
    if (S.phase === 'choose') {
      shuffle(L.opts.slice()).forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = v;
        b.onclick = function () { pickLedger(v, b); };
        box.appendChild(b);
      });
      $('btnLdRead').hidden = false;
    } else {
      $('btnLdRead').hidden = true;
    }
  }
  function pickLedger(v, btn) {
    var L = S.L;
    if (String(v) === String(L.ok)) {
      btn.classList.add('right');
      say('feedback', 'ok', '对了！', L.why || '');
      S.phase = 'submit';
      render();
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    S.errors++;
    S.stars = Math.max(1, Math.min(S.stars, 2));
    $('stars').innerHTML = starsHtml(S.stars);
    var why = (L.wrongs && L.wrongs[v]) || '再想想：先乘，再看得加还是减。';
    say('feedback', 'no', '咦？再想想', why);
    pulse($('feedback'), 'bump');
  }

  /* ---------- ③ 交小票 / 记上 ---------- */
  function submitLevel() {
    var L = S.L;
    if (S.mode === 'cash') {
      if (!cartMatches()) {
        S.errors++;
        S.stars = Math.max(1, Math.min(S.stars, 2));
        $('stars').innerHTML = starsHtml(S.stars);
        var bad = (L.items || []).filter(function (it) {
          var c = S.cart.filter(function (x) { return x.name === it.name; })[0];
          return !c || !same(c.qty, it.qty);
        })[0];
        if (bad) say('feedback', 'no', '咦？数量不对', '清单要 ' + fmt(bad.qty) + ' ' + bad.unit + ' ' + bad.name);
        else say('feedback', 'no', '咦？多拿了东西', '看看清单上有几样');
        pulse($('feedback'), 'bump');
        return;
      }
      var t = cartTotals();
      if (t.total > Number(L.pay)) {
        S.errors++;
        S.stars = Math.max(1, Math.min(S.stars, 2));
        $('stars').innerHTML = starsHtml(S.stars);
        say('feedback', 'no', '咦？钱不够', '一共 ' + fmt(t.total) + ' 元，手里只有 ' + fmt(L.pay) + ' 元');
        pulse($('feedback'), 'bump');
        return;
      }
    }
    finishLevel();
  }
  function finishLevel() {
    var L = S.L;
    S.phase = 'done';
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    render();
    var ans = S.mode === 'cash'
      ? (cartTotals().total + ' 元，找 ' + cartTotals().change + ' 元')
      : ('式子：' + L.ok);
    say('feedback', 'ok', '🎉 ' + ans + '！', (L.why || '') +
      '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
    pulse($('stars'), 'pop');
  }

  /* ---------- 撤销 / 重来 / 提示 / 下一关 ---------- */
  function undo() {
    if (S.phase === 'pick') {
      if (!S.cart.length) { say('feedback', 'tip', '没有可撤销的', '还没拿东西'); return; }
      S.cart.pop();
      renderMarket();
      say('feedback', 'tip', '已撤销一步', '');
      return;
    }
    if (S.phase === 'calc') {
      if (S.input) { S.input = ''; renderCashCalc(); say('feedback', 'tip', '清空了', '再输一次'); return; }
      say('feedback', 'tip', '没有可撤销的', '已经答对的不退');
      return;
    }
    if (S.phase === 'choose') { S.phase = 'read'; render(); return; }
    say('feedback', 'tip', '没有可撤销的', '');
  }
  function resetLevel() {
    startLevel(S.i);
    say('feedback', 'tip', '已重来本单', '星级也回到三颗星');
  }
  function showHint() {
    var paid = false;
    try { paid = !!(window.MM && MM.hintByCoin && MM.hintByCoin()); } catch (e) { paid = false; }
    if (!paid) { S.hintUsed = true; S.stars = 1; $('stars').innerHTML = starsHtml(S.stars); }
    $('hintText').innerHTML = (S.L.hint || '') + '<br><br>原理：' + (S.L.why || '');
    $('hintTip').textContent = paid ? '花了 3 币，本关星保住。' : '用过提示，本关最多 1 星。';
    $('hintLayer').hidden = false;
  }
  function nextLevel() {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  }
  function renderP2() {
    var total = 0;
    var list = $('slipList');
    list.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0;
      total += st;
      var ans = L.mode === 'cash'
        ? ('合计 ' + fmt(L.total) + ' 元 · 付 ' + fmt(L.pay) + ' · 找 ' + fmt(L.change))
        : ('式子：' + L.ok);
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + L.customer + '</span>' +
        '<span class="ans">' + ans + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      list.appendChild(line);
    });
    $('p2cnt').textContent = DONE.length + ' / ' + LEVELS.length;
    $('p2total').innerHTML = '❤ 爱心箱 ' + DONE.length + ' / ' + LEVELS.length +
      (DONE.length >= LEVELS.length ? '　🏆 小帮手出师' : '') + '<br>共 ' + total + ' ⭐';
  }

  /* ---------- 清进度 ---------- */
  var clearArm = false;
  function clearProgress() {
    var b = $('btnClear');
    if (!clearArm) {
      clearArm = true; b.textContent = '再点一次确认';
      setTimeout(function () { if (clearArm) { clearArm = false; b.textContent = '清除进度'; } }, 4000);
      return;
    }
    clearArm = false; b.textContent = '清除进度';
    DONE = []; STARS = {}; PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, PASS);
    renderP0();
  }

  /* ================= 数据自检（§8.4） ================= */
  function validate(levels, training) {
    var errs = [];
    function num(v) { return Math.round(Number(v) * 100) / 100; }
    function chkPill(tag, d) {
      if (!d.pill) errs.push(tag + ' 缺黄灯 pill');
      else if (String(d.pill).length > 10) errs.push(tag + ' 黄灯 >10 字：' + d.pill);
    }
    function chkCash(tag, d) {
      if (!d.items || !d.items.length) { errs.push(tag + ' 缺 items'); return; }
      d.items.forEach(function (it) {
        if (!(Number(it.price) > 0)) errs.push(tag + ' 单价非正：' + it.name);
        if (!(Number(it.qty) > 0)) errs.push(tag + ' 数量非正：' + it.name);
        if (Math.abs(Math.round(Number(it.price) * 100) - Number(it.price) * 100) > 1e-6) errs.push(tag + ' 单价超过两位小数：' + it.price);
        if (!it.unit) errs.push(tag + ' 缺单位：' + it.name);
      });
      var subs = cashSubs(d.items);
      var total = num(subs.reduce(function (a, b) { return a + b; }, 0));
      if (d.pay != null) {
        var ch = num(Number(d.pay) - total);
        if (ch < 0) errs.push(tag + ' 付款不够（合计 ' + total + '）');
        if (ch >= Number(d.pay)) errs.push(tag + ' 找零 ≥ 付款');
      }
      if (d.subs) {
        if (JSON.stringify(d.subs.map(num)) !== JSON.stringify(subs.map(num))) errs.push(tag + ' subs 与 items 不符');
        if (num(d.total) !== total) errs.push(tag + ' total ' + d.total + ' ≠ ' + total);
        if (d.pay != null && num(d.change) !== num(Number(d.pay) - total)) errs.push(tag + ' change 不符');
      }
    }
    function chkLedger(tag, d) {
      if (!d.opts || d.opts.length !== 4) errs.push(tag + ' opts 应为 4 个');
      else if (d.opts.indexOf(d.ok) < 0) errs.push(tag + ' ok 不在 opts 里');
      else if (new Set(d.opts).size !== 4) errs.push(tag + ' opts 有重复');
      if (!d.order) errs.push(tag + ' 缺 order');
    }

    var cards = (training && training.cards) || [];
    if (cards.length !== 7) errs.push('训练卡应为 7 张，实际 ' + cards.length);
    var ids = {};
    cards.forEach(function (c) {
      var tag = 'D3/' + c.id;
      if (ids[c.id]) errs.push(tag + ' id 重复');
      ids[c.id] = 1;
      chkPill(tag, c);
      if (!c.solo) { errs.push(tag + ' 缺 solo'); return; }
      if (c.mode === 'cash') { chkCash(tag + '/跟做', c); chkCash(tag + '/自己来', c.solo); }
      else if (c.mode === 'ledger') { chkLedger(tag + '/跟做', c); chkLedger(tag + '/自己来', c.solo); }
      else if (c.mode === 'pair') {
        if (!c.rows || !c.rows.length) errs.push(tag + ' 对照卡缺 rows');
        if (!c.ask || !c.solo.ask) errs.push(tag + ' 对照卡缺 ask');
        else if (c.ask.ok === c.solo.ask.ok) errs.push(tag + ' 对照卡两轮答案相同');
      } else errs.push(tag + ' mode 非法：' + c.mode);
    });

    if (!levels || levels.length !== 6) errs.push('正式关应为 6 关，实际 ' + (levels ? levels.length : 0));
    var lids = {};
    (levels || []).forEach(function (L) {
      var tag = 'D3/' + L.id;
      if (lids[L.id]) errs.push(tag + ' id 重复');
      lids[L.id] = 1;
      chkPill(tag, L);
      if (!L.tag || String(L.tag).length > 5) errs.push(tag + ' tag 应 ≤5 字');
      if (!L.hint || !L.why) errs.push(tag + ' 缺 hint/why');
      if (L.mode === 'cash') chkCash(tag, L);
      else if (L.mode === 'ledger') chkLedger(tag, L);
      else errs.push(tag + ' mode 非法：' + L.mode);
    });

    /* AX-24：正式关不得重复训练题 */
    var usedPair = {}, usedExpr = {};
    function notePair(d, tag) { (d.items || []).forEach(function (it) { usedPair[Number(it.price) + '×' + Number(it.qty)] = tag; }); }
    cards.forEach(function (c) {
      if (c.mode === 'cash') { notePair(c, c.id + '/跟做'); notePair(c.solo, c.id + '/自己来'); }
      if (c.mode === 'ledger') { usedExpr[c.ok] = c.id + '/跟做'; usedExpr[c.solo.ok] = c.id + '/自己来'; }
      if (c.mode === 'pair' && c.ask) { usedExpr[c.ask.ok] = c.id + '/跟做'; usedExpr[c.solo.ask.ok] = c.id + '/自己来'; }
    });
    (levels || []).forEach(function (L) {
      if (L.mode === 'cash') {
        (L.items || []).forEach(function (it) {
          var k = Number(it.price) + '×' + Number(it.qty);
          if (usedPair[k]) errs.push('D3/' + L.id + ' 的 ' + k + ' 与训练卡 ' + usedPair[k] + ' 重复（AX-24）');
        });
      } else if (L.mode === 'ledger' && usedExpr[L.ok]) {
        errs.push('D3/' + L.id + ' 的式 ' + L.ok + ' 与训练卡 ' + usedExpr[L.ok] + ' 重复（AX-24）');
      }
    });

    /* 货架单价与关卡一致 */
    var shelfPrice = {};
    Object.keys(SHELF).forEach(function (k) { (SHELF[k] || []).forEach(function (g) { shelfPrice[g.name] = Number(g.price); }); });
    cards.concat(levels || []).forEach(function (d) {
      (d.items || []).forEach(function (it) {
        if (shelfPrice[it.name] !== undefined && shelfPrice[it.name] !== Number(it.price)) {
          errs.push('单价与货架不符：' + it.name + ' ' + it.price + ' ≠ ' + shelfPrice[it.name]);
        }
      });
    });

    if (errs.length && window.console) console.warn('[D3 数据自检]', errs);
    return errs;
  }

  /* ================= 事件绑定 ================= */
  function bind() {
    $('btnStart').onclick = function () {
      if (!trainAll()) return openTrain(firstUnfinishedCard());
      startLevel(DONE.length >= LEVELS.length ? 0 : firstUnfinishedLevel());
    };
    $('btnTrain').onclick = function () { openTrain(firstUnfinishedCard()); };
    $('trainBack').onclick = function () { renderP0(); show('p0'); };
    $('tSkip').onclick = function () { renderP0(); show('p0'); };
    $('tNext').onclick = trainNext;
    $('btnBack').onclick = function () { renderP0(); show('p0'); clearSay('feedback'); };
    $('btnToCalc').onclick = function () {
      S.phase = 'calc'; S.stage = 'total'; S.cur = 0; S.filled = {}; S.input = '';
      clearSay('feedback'); render();
    };
    $('btnLdRead').onclick = function () { S.phase = 'read'; render(); };
    $('pLedger').addEventListener('click', function (e) {
      if (S.phase !== 'read') return;
      if (e.target && e.target.id === 'ldQ') return;
    });
    $('btnSubmit').onclick = submitLevel;
    $('btnUndo').onclick = undo;
    $('btnReset').onclick = resetLevel;
    $('btnHint').onclick = showHint;
    $('btnHintOk').onclick = function () { $('hintLayer').hidden = true; };
    $('hintLayer').onclick = function (e) { if (e.target === $('hintLayer')) $('hintLayer').hidden = true; };
    $('btnQtyCancel').onclick = function () { $('qtyLayer').hidden = true; };
    $('qtyLayer').onclick = function (e) { if (e.target === $('qtyLayer')) $('qtyLayer').hidden = true; };
    $('btnNext').onclick = nextLevel;
    $('btnAgain').onclick = function () { startLevel(0); };
    $('btnHome').onclick = function () { renderP0(); show('p0'); };
    $('btnClear').onclick = clearProgress;
    /* 记账台：读单子阶段点任意地方进「写式子」 */
    $('pLedger').onclick = function (e) {
      if (S.phase !== 'read') return;
      S.phase = 'choose'; render();
    };
  }

  /* ================= 启动 ================= */
  bind();
  renderP0();
  var errs0 = validate(LEVELS, TRAIN);
  if (errs0.length) console.warn('[D3 启动自检]', errs0);
  try { location.hash = location.hash || '#p0'; } catch (e) { }

  /* 有 levels/D3.json 时用线上数据（file:// 双击走 FALLBACK，不发起 fetch 免 CORS 噪音） */
  if (location.protocol !== 'file:') {
    try {
      fetch('../../levels/D3.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.levels || !d.levels.length) return;
        var errs = validate(d.levels, d.training);
        var drift = JSON.stringify(d) !== JSON.stringify(FALLBACK);
        if (drift) errs.push('FALLBACK 与 levels/D3.json 不一致');
        if (!errs.length) {
          FALLBACK = d; LEVELS = d.levels; TRAIN = d.training; SHELF = d.shelf;
          renderP0();
        } else if (window.console) console.warn('[D3 数据自检]', errs);
      }).catch(function () { });
    } catch (e) { }
  }

  /* ---------- 验收接口 ---------- */
  window.D3 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    renderP0: renderP0,
    show: show,
    screen: function () {
      return ['p0', 'pTrain', 'p1', 'p2'].filter(function (s) { return $(s) && $(s).classList.contains('on'); })[0];
    },
    startLevel: startLevel,
    openTrain: openTrain,
    trainNext: function () { $('tNext').onclick(); },
    /* 便捷入口（给验收脚本用，不影响孩子使用） */
    addToCart: function (name, qty) {
      var g = null;
      Object.keys(SHELF).forEach(function (k) { (SHELF[k] || []).forEach(function (x) { if (x.name === name) g = x; }); });
      if (!g) return false;
      addToCart(g, qty);
      return true;
    },
    cart: function () { return S.cart.slice(); },
    toCalc: function () { $('btnToCalc').click(); },
    type: function (s) { String(s).split('').forEach(function (ch) { levelKey(ch); }); },
    clearInput: function () { S.input = ''; if (S.phase === 'calc') renderCashCalc(); },
    trainType: function (s) { String(s).split('').forEach(function (ch) { trainKey(ch); }); },
    submit: function () { submitLevel(); },
    pickLedger: function (v) {
      var b = [].slice.call($('ldOpts').querySelectorAll('.opt')).filter(function (x) { return x.textContent === v; })[0];
      if (b) b.click();
      return !!b;
    },
    goChoose: function () { if (S.phase === 'read') { S.phase = 'choose'; render(); } },
    trainAuto: function () {
      var step = trainQuestion(T.card, T.stage === 'solo');
      if (step.type === 'opt') {
        var b = [].slice.call($('tBody').querySelectorAll('.opt')).filter(function (x) { return x.textContent === step.ok; })[0];
        if (b) b.click();
        return !!b;
      }
      T.input = String(step.target);
      updateTrainInput();
      ansTrainNum(step);
      return true;
    },
    expected: function () { return cartTotals(); },
    hint: showHint,
    next: nextLevel,
    DONE: function () { return DONE.slice(); },
    STARS: function () { return JSON.parse(JSON.stringify(STARS)); },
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
