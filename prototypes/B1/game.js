/* =========================================================
   B1 方格纸剪拼 · 逻辑
   四步状态机：measure → guess → act → ask → done
   造型与配色沿用 A1~A3；关卡数据与 levels/B1.json 完全一致
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 兜底数据（与 levels/B1.json 逐字一致） ---------- */
  var FALLBACK = {
    "version": 3,
    "game": "B1",
    "title": "方格纸剪拼",
    "subtitle": "海边纸艺小铺",
    "rule": "不会算的，剪一剪、拼一拼，就变成会算的。平行四边形：沿高剪一刀，平移到对面，变长方形。三角形、梯形：再要一块一样的，转半圈，拼成平行四边形，我们的那块是它的一半。底固定是下面那条横边；高要竖直，斜边不是高。",
    "training": {
      "intro": "学一学：4 张卡",
      "cards": [
        {
          "id": "T1",
          "shape": "para",
          "pill": "沿高剪，补成长方形",
          "title": "平行四边形：底 × 高",
          "given": "底 6 格，高 4 格",
          "base": 6,
          "height": 4,
          "area": 24,
          "why": [
            "沿着高剪一刀",
            "平移到对面",
            "长是底，宽是高"
          ],
          "solo": {
            "shape": "para",
            "given": "底 7 格，高 4 格",
            "base": 7,
            "height": 4,
            "area": 28
          }
        },
        {
          "id": "T2",
          "shape": "tri",
          "pill": "再要一块，转半圈",
          "title": "三角形：底 × 高 ÷ 2",
          "given": "底 8 格，高 5 格",
          "base": 8,
          "height": 5,
          "area": 20,
          "why": [
            "再要一块一样大的",
            "转半圈，斜边贴斜边",
            "你这一块是一半"
          ],
          "solo": {
            "shape": "tri",
            "given": "底 6 格，高 6 格",
            "base": 6,
            "height": 6,
            "area": 18
          }
        },
        {
          "id": "T3",
          "shape": "trap",
          "pill": "上底＋下底当底",
          "title": "梯形：(上底＋下底) × 高 ÷ 2",
          "given": "上底 3 格，下底 5 格，高 4 格",
          "top": 3,
          "base": 5,
          "height": 4,
          "area": 16,
          "why": [
            "再要一块，转半圈",
            "腰贴着腰",
            "底 = 上底 + 下底"
          ],
          "solo": {
            "shape": "trap",
            "given": "上底 2 格，下底 6 格，高 3 格",
            "top": 2,
            "base": 6,
            "height": 3,
            "area": 12
          }
        },
        {
          "id": "T4",
          "shape": "htrap",
          "pill": "反过来求高",
          "title": "反着求高",
          "given": "面积 18 格，上底 4 格，下底 5 格",
          "top": 4,
          "base": 5,
          "area": 18,
          "height": 4,
          "why": [
            "先把它想成平行四边形",
            "面积 × 2 才是它的",
            "高 = 面积 × 2 ÷ 底"
          ],
          "solo": {
            "shape": "htrap",
            "given": "面积 24 格，上底 3 格，下底 5 格",
            "top": 3,
            "base": 5,
            "area": 24,
            "height": 6
          }
        }
      ]
    },
    "levels": [
      {
        "id": "B1-1",
        "kind": "parallelogram",
        "pill": "剪一刀，面积不变",
        "customer": "海龟爷爷",
        "item": "长方形书签",
        "order": "我要一张长方形书签。可你这张彩纸……怎么是斜的？",
        "figure": [
          [
            0,
            0
          ],
          [
            6,
            0
          ],
          [
            9,
            4
          ],
          [
            3,
            4
          ]
        ],
        "baseEdge": 0,
        "measure": {
          "base": 6,
          "height": 4
        },
        "cut": {
          "x": 3
        },
        "piece": [
          [
            0,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            4
          ]
        ],
        "slide": [
          6,
          0
        ],
        "stay": [
          [
            3,
            0
          ],
          [
            6,
            0
          ],
          [
            9,
            4
          ],
          [
            3,
            4
          ]
        ],
        "result": {
          "kind": "rect",
          "pts": [
            [
              3,
              0
            ],
            [
              9,
              0
            ],
            [
              9,
              4
            ],
            [
              3,
              4
            ]
          ]
        },
        "marks": [
          {
            "a": [
              3,
              0
            ],
            "b": [
              9,
              0
            ],
            "txt": "长 = 底 = 6",
            "off": [
              0,
              26
            ]
          },
          {
            "a": [
              9,
              0
            ],
            "b": [
              9,
              4
            ],
            "txt": "宽 = 高 = 4",
            "off": [
              36,
              0
            ]
          }
        ],
        "guess": {
          "q": "剪下一块搬到右边，面积会怎么样？",
          "opts": [
            "变大了",
            "变小了",
            "一点没变"
          ],
          "ok": 2,
          "why": "只是搬了个家：一块没多，一块没少。"
        },
        "ask": {
          "q": "拼成长方形，它的面积是？",
          "unit": "格",
          "answer": 24,
          "expr": "底×高",
          "wrongs": [
            [
              30,
              "斜边不是高：6 × 5 = 30"
            ],
            [
              21,
              "数格子？斜边上那些半格会漏"
            ],
            [
              12,
              "平行四边形不用 ÷2"
            ]
          ]
        },
        "area": 24,
        "training": "平行四边形 → 长方形：沿高剪，平移补成",
        "hint": "沿竖直的高，剪下左边那块。平移到对面，就直了。",
        "derive": [
          "沿高剪一刀",
          "平移到对面，补上缺口",
          "长是底，宽是高",
          "长 × 宽 = 面积"
        ],
        "formula": "平行四边形的面积 = <b>底 × 高</b> = 6 × 4 = 24 格 ✓",
        "success": "叮！24 格。斜纸一刀下去就直了 —— 长是底，宽是高。"
      },
      {
        "id": "B1-2",
        "kind": "triangle",
        "pill": "两个拼成一个",
        "customer": "小章鱼",
        "item": "三角旗",
        "order": "帆船要一面三角旗。底 6 格、高 4 格，就一面。",
        "figure": [
          [
            0,
            0
          ],
          [
            6,
            0
          ],
          [
            3,
            4
          ]
        ],
        "baseEdge": 0,
        "measure": {
          "base": 6,
          "height": 4
        },
        "second": {
          "pts": [
            [
              3,
              4
            ],
            [
              -3,
              4
            ],
            [
              0,
              0
            ]
          ],
          "spawn": [
            0,
            -4
          ],
          "tip": "把这块<b>转半圈</b>，让两条斜边贴在一起。"
        },
        "result": {
          "kind": "para",
          "pts": [
            [
              -3,
              4
            ],
            [
              0,
              0
            ],
            [
              6,
              0
            ],
            [
              3,
              4
            ]
          ]
        },
        "marks": [
          {
            "a": [
              0,
              0
            ],
            "b": [
              6,
              0
            ],
            "txt": "底 = 6",
            "off": [
              0,
              26
            ]
          },
          {
            "a": [
              3,
              0
            ],
            "b": [
              3,
              4
            ],
            "txt": "高 = 4",
            "off": [
              -30,
              0
            ]
          }
        ],
        "guess": {
          "q": "两块拼起来，是几倍大？",
          "opts": [
            "一样大",
            "2 倍",
            "一半"
          ],
          "ok": 1,
          "why": "两块一样大，拼成一个。它当然是 2 倍。"
        },
        "ask": {
          "q": "一面旗的面积是？",
          "unit": "格",
          "answer": 12,
          "expr": "底×高÷2",
          "wrongs": [
            [
              24,
              "忘 ÷2 了：24 是拼成的那块"
            ],
            [
              20,
              "斜边当底了：5 × 4"
            ],
            [
              10,
              "底和高不能相加"
            ]
          ]
        },
        "area": 12,
        "training": "三角形 → 平行四边形：再要一块一样的，转半圈",
        "hint": "师傅再给你一块。转半圈，斜边贴斜边。",
        "derive": [
          "再要一块一样大的",
          "转半圈，斜边贴斜边",
          "拼成平行四边形",
          "一面旗是它的一半"
        ],
        "formula": "三角形的面积 = <b>底 × 高 ÷ 2</b> = 6 × 4 ÷ 2 = 12 格 ✓",
        "success": "一面就是半个平行四边形。÷2 是你自己看出来的。"
      },
      {
        "id": "B1-3",
        "kind": "trapezoid",
        "pill": "上底＋下底当底",
        "customer": "鲸鱼大叔",
        "item": "梯形招牌",
        "order": "招牌上边短、下边长：上底 3、下底 6、高 4。",
        "figure": [
          [
            0,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            4
          ],
          [
            2,
            4
          ]
        ],
        "baseEdge": 0,
        "measure": {
          "base": 6,
          "top": 3,
          "height": 4
        },
        "second": {
          "pts": [
            [
              11,
              4
            ],
            [
              5,
              4
            ],
            [
              6,
              0
            ],
            [
              9,
              0
            ]
          ],
          "spawn": [
            0,
            -4
          ],
          "tip": "把这块<b>转半圈</b>，让一条腰贴着另一条腰。"
        },
        "result": {
          "kind": "para",
          "pts": [
            [
              0,
              0
            ],
            [
              9,
              0
            ],
            [
              11,
              4
            ],
            [
              2,
              4
            ]
          ]
        },
        "marks": [
          {
            "a": [
              0,
              0
            ],
            "b": [
              9,
              0
            ],
            "txt": "底 = 上底 3 + 下底 6 = 9",
            "off": [
              0,
              26
            ]
          },
          {
            "a": [
              5,
              0
            ],
            "b": [
              5,
              4
            ],
            "txt": "高 = 4",
            "off": [
              -30,
              0
            ]
          }
        ],
        "guess": {
          "q": "拼起来，底有多长？",
          "opts": [
            "只等于上底",
            "只等于下底",
            "上底 + 下底"
          ],
          "ok": 2,
          "why": "两块接上，底下就是 3 + 6。"
        },
        "ask": {
          "q": "一块招牌的面积是？",
          "unit": "格",
          "answer": 18,
          "expr": "(上边＋下边)×高÷2",
          "needParen": true,
          "wrongs": [
            [
              36,
              "忘 ÷2 了：36 是拼成的那块"
            ],
            [
              24,
              "只用了下底：6 × 4"
            ],
            [
              13,
              "3 + 6 + 4 是周长"
            ]
          ]
        },
        "area": 18,
        "training": "梯形 → 平行四边形：再要一块一样的，转半圈（底 = 上底+下底）",
        "hint": "再要一块，转半圈，腰贴腰。拼出来：底 9，高 4。",
        "derive": [
          "再要一块，转半圈",
          "腰贴着腰",
          "拼成平行四边形：底 9",
          "一块招牌是它的一半"
        ],
        "formula": "梯形的面积 = <b>(上底 + 下底) × 高 ÷ 2</b> = (3 + 6) × 4 ÷ 2 = 18 格 ✓",
        "success": "上底加下底当底，36 的一半是 18。鲸鱼大叔看着呢。"
      },
      {
        "id": "B1-4",
        "kind": "reverse",
        "pill": "反过来求高",
        "customer": "花螺姑娘",
        "item": "验收：反着求高",
        "order": "同一块布：面积 18、上底 3、下底 6。高几格？",
        "figure": [
          [
            0,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            4
          ],
          [
            2,
            4
          ]
        ],
        "baseEdge": 0,
        "measure": {
          "base": 6,
          "top": 3,
          "height": 4
        },
        "result": {
          "kind": "para",
          "pts": [
            [
              0,
              0
            ],
            [
              9,
              0
            ],
            [
              11,
              4
            ],
            [
              2,
              4
            ]
          ]
        },
        "given": {
          "area": 18,
          "top": 3,
          "base": 6
        },
        "showHow": {
          "title": "👀 第 3 关是怎么拼的",
          "line": "平行四边形 9 × 4 = 36，正好是梯形 18 的 2 倍"
        },
        "guess": null,
        "ask": {
          "q": "它的高是几格？",
          "unit": "格",
          "answer": 4,
          "expr": "面积×2÷(上边＋下边)",
          "needParen": true,
          "wrongs": [
            [
              2,
              "忘 ×2 了：18 ÷ 9 = 2"
            ],
            [
              8,
              "多乘了一次 2"
            ],
            [
              9,
              "9 是底，不是高"
            ]
          ]
        },
        "area": 18,
        "training": "反向用公式：面积 × 2 ÷ (上底 + 下底) = 高",
        "hint": "先想成平行四边形：面积 × 2 = 36。底是 9。",
        "derive": [
          "梯形是平行四边形的一半",
          "面积 × 2 = 36，底 9",
          "高 = 36 ÷ 9"
        ],
        "formula": "高 = <b>面积 × 2 ÷ (上底 + 下底)</b> = 18 × 2 ÷ 9 = 4 格 ✓",
        "success": "反过来也会了，你出师了。"
      }
    ]
  };

  /* ---------- 小工具 ---------- */
  function $(id) { return document.getElementById(id); }
  /* AX-21：进度走当前档案（window.MM） */
  function sget(key, dflt) {
    try { if (window.MM) return window.MM.get(key, dflt); var v = localStorage.getItem(key); return v == null ? dflt : JSON.parse(v); }
    catch (e) { return dflt; }
  }
  function sset(key, val) {
    try { if (window.MM) return window.MM.set(key, val); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { }
  }
  function area(pts) {
    var s = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      s += a[0] * b[1] - b[0] * a[1];
    }
    return Math.abs(s) / 2;
  }
  function edgeLen(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function near(a, b, eps) { return Math.abs(a - b) <= (eps == null ? 1e-6 : eps); }
  function pointInPoly(p, pts, off) {
    var x = p[0] - (off ? off.x : 0), y = p[1] - (off ? off.y : 0), inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  /* 用竖线 x 把多边形切成两半（keepLeft: 保留 x 左边） */
  function clipVertical(pts, x, keepLeft) {
    var out = [], i, cur, prev, curIn, prevIn;
    function inside(p) { return keepLeft ? p[0] <= x + 1e-9 : p[0] >= x - 1e-9; }
    function inter(p, q) {
      var t = (x - p[0]) / (q[0] - p[0]);
      return [x, p[1] + t * (q[1] - p[1])];
    }
    for (i = 0; i < pts.length; i++) {
      cur = pts[i]; prev = pts[(i + pts.length - 1) % pts.length];
      curIn = inside(cur); prevIn = inside(prev);
      if (curIn) {
        if (!prevIn) out.push(inter(prev, cur));
        out.push(cur);
      } else if (prevIn) out.push(inter(prev, cur));
    }
    return out.length >= 3 ? out : [];
  }

  /* ---------- 状态 ---------- */
  var KEY_DONE = 'b1.done', KEY_STARS = 'b1.stars', KEY_TRAIN = 'b1.train';
  var LEVELS = FALLBACK.levels.slice();
  var TRAIN = FALLBACK.training;
  var DONE = sget(KEY_DONE, []);
  var STARS = sget(KEY_STARS, {});
  var TRAIN_PASS = sget(KEY_TRAIN, []);
  if (!(TRAIN_PASS instanceof Array)) TRAIN_PASS = [];
  function trainCount() { return TRAIN_PASS.length; }
  function trainAll() { return !!TRAIN.cards && trainCount() >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (TRAIN_PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }
  var S = {
    i: 0, L: null, phase: 'measure', stars: 3, hasWrong: false, hintUsed: false,
    mBase: false, baseN: 0, hr: null, cutX: null, cutDone: false, pieceOff: { x: 0, y: 0 },
    left: null, right: null,
    secondOn: false, secondOff: { x: 0, y: 0 },
    assembled: false, hist: [], drag: null, view: null, clearArm: false,
    train: null
  };
  var el = {};

  /* 训练卡公式选项（4 种题各一条正确公式 + 2 条干扰） */
  var FORMULAS = [
    '底 × 高',
    '底 × 高 ÷ 2',
    '（上底＋下底）× 高 ÷ 2',
    '面积 × 2 ÷（上底＋下底）'
  ];
  var FORMULA_OK = { para: 0, tri: 1, trap: 2, htrap: 3 };
  /* 顶栏药丸的短标签（AX-11：≤5 字） */
  var PILL = { 'B1-1': '剪拼', 'B1-2': '再要一块', 'B1-3': '转半圈', 'B1-4': '反着求' };

  /* ---------- 视图与坐标 ---------- */
  var PAD = 8, MAXCELL = 46, MINCELL = 24;

  function layout() {
    var L = S.L;
    var xs = [], ys = [];
    function add(pts) { if (!pts) return; pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); }
    add(L.figure); add(L.result.pts);
    if (L.second) {
      add(L.second.pts);
      add(L.second.pts.map(function (p) { return [p[0] + L.second.spawn[0], p[1] + L.second.spawn[1]]; }));
    }
    if (L.piece) { add(L.piece); add(L.piece.map(function (p) { return [p[0] + L.slide[0], p[1] + L.slide[1]]; })); }
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var m = 0.7;
    var cols = Math.max(1, (maxX - minX) + 2 * m), rows = Math.max(1, (maxY - minY) + 2 * m);

    var cssW = Math.max(240, el.stage.clientWidth - 12);
    var maxH = Math.min(400, Math.round((window.innerHeight || 640) * 0.44));
    var cell = Math.min(cssW / cols, maxH / rows, MAXCELL);
    cell = Math.max(cell, MINCELL);
    var cssH = Math.round(rows * cell);

    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    el.cv.width = Math.round(cssW * dpr);
    el.cv.height = Math.round(cssH * dpr);
    el.cv.style.height = cssH + 'px';
    var ctx = el.cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    S.view = {
      cell: cell, w: cssW, h: cssH, dpr: dpr,
      minX: minX, maxX: maxX, minY: minY, maxY: maxY,
      ox: (cssW - (maxX - minX) * cell) / 2 - minX * cell,
      oy: (cssH + (maxY - minY) * cell) / 2 + minY * cell
    };
  }
  function px(x) { return S.view.ox + x * S.view.cell; }
  function py(y) { return S.view.oy - y * S.view.cell; }
  function toGrid(ev) {
    var r = el.cv.getBoundingClientRect();
    var cx = (ev.clientX - r.left) * (S.view.w / r.width);
    var cy = (ev.clientY - r.top) * (S.view.h / r.height);
    return [(cx - S.view.ox) / S.view.cell, (S.view.oy - cy) / S.view.cell];
  }
  function distToSeg(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1];
    var wx = p[0] - a[0], wy = p[1] - a[1];
    var len2 = vx * vx + vy * vy;
    var t = len2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
    return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy));
  }

  /* ---------- 画图 ---------- */
  function polyPath(ctx, pts, off) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var x = px(pts[i][0] + (off ? off.x : 0)), y = py(pts[i][1] + (off ? off.y : 0));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function drawPoly(ctx, pts, off, fill, stroke, lw) {
    polyPath(ctx, pts, off);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.4; ctx.stroke(); }
  }
  function drawGrid(ctx) {
    var v = S.view;
    ctx.clearRect(0, 0, v.w, v.h);
    var x0 = Math.floor(v.minX - 1), x1 = Math.ceil(v.maxX + 1);
    var y0 = Math.floor(v.minY - 1), y1 = Math.ceil(v.maxY + 1);
    for (var x = x0; x <= x1; x++) {
      ctx.beginPath();
      ctx.moveTo(px(x), 0); ctx.lineTo(px(x), v.h);
      ctx.strokeStyle = (x % 5 === 0) ? '#dfe6f7' : '#eef2fb';
      ctx.lineWidth = 1; ctx.stroke();
    }
    for (var y = y0; y <= y1; y++) {
      ctx.beginPath();
      ctx.moveTo(0, py(y)); ctx.lineTo(v.w, py(y));
      ctx.strokeStyle = (y % 5 === 0) ? '#dfe6f7' : '#eef2fb';
      ctx.lineWidth = 1; ctx.stroke();
    }
  }
  function label(ctx, txt, x, y, color, offX, offY, size) {
    ctx.font = '800 ' + (size || 12) + 'px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var cxp = px(x) + (offX || 0), cyp = py(y) + (offY || 0);
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeText(txt, cxp, cyp);
    ctx.fillStyle = color || '#0f9d58'; ctx.fillText(txt, cxp, cyp);
  }
  function drawRulers(ctx) {
    var L = S.L;
    var e = L.figure[L.baseEdge], e2 = L.figure[(L.baseEdge + 1) % L.figure.length];
    if (S.mBase) {
      ctx.save();
      ctx.strokeStyle = '#4f6ef7'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      var ax = px(e[0]), ay = py(e[1]) + 16, bx = px(e2[0]), by = py(e2[1]) + 16;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      [[ax, ay], [bx, by]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(p[0], p[1] - 6); ctx.lineTo(p[0], p[1] + 6); ctx.stroke();
      });
      ctx.restore();
      label(ctx, '底 ' + L.measure.base + ' 格', (e[0] + e2[0]) / 2, e[1], '#3a55d9', 0, 26, 12.5);
    }
    if (S.hr) {
      var a = S.hr.a, b = S.hr.b;
      var okH = (!S.heightDone && near(a[0], b[0], 1e-6) && near(a[1], S.baseY, 1e-6) && near(b[1], S.baseY + L.measure.height, 1e-6));
      ctx.save();
      ctx.setLineDash([6, 5]); ctx.lineWidth = 3;
      ctx.strokeStyle = okH ? '#0f9d58' : '#7c8cb5';
      ctx.beginPath(); ctx.moveTo(px(a[0]), py(a[1])); ctx.lineTo(px(b[0]), py(b[1])); ctx.stroke();
      ctx.setLineDash([]);
      [a, b].forEach(function (p, i) {
        ctx.beginPath(); ctx.arc(px(p[0]), py(p[1]), 9, 0, Math.PI * 2);
        ctx.fillStyle = S.heightDone ? '#0f9d58' : (i === 0 ? '#4f6ef7' : '#ea8a2c');
        ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      });
      if (!S.heightDone) {
        var len = Math.abs(b[1] - a[1]);
        label(ctx, (near(a[0], b[0], 1e-6) ? '竖直' : '斜的！') + ' · ' + (Math.round(len * 100) / 100) + ' 格',
          (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, near(a[0], b[0], 1e-6) ? '#3a55d9' : '#e5484d', 0, -18, 11.5);
      } else {
        label(ctx, '高 ' + L.measure.height + ' 格', a[0], (a[1] + b[1]) / 2, '#0f9d58', -26, 0, 12.5);
      }
      ctx.restore();
    }
  }
  function drawMarks(ctx) {
    var L = S.L;
    if (!L.marks) return;
    L.marks.forEach(function (m) {
      var ax = px(m.a[0]), ay = py(m.a[1]), bx = px(m.b[0]), by = py(m.b[1]);
      ctx.save();
      ctx.strokeStyle = '#0f9d58'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      var ang = Math.atan2(by - ay, bx - ax), nx = -Math.sin(ang) * 5, ny = Math.cos(ang) * 5;
      [[ax, ay], [bx, by]].forEach(function (q) {
        ctx.beginPath(); ctx.moveTo(q[0] - nx, q[1] - ny); ctx.lineTo(q[0] + nx, q[1] + ny); ctx.stroke();
      });
      ctx.restore();
      label(ctx, m.txt, (m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2, '#0f7a43',
        m.off ? m.off[0] : 0, m.off ? m.off[1] : 0, 12);
    });
  }

  function render() {                    /* 画一层高亮再交回去：错答时图上闪红 */
    if (!S.L) return;
    drawScene();
    if (S.flash) drawFlash();
  }
  function drawScene() {
    if (!S.L) return;
    var ctx = el.cv.getContext('2d');
    var L = S.L;
    drawGrid(ctx);

    if (S.phase === 'done' || S.assembled) {
      if (L.kind === 'reverse' && S.phase !== 'done') {
        /* 反向关：答对前只显示原梯形，不剧透拼法 */
        drawPoly(ctx, L.figure, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
        label(ctx, '上底 ' + L.measure.top + ' 格', 3.5, 4, '#3a55d9', 0, -16, 12);
        label(ctx, '下底 ' + L.measure.base + ' 格', 3, 0, '#3a55d9', 0, 26, 12);
        return;
      }
      drawPoly(ctx, L.result.pts, null, 'rgba(199,240,216,.85)', '#0f9d58', 2.8);
      L.figure && drawPoly(ctx, L.figure, null, null, 'rgba(79,110,247,.35)', 1.6);
      drawMarks(ctx);
      return;
    }

    if (S.phase === 'act' && L.cut) {
      if (!S.cutDone) {
        drawPoly(ctx, L.figure, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
        /* 红色剪线 */
        var x = S.cutX, y0 = S.baseY, y1 = S.baseY + L.measure.height;
        ctx.save();
        ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = '#e5484d';
        ctx.beginPath(); ctx.moveTo(px(x), py(y0)); ctx.lineTo(px(x), py(y1)); ctx.stroke();
        ctx.restore();
        ctx.beginPath(); ctx.arc(px(x), py(y1), 10, 0, Math.PI * 2);
        ctx.fillStyle = '#e5484d'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
        label(ctx, '拖这根线', x, y1, '#e5484d', 0, -20, 11);
        if (S.mBase) drawRulers(ctx);
        return;
      }
      drawPoly(ctx, S.left || L.stay, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
      drawPoly(ctx, S.right || L.piece, S.pieceOff, 'rgba(255,194,143,.95)', '#d9822b', 2.6);
      drawTarget(ctx, L.result.pts);
      return;
    }

    if (S.phase === 'act' && L.second) {
      drawPoly(ctx, L.figure, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
      if (S.secondOn) {
        drawTarget(ctx, L.second.pts);
        drawPoly(ctx, L.second.pts, S.secondOff, 'rgba(255,194,143,.95)', '#d9822b', 2.6);
      } else {
        drawPoly(ctx, L.second.pts, { x: L.second.spawn[0], y: L.second.spawn[1] }, 'rgba(255,224,199,.75)', '#e0b07a', 2);
        label(ctx, '纸柜里还有一块', (L.second.pts[0][0] + L.second.pts[1][0]) / 2 + L.second.spawn[0],
          (L.second.pts[0][1] + L.second.pts[1][1]) / 2 + L.second.spawn[1], '#b98b47', 0, 0, 11);
      }
      if (S.mBase) drawRulers(ctx);
      return;
    }

    /* measure / guess，以及反向关（显示原图形与拼好的形状） */
    if (L.kind === 'reverse') {
      drawPoly(ctx, L.result.pts, null, 'rgba(199,240,216,.55)', '#0f9d58', 2.4);
      drawPoly(ctx, L.figure, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
    } else {
      drawPoly(ctx, L.figure, null, 'rgba(207,224,255,.9)', '#5b73e8', 2.6);
    }
    drawRulers(ctx);
  }
  function drawTarget(ctx, pts) {
    ctx.save();
    ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(229,72,77,.75)';
    polyPath(ctx, pts, null);
    ctx.stroke();
    ctx.fillStyle = 'rgba(229,72,77,.05)';
    ctx.fill();
    ctx.restore();
  }

  /* ---------- 反馈 ---------- */
  function say(kind, big, why, extra) {
    var f = el.feedback;
    f.className = 'feedback ' + kind;
    var html = '';
    if (big) html += '<span class="big">' + big + '</span>';
    if (why) html += '<span class="why">' + why + '</span>';
    if (extra) html += extra;
    f.innerHTML = html;
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function tip(msg) { say('tip', msg, ''); }

  function loseStars(n) {
    S.stars = Math.max(1, Math.min(S.stars, n));
    renderStars();
  }
  function renderStars() {
    var s = '';
    for (var i = 1; i <= 3; i++) s += (i <= S.stars ? '⭐' : '<span class="off">⭐</span>');
    el.stars.innerHTML = s;
  }

  /* ---------- 面板 ---------- */
  function renderPanels() {
    var L = S.L;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    /* AX-11：顶栏药丸只放短标签（训练点是整句） */
    el.trainPill.textContent = PILL[L.id] || L.training;
    /* AX-23：黄灯大字只写这一关教什么（数据里的 pill） */
    if (el.lvLamp) el.lvLamp.textContent = L.pill || L.training || PILL[L.id] || '';
    el.order.innerHTML =
      '<div><span class="who">' + L.customer + '</span> · <span class="item">' + L.item + '</span></div>' +
      '<div class="ask">' + L.order + '</div>';
    renderStars();

    var order = ['measure', 'guess', 'act', 'ask'];
    var idx = order.indexOf(S.phase === 'done' ? 'ask' : S.phase);
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var k = d.getAttribute('data-s');
      var ki = order.indexOf(k);
      d.className = 'sd' + (ki === idx ? ' on' : '') + (ki < idx || S.phase === 'done' ? ' done' : '');
    });

    var isRev = L.kind === 'reverse';
    el.pMeasure.hidden = isRev || S.phase !== 'measure';
    el.pGuess.hidden = isRev || S.phase !== 'guess';
    el.pAct.hidden = isRev ? false : (S.phase !== 'act');
    el.pAsk.hidden = !(S.phase === 'ask' || S.phase === 'done');

    el.btnCut.hidden = !(L.cut && S.phase === 'act' && !S.cutDone);
    el.btnSecond.hidden = !(L.second && S.phase === 'act' && !S.secondOn);
    el.btnHow.hidden = !isRev;
    el.btnNext.hidden = S.phase !== 'done';

    el.btnUndo.disabled = !S.hist.length;

    /* ① 量 的提示文字 */
    if (!isRev && S.phase === 'measure') {
      if (!S.mBase) {
        el.measureQ.innerHTML = '量<b>底</b>：点一下下面那条横边';
        el.measureNote.textContent = '底一定是下面那条横边，别点斜边。';
        el.stageTip.textContent = '点方格纸上的下面那条横边';
      } else if (!S.heightDone) {
        el.measureQ.innerHTML = '量<b>高</b>：把两个小圆点拖到同一条竖线上';
        el.measureNote.textContent = '高要从底边竖直量到上面，斜边不是高。';
        el.stageTip.textContent = '拖两个端点：下面放底边，上面往上量';
      } else {
        el.stageTip.textContent = '底 ' + L.measure.base + ' 格，高 ' + L.measure.height + ' 格';
      }
    }
    if (!isRev && S.phase === 'guess') {
      el.stageTip.textContent = '先猜一猜，再动手';
    }
    if (S.phase === 'act') {
      if (L.cut) {
        el.actQ.textContent = '沿高剪一刀，再把那块拖到对面';
        el.actNote.textContent = '剪线只能竖着拖；要过顶点竖直剪下去。';
        el.stageTip.textContent = '把红剪线拖到合适的位置';
      } else {
        el.actQ.textContent = '跟师傅要一块，转半圈拼上';
        el.actNote.textContent = L.second ? L.second.tip : '';
        el.stageTip.textContent = S.secondOn ? '把橙色那块拖到红色虚线框里' : '先跟师傅要一块';
      }
    }
    if (isRev) {
      el.actQ.textContent = '这块招牌布是第 3 关那块梯形';
      el.actNote.textContent = '不知道从哪下手？点「👀 回去看拼法」。';
      el.stageTip.textContent = '已知：面积 18 格、上底 3 格、下底 6 格';
    }
    if (S.phase === 'ask' || S.phase === 'done') {
      el.askQ.innerHTML = L.ask.q;
      renderCalc();
      el.stageTip.textContent = '';
    }
  }

  /* ---------- ④ 算：公式计算器（自己打算式，不给现成选项） ---------- */
  function evalExpr(str) {
    var s = String(str || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/＋/g, '+');
    var toks = [], i = 0, m;
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        m = /^\d+(\.\d+)?/.exec(s.slice(i));
        if (!m) return { ok: false };
        toks.push(Number(m[0])); i += m[0].length; continue;
      }
      if ('+-*/()'.indexOf(c) >= 0) { toks.push(c); i++; continue; }
      return { ok: false };
    }
    var pos = 0;
    function peek() { return toks[pos]; }
    function factor() {
      var t = peek();
      if (t === '(') { pos++; var v = expr(); if (v === null || peek() !== ')') return null; pos++; return v; }
      if (t === '-') { pos++; var w = factor(); return w === null ? null : -w; }
      if (typeof t === 'number') { pos++; return t; }
      return null;
    }
    function term() {
      var v = factor();
      if (v === null) return null;
      while (peek() === '*' || peek() === '/') {
        var op = toks[pos++], r = factor();
        if (r === null) return null;
        if (op === '/' && r === 0) return null;
        v = op === '*' ? v * r : v / r;
      }
      return v;
    }
    function expr() {
      var v = term();
      if (v === null) return null;
      while (peek() === '+' || peek() === '-') {
        var op = toks[pos++], r = term();
        if (r === null) return null;
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    var val = expr();
    if (val === null || pos !== toks.length) return { ok: false };
    return { ok: true, value: Math.round(val * 1e6) / 1e6 };
  }

  /* 名词按钮拼公式：底 / 高 / 上边 / 下边 / 面积 / × ÷ ＋ 2 ( ) */
  var PALETTE = ['面积', '底', '高', '上边', '下边', '×', '÷', '＋', '2', '(', ')'];
  var OPERAND_Q = ['面积', '底', '高', '上边', '下边'];   /* 形状上的量：本关没有会置灰 */
  var OPERAND = OPERAND_Q.concat(['2']);                  /* 能当因子的卡片：量 + 数字 2 */
  function isOperandTok(t) { return OPERAND.indexOf(t) >= 0; }
  function tokenValues() {
    var L = S.L, m = (L && L.measure) || {};
    var v = { '底': Number(m.base), '下边': Number(m.base), '高': Number(m.height) };
    v['上边'] = (m.top === undefined || m.top === null) ? null : Number(m.top);
    v['2'] = 2;
    v['面积'] = (L && L.kind === 'reverse' && L.given) ? Number(L.given.area) : null;
    return v;
  }
  function tokensOf(str) {
    return String(str || '').match(/(面积|上边|下边|底|高|[×÷＋()]|2)/g) || [];
  }
  function exprText(ts) { return ts.join(' '); }
  function substOf(ts, vals) {
    var v = vals || tokenValues(), out = [], unknown = [];
    ts.forEach(function (t) {
      if (v.hasOwnProperty(t)) {
        if (v[t] === null) { unknown.push(t); out.push(t); }
        else out.push(num2(v[t]));
      } else out.push(t);
    });
    return { txt: out.join(' '), unknown: unknown };
  }
  function toNumeric(ts, vals) {
    var v = vals || tokenValues();
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      if (v.hasOwnProperty(t) && v[t] === null) return { ok: false, unknown: t };
    }
    return { ok: true, expr: ts.map(function (t) { return v.hasOwnProperty(t) ? num2(v[t]) : t; }).join('') };
  }
  /* 形状归因：先看式子的形状，再看值 */
  function diagnoseWhy(kind, ts, value, answer) {
    var has = function (t) { return ts.indexOf(t) >= 0; };
    var half = has('÷') && has('2');
    if (kind === 'trapezoid') {
      if (has('下边') && !has('上边')) return '只用下边了，还有上边';
      if (has('上边') && has('下边') && !has('(')) return '上边加下边，要加括号';
      if (!half) return '忘 ÷2 了：它是一半';
    } else if (kind === 'triangle') {
      if (!half) return '忘 ÷2 了：两个拼成一个';
    } else if (kind === 'reverse') {
      if (has('面积') && !(has('×') && has('2'))) return '忘 ×2 了：先变回平行四边形';
      if (has('上边') && has('下边') && !has('(')) return '上边加下边，要加括号';
    }
    return '';
  }

  function availQuants() {
    var L = S.L;
    if (!L) return [];
    var a = ['高'];
    if (L.kind === 'parallelogram' || L.kind === 'triangle') a.push('底');
    if (L.kind === 'trapezoid' || L.kind === 'reverse') { a.push('上边'); a.push('下边'); }
    if (L.kind === 'reverse') a.push('面积');
    return a;
  }
  function renderCalc() {
    if (!el.calcExpr) return;
    var ts = tokensOf(S.calc);
    el.calcExpr.textContent = ts.length ? exprText(ts) : '?';
    var sub = substOf(ts);
    el.calcPrev.textContent = !ts.length ? '' :
      (sub.unknown.length ? ('这块没有 ' + sub.unknown[0]) : ('= ' + sub.txt));
    if (el.calcHint) el.calcHint.hidden = !!ts.length;
    /* 本关没有的量：置灰（点了会提示"这块没有 X"，但不塞进公式） */
    var av = availQuants();
    [].forEach.call(document.querySelectorAll('#calcKeys .ck.tok'), function (b) {
      b.classList.toggle('off', av.indexOf(b.getAttribute('data-k')) < 0);
    });
  }
  function pressCalc(k) {
    var L = S.L;
    if (!L || S.phase !== 'ask') return;
    if (k === 'C') { S.calc = ''; renderCalc(); return; }
    var ts = tokensOf(S.calc);
    if (k === '⌫') { ts.pop(); S.calc = ts.join(''); renderCalc(); return; }
    if (k === '=') { submitCalc(); return; }
    var last = ts.length ? ts[ts.length - 1] : '';
    var isQuant = OPERAND_Q.indexOf(k) >= 0;
    if (isQuant || k === '2') {
      /* 「2」永远是数字，不随形状置灰；只有形状上的量才可能置灰 */
      if (isQuant && availQuants().indexOf(k) < 0) { tip('这块没有 ' + k); return; }
      if (last && (isOperandTok(last) || last === ')')) return;   /* 两个因子不能挨着 */
      ts.push(k); S.calc = ts.join(''); renderCalc(); return;
    }
    if ('×÷＋'.indexOf(k) >= 0) {
      if (!last || (!isOperandTok(last) && last !== ')')) return;
      ts.push(k); S.calc = ts.join(''); renderCalc(); return;
    }
    if (k === '(') {
      if (last && (isOperandTok(last) || last === ')')) return;
      ts.push('('); S.calc = ts.join(''); renderCalc(); return;
    }
    if (k === ')') {
      var open = ts.filter(function (t) { return t === '('; }).length;
      var close = ts.filter(function (t) { return t === ')'; }).length;
      if (open <= close || !last || (!isOperandTok(last) && last !== ')')) return;
      ts.push(')'); S.calc = ts.join(''); renderCalc(); return;
    }
  }
  function wrongWhyOf(L, val) {
    var why = '';
    (L.ask.wrongs || []).forEach(function (w) { if (Math.abs(Number(w[0]) - val) < 1e-9) why = w[1]; });
    return why;
  }
  function submitCalc() {
    var L = S.L;
    if (!L || S.phase !== 'ask') return;
    var ts = tokensOf(S.calc);
    if (!ts.length) { tip('先选一选'); return; }
    var nv = toNumeric(ts);
    if (!nv.ok) { say('no', '咦？这块没有 ' + nv.unknown, '换一个按钮试试。'); return; }
    var r = evalExpr(nv.expr);
    if (!r.ok) { say('no', '咦？这个式子不通', '看看括号和顺序对不对。'); return; }
    var why = diagnoseWhy(L.kind, ts, r.value, Number(L.ask.answer));
    var same = Math.abs(r.value - Number(L.ask.answer)) < 1e-9;
    if (same && !why) {
      S.phase = 'done';
      levelDone();
      var n = Math.min(4, (L.derive || []).length || 4);
      var fr = '';
      for (var fi = 0; fi < n; fi++) fr += '<div class="dframe"><canvas></canvas><span></span></div>';
      var sub = substOf(ts), unit = L.ask.unit || '';
      say('ok', '🎉 ' + num2(r.value) + ' ' + unit + '！' + L.success, '',
        '<div class="dcalc">你选的：' + exprText(ts) + ' = ' + sub.txt + ' = ' + num2(r.value) + ' ' + unit + '</div>' +
        '<div class="dframes" id="dFrames">' + fr + '</div><div class="dres">' + L.formula + '</div>');
      render(); renderPanels();
      paintDeriveFrames();
      return;
    }
    S.hasWrong = true; loseStars(2);
    say('no', '咦？再算算', why || wrongWhyOf(L, r.value) || '看看要不要 ÷2。');
    if (el.calcExpr) {
      el.calcExpr.classList.add('wrong');
      setTimeout(function () { el.calcExpr.classList.remove('wrong'); }, 420);
    }
  }
  function buildGuess() {
    var L = S.L;
    el.guessQ.innerHTML = L.guess.q;
    el.guessOpts.innerHTML = '';
    L.guess.opts.forEach(function (t, i) {
      var b = document.createElement('button');
      b.className = 'opt small guessbtn'; b.type = 'button';
      b.innerHTML = '<span class="gic">' + guessIcon(L.kind, i) + '</span><span class="gtxt">' + t + '</span>';
      b.onclick = function () { guess(i, b); };
      el.guessOpts.appendChild(b);
    });
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- 历史 / 撤销 ---------- */
  function snap() {
    return {
      phase: S.phase, mBase: S.mBase, hr: S.hr ? { a: S.hr.a.slice(), b: S.hr.b.slice() } : null,
      heightDone: S.heightDone, cutX: S.cutX, cutDone: S.cutDone,
      pieceOff: { x: S.pieceOff.x, y: S.pieceOff.y },
      secondOn: S.secondOn, secondOff: { x: S.secondOff.x, y: S.secondOff.y },
      assembled: S.assembled, stars: S.stars, hasWrong: S.hasWrong,
      calc: S.calc || '',
      left: S.left, right: S.right
    };
  }
  function push() { S.hist.push(snap()); if (S.hist.length > 30) S.hist.shift(); }
  function undo() {
    if (!S.hist.length) { tip('没有可以撤销的步骤'); return; }
    var s = S.hist.pop();
    S.phase = s.phase; S.mBase = s.mBase; S.hr = s.hr; S.heightDone = s.heightDone;
    S.cutX = s.cutX; S.cutDone = s.cutDone; S.pieceOff = s.pieceOff;
    S.secondOn = s.secondOn; S.secondOff = s.secondOff;
    S.assembled = s.assembled; S.stars = s.stars; S.hasWrong = s.hasWrong;
    S.calc = s.calc || '';
    S.left = s.left; S.right = s.right;
    clearSay();
    render(); renderPanels();
  }

  /* ---------- 关卡流程 ---------- */
  function startLevel(idx) {
    S.i = idx; S.L = LEVELS[idx];
    var L = S.L;
    S.phase = (L.kind === 'reverse') ? 'ask' : 'measure';
    S.baseY = L.figure[L.baseEdge][1];
    S.mBase = false; S.baseN = 0; S.hr = null; S.heightDone = false;
    S.cutX = L.cut ? L.cut.x : null; S.cutDone = false;
    S.pieceOff = { x: 0, y: 0 }; S.left = null; S.right = null;
    S.secondOn = false; S.secondOff = { x: 0, y: 0 };
    S.assembled = false; S.stars = 3; S.hasWrong = false; S.hintUsed = false;
    S.hist = []; S.drag = null; S.calc = '';
    el.guessOpts.innerHTML = '';
    clearSay();
    show('p1');
    layout(); render();
    if (S.phase === 'guess') buildGuess();
    renderPanels();
  }

  function show(id) {
    ['p0', 'p1', 'p2', 'pTrain'].forEach(function (s) { if ($(s)) $(s).classList.toggle('on', s === id); });
    location.hash = id;
  }

  function levelDone() {
    var id = S.L.id;
    S.isNew = DONE.indexOf(id) < 0;            /* AX-22：首通才 +1 币 */
    if (S.isNew) DONE.push(id);
    STARS[id] = Math.max(STARS[id] || 0, S.stars);
    sset(KEY_DONE, DONE); sset(KEY_STARS, STARS);
  }

  function guess(i, btn) {
    var L = S.L;
    push();
    if (i === L.guess.ok) {
      S.phase = 'act';
      say('ok', '叮！猜对了', L.guess.why);
      render(); renderPanels();
    } else {
      S.hasWrong = true; loseStars(2);
      btn.classList.add('wrong');
      setTimeout(function () { btn.classList.remove('wrong'); }, 420);
      say('no', '咦？再想想', L.guess.why);
    }
  }

  /* ---------- ① 量 ---------- */
  function baseEdge() {
    var L = S.L;
    return [L.figure[L.baseEdge], L.figure[(L.baseEdge + 1) % L.figure.length]];
  }
  function onMeasure(p) {
    var L = S.L;
    if (!S.mBase) {
      var e = baseEdge();
      if (distToSeg(p, e[0], e[1]) < 0.55) {
        push();
        S.mBase = true; S.baseN = L.measure.base;
        var x0 = Math.round((e[0][0] + e[1][0]) / 2);
        S.hr = { a: [x0, e[0][1]], b: [x0 + 1, e[0][1] + L.measure.height] };
        say('ok', '叮！底量好了：' + L.measure.base + ' 格', '再量高：把两个小圆点拖到同一条<b>竖线</b>上。');
        render(); renderPanels();
      } else {
        var edges = [];
        for (var i = 0; i < L.figure.length; i++) {
          var a = L.figure[i], b = L.figure[(i + 1) % L.figure.length];
          if (distToSeg(p, a, b) < 0.55) edges.push(i);
        }
        if (edges.length) {
          say('tip', '🦀 这一关我们定<b>下面那条横边</b>为底', '斜边当底，对应的高就不好量了 —— 先点下面那条。');
        } else if (pointInPoly(p, L.figure, null)) {
          tip('点图形的<b>边</b>才能量哦');
        }
      }
      return;
    }
    if (!S.heightDone) {
      /* 抓端点 */
      var dh0 = Math.hypot(p[0] - S.hr.a[0], p[1] - S.hr.a[1]);
      var dh1 = Math.hypot(p[0] - S.hr.b[0], p[1] - S.hr.b[1]);
      if (dh0 < 0.9) { S.drag = { type: 'hA' }; return; }
      if (dh1 < 0.9) { S.drag = { type: 'hB' }; return; }
      tip('拖动那两个小圆点：一个放底边，一个放上去');
    }
  }
  function checkHeight() {
    var L = S.L, a = S.hr.a, b = S.hr.b;
    if (!near(a[0], b[0], 1e-6)) {
      say('no', '咦？斜边不是高', '高要<b>竖直</b>落到底边上 —— 把两个小圆点拖到同一条竖线上。');
      S.hasWrong = true; flash('slant'); loseStars(2); return;
    }
    if (!near(a[1], S.baseY, 1e-6)) {
      say('no', '咦？下边的点要落在底边上', '高是从底边量上去的，别悬空。');
      S.hasWrong = true; flash('height'); loseStars(2); return;
    }
    if (b[1] < a[1]) { say('no', '咦？上下弄反了', '下面那个点要在底边上，上面那个点才往上量。'); S.hasWrong = true; flash('height'); loseStars(2); return; }
    var len = b[1] - a[1];
    if (!near(len, L.measure.height, 1e-6)) {
      say('no', '咦？高不是 ' + (Math.round(len * 10) / 10) + ' 格', '从底边一格一格往上数：这是 ' + L.measure.height + ' 格。');
      S.hasWrong = true; flash('height'); loseStars(2); return;
    }
    var ok = true;
    for (var t = 0.15; t <= 0.9; t += 0.15) {
      if (!pointInPoly([a[0], a[1] + t * len], L.figure, null)) { ok = false; break; }
    }
    if (!ok) { say('no', '咦？高跑到图形外面了', '高要落在图形里面：从底边往上竖直量。'); S.hasWrong = true; flash('height'); loseStars(2); return; }
    push();
    S.heightDone = true;
    say('ok', '叮！量好了：底 ' + L.measure.base + ' 格，高 ' + L.measure.height + ' 格', '现在做②猜一猜。');
    S.phase = 'guess';
    buildGuess();
    render(); renderPanels();
  }

  /* ---------- ③ 剪拼 ---------- */
  function doCut() {
    var L = S.L;
    if (!L.cut || S.cutDone) return;
    push();
    if (near(S.cutX, L.cut.x, 1e-6)) {
      S.left = L.stay; S.right = L.piece;
    } else {
      S.left = clipVertical(L.figure, S.cutX, false);   /* 留下的部分（右边） */
      S.right = clipVertical(L.figure, S.cutX, true);   /* 剪下的部分（左边） */
    }
    S.cutDone = true;
    S.pieceOff = { x: 0, y: 0 };
    say('tip', '剪开了！', '把橙色那块拖到对面的红色虚线框里。');
    render(); renderPanels();
  }
  function requestSecond() {
    var L = S.L;
    if (!L.second || S.secondOn) return;
    push();
    S.secondOn = true; S.secondOff = { x: L.second.spawn[0], y: L.second.spawn[1] };
    say('tip', '师傅递来一块一模一样的', L.second.tip);
    render(); renderPanels();
  }
  function tryAssemble() {
    var L = S.L;
    if (L.cut) {
      if (Math.abs(S.pieceOff.x - L.slide[0]) < 0.6 && Math.abs(S.pieceOff.y - L.slide[1]) < 0.6) {
        if (!near(S.cutX, L.cut.x, 1e-6)) {
          say('no', '咦？还拼不成长方形', '要<b>沿高</b>剪：从顶点竖直剪到底边，剪下来的才是直角三角形。');
          S.hasWrong = true; flash('cut'); loseStars(2);
          S.pieceOff = { x: 0, y: 0 };
          render();
          return;
        }
        S.pieceOff = { x: L.slide[0], y: L.slide[1] };
        assembled();
      } else {
        var gap = Math.abs(S.pieceOff.x - L.slide[0]);
        if (gap > 0.6 && gap < 2.5) tip('面积没错，可是没拼严实 —— 还差 ' + (Math.round(gap * 10) / 10) + ' 格。');
      }
    } else if (L.second) {
      if (Math.abs(S.secondOff.x) < 0.6 && Math.abs(S.secondOff.y) < 0.6) {
        S.secondOff = { x: 0, y: 0 };
        assembled();
      }
    }
  }
  function assembled() {
    var L = S.L;
    S.assembled = true; S.phase = 'ask';
    S.calc = '';
    say('ok', '叮！拼好了 —— 公式就是这么来的', '现在自己打算式。');
    render(); renderPanels();
  }

  /* 兼容旧验收脚本：直接给答案值（等价于打字后按 =） */
  function answer(v) { S.calc = String(v); submitCalc(); }

  /* ---------- 交互 ---------- */
  function onDown(ev) {
    if (!S.L || !S.view) return;
    var p = toGrid(ev);
    if (S.phase === 'measure') { onMeasure(p); return; }
    if (S.phase === 'act') {
      var L = S.L;
      if (L.cut) {
        if (!S.cutDone) {
          if (Math.abs(p[0] - S.cutX) < 0.7 && p[1] > S.baseY - 0.6 && p[1] < S.baseY + L.measure.height + 0.8) {
            S.drag = { type: 'cut' };
            ev.preventDefault();
          }
        } else if (pointInPoly(p, S.right || L.piece, S.pieceOff)) {
          push();
          S.drag = { type: 'piece', from: p, base: { x: S.pieceOff.x, y: S.pieceOff.y } };
          ev.preventDefault();
        }
        return;
      }
      if (L.second) {
        if (!S.secondOn) { tip('一块拼不出平行四边形呀 —— 点一下「🧾 再要一块」，师傅给你拿。'); return; }
        if (pointInPoly(p, L.second.pts, S.secondOff)) {
          push();
          S.drag = { type: 'second', from: p, base: { x: S.secondOff.x, y: S.secondOff.y } };
          ev.preventDefault();
        }
      }
      return;
    }
    if (S.phase === 'measure' && !S.heightDone) { }
  }
  function onMove(ev) {
    if (!S.drag) return;
    var p = toGrid(ev);
    if (S.drag.type === 'cut') {
      S.cutX = Math.round(p[0]);
      var lo = S.L.cut.x, hi = baseEdge()[1][0];
      S.cutX = Math.max(lo, Math.min(hi, S.cutX));
      render();
      return;
    }
    if (S.drag.type === 'hA') { S.hr.a = [Math.round(p[0]), Math.round(p[1])]; render(); return; }
    if (S.drag.type === 'hB') { S.hr.b = [Math.round(p[0]), Math.round(p[1])]; render(); return; }
    if (S.drag.type === 'piece') {
      S.pieceOff = { x: Math.round((S.drag.base.x + p[0] - S.drag.from[0]) * 2) / 2, y: Math.round((S.drag.base.y + p[1] - S.drag.from[1]) * 2) / 2 };
      render(); return;
    }
    if (S.drag.type === 'second') {
      S.secondOff = { x: Math.round((S.drag.base.x + p[0] - S.drag.from[0]) * 2) / 2, y: Math.round((S.drag.base.y + p[1] - S.drag.from[1]) * 2) / 2 };
      render();
    }
  }
  function onUp() {
    if (!S.drag) return;
    var t = S.drag.type;
    S.drag = null;
    if (t === 'hA' || t === 'hB') { checkHeight(); return; }
    if (t === 'piece' || t === 'second') { tryAssemble(); return; }
  }

  /* ---------- P0 / P2 ---------- */
  function renderP0() {
    var first = LEVELS.length;
    for (var i = 0; i < LEVELS.length; i++) { if (DONE.indexOf(LEVELS[i].id) < 0) { first = i; break; } }
    var st = DONE.length >= LEVELS.length ? 'cleared' : (DONE.length ? 'ongoing' : 'fresh');
    el.p0.setAttribute('data-state', st);
    var names = { 'B1-1': '书签', 'B1-2': '三角旗', 'B1-3': '招牌', 'B1-4': '验收' };
    var allT = trainAll(), kT = trainCount(), nCards = (TRAIN.cards || []).length;

    /* 训练没做完：只留一个入口（AX-03） */
    if (el.btnTrain) {
      el.btnTrain.hidden = !allT;
      el.btnTrain.textContent = '🎓 复习训练卡';
    }
    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var done = DONE.indexOf(L.id) >= 0;
      var unlocked = allT && (i === 0 || DONE.indexOf(LEVELS[i - 1].id) >= 0);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (done ? ' done' : '') + (unlocked ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (i + 1) + ' 关</span><span class="ico">' + (done ? '✅' : (unlocked ? '📐' : '🔒')) +
        '</span><span class="nm">' + (names[L.id] || L.item) + '</span>';
      b.onclick = function () {
        if (!allT) { openTrain(firstUnfinishedCard()); return; }
        if (!unlocked) { el.npcLine.innerHTML = '先通过第 ' + i + ' 关，这张订单才轮到你哦。'; return; }
        startLevel(i);
      };
      el.lvgrid.appendChild(b);
    });
    el.btnStart.hidden = !allT;
    el.btnStart.textContent = (st === 'cleared' ? '↺ 再来一轮' : (st === 'ongoing' ? '▶ 继续第 ' + (first + 1) + ' 关' : '▶ 开工'));
    el.npcLine.innerHTML = !allT
      ? '先学完 <b>' + nCards + ' 张卡</b>，再来接单'
      : (st === 'cleared'
        ? '今天的单都结完了，厉害！<br><b>想复习就再来一轮。</b>'
        : (st === 'ongoing' ? '上次做到第 ' + (first + 1) + ' 张。<br><b>接着来吧。</b>'
          : '今天你来当学徒。<br><b>不会算的，剪一剪、拼一拼，就变成会算的。</b>'));
  }
  function renderP2() {
    el.slipList.innerHTML = '';
    var total = 0;
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0; total += st;
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + L.customer + '</span>' +
        '<span class="ans">' + L.item + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 出师' : '');
  }

  /* ================= 图示引擎（AX-27 先图后字） =================
     训练卡 3 帧连环画 / 完成结算 4 帧推导 / ②猜三张选项图 / 提示卡一张图
     全部用「格」坐标描述场景，画的时候才映射成像素。 */

  function num2(v) { return String(Math.round(Number(v) * 100) / 100); }

  function cardData() {                  /* AX-20：跟做/自己来 图与数字一起切 */
    var c = S.train && S.train.card;
    if (!c) return null;
    return (S.train.stage === 'solo' && c.solo) ? c.solo : c;
  }

  function geomOf(d) {
    var b = Number(d.base || 0), h = Number(d.height || 0), t = Number(d.top || 0);
    var s = Math.max(1, Math.round(h * 0.7));
    return { b: b, h: h, t: t, s: s };
  }
  function paraPts(b, h, s) { return [[0, 0], [b, 0], [b + s, h], [s, h]]; }
  function triPts(b, h) { return [[0, 0], [b, 0], [b / 2, h]]; }
  function trapPts(b, t, h) { var x0 = (b - t) / 2; return [[0, 0], [b, 0], [x0 + t, h], [x0, h]]; }
  function paraFromTri(b, h) { return [[0, 0], [b, 0], [b + b / 2, h], [b / 2, h]]; }
  function paraFromTrap(b, t, h) { var x0 = (b - t) / 2; return [[0, 0], [b + t, 0], [b + t + x0, h], [x0, h]]; }
  function triCopy(b, h) { return [[b / 2, h], [b + b / 2, h], [b, 0]]; }
  function trapCopy(b, t, h) { var x0 = (b - t) / 2; return [[b + x0 + t, h], [x0 + t, h], [b, 0], [b + t, 0]]; }

  /* 一张小图的画法：shapes / lines / arcs / arrows / labels，坐标单位是「格」 */
  function paintMini(cv, scene) {
    if (!cv || !scene) return;
    var W = cv.clientWidth || (cv.parentNode && cv.parentNode.clientWidth - 6) || 0;
    if (W < 24) return;
    var H = cv.parentNode && cv.parentNode.classList && cv.parentNode.classList.contains('hintwrap') ? Math.round(W * 0.44) : W;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.height = H + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var xs = [], ys = [];
    function addPt(p) { if (p) { xs.push(p[0]); ys.push(p[1]); } }
    (scene.shapes || []).forEach(function (s) { (s.pts || []).forEach(addPt); });
    (scene.lines || []).forEach(function (l) { addPt(l.a); addPt(l.b); });
    if (!xs.length) { xs = [0, 1]; ys = [0, 1]; }
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var pad = 9;
    var cell = Math.min((W - pad * 2) / Math.max(1, maxX - minX + 0.5), (H - pad * 2) / Math.max(1, maxY - minY + 0.5));
    var ox = (W - (maxX - minX) * cell) / 2 - minX * cell;
    var oy = (H + (maxY - minY) * cell) / 2 + minY * cell;
    var X = function (x) { return ox + x * cell; };
    var Y = function (y) { return oy - y * cell; };

    /* 淡格线（示意用，不做量尺） */
    ctx.strokeStyle = '#eef2fb'; ctx.lineWidth = 1;
    for (var gx = Math.ceil(minX); gx <= Math.floor(maxX); gx++) {
      ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), H); ctx.stroke();
    }
    for (var gy = Math.ceil(minY); gy <= Math.floor(maxY); gy++) {
      ctx.beginPath(); ctx.moveTo(0, Y(gy)); ctx.lineTo(W, Y(gy)); ctx.stroke();
    }

    (scene.shapes || []).forEach(function (s) {
      ctx.beginPath();
      s.pts.forEach(function (p, i) { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); });
      ctx.closePath();
      if (s.fill !== false) { ctx.fillStyle = s.fill || 'rgba(207,224,255,.9)'; ctx.fill(); }
      ctx.setLineDash(s.dash || []);
      ctx.lineWidth = s.lw || 1.8;
      ctx.strokeStyle = s.stroke || '#5b73e8';
      ctx.stroke();
      ctx.setLineDash([]);
    });
    (scene.lines || []).forEach(function (l) {
      ctx.save();
      ctx.setLineDash(l.dash === undefined ? [4, 3] : l.dash);
      ctx.strokeStyle = l.color || '#e5484d'; ctx.lineWidth = l.lw || 2;
      ctx.beginPath(); ctx.moveTo(X(l.a[0]), Y(l.a[1])); ctx.lineTo(X(l.b[0]), Y(l.b[1])); ctx.stroke();
      ctx.restore();
    });
    (scene.arrows || []).forEach(function (ar) {
      var x0 = X(ar.a[0]), y0 = Y(ar.a[1]), x1 = X(ar.b[0]), y1 = Y(ar.b[1]);
      var ang = Math.atan2(y1 - y0, x1 - x0);
      ctx.save();
      ctx.strokeStyle = ar.color || '#d9822b'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * 5, y1 - Math.sin(ang) * 5); ctx.stroke();
      ctx.translate(x1, y1); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -3.4); ctx.lineTo(-6, 3.4); ctx.closePath();
      ctx.fillStyle = ar.color || '#d9822b'; ctx.fill();
      ctx.restore();
    });
    (scene.arcs || []).forEach(function (a) {
      var cx = X(a.c[0]), cy = Y(a.c[1]), r = a.r * cell;
      ctx.save(); ctx.strokeStyle = a.color || '#d9822b'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(cx, cy, r, a.a0, a.a1, a.ccw); ctx.stroke();
      var ex = cx + Math.cos(a.a1) * r, ey = cy + Math.sin(a.a1) * r, ang = a.a1 + (a.ccw ? -Math.PI / 2 : Math.PI / 2);
      ctx.translate(ex, ey); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -3.4); ctx.lineTo(-6, 3.4); ctx.closePath();
      ctx.fillStyle = a.color || '#d9822b'; ctx.fill();
      ctx.restore();
    });
    (scene.labels || []).forEach(function (lb) {
      ctx.font = '800 ' + (lb.size || 9.5) + 'px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tx = X(lb.x) + (lb.dx || 0), ty = Y(lb.y) + (lb.dy || 0);
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText(lb.txt, tx, ty);
      ctx.fillStyle = lb.color || '#3a55d9'; ctx.fillText(lb.txt, tx, ty);
    });
  }

  /* 4 帧场景：①看形状 ②关键一步 ③拼成 ④对应关系 */
  function cardScenes(d) {
    if (!d) return [];
    var g = geomOf(d), b = g.b, h = g.h, t = g.t, s = g.s;
    var AREA = Number(d.area || 0);
    if (d.shape === 'para') {
      return [
        { shapes: [{ pts: paraPts(b, h, s) }], lines: [{ a: [s, 0], b: [s, h] }], labels: [{ x: s, y: h, txt: '高', dy: -7, color: '#e5484d' }, { x: b / 2, y: 0, txt: '底 ' + num2(b), dy: 9 }] },
        { shapes: [{ pts: [[s, 0], [b, 0], [b + s, h], [s, h]] }, { pts: [[b, 0], [b + s, 0], [b + s, h]], fill: 'rgba(255,194,143,.95)', stroke: '#d9822b' }], arrows: [{ a: [s / 2, h * 0.5], b: [b + s / 2, h * 0.5] }] },
        { shapes: [{ pts: [[s, 0], [b + s, 0], [b + s, h], [s, h]], fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], labels: [{ x: b / 2 + s, y: 0, txt: '长=底', dy: 9, color: '#0f7b3f' }, { x: s, y: h / 2, txt: '宽=高', dx: -2, dy: 0, color: '#0f7b3f' }] },
        { shapes: [{ pts: [[s, 0], [b + s, 0], [b + s, h], [s, h]], fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], labels: [{ x: b / 2 + s, y: h / 2, txt: num2(b) + '×' + num2(h), color: '#0f7b3f' }] }
      ];
    }
    if (d.shape === 'tri') {
      return [
        { shapes: [{ pts: triPts(b, h) }], lines: [{ a: [b / 2, 0], b: [b / 2, h] }], labels: [{ x: b / 2, y: h, txt: '高', dy: -7, color: '#e5484d' }, { x: b / 2, y: 0, txt: '底 ' + num2(b), dy: 9 }] },
        { shapes: [{ pts: triPts(b, h) }, { pts: triCopy(b, h), fill: 'rgba(255,224,199,.75)', stroke: '#e0b07a', dash: [4, 3] }], arcs: [{ c: [b * 0.75, h / 2], r: Math.max(0.5, b * 0.16), a0: -0.9, a1: 1.5, ccw: false }] },
        { shapes: [{ pts: paraFromTri(b, h), fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], lines: [{ a: [b / 2, h], b: [b, 0] }], labels: [{ x: (b + b / 2) / 2, y: 0, txt: '底 ' + num2(b), dy: 9, color: '#0f7b3f' }] },
        { shapes: [{ pts: paraFromTri(b, h), fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], lines: [{ a: [b / 2, h], b: [b, 0], dash: [3, 3] }, { a: [b, 0], b: [b + b / 2, h], dash: [3, 3] }], labels: [{ x: b / 2, y: h / 2, txt: '÷2', color: '#0f7b3f', size: 11 }] }
      ];
    }
    if (d.shape === 'trap') {
      return [
        { shapes: [{ pts: trapPts(b, t, h) }], lines: [{ a: [(b + t) / 2, 0], b: [(b + t) / 2, h] }], labels: [{ x: (b + t) / 2, y: h, txt: '高', dy: -7, color: '#e5484d' }, { x: b / 2, y: 0, txt: '下底 ' + num2(b), dy: 9 }, { x: (b + t) / 2, y: h, txt: '上底 ' + num2(t), dy: -20 }] },
        { shapes: [{ pts: trapPts(b, t, h) }, { pts: trapCopy(b, t, h), fill: 'rgba(255,224,199,.75)', stroke: '#e0b07a', dash: [4, 3] }], arcs: [{ c: [b, h / 2], r: Math.max(0.5, t * 0.5), a0: -0.8, a1: 1.4, ccw: false }] },
        { shapes: [{ pts: paraFromTrap(b, t, h), fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], labels: [{ x: (b + t) / 2, y: 0, txt: '底=上+下', dy: 10, color: '#0f7b3f' }] },
        { shapes: [{ pts: paraFromTrap(b, t, h), fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], labels: [{ x: (b + t) / 2, y: h / 2, txt: '÷2', color: '#0f7b3f', size: 11 }] }
      ];
    }
    /* htrap：反求高 */
    var twoA = num2(AREA * 2), low = num2(b + t);
    return [
      { shapes: [{ pts: trapPts(b, t, h) }], labels: [{ x: b / 2, y: 0, txt: '面积 ' + num2(AREA), dy: 10 }, { x: (b + t) / 2, y: h, txt: '上底 ' + num2(t), dy: -8 }] },
      { shapes: [{ pts: paraFromTrap(b, t, h), fill: 'none', stroke: '#0f9d58', dash: [4, 3] }], labels: [{ x: (b + t) / 2, y: h / 2, txt: '面积×2', color: '#0f7b3f', size: 10 }] },
      { shapes: [{ pts: paraFromTrap(b, t, h), fill: 'rgba(199,240,216,.92)', stroke: '#0f9d58' }], labels: [{ x: (b + t) / 2, y: 0, txt: '底 ' + low, dy: 10, color: '#0f7b3f' }] },
      { shapes: [{ pts: trapPts(b, t, h) }], lines: [{ a: [(b + t) / 2, 0], b: [(b + t) / 2, h], color: '#e5484d', lw: 2.4 }], labels: [{ x: (b + t) / 2, y: h, txt: '高=' + twoA + '÷' + low, dy: -9, color: '#e5484d', size: 10 }] }
    ];
  }
  function cardCaps(d) {
    if (!d) return ['', '', '', ''];
    var g = geomOf(d), AREA = Number(d.area || 0);
    if (d.shape === 'para') return ['先看这块', '沿高剪平移', '变长方形', '长×宽'];
    if (d.shape === 'tri') return ['先看这块', '转半圈拼上', '拼成平四', '它是它的一半'];
    if (d.shape === 'trap') return ['先看这块', '转半圈拼上', '底=上+下', '它是它的一半'];
    return ['看这块', '面积×2', '变回平四', '求高'];
  }

  /* 关卡数据（kind/measure）→ 与训练卡同形状的对象，供画图用 */
  function asCard(L) {
    if (!L) return null;
    if (L.shape) return L;
    var m = L.measure || {};
    return {
      shape: L.kind === 'parallelogram' ? 'para' : (L.kind === 'triangle' ? 'tri' : (L.kind === 'trapezoid' ? 'trap' : 'htrap')),
      base: m.base, top: m.top || 0, height: m.height, area: L.area, cut: L.cut, slide: L.slide
    };
  }

  function paintTrainDiagram() {
    var d = cardData();
    if (!d || !el.tF0) return;
    var scenes = cardScenes(d), caps = cardCaps(d);
    [el.tF0, el.tF1, el.tF2].forEach(function (cv, i) { paintMini(cv, scenes[i]); });
    [el.tL0, el.tL1, el.tL2].forEach(function (sp, i) { if (sp) sp.textContent = caps[i] || ''; });
    replayFrames();
  }
  function replayFrames() {
    var box = $('tFrames');
    if (!box) return;
    box.classList.remove('play');
    void box.offsetWidth;
    box.classList.add('play');
  }

  /* 完成结算：4 帧推导图 */
  function paintDeriveFrames() {
    var L = S.L;
    var box = $('dFrames');
    if (!L || !box) return;
    var d = asCard(L);
    var scenes = cardScenes(d), caps = cardCaps(d);
    [].forEach.call(box.querySelectorAll('canvas'), function (cv, i) {
      paintMini(cv, scenes[i]);
      var sp = cv.parentNode.querySelector('span');
      if (sp) sp.textContent = caps[i] || '';
    });
  }

  /* ②猜：三张选项图（按关卡题型给不同示意） */
  function guessIcon(kind, i) {
    var W = 72, H = 34, ar = '<polygon points="58,17 50,12 50,22" fill="#d9822b"/>';
    if (kind === 'parallelogram') {
      /* 面积：变大 / 变小 / 不变 */
      var w = i === 0 ? 30 : (i === 1 ? 18 : 24), x = 22 - w / 2, y = 20 - w / 2;
      return '<svg viewBox="0 0 ' + W + ' ' + H + '">' +
        '<rect x="4" y="6" width="24" height="24" fill="#cfe0ff" stroke="#5b73e8" stroke-width="1.6"/>' + ar +
        '<rect x="34" y="' + (H - 6 - w) + '" width="' + w + '" height="' + w + '" fill="' + (i === 2 ? '#cfe0ff' : '#c7f0d8') + '" stroke="' + (i === 2 ? '#5b73e8' : '#0f9d58') + '" stroke-width="1.8" stroke-dasharray="3 2"/></svg>';
    }
    if (kind === 'triangle') {
      /* 关系：一样大 / 2 倍 / 一半 */
      var two = '<polygon points="2,28 22,28 12,6" fill="#cfe0ff" stroke="#5b73e8" stroke-width="1.6"/>' +
        '<polygon points="22,28 42,28 32,6" fill="#ffe0c7" stroke="#d9822b" stroke-width="1.6"/>';
      if (i === 0) return '<svg viewBox="0 0 ' + W + ' ' + H + '">' + two + '<text x="52" y="22" font-size="13" font-weight="800" fill="#41527d">=</text></svg>';
      if (i === 1) return '<svg viewBox="0 0 ' + W + ' ' + H + '">' + two + '<text x="50" y="22" font-size="12" font-weight="800" fill="#0f7b3f">×2</text></svg>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '"><polygon points="10,28 46,28 28,6" fill="none" stroke="#0f9d58" stroke-width="1.6" stroke-dasharray="3 2"/><polygon points="16,26 40,26 28,10" fill="#cfe0ff" stroke="#5b73e8" stroke-width="1.6"/><text x="52" y="22" font-size="12" font-weight="800" fill="#3a55d9">÷2</text></svg>';
    }
    /* 梯形：底 = 上底 / 下底 / 上+下 */
    var bar = i === 0 ? [8, 14] : (i === 1 ? [8, 34] : [8, 20]);
    var bar2 = i === 2 ? '<rect x="28" y="22" width="14" height="6" fill="#ffe0c7" stroke="#d9822b" stroke-width="1.4"/>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '">' +
      '<rect x="' + bar[0] + '" y="22" width="' + bar[1] + '" height="6" fill="#cfe0ff" stroke="#5b73e8" stroke-width="1.4"/>' + bar2 + '</svg>';
  }

  /* 提示卡：一张关键图 */
  function paintHintFig() {
    var L = S.L;
    if (!L || !el.hintCv) return;
    var scenes = cardScenes(asCard(L));
    paintMini(el.hintCv, L.kind === 'reverse' ? scenes[3] : scenes[1]);
  }

  /* 错答：图上高亮 + 抖一下 */
  function flash(kind) {
    S.flash = kind; render();
    if (el.stage) { el.stage.classList.remove('shake'); void el.stage.offsetWidth; el.stage.classList.add('shake'); }
    setTimeout(function () { if (S.flash === kind) { S.flash = null; render(); } }, 760);
  }
  function drawFlash() {
    if (!S.flash || !S.L) return;
    var ctx = el.cv.getContext('2d'), L = S.L, f = S.flash;
    if (!ctx || !S.view) return;
    ctx.save();
    ctx.setLineDash(f === 'cut' ? [7, 6] : []);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(229,72,77,.95)';
    if (f === 'slant') {
      for (var i = 0; i < L.figure.length; i++) {
        if (i === L.baseEdge) continue;
        var a = L.figure[i], b = L.figure[(i + 1) % L.figure.length];
        ctx.beginPath(); ctx.moveTo(px(a[0]), py(a[1])); ctx.lineTo(px(b[0]), py(b[1])); ctx.stroke();
      }
    } else if (f === 'cut') {
      ctx.beginPath(); ctx.moveTo(px(S.cutX), py(S.baseY)); ctx.lineTo(px(S.cutX), py(S.baseY + L.measure.height)); ctx.stroke();
    } else if (f === 'height' && S.hr) {
      ctx.beginPath(); ctx.moveTo(px(S.hr.a[0]), py(S.hr.a[1])); ctx.lineTo(px(S.hr.b[0]), py(S.hr.b[1])); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- 浮层 ---------- */
  function showHint() {
    var paid = !!(window.MM && MM.hintByCoin());   /* 花 3 币换提示，不降星 */
    el.hintText.innerHTML = S.L.hint +
      '<div class="tiny" style="margin-top:6px;font-size:12px;color:#8b97b6">' +
      (paid ? '花了 3 币，本关星保住' : '用过提示，本关最多 1 星') + '</div>';
    el.hintLayer.hidden = false;
    paintHintFig();
    if (!paid && !S.hintUsed) { S.hintUsed = true; S.stars = Math.min(S.stars, 1); renderStars(); }
  }
  function showHow() {
    var L = S.L;
    if (!L.showHow) return;
    el.howTitle.textContent = L.showHow.title;
    el.howLine.textContent = L.showHow.line;
    el.howLayer.hidden = false;
    drawHow();
  }
  function drawHow() {
    var src = null;
    LEVELS.forEach(function (L) { if (L.id === 'B1-3') src = L; });
    if (!src) return;
    var cv = el.howCv, ctx = cv.getContext('2d');
    var W = Math.max(240, cv.parentNode.clientWidth - 36), H = Math.round(W * 0.46);
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var pts = src.result.pts;
    var minX = Math.min.apply(null, pts.map(function (p) { return p[0]; }));
    var maxX = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var minY = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
    var maxY = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var cell = Math.min(W / ((maxX - minX) + 2), (H - 18) / ((maxY - minY) + 1.6));
    var ox = (W - (maxX - minX) * cell) / 2 - minX * cell;
    var oy = (H + (maxY - minY) * cell) / 2 + minY * cell;
    function X(x) { return ox + x * cell; }
    function Y(y) { return oy - y * cell; }
    /* 网格 */
    for (var gx = Math.floor(minX) - 1; gx <= Math.ceil(maxX) + 1; gx++) {
      ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), H);
      ctx.strokeStyle = '#eef2fb'; ctx.lineWidth = 1; ctx.stroke();
    }
    for (var gy = 0; gy <= 5; gy++) {
      ctx.beginPath(); ctx.moveTo(0, Y(gy)); ctx.lineTo(W, Y(gy));
      ctx.strokeStyle = '#eef2fb'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.beginPath();
    pts.forEach(function (p, i) { i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); });
    ctx.closePath();
    ctx.fillStyle = 'rgba(199,240,216,.85)'; ctx.fill();
    ctx.strokeStyle = '#0f9d58'; ctx.lineWidth = 2.4; ctx.stroke();
    if (src.marks) {
      src.marks.forEach(function (m) {
        ctx.strokeStyle = '#0f9d58'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(m.a[0]), Y(m.a[1])); ctx.lineTo(X(m.b[0]), Y(m.b[1])); ctx.stroke();
        ctx.font = '800 11px system-ui,"PingFang SC",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var mx = (X(m.a[0]) + X(m.b[0])) / 2 + (m.off ? m.off[0] * 0.6 : 0);
        var my = (Y(m.a[1]) + Y(m.b[1])) / 2 + (m.off ? m.off[1] * 0.6 : 0);
        ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText(m.txt, mx, my);
        ctx.fillStyle = '#0f7a43'; ctx.fillText(m.txt, mx, my);
      });
    }
  }

  /* ---------- 训练阶段（通用项 AX-02/04/05/06/20） ---------- */
  function uniq(a) {
    var seen = {}, out = [];
    a.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function areaOf(d) {
    if (d.shape === 'para') return d.base * d.height;
    if (d.shape === 'tri') return d.base * d.height / 2;
    return (d.top + d.base) * d.height / 2;
  }
  /* 训练卡：不再给「用哪个公式」四选一 —— 改用名词按钮自己拼（见 renderTrain / pressTCalc） */
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;      /* AX-20：数据与显示一起切 */
    if (card.kind !== 'concept') return [];
    return [{ q: d.q, opts: d.opts.slice(), ok: String(d.opts[d.ok]), tip: d.why }];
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
  /* 算式四件套（AX-04）：原题 → 公式算式 + 徽章 → 痕迹 */
  function exprParts(d) {
    if (d.shape === 'para') return [String(d.base), '×', String(d.height)];
    if (d.shape === 'tri') return [String(d.base), '×', String(d.height), '÷', '2'];
    if (d.shape === 'trap') return ['(', String(d.top), '+', String(d.base), ')', '×', String(d.height), '÷', '2'];
    return [String(d.area), '×', '2', '÷', '(', String(d.top), '+', String(d.base), ')'];
  }
  function badgeOf(d) {
    return d.shape === 'para' ? '不用 ÷2' : (d.shape === 'htrap' ? '先 ×2' : '÷ 2');
  }
  function tracesOf(d) {
    if (d.shape === 'para') return ['底 ' + d.base, '高 ' + d.height];
    if (d.shape === 'tri') return ['底 ' + d.base, '高 ' + d.height, '再要一块 → ÷2'];
    if (d.shape === 'trap') return ['上底 ' + d.top + ' + 下底 ' + d.base + ' = ' + (d.top + d.base), '× 高 ' + d.height, '÷2'];
    return ['面积 ×2 = ' + (d.area * 2), '上底+下底 = ' + (d.top + d.base)];
  }
  var SHAPE_NAME = { para: '平行四边形', tri: '三角形', trap: '梯形', htrap: '梯形（反求高）' };
  var SHAPE_ICO = { para: '▱', tri: '△', trap: '▤', htrap: '▤' };
  function renderTrainExpr() {
    var c = S.train.card;
    if (!c) return;
    var st = S.train.stage;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    var used = (S.train.cardDone || S.train.stageDone) ? 2 : (st === 'see' ? 0 : S.train.step);
    var ans = d.shape === 'htrap' ? d.height : d.area;
    el.tExprOrig.textContent = (S.train.stage === 'solo' ? '换一题：' : '原题：') + (SHAPE_NAME[d.shape] || '') + ' · ' + d.given;
    if (el.tShape) el.tShape.textContent = (SHAPE_ICO[d.shape] || '') + ' ' + (SHAPE_NAME[d.shape] || '') + ' · 第 ' + (S.train.i + 1) + ' 张';
    el.tExprCur.innerHTML = '';
    el.tTraces.innerHTML = '';
    if (!used) return;
    var row = document.createElement('span');
    row.className = 'currow';
    exprParts(d).forEach(function (v) {
      if (/^[\d.]+$/.test(v)) row.appendChild(numWrap(v));
      else row.appendChild(opSpan(v));
    });
    row.appendChild(opSpan('='));
    row.appendChild(used >= 2 ? numWrap(String(ans)) : opSpan('?'));
    row.appendChild(badgeSpan(badgeOf(d), used >= 2));
    el.tExprCur.appendChild(row);
    tracesOf(d).forEach(function (t) { el.tTraces.appendChild(chip(t)); });
    if (used >= 2) el.tTraces.appendChild(chip('面积 ' + ans));
  }
  function tClear() { el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = ''; }
  function tSay(kind, html) { el.tFeedback.className = 'feedback ' + kind; el.tFeedback.innerHTML = html; }
  function openTrain(idx) {
    S.train = { i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)), card: null, stage: 'see', step: 0, steps: [], calc: '' };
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
    var d = (st === 'solo' && c.solo) ? c.solo : c;          /* AX-20 */
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.pill || c.title;
    paintTrainDiagram();
    renderTrainExpr();
    el.tBody.innerHTML = '';
    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (line) { var li = document.createElement('li'); li.innerHTML = line; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      el.tNext.hidden = false;
      el.tNext.textContent = '自己做';
      return;
    }
    var step = S.train.steps[S.train.step];
    if (c.kind === 'concept' && step) {
      var q = document.createElement('p');
      q.className = 'tq';
      q.textContent = step.q;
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
      return;
    }
    /* 其余卡：用名词按钮拼公式（不给现成选项） */
    var tq = document.createElement('p');
    tq.className = 'tq';
    tq.textContent = '选一选，拼出公式';
    el.tBody.appendChild(tq);
    buildTCalc(el.tBody);
    renderTCalc();
    el.tNext.hidden = true;
  }
  function trainAnswer(v, btn) {
    var step = S.train.steps[S.train.step];
    if (!step) return;
    if (!btn || !btn.classList) btn = { classList: { add: function () {}, remove: function () {} } };
    if (String(v) === String(step.ok)) {
      btn.classList.add('right');
      var last = S.train.step >= S.train.steps.length - 1;
      if (!last) {
        tSay('ok', '叮！对了');
        S.train.step++;
        setTimeout(renderTrain, 480);
        return;
      }
      trainAdvance();
      return;
    }
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    tSay('no', '再想想<span class="why">' + step.tip + '</span>');
  }
  /* 训练卡：答对后推进（跟做 → 自己来 → 下一张 / 全过进第 1 关） */
  function trainAdvance() {
    if (S.train.stage === 'guided') {
      var cr = S.train.card;
      S.train.stageDone = true;
      renderTrainExpr();
      /* 先让「🎉 底 × 高 = 6 × 4 = 24 格」停 1.5 秒，再换自己来 */
      setTimeout(function () {
        if (!S.train || S.train.card !== cr) return;
        S.train.stage = 'solo';
        S.train.step = 0;
        S.train.steps = trainSteps(cr, true);
        S.train.calc = '';
        S.train.stageDone = false;
        tSay('ok', '换一题，你来！');
        renderTrain();
      }, 1500);
      return;
    }
    S.train.stageDone = true;
    renderTrainExpr();
    el.tNext.hidden = true;
    if (TRAIN_PASS.indexOf(S.train.card.id) < 0) {
      TRAIN_PASS.push(S.train.card.id);
      sset(KEY_TRAIN, TRAIN_PASS);
    }
    /* 同样先让 🎉 停一会儿，再报「这张过了 / 学会啦」 */
    setTimeout(function () {
      if (trainAll()) {
        tSay('ok', '🎉 学会啦！开工');
        setTimeout(function () { startLevel(0); }, 1500);      /* AX-06 */
      } else {
        tSay('ok', '这张过了');
        setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1400);
      }
    }, 1100);
  }

  /* ---------- 训练卡的名词按钮（与 ④算 同一套） ---------- */
  function cardKind(shape) {
    return shape === 'para' ? 'parallelogram' : (shape === 'tri' ? 'triangle' : (shape === 'trap' ? 'trapezoid' : 'reverse'));
  }
  function cardVals(d) {
    var v = { '底': Number(d.base), '下边': Number(d.base), '高': Number(d.height), '2': 2 };
    v['上边'] = (d.top === undefined || d.top === null) ? null : Number(d.top);
    v['面积'] = (d.shape === 'htrap') ? Number(d.area) : null;
    return v;
  }
  function cardAvail(d) {
    var k = cardKind(d.shape), a = ['高'];
    if (k === 'parallelogram' || k === 'triangle') a.push('底');
    if (k === 'trapezoid' || k === 'reverse') a.push('上边', '下边');
    if (k === 'reverse') a.push('面积');
    return a;
  }
  function cardAnswer(d) {
    return d.shape === 'htrap' ? Number(d.height) : (d.area != null ? Number(d.area) : areaOf(d));
  }
  function buildTCalc(box) {
    var wrap = document.createElement('div');
    wrap.className = 'calc tcalc';
    wrap.id = 'tCalc';
    var quants = ['面积', '底', '高', '上边', '下边'];
    var ops = ['×', '÷', '＋', '2', '(', ')', '⌫', 'C'];
    wrap.innerHTML =
      '<div class="calcview"><b class="calceq" id="tCalcExpr">?</b><span class="calcval" id="tCalcPrev"></span></div>' +
      '<div class="keygroup"><div class="kghead">量</div><div class="keys q" id="tCalcKeys">' +
      quants.map(function (t) { return '<button type="button" class="ck tok" data-k="' + t + '">' + t + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="keygroup"><div class="kghead">符号</div><div class="keys ops" id="tCalcOps">' +
      ops.map(function (t) {
        return '<button type="button" class="ck ' + (t === '⌫' || t === 'C' ? 'ghost' : 'op') + '" data-k="' + t + '">' + t + '</button>';
      }).join('') +
      '<button type="button" class="ck eq" data-k="=">＝ 确定</button></div></div>';
    box.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.ck') : null;
      if (!b || b.disabled) return;
      pressTCalc(b.getAttribute('data-k'));
    });
  }
  function renderTCalc() {
    var box = document.getElementById('tCalc');
    if (!box || !S.train || !S.train.card) return;
    var d = cardData();
    var ts = tokensOf(S.train.calc || '');
    var ex = document.getElementById('tCalcExpr'), pv = document.getElementById('tCalcPrev');
    if (ex) ex.textContent = ts.length ? exprText(ts) : '?';
    if (pv) {
      var sub = substOf(ts, cardVals(d));
      pv.textContent = !ts.length ? '' : (sub.unknown.length ? ('这块没有 ' + sub.unknown[0]) : ('= ' + sub.txt));
    }
    var av = cardAvail(d);
    [].forEach.call(box.querySelectorAll('.ck.tok'), function (b) {
      b.classList.toggle('off', av.indexOf(b.getAttribute('data-k')) < 0);
    });
  }
  function pressTCalc(k) {
    if (!S.train || !S.train.card) return;
    var st = S.train.stage;
    if (st !== 'guided' && st !== 'solo') return;
    if (S.train.stageDone || S.train.cardDone) return;
    var d = cardData();
    if (k === 'C') { S.train.calc = ''; renderTCalc(); return; }
    var ts = tokensOf(S.train.calc || '');
    if (k === '⌫') { ts.pop(); S.train.calc = ts.join(''); renderTCalc(); return; }
    if (k === '=') { submitTCalc(); return; }
    var last = ts.length ? ts[ts.length - 1] : '';
    var isQuant = OPERAND_Q.indexOf(k) >= 0;
    if (isQuant || k === '2') {
      if (isQuant && cardAvail(d).indexOf(k) < 0) { tSay('tip', '这块没有 ' + k); return; }
      if (last && (isOperandTok(last) || last === ')')) return;
      ts.push(k); S.train.calc = ts.join(''); renderTCalc(); return;
    }
    if ('×÷＋'.indexOf(k) >= 0) {
      if (!last || (!isOperandTok(last) && last !== ')')) return;
      ts.push(k); S.train.calc = ts.join(''); renderTCalc(); return;
    }
    if (k === '(') {
      if (last && (isOperandTok(last) || last === ')')) return;
      ts.push('('); S.train.calc = ts.join(''); renderTCalc(); return;
    }
    if (k === ')') {
      var open = ts.filter(function (t) { return t === '('; }).length;
      var close = ts.filter(function (t) { return t === ')'; }).length;
      if (open <= close || !last || (!isOperandTok(last) && last !== ')')) return;
      ts.push(')'); S.train.calc = ts.join(''); renderTCalc(); return;
    }
  }
  function submitTCalc() {
    if (!S.train || !S.train.card) return;
    var st = S.train.stage;
    if (st !== 'guided' && st !== 'solo') return;
    var d = cardData();
    var ts = tokensOf(S.train.calc || '');
    if (!ts.length) { tSay('tip', '先选一选'); return; }
    var vals = cardVals(d);
    var nv = toNumeric(ts, vals);
    if (!nv.ok) { tSay('no', '这关没有 ' + nv.unknown); return; }
    var r = evalExpr(nv.expr);
    if (!r.ok) { tSay('no', '这个式子不通'); return; }
    var kind = cardKind(d.shape), ans = cardAnswer(d);
    var why = diagnoseWhy(kind, ts, r.value, ans);
    if (Math.abs(r.value - ans) < 1e-9 && !why) {
      var sub = substOf(ts, vals);
      tSay('ok', '🎉 ' + exprText(ts) + ' = ' + sub.txt + ' = ' + num2(r.value) + ' 格！');
      trainAdvance();
      return;
    }
    tSay('no', '咦？再算算<span class="why">' + (why || '看看要不要 ÷2。') + '</span>');
    var ex = document.getElementById('tCalcExpr');
    if (ex) { ex.classList.add('wrong'); setTimeout(function () { ex.classList.remove('wrong'); }, 420); }
  }
  function trainNext() {
    if (S.train.stage === 'see') {
      S.train.stage = 'solo';
      S.train.step = 0;
      S.train.calc = '';
      tClear();
      renderTrain();
      return;
    }
    openTrain(firstUnfinishedCard());
  }

  /* ---------- 数据自检 ---------- */
  function validate(levels, training) {
    var errs = [];
    /* 训练卡：两轮不同、公式与数值自洽（AX-05/20） */
    function chkCard(id, d) {
      if (!d) { errs.push(id + ' 缺数据'); return; }
      var ok = FORMULA_OK[d.shape];
      if (ok === undefined) { errs.push(id + ' shape 非法：' + d.shape); return; }
      if (d.given !== undefined && (!d.given || String(d.given).indexOf('格') < 0)) errs.push(id + ' given 写法异常');
      if (d.shape === 'para' && !near(areaOf(d), d.base * d.height)) errs.push(id + ' 平行四边形面积不对');
      if (d.shape === 'tri' && !near(areaOf(d), d.base * d.height / 2)) errs.push(id + ' 三角形面积不对');
      if (d.shape === 'trap' || d.shape === 'htrap') {
        if (!near(areaOf(d), (d.top + d.base) * d.height / 2)) errs.push(id + ' 梯形面积不对');
      }
      if (d.shape === 'htrap' && !near(d.area * 2 / (d.top + d.base), d.height)) errs.push(id + ' htrap 反推高不对');
      if (d.area !== undefined && !near(areaOf(d), d.area)) errs.push(id + ' area 与图形不符');
    }
    if (training && training.cards) {
      if (training.cards.length !== 4) errs.push('训练卡应为 4 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        chkCard(C.id + '/跟做', C);
        if (!C.pill) errs.push(C.id + ' 缺黄灯文字 pill');                 /* AX-23 */
        else if (String(C.pill).length > 10) errs.push(C.id + ' 黄灯 >10 字：' + C.pill);
        if (!C.solo) { errs.push(C.id + ' 缺 solo（自己来要换新题）'); return; }
        chkCard(C.id + '/自己来', C.solo);
        if (C.solo.given === C.given) errs.push(C.id + ' 「跟做」与「自己来」是同一道题');
        var a1 = C.shape === 'htrap' ? C.height : C.area;
        var a2 = C.solo.shape === 'htrap' ? C.solo.height : C.solo.area;
        if (String(a1) === String(a2)) errs.push(C.id + ' 两轮答案相同（' + a1 + '）');
      });
    }
    levels.forEach(function (L) {
      if (!L.pill) errs.push(L.id + ' 缺黄灯文字 pill');                    /* AX-23 */
      else if (String(L.pill).length > 10) errs.push(L.id + ' 黄灯 >10 字：' + L.pill);
      var A = area(L.figure);
      if (!near(A, L.area)) errs.push(L.id + ' figure 面积 ' + A + ' ≠ ' + L.area);
      var e = L.figure[L.baseEdge], e2 = L.figure[(L.baseEdge + 1) % L.figure.length];
      if (!near(edgeLen(e, e2), L.measure.base)) errs.push(L.id + ' 底 ' + edgeLen(e, e2) + ' ≠ ' + L.measure.base);
      var dx = e2[0] - e[0], dy = e2[1] - e[1], len = Math.hypot(dx, dy), maxH = 0;
      L.figure.forEach(function (p) {
        maxH = Math.max(maxH, Math.abs((p[0] - e[0]) * dy - (p[1] - e[1]) * dx) / len);
      });
      if (!near(maxH, L.measure.height)) errs.push(L.id + ' 高 ' + maxH + ' ≠ ' + L.measure.height);
      if (L.kind === 'parallelogram') {
        if (!near(area(L.piece) + area(L.stay), L.area)) errs.push(L.id + ' piece+stay 面积不对');
        if (!near(Math.abs(L.slide[0]), L.measure.base)) errs.push(L.id + ' 平移量 ≠ 底');
      }
      if (L.second) if (!near(area(L.second.pts), L.area)) errs.push(L.id + ' 第二块面积 ≠ 原图');
      if (L.result) if (!near(area(L.result.pts), (L.kind === 'parallelogram' ? L.area : L.area * 2)))
        errs.push(L.id + ' 拼成面积不对');
      if (L.kind === 'reverse' && !near((L.given.top + L.given.base) * L.ask.answer / 2, L.given.area))
        errs.push(L.id + ' given 与答案不自洽');
      if (!L.ask || L.ask.wrongs.length !== 3) errs.push(L.id + ' wrongs 应为 3 条');
      else {
        var vals = L.ask.wrongs.map(function (w) { return String(w[0]); });
        if (vals.indexOf(String(L.ask.answer)) >= 0) errs.push(L.id + ' wrongs 含正确答案');
        if (new Set(vals).size !== 3) errs.push(L.id + ' wrongs 有重复');
      }
      /* 名词按钮：ask.expr 是本关正确公式（底×高 / (上边＋下边)×高÷2 …），代入本关数值必须 = answer */
      if (!L.ask || !L.ask.expr) errs.push(L.id + ' 缺 ask.expr（按钮拼公式要用）');
      else {
        var m0 = L.measure || {};
        var vmap = {
          '底': m0.base, '下边': m0.base, '高': m0.height, '2': 2,
          '上边': (m0.top === undefined ? null : m0.top),
          '面积': (L.kind === 'reverse' && L.given) ? L.given.area : null
        };
        var badTok = '', numS = '';
        tokensOf(L.ask.expr).forEach(function (t) {
          if (vmap.hasOwnProperty(t)) {
            if (vmap[t] === null) badTok = t; else numS += num2(vmap[t]);
          } else numS += t;
        });
        if (badTok) errs.push(L.id + ' ask.expr 里的「' + badTok + '」没有值');
        else {
          var er = evalExpr(numS);
          if (!er.ok) errs.push(L.id + ' ask.expr 算不出来：' + L.ask.expr);
          else if (Math.abs(er.value - Number(L.ask.answer)) > 1e-9) {
            errs.push(L.id + ' ask.expr 代入得 ' + er.value + ' ≠ answer ' + L.ask.answer);
          }
        }
      }
    });
    if (errs.length && window.console) console.warn('[B1 数据自检]', errs);
    return errs;
  }

  /* ---------- 启动 ---------- */
  function bind() {
    el = {
      p0: $('p0'), p1: $('p1'), p2: $('p2'), pTrain: $('pTrain'),
      btnTrain: $('btnTrain'), trainBack: $('trainBack'),
      tPill: $('tPill'), tStagePill: $('tStagePill'), tSteps: $('tSteps'), tShape: $('tShape'),
      tTitle: $('tTitle'), tExprOrig: $('tExprOrig'), tExprCur: $('tExprCur'), tTraces: $('tTraces'), tBody: $('tBody'),
      tFeedback: $('tFeedback'), tNext: $('tNext'), tSkip: $('tSkip'),
      tF0: $('tF0'), tF1: $('tF1'), tF2: $('tF2'), tL0: $('tL0'), tL1: $('tL1'), tL2: $('tL2'), tFrames: $('tFrames'),
      hintCv: $('hintCv'),
      npcLine: $('npcLine'), btnStart: $('btnStart'),
      lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
      btnBack: $('btnBack'), lvPill: $('lvPill'), lvLamp: $('lvLamp'), trainPill: $('trainPill'), stars: $('stars'),
      order: $('order'), stepbar: $('stepbar'), stage: $('stage'), cv: $('cv'), stageTip: $('stageTip'),
      pMeasure: $('pMeasure'), measureQ: $('measureQ'), measureNote: $('measureNote'),
      pGuess: $('pGuess'), guessQ: $('guessQ'), guessOpts: $('guessOpts'),
      pAct: $('pAct'), actQ: $('actQ'), actNote: $('actNote'),
      btnCut: $('btnCut'), btnSecond: $('btnSecond'), btnHow: $('btnHow'),
      pAsk: $('pAsk'), askQ: $('askQ'),
      calcExpr: $('calcExpr'), calcPrev: $('calcPrev'), calcHint: $('calcHint'), calcKeys: $('calcKeys'), calcOps: $('calcOps'),
      feedback: $('feedback'), btnUndo: $('btnUndo'), btnReset: $('btnReset'),
      btnHint: $('btnHint'), btnNext: $('btnNext'),
      p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'),
      btnAgain: $('btnAgain'), btnHome: $('btnHome'),
      hintLayer: $('hintLayer'), hintText: $('hintText'), btnHintOk: $('btnHintOk'),
      howLayer: $('howLayer'), howTitle: $('howTitle'), howCv: $('howCv'), howLine: $('howLine'), btnHowOk: $('btnHowOk')
    };
  }

  function boot() {
    bind();
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
    el.cv.addEventListener('pointerdown', function (ev) {
      try { el.cv.setPointerCapture(ev.pointerId); } catch (e) { }
      onDown(ev);
    });
    el.cv.addEventListener('pointermove', function (ev) { onMove(ev); });
    el.cv.addEventListener('pointerup', onUp);
    el.cv.addEventListener('pointercancel', onUp);

    el.btnStart.onclick = function () {
      if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
      var idx = 0;
      for (var i = 0; i < LEVELS.length; i++) { if (DONE.indexOf(LEVELS[i].id) < 0) { idx = i; break; } }
      if (DONE.length >= LEVELS.length) idx = 0;
      startLevel(idx);
    };
    el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
    el.trainBack.onclick = function () { renderP0(); show('p0'); };
    el.tSkip.onclick = function () { renderP0(); show('p0'); };
    el.tNext.onclick = trainNext;
    el.btnBack.onclick = function () { renderP0(); show('p0'); };
    el.btnCut.onclick = doCut;
    el.btnSecond.onclick = requestSecond;
    el.btnHow.onclick = showHow;
    el.btnHowOk.onclick = function () { el.howLayer.hidden = true; };
    if (el.calcKeys) el.calcKeys.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.ck') : null;
      if (!b || b.disabled) return;
      pressCalc(b.getAttribute('data-k'));
    });
    if (el.calcOps) el.calcOps.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.ck') : null;
      if (!b || b.disabled) return;
      pressCalc(b.getAttribute('data-k'));
    });
    el.btnHintOk.onclick = function () { el.hintLayer.hidden = true; };
    el.btnUndo.onclick = undo;
    el.btnReset.onclick = function () { startLevel(S.i); say('tip', '已重来本关', '星级也回到三颗星。'); };
    el.btnHint.onclick = showHint;
    el.btnNext.onclick = function () {
      if (S.i + 1 < LEVELS.length) startLevel(S.i + 1);
      else { renderP2(); show('p2'); }
    };
    el.btnAgain.onclick = function () { startLevel(0); };
    el.btnHome.onclick = function () { renderP0(); show('p0'); };
    el.btnClear.onclick = function () {
      if (!S.clearArm) {
        S.clearArm = true; el.btnClear.textContent = '再点一次确认';
        setTimeout(function () { S.clearArm = false; el.btnClear.textContent = '清除进度'; }, 4000);
        return;
      }
      S.clearArm = false; el.btnClear.textContent = '清除进度';
      DONE = []; STARS = {}; sset(KEY_DONE, DONE); sset(KEY_STARS, STARS);
      TRAIN_PASS = []; sset(KEY_TRAIN, TRAIN_PASS);
      renderP0();
    };
    el.hintLayer.onclick = function (e) { if (e.target === el.hintLayer) el.hintLayer.hidden = true; };
    el.howLayer.onclick = function (e) { if (e.target === el.howLayer) el.howLayer.hidden = true; };

    window.addEventListener('resize', function () {
      if (S.train && el.pTrain.classList.contains('on')) paintTrainDiagram();
      if (el.hintLayer && !el.hintLayer.hidden) paintHintFig();
      if (!S.L || !el.p1.classList.contains('on')) return;
      layout(); render();
      if ($('dFrames')) paintDeriveFrames();
    });
    if (el.tFrames) el.tFrames.addEventListener('click', replayFrames);

    validate(LEVELS, TRAIN);
    renderP0();
    show('p0');

    /* 从 levels/B1.json 读取真数据（http 打开时） */
    try {
      fetch('../../levels/B1.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.levels && d.levels.length) {
          var errs = validate(d.levels, d.training);
          if (!errs.length) { LEVELS = d.levels; TRAIN = d.training; renderP0(); }
        }
      }).catch(function () { });
    } catch (e) { }
  }

  /* 供无头浏览器验收调用 */
  window.B1 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    /* 图示自检用：某一份卡片数据的 4 帧场景与标注 */
    scenesOf: function (d) { var c = asCard(d); return { scenes: cardScenes(c), caps: cardCaps(c), data: c }; },
    /* ④算 计算器（验收用） */
    typeExpr: function (s) { S.calc = String(s == null ? '' : s); renderCalc(); return S.calc; },
    pressCalc: pressCalc,
    submitCalc: submitCalc,
    calcExpr: function () { return S.calc || ''; },
    renderP0: renderP0,
    show: show,
    openTrain: openTrain,
    trainAnswer: trainAnswer,
    trainNext: function () { el.tNext.click(); },
    /* 训练卡的名词按钮（验收用） */
    tType: function (s) { if (S.train) { S.train.calc = String(s == null ? '' : s); renderTCalc(); } return S.train && S.train.calc; },
    tPress: pressTCalc,
    tSubmit: submitTCalc,
    tNow: function () { return (S.train && S.train.calc) || ''; },
    trainExpr: function () {
      var cur = el.tExprCur ? [].map.call(el.tExprCur.querySelectorAll('.curnum,.opnum'), function (x) { return x.textContent; }).join('') : '';
      if (!cur && el.tExprCur) cur = el.tExprCur.textContent;
      return { orig: el.tExprOrig ? el.tExprOrig.textContent : '', cur: cur, chips: el.tTraces ? [].map.call(el.tTraces.children, function (b) { return b.textContent; }) : [] };
    },
    trainStage: function () { return S.train && S.train.stage; },
    trainIndex: function () { return S.train && S.train.i; },
    trainDone: function () { return trainAll(); },
    trainPass: function () { return TRAIN_PASS.slice(); },
    screen: function () { return ['p0', 'p1', 'p2', 'pTrain'].filter(function (s) { return $(s) && $(s).classList.contains('on'); })[0]; },
    startLevel: startLevel,
    tapBase: function () {
      var e = baseEdge();
      onMeasure([(e[0][0] + e[1][0]) / 2, e[0][1]]);
    },
    tapSlant: function () {
      var L = S.L;
      /* 点非底边的一条边（斜边 / 上底）的中点，用来验证"斜边不是底"的提示 */
      for (var i = 0; i < L.figure.length; i++) {
        if (i === L.baseEdge) continue;
        var a = L.figure[i], b = L.figure[(i + 1) % L.figure.length];
        var p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (distToSeg(p, L.figure[L.baseEdge], L.figure[(L.baseEdge + 1) % L.figure.length]) > 0.55) {
          onMeasure(p); return;
        }
      }
    },
    measureBase: function () { S.mBase = true; S.baseN = S.L.measure.base; var e = baseEdge(); S.hr = { a: [Math.round(e[0][0]), e[0][1]], b: [Math.round(e[0][0]) + 1, e[0][1] + S.L.measure.height] }; render(); renderPanels(); },
    setHeight: function (a, b) {
      if (Array.isArray(a) && a.length === 2 && Array.isArray(a[0]) && b === undefined) { b = a[1]; a = a[0]; }
      if (!a || !b) return;
      S.hr = { a: a.slice(), b: b.slice() };
      checkHeight();
    },
    setCutX: function (x) { S.cutX = x; render(); },
    doCut: doCut,
    movePiece: function (dx, dy) { S.pieceOff = { x: dx, y: dy }; tryAssemble(); },
    requestSecond: requestSecond,
    moveSecond: function (dx, dy) { S.secondOff = { x: dx, y: dy }; tryAssemble(); },
    guess: function (i) { guess(i, { classList: { add: function () { }, remove: function () { } } }); },
    answer: function (v) { answer(v, { classList: { add: function () { }, remove: function () { } } }); },
    next: function () { el.btnNext.onclick(); },
    hint: showHint,
    undo: undo,
    showHow: showHow,
    DONE: function () { return DONE.slice(); },
    STARS: function () { return Object.assign({}, STARS); },
    screens: function () {
      return ['p0', 'p1', 'p2'].filter(function (s) { return $(s).classList.contains('on'); });
    }
  };

  /* 顶层 heightDone 需要挂在 S 上 */
  Object.defineProperty(S, 'heightDone', {
    get: function () { return this._hd === true; },
    set: function (v) { this._hd = !!v; }
  });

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
