/* =========================================================
   A3 过桥 · 逻辑（v2.0，2026-11-29 重写）
   机制：= 是中心；项跨过 = 就变号（加↔减、乘↔除）；同侧换位不变号
   四步：① 看（谁挡住 x）② 搬（拖项过桥）③ 算（x = ?）④ 验（代回去）
   设计文档：docs/games/A3-equation-bridge.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底题库（必须与 levels/A3.json 一致） ================= */
  var FALLBACK =     {
      "version": 2,
      "game": "A3",
      "title": "过桥",
      "rule": "= 两边一样。项跨过 = 就变号：加↔减、乘↔除；同一边换位置不变号。一边搬空了：加减写 0，乘除写 1。",
      "levels": [
        {
          "id": "A3-1",
          "pill": "加变减",
          "nm": "加变减",
          "story": {
            "item": "苹果",
            "deal": "又放进 7 个，现在 15 个",
            "ask": "原来有几个？"
          },
          "expr": "x + 7 = 15",
          "answer": 8,
          "left": [
            {
              "id": "x",
              "t": "var",
              "coef": 1
            },
            {
              "id": "c",
              "t": "add",
              "n": 7
            }
          ],
          "right": [
            {
              "id": "r",
              "t": "const",
              "n": 15
            }
          ],
          "moves": [
            {
              "id": "c",
              "from": "add",
              "to": "sub",
              "n": 7,
              "why": "两边同时减 7"
            }
          ],
          "hint": "跨过 = 就变成 −7",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        },
        {
          "id": "A3-2",
          "pill": "减变加",
          "nm": "减变加",
          "story": {
            "item": "糖果",
            "deal": "吃掉 7 颗，还剩 15 颗",
            "ask": "原来有几颗？"
          },
          "expr": "x − 7 = 15",
          "answer": 22,
          "left": [
            {
              "id": "x",
              "t": "var",
              "coef": 1
            },
            {
              "id": "c",
              "t": "sub",
              "n": 7
            }
          ],
          "right": [
            {
              "id": "r",
              "t": "const",
              "n": 15
            }
          ],
          "moves": [
            {
              "id": "c",
              "from": "sub",
              "to": "add",
              "n": 7,
              "why": "两边同时加 7"
            }
          ],
          "hint": "跨过 = 就变成 ＋7",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        },
        {
          "id": "A3-3",
          "pill": "乘变除",
          "nm": "乘变除",
          "story": {
            "item": "铅笔",
            "deal": "5 盒一样多，一共 45 支",
            "ask": "每盒几支？"
          },
          "expr": "5x = 45",
          "answer": 9,
          "left": [
            {
              "id": "x",
              "t": "var",
              "coef": 1
            },
            {
              "id": "m",
              "t": "mul",
              "n": 5
            }
          ],
          "right": [
            {
              "id": "r",
              "t": "const",
              "n": 45
            }
          ],
          "moves": [
            {
              "id": "m",
              "from": "mul",
              "to": "div",
              "n": 5,
              "why": "两边同时除以 5"
            }
          ],
          "hint": "跨过 = 就变成 ÷5",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        },
        {
          "id": "A3-4",
          "pill": "除变乘",
          "nm": "除变乘",
          "story": {
            "item": "贴纸",
            "deal": "平均分给 5 人，每人 9 张",
            "ask": "一共有几张？"
          },
          "expr": "x ÷ 5 = 9",
          "answer": 45,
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
              "n": 9
            }
          ],
          "moves": [
            {
              "id": "d",
              "from": "div",
              "to": "mul",
              "n": 5,
              "why": "两边同时乘 5"
            }
          ],
          "hint": "跨过 = 就变成 ×5",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        },
        {
          "id": "A3-5",
          "pill": "先搬加减",
          "nm": "先搬加减",
          "story": {
            "item": "玻璃球",
            "deal": "3 袋再放 4 个，一共 19 个",
            "ask": "每袋几个？"
          },
          "expr": "3x + 4 = 19",
          "answer": 5,
          "left": [
            {
              "id": "x",
              "t": "var",
              "coef": 1
            },
            {
              "id": "m",
              "t": "mul",
              "n": 3
            },
            {
              "id": "c",
              "t": "add",
              "n": 4
            }
          ],
          "right": [
            {
              "id": "r",
              "t": "const",
              "n": 19
            }
          ],
          "moves": [
            {
              "id": "c",
              "from": "add",
              "to": "sub",
              "n": 4,
              "why": "先两边同时减 4"
            },
            {
              "id": "m",
              "from": "mul",
              "to": "div",
              "n": 3,
              "why": "再两边同时除以 3"
            }
          ],
          "hint": "跨过去变 −4 → 3x = 15",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        },
        {
          "id": "A3-6",
          "pill": "先搬加减",
          "nm": "先搬加减",
          "story": {
            "item": "纽扣",
            "deal": "3 包拿走 4 个，一共 11 个",
            "ask": "每包几个？"
          },
          "expr": "3x − 4 = 11",
          "answer": 5,
          "left": [
            {
              "id": "x",
              "t": "var",
              "coef": 1
            },
            {
              "id": "m",
              "t": "mul",
              "n": 3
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
              "n": 11
            }
          ],
          "moves": [
            {
              "id": "c",
              "from": "sub",
              "to": "add",
              "n": 4,
              "why": "先两边同时加 4"
            },
            {
              "id": "m",
              "from": "mul",
              "to": "div",
              "n": 3,
              "why": "再两边同时除以 3"
            }
          ],
          "hint": "跨过去变 ＋4 → 3x = 15",
          "wrongs": [
            [
              "忘变号"
            ],
            [
              "符号方向反了"
            ],
            [
              "算错"
            ]
          ]
        }
      ],
      "training": {
        "intro": "学一学：7 张卡",
        "cards": [
          {
            "id": "T1",
            "kind": "calc",
            "pill": "加变减",
            "title": "加变减",
            "expr": "x + 5 = 12",
            "x": 7,
            "left": [
              {
                "id": "x",
                "t": "var",
                "coef": 1
              },
              {
                "id": "c",
                "t": "add",
                "n": 5
              }
            ],
            "right": [
              {
                "id": "r",
                "t": "const",
                "n": 12
              }
            ],
            "moves": [
              {
                "id": "c",
                "from": "add",
                "to": "sub",
                "n": 5,
                "why": "两边同时减 5"
              }
            ],
            "why": [
              "＋5 挡住 x",
              "跨过 = 就变成 −5",
              "其实两边同时减了 5"
            ],
            "solo": {
              "expr": "x + 6 = 14",
              "x": 8,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "c",
                  "t": "add",
                  "n": 6
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 14
                }
              ],
              "moves": [
                {
                  "id": "c",
                  "from": "add",
                  "to": "sub",
                  "n": 6,
                  "why": "两边同时减 6"
                }
              ]
            }
          },
          {
            "id": "T2",
            "kind": "calc",
            "pill": "减变加",
            "title": "减变加",
            "expr": "x − 4 = 7",
            "x": 11,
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
            "moves": [
              {
                "id": "c",
                "from": "sub",
                "to": "add",
                "n": 4,
                "why": "两边同时加 4"
              }
            ],
            "why": [
              "−4 挡住 x",
              "跨过 = 就变成 ＋4",
              "其实两边同时加了 4"
            ],
            "solo": {
              "expr": "x − 5 = 9",
              "x": 14,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "c",
                  "t": "sub",
                  "n": 5
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 9
                }
              ],
              "moves": [
                {
                  "id": "c",
                  "from": "sub",
                  "to": "add",
                  "n": 5,
                  "why": "两边同时加 5"
                }
              ]
            }
          },
          {
            "id": "T3",
            "kind": "calc",
            "pill": "乘变除",
            "title": "乘变除",
            "expr": "3x = 12",
            "x": 4,
            "left": [
              {
                "id": "x",
                "t": "var",
                "coef": 1
              },
              {
                "id": "m",
                "t": "mul",
                "n": 3
              }
            ],
            "right": [
              {
                "id": "r",
                "t": "const",
                "n": 12
              }
            ],
            "moves": [
              {
                "id": "m",
                "from": "mul",
                "to": "div",
                "n": 3,
                "why": "两边同时除以 3"
              }
            ],
            "why": [
              "×3 挡住 x",
              "跨过 = 就变成 ÷3",
              "其实两边同时除以 3"
            ],
            "solo": {
              "expr": "4x = 28",
              "x": 7,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "m",
                  "t": "mul",
                  "n": 4
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 28
                }
              ],
              "moves": [
                {
                  "id": "m",
                  "from": "mul",
                  "to": "div",
                  "n": 4,
                  "why": "两边同时除以 4"
                }
              ]
            }
          },
          {
            "id": "T4",
            "kind": "calc",
            "pill": "除变乘",
            "title": "除变乘",
            "expr": "x ÷ 5 = 2",
            "x": 10,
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
            "moves": [
              {
                "id": "d",
                "from": "div",
                "to": "mul",
                "n": 5,
                "why": "两边同时乘 5"
              }
            ],
            "why": [
              "÷5 挡住 x",
              "跨过 = 就变成 ×5",
              "其实两边同时乘了 5"
            ],
            "solo": {
              "expr": "x ÷ 4 = 6",
              "x": 24,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "d",
                  "t": "div",
                  "n": 4
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 6
                }
              ],
              "moves": [
                {
                  "id": "d",
                  "from": "div",
                  "to": "mul",
                  "n": 4,
                  "why": "两边同时乘 4"
                }
              ]
            }
          },
          {
            "id": "T5",
            "kind": "flip",
            "pill": "过桥就变号",
            "title": "过桥就变号",
            "rows": [
              {
                "from": "＋5",
                "to": "−5",
                "calc": "12 − 5",
                "res": "7"
              },
              {
                "from": "−4",
                "to": "＋4",
                "calc": "7 + 4",
                "res": "11"
              },
              {
                "from": "×3",
                "to": "÷3",
                "calc": "12 ÷ 3",
                "res": "4"
              },
              {
                "from": "÷5",
                "to": "×5",
                "calc": "2 × 5",
                "res": "10"
              }
            ],
            "why": [
              "过桥就变号",
              "加↔减、乘↔除",
              "同一边换位置不变号"
            ],
            "steps": [
              {
                "q": "＋5 跨过 = 变成什么？",
                "opts": [
                  "−5",
                  "＋5",
                  "×5"
                ],
                "ok": "−5",
                "tip": "加过桥变减"
              },
              {
                "q": "÷5 跨过 = 变成什么？",
                "opts": [
                  "×5",
                  "÷5",
                  "−5"
                ],
                "ok": "×5",
                "tip": "除过桥变乘"
              },
              {
                "q": "同一边把 −5 挪到后面，变不变号？",
                "opts": [
                  "不变号",
                  "变 ＋5"
                ],
                "ok": "不变号",
                "tip": "只有跨桥才变号"
              }
            ],
            "solo": {
              "rows": [
                {
                  "from": "＋6",
                  "to": "−6",
                  "calc": "14 − 6",
                  "res": "8"
                },
                {
                  "from": "×4",
                  "to": "÷4",
                  "calc": "28 ÷ 4",
                  "res": "7"
                }
              ],
              "steps": [
                {
                  "q": "＋6 跨过 = 变成什么？",
                  "opts": [
                    "−6",
                    "＋6"
                  ],
                  "ok": "−6",
                  "tip": "加过桥变减"
                },
                {
                  "q": "×4 跨过 = 变成什么？",
                  "opts": [
                    "÷4",
                    "×4"
                  ],
                  "ok": "÷4",
                  "tip": "乘过桥变除"
                }
              ]
            }
          },
          {
            "id": "T6",
            "kind": "calc",
            "pill": "先搬加减",
            "title": "先搬加减",
            "expr": "2x + 3 = 11",
            "x": 4,
            "left": [
              {
                "id": "x",
                "t": "var",
                "coef": 1
              },
              {
                "id": "m",
                "t": "mul",
                "n": 2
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
            "moves": [
              {
                "id": "c",
                "from": "add",
                "to": "sub",
                "n": 3,
                "why": "先两边同时减 3"
              },
              {
                "id": "m",
                "from": "mul",
                "to": "div",
                "n": 2,
                "why": "再两边同时除以 2"
              }
            ],
            "why": [
              "先搬 ＋3（最外层）",
              "跨过去变 −3 → 2x = 8",
              "再搬 ×2 → x = 8 ÷ 2"
            ],
            "solo": {
              "expr": "3x + 2 = 20",
              "x": 6,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "m",
                  "t": "mul",
                  "n": 3
                },
                {
                  "id": "c",
                  "t": "add",
                  "n": 2
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 20
                }
              ],
              "moves": [
                {
                  "id": "c",
                  "from": "add",
                  "to": "sub",
                  "n": 2,
                  "why": "先两边同时减 2"
                },
                {
                  "id": "m",
                  "from": "mul",
                  "to": "div",
                  "n": 3,
                  "why": "再两边同时除以 3"
                }
              ]
            }
          },
          {
            "id": "T7",
            "kind": "calc",
            "pill": "先搬加减",
            "title": "先搬加减",
            "expr": "x ÷ 3 − 2 = 4",
            "x": 18,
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
            "moves": [
              {
                "id": "c",
                "from": "sub",
                "to": "add",
                "n": 2,
                "why": "先两边同时加 2"
              },
              {
                "id": "d",
                "from": "div",
                "to": "mul",
                "n": 3,
                "why": "再两边同时乘 3"
              }
            ],
            "why": [
              "先搬 −2（最外层）",
              "跨过去变 ＋2 → x ÷ 3 = 6",
              "再搬 ÷3 → x = 6 × 3 = 18"
            ],
            "solo": {
              "expr": "x ÷ 2 − 3 = 2",
              "x": 10,
              "left": [
                {
                  "id": "x",
                  "t": "var",
                  "coef": 1
                },
                {
                  "id": "d",
                  "t": "div",
                  "n": 2
                },
                {
                  "id": "c",
                  "t": "sub",
                  "n": 3
                }
              ],
              "right": [
                {
                  "id": "r",
                  "t": "const",
                  "n": 2
                }
              ],
              "moves": [
                {
                  "id": "c",
                  "from": "sub",
                  "to": "add",
                  "n": 3,
                  "why": "先两边同时加 3"
                },
                {
                  "id": "d",
                  "from": "div",
                  "to": "mul",
                  "n": 2,
                  "why": "再两边同时乘 2"
                }
              ]
            }
          }
        ]
      }
    };

  var LEVELS = FALLBACK.levels;
  var TRAIN = FALLBACK.training;

  /* ================= 存档（AX-21） ================= */
  var K_DONE = 'a3.done', K_STARS = 'a3.stars', K_TRAIN = 'a3.train';
  function sget(k, d) {
    try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var PASS = sget(K_TRAIN, []); if (!(PASS instanceof Array)) PASS = [];

  function trainAll() { return TRAIN.cards && PASS.length >= TRAIN.cards.length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    p0: $('p0'), pTrain: $('pTrain'), p1: $('p1'), ver: $('ver'), p0line: $('p0line'),
    btnStart: $('btnStart'), lvgrid: $('lvgrid'), btnClear: $('btnClear'),
    trainBack: $('trainBack'), trainPill: $('trainPill'), trainStagePill: $('trainStagePill'),
    trainSteps: $('trainSteps'), tTitle: $('tTitle'), tOrig: $('tOrig'), tNow: $('tNow'),
    tPair: $('tPair'), tTraces: $('tTraces'), tBody: $('tBody'), tFeedback: $('tFeedback'),
    tNext: $('tNext'), tSkip: $('tSkip'),
    btnBack: $('btnBack'), lvPill: $('lvPill'), stars: $('stars'), receipt: $('receipt'),
    stepbar: $('stepbar'), lvLamp: $('lvLamp'), bankL: $('bankL'), bankR: $('bankR'),
    dropHint: $('dropHint'), traces: $('traces'),
    pCheck: $('pCheck'), checkQ: $('checkQ'), checkOpts: $('checkOpts'),
    pCalc: $('pCalc'), calcQ: $('calcQ'), calcOpts: $('calcOpts'),
    pVerify: $('pVerify'), verifyQ: $('verifyQ'), verOpts: $('verOpts'),
    feedback: $('feedback'), btnUndo: $('btnUndo'), btnReset: $('btnReset'),
    btnHint: $('btnHint'), btnNext: $('btnNext')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null, phase: 'check',
    left: [], right: [], unit: '0', parenL: false, parenR: false,
    hist: [], traces: [], stars: 3, errors: 0, hintUsed: false, drag: null,
    train: { i: 0, card: null, stage: 'see', step: 0, steps: [], cardDone: false, stageDone: false }
  };
  var PHASES = ['check', 'move', 'calc', 'verify'];

  /* ================= 小工具 ================= */
  var SIG = { add: '＋', sub: '−', mul: '×', div: '÷' };
  var OPP = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
  function clone(list) { return list.map(function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }); }
  function hasVar(list) { return list.some(function (t) { return t.t === 'var'; }); }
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
  function sideText(side) {
    if (!side.length) return S.unit;
    var md = -1;
    for (var i = 0; i < side.length; i++) {
      if (side[i].t === 'mul' || side[i].t === 'div') { md = i; break; }
    }
    if (md > 1) return '(' + tmpTxt(side.slice(0, md)) + ') ' + tmpTxt(side.slice(md));
    return tmpTxt(side);
  }
  function sideValue(side, xv) {
    var v = 0;
    side.forEach(function (t) {
      if (t.t === 'var') v = xv * (t.coef || 1) * (t.neg ? -1 : 1);
      else if (t.t === 'const') v = (t.neg ? -1 : 1) * t.n;
      else if (t.t === 'add') v = v + t.n;
      else if (t.t === 'sub') v = v - t.n;
      else if (t.t === 'mul') v = v * t.n;
      else if (t.t === 'div') v = v / t.n;
    });
    return v;
  }
  function bareVarSide(side) {
    return side.length === 1 && side[0].t === 'var' && (side[0].coef || 1) === 1 && !side[0].neg;
  }
  function solvedSide() {
    if (bareVarSide(S.left) && !hasVar(S.right) && S.right.length) return 'left';
    if (bareVarSide(S.right) && !hasVar(S.left) && S.left.length) return 'right';
    return null;
  }
  function numSide() { return bareVarSide(S.left) ? S.right : S.left; }
  function say(kind, title, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + title + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function show(id) {
    [el.p0, el.pTrain, el.p1].forEach(function (x) { if (x) x.classList.toggle('on', x.id === id); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) { var k = String(v); if (seen[k]) return; seen[k] = 1; out.push(k); });
    return out;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(v) { return String(Math.round(v * 1e6) / 1e6); }

  /* ================= P0 ================= */
  function firstUnfinishedLevel() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var all = trainAll();
    var n = (TRAIN.cards || []).length;
    el.btnStart.textContent = all
      ? (DONE.length ? '▶ 继续第 ' + (firstUnfinishedLevel() + 1) + ' 关' : '▶ 开始过桥')
      : '🎓 学一学 ' + PASS.length + '/' + n;
    el.btnStart.onclick = function () { if (!all) openTrain(firstUnfinishedCard()); else startLevel(firstUnfinishedLevel()); };
    el.p0line.innerHTML = all
      ? '把挡住 x 的东西拖过 <b>= 桥</b>，跨过去就变号。'
      : '先学完 <b>' + n + ' 张卡</b>，再来过桥。';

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
        if (!all) { el.p0line.innerHTML = '先把 <b>' + n + ' 张卡</b>学完'; return; }
        if (!open) { el.p0line.innerHTML = '先过第 ' + idx + ' 关'; return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 训练 ================= */
  function trainSteps(card, useSolo) {
    var d = (useSolo && card.solo) ? card.solo : card;
    if (card.kind === 'flip') return (d.steps || []).slice();
    var ans = Number(d.x);
    var out = [];
    (d.moves || []).forEach(function (m) {
      var fromTxt = SIG[m.from] + m.n, toTxt = SIG[m.to] + m.n;
      out.push({ q: '谁挡住 x？', opts: shuffle(uniq([fromTxt, toTxt, SIG[m.from] + (m.n + 1)])), ok: fromTxt, tip: fromTxt + ' 挡着 x，先搬它' });
      out.push({ q: '跨过 = 变成什么？', opts: shuffle(uniq([toTxt, fromTxt, SIG[m.to] + (m.n + 1)])), ok: toTxt, tip: '跨过桥就变号：' + fromTxt + ' → ' + toTxt });
    });
    out.push({ q: 'x = ?', opts: shuffle(uniq([fmt(ans), fmt(ans + 1), fmt(ans - 1), fmt(ans * 10)])), ok: fmt(ans), tip: '跨完桥算出来：x = ' + ans });
    return out;
  }
  function openTrain(idx) {
    S.train = { i: Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1)), card: null, stage: 'see', step: 0, steps: [], cardDone: false, stageDone: false };
    S.train.card = TRAIN.cards[S.train.i];
    S.train.steps = trainSteps(S.train.card, false);
    el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = '';
    show('pTrain');
    renderTrain();
  }
  function renderTrainExpr() {
    var c = S.train.card, st = S.train.stage;
    if (!c) return;
    var d = (st === 'solo' && c.solo) ? c.solo : c;
    if (c.kind === 'flip') {
      el.tOrig.hidden = true; el.tNow.hidden = true;
      el.tPair.hidden = false;
      el.tPair.innerHTML = (d.rows || []).map(function (r) {
        return '<span class="pb">' + r.from + '</span><span class="pb to">→ ' + r.to + '</span>' +
          '<span class="calc">' + r.calc + '</span><span class="res">= ' + r.res + '</span>';
      }).join('');
      el.tTraces.hidden = true;
      return;
    }
    el.tPair.hidden = true;
    el.tOrig.hidden = false; el.tNow.hidden = false;
    el.tOrig.textContent = '原题：' + c.expr;
    var done = !!(S.train.cardDone || S.train.stageDone);
    el.tNow.textContent = done ? ('x = ' + d.x) : d.expr;
    el.tTraces.hidden = true;
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    if (!c) return;
    var act = document.querySelector('#pTrain .actions');
    if (act) act.hidden = (st !== 'see');
    el.trainPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.trainStagePill.textContent = st === 'see' ? '① 看' : (st === 'guided' ? '② 跟做' : '③ 自己来');
    [].forEach.call(el.trainSteps.querySelectorAll('.sdot'), function (d) {
      var k = d.dataset.s;
      d.classList.toggle('on', k === st);
      d.classList.toggle('done', (st === 'guided' && k === 'see') || (st === 'solo' && k !== 'solo'));
    });
    el.tTitle.textContent = c.pill || c.title;
    renderTrainExpr();
    el.tBody.innerHTML = '';

    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      el.tNext.hidden = false; el.tNext.textContent = '跟我做';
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
      b.type = 'button'; b.className = 'opt'; b.textContent = v;
      b.onclick = function () { trainAnswer(v, b); };
      box.appendChild(b);
    });
    el.tNext.hidden = true;
  }
  function trainAnswer(v, btn) {
    var step = S.train.steps[S.train.step];
    if (!step) return;
    if (String(v) === String(step.ok)) {
      if (btn) btn.classList.add('right');
      var last = S.train.step >= S.train.steps.length - 1;
      var card = S.train.card;
      if (last) {
        if (S.train.stage === 'guided') {
          S.train.stageDone = true;
          renderTrainExpr();
          S.train.stage = 'solo'; S.train.step = 0;
          S.train.steps = trainSteps(card, true);
          el.tFeedback.className = 'feedback ok';
          el.tFeedback.innerHTML = '<span class="big">换一题，你来！</span>';
          setTimeout(function () { S.train.stageDone = false; renderTrain(); }, 1200);
        } else {
          S.train.cardDone = true;
          renderTrainExpr();
          el.tNext.hidden = true;
          if (PASS.indexOf(card.id) < 0) { PASS.push(card.id); sset(K_TRAIN, PASS); }
          if (trainAll()) {
            el.tFeedback.className = 'feedback ok';
            el.tFeedback.innerHTML = '<span class="big">🎉 学会啦！开始过桥</span>';
            setTimeout(function () { startLevel(0); }, 1400);
          } else {
            el.tFeedback.className = 'feedback ok';
            el.tFeedback.innerHTML = '<span class="big">这张过了</span>';
            setTimeout(function () { openTrain(firstUnfinishedCard()); }, 1400);
          }
        }
      } else {
        S.train.step++;
        el.tFeedback.className = 'feedback ok';
        el.tFeedback.innerHTML = '<span class="big">对！</span>';
        setTimeout(renderTrain, 420);
      }
      return;
    }
    if (btn) { btn.classList.add('wrong'); setTimeout(function () { btn.classList.remove('wrong'); }, 400); }
    el.tFeedback.className = 'feedback no';
    el.tFeedback.innerHTML = '<span class="big">再想想</span><span class="why">' + (step.tip || '') + '</span>';
  }
  function trainNext() {
    if (S.train.stage === 'see') {
      S.train.stage = 'guided'; S.train.step = 0;
      el.tFeedback.className = 'feedback'; el.tFeedback.innerHTML = '';
      renderTrain();
      return;
    }
    openTrain(firstUnfinishedCard());
  }

  /* ================= 主屏 ================= */
  function startLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.left = clone(S.L.left); S.right = clone(S.L.right);
    S.unit = '0'; S.parenL = false; S.parenR = false;
    S.phase = 'check'; S.hist = []; S.traces = [];
    S.stars = 3; S.errors = 0; S.hintUsed = false; S.drag = null;
    clearSay();
    show('p1');
    render();
    say('tip', '第 ' + (S.i + 1) + ' 关', S.L.hint || '');
  }
  function snapshot() { return { left: clone(S.left), right: clone(S.right), unit: S.unit, parenL: S.parenL, parenR: S.parenR, traces: S.traces.slice() }; }
  function restore(s) { S.left = clone(s.left); S.right = clone(s.right); S.unit = s.unit; S.parenL = s.parenL; S.parenR = s.parenR; S.traces = s.traces.slice(); }
  function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 40) S.hist.shift(); }

  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
  }
  function render() {
    var L = S.L;
    if (!L) return;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.lvLamp.textContent = L.pill || '';
    renderStars();
    el.receipt.innerHTML = '<b>' + L.story.item + '</b>：' + L.story.deal + '　<b>' + L.story.ask + '</b>';

    var cur = PHASES.indexOf(S.phase);
    [].forEach.call(el.stepbar.querySelectorAll('.sdot'), function (d) {
      var i = PHASES.indexOf(d.dataset.s);
      d.classList.toggle('done', S.phase === 'done' || i < cur);
      d.classList.toggle('on', i === cur);
    });

    renderBanks();
    el.traces.hidden = !S.traces.length;
    el.traces.textContent = S.traces.join('　→　');

    el.pCheck.hidden = S.phase !== 'check';
    el.pCalc.hidden = S.phase !== 'calc';
    el.pVerify.hidden = S.phase !== 'verify';
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '全部完成 🎉';
    el.dropHint.textContent = S.phase === 'move' ? '把挡住 x 的项拖到桥的另一边' : '';

    if (S.phase === 'check') {
      var m0 = (L.moves || [])[0] || {};
      var right = (SIG[m0.from] || '') + m0.n;
      el.checkQ.textContent = '谁挡住 x？要先把哪一项搬过桥？';
      el.checkOpts.innerHTML = '';
      shuffle(uniq([right, SIG[m0.from] + (m0.n + 1), 'x'])).forEach(function (v) {
        if (!v) return;
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = v;
        b.onclick = function () { ansCheck(v, b, right); };
        el.checkOpts.appendChild(b);
      });
    }
    if (S.phase === 'calc') {
      var val = sideValue(numSide(), 0);
      el.calcQ.textContent = 'x = ' + sideText(numSide()) + ' = ?';
      el.calcOpts.innerHTML = '';
      shuffle(uniq([fmt(val), fmt(val + 1), fmt(val - 1), fmt(val * 10)].filter(function (v) { return Number(v) >= 0; }))).forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = v;
        b.onclick = function () { ansCalc(v, b, fmt(val)); };
        el.calcOpts.appendChild(b);
      });
    }
    if (S.phase === 'verify') {
      var xv = sideValue(numSide(), 0);
      var lv = sideValue(L.left, xv), rv = sideValue(L.right, xv);
      el.verifyQ.textContent = '把 x = ' + fmt(xv) + ' 代回原题，两边都等于 ' + fmt(lv) + ' 吗？';
      [].forEach.call(el.verOpts.querySelectorAll('.opt'), function (b) {
        b.classList.remove('right', 'wrong', 'dim');
        b.onclick = function () { ansVerify(b.dataset.v, b, lv === rv); };
      });
    }
  }

  /* ---------- 两岸渲染 + 拖拽 ---------- */
  function renderBanks() {
    [['left', el.bankL], ['right', el.bankR]].forEach(function (p) {
      var side = p[0] === 'left' ? S.left : S.right, box = p[1];
      if (!box) return;
      box.innerHTML = '';
      box.classList.remove('over', 'drop');
      if (!side.length) {
        var e = document.createElement('div');
        e.className = 'term locked'; e.textContent = S.unit;
        box.appendChild(e);
        return;
      }
      var md = -1;
      for (var mi = 0; mi < side.length; mi++) { if (side[mi].t === 'mul' || side[mi].t === 'div') { md = mi; break; } }
      var needParen = md > 1;
      var closeId = needParen ? side[md].id : '';
      var cs = chips(side);
      var paren = function (txt) { var sp = document.createElement('span'); sp.className = 'term paren'; sp.textContent = txt; return sp; };
      if (needParen) box.appendChild(paren('('));
      cs.forEach(function (c) {
        if (needParen && c.id === closeId) box.appendChild(paren(')'));
        var term = null;
        side.forEach(function (t) { if (t.id === c.id) term = t; });
        var d = document.createElement('div');
        d.className = 'term' + (c.kind === 'var' || c.kind === 'coef' ? ' var' : '');
        d.textContent = c.text;
        d.dataset.id = c.id;
        d.dataset.side = p[0];
        if (S.phase === 'move' && term) {
          d.addEventListener('pointerdown', function (ev) { beginDrag(ev, d, term, p[0]); });
        }
        box.appendChild(d);
      });
      if (needParen && !cs.some(function (c) { return c.id === closeId; })) box.appendChild(paren(')'));
    });
  }
  function beginDrag(ev, node, term, side) {
    if (S.phase !== 'move') return;
    ev.preventDefault();
    var ghost = node.cloneNode(true);
    ghost.classList.add('ghostTerm');
    ghost.style.left = ev.clientX + 'px';
    ghost.style.top = ev.clientY + 'px';
    document.body.appendChild(ghost);
    node.classList.add('dragging');
    S.drag = { term: term, from: side };
    function onMove(e2) {
      ghost.style.left = e2.clientX + 'px';
      ghost.style.top = e2.clientY + 'px';
      var t2 = bankAt(e2.clientX, e2.clientY);
      el.bankL.classList.toggle('over', t2 === 'left' && !!(S.drag && S.drag.from !== 'left'));
      el.bankR.classList.toggle('over', t2 === 'right' && !!(S.drag && S.drag.from !== 'right'));
    }
    function onUp(e2) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      var target = bankAt(e2.clientX, e2.clientY);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      node.classList.remove('dragging');
      el.bankL.classList.remove('over');
      el.bankR.classList.remove('over');
      var drag = S.drag; S.drag = null;
      if (!drag || !target) return;
      if (target === drag.from) { say('tip', '还在同一边', '只是换位置，不变号'); return; }
      doMove(drag.term, drag.from, target);
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function bankAt(x, y) {
    var b = document.elementFromPoint(x, y);
    while (b && b !== document.body) {
      if (b.classList && b.classList.contains('bank')) return b.dataset.side;
      b = b.parentNode;
    }
    var rl = el.bankL.getBoundingClientRect(), rr = el.bankR.getBoundingClientRect();
    var top = Math.min(rl.top, rr.top), bot = Math.max(rl.bottom, rr.bottom);
    if (y >= top && y <= bot) {
      var gl = rl.left + rl.width / 2, gr = rr.left + rr.width / 2;
      if (x < gl) return 'left';
      if (x > gr) return 'right';
    }
    return null;
  }

  /* ---------- 搬一项 ---------- */
  function doMove(term, fromSide, toSide) {
    pushHist();
    var src = fromSide === 'left' ? S.left : S.right;
    var dst = toSide === 'left' ? S.left : S.right;
    var idx = -1;
    src.forEach(function (t, i) { if (t.id === term.id) idx = i; });
    if (idx < 0) return;
    var t = src.splice(idx, 1)[0];
    var wasAdd = (t.t === 'add' || t.t === 'sub');
    var nt = {};
    for (var k in t) nt[k] = t[k];
    if (nt.t === 'var') nt.neg = !nt.neg;
    else nt.t = OPP[nt.t];
    S.unit = wasAdd ? '0' : '1';
    if (!wasAdd && dst.length >= 1) { if (toSide === 'left') S.parenL = true; else S.parenR = true; }
    dst.push(nt);

    S.traces.push(sideText(S.left) + ' = ' + sideText(S.right));
    render();
    say('ok', '啪！' + termText(term) + ' 过桥变 ' + termText(nt), '跨过 = 就变号');

    if (solvedSide()) {
      setTimeout(function () {
        S.phase = 'calc'; render();
        say('tip', 'x 单独一边了', '算算另一边等于几');
      }, 700);
    } else if (!S.left.length || !S.right.length) {
      say('tip', '这边搬空了 → 写 ' + S.unit, '继续把 x 弄到单独一边');
    } else if (hasVar(S.left) && hasVar(S.right)) {
      say('tip', '两边都有 x', '把 x 也搬到一边去');
    }
  }

  /* ---------- ①看 / ③算 / ④验 ---------- */
  function ansCheck(v, btn, right) {
    if (S.phase !== 'check') return;
    if (v === right) {
      btn.classList.add('right');
      [].forEach.call(el.checkOpts.querySelectorAll('.opt'), function (b) { if (b !== btn) b.classList.add('dim'); });
      say('ok', '对！' + right + ' 挡住 x', '把它拖到桥的另一边');
      setTimeout(function () { S.phase = 'move'; render(); }, 700);
      return;
    }
    S.errors++; S.stars = Math.max(1, Math.min(S.stars, 2)); renderStars();
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 400);
    say('no', '咦？先看谁挡着 x', '挡住 x 的那项要先搬');
  }
  function ansCalc(v, btn, ok) {
    if (S.phase !== 'calc') return;
    if (String(v) === String(ok)) {
      btn.classList.add('right');
      S.phase = 'verify'; render();
      say('ok', '🎉 x = ' + ok + '！', '代回去验一验');
      return;
    }
    S.errors++; S.stars = Math.max(1, Math.min(S.stars, 2)); renderStars();
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 400);
    say('no', '咦？再算一遍右边', sideText(numSide()) + ' = ' + ok);
  }
  function ansVerify(v, btn, ok) {
    if (S.phase !== 'verify') return;
    if (v === (ok ? 'yes' : 'no')) { btn.classList.add('right'); finishLevel(); return; }
    S.errors++; S.stars = Math.max(1, Math.min(S.stars, 2)); renderStars();
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 400);
    say('no', '咦？代回去不相等', '再检查一下刚才那一步');
  }
  function finishLevel() {
    S.phase = 'done';
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var xv = sideValue(numSide(), 0);
    var L = S.L;
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    render();
    var chain = sideText(S.left) + ' = ' + sideText(S.right);
    say('ok', '🎉 ' + L.expr + ' 的 x = ' + fmt(xv), chain + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' +
      (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
    [].forEach.call(el.stepbar.querySelectorAll('.sdot'), function (d) { d.classList.add('done'); d.classList.remove('on'); });
  }

  /* ---------- 按钮 ---------- */
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); };
  el.tNext.onclick = trainNext;
  el.tSkip.onclick = function () { renderP0(); show('p0'); };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) startLevel(S.i + 1);
    else { renderP0(); show('p0'); say('ok', '🏆 全部过完！', '可以再来一轮'); }
  };
  el.btnUndo.onclick = function () {
    if (!S.hist.length) { say('tip', '没有可撤销的', ''); return; }
    if (S.phase !== 'move') { say('tip', '这一步撤不了', '只能撤搬运那一步'); return; }
    restore(S.hist.pop()); render(); say('tip', '退回来了', '');
  };
  el.btnReset.onclick = function () {
    S.left = clone(S.L.left); S.right = clone(S.L.right);
    S.unit = '0'; S.parenL = false; S.parenR = false;
    S.phase = 'check'; S.hist = []; S.traces = [];
    S.stars = 3; S.errors = 0; S.hintUsed = false;
    render(); say('tip', '重来一次', '');
  };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && window.MM.hintByCoin && window.MM.hintByCoin());
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    say('tip', '💡 提示' + (paid ? '（花了 3 币）' : '（本关最多 1 星）'), S.L.hint || '');
  };
  el.btnClear.onclick = function () {
    if (el.btnClear.dataset.arm !== '1') {
      el.btnClear.dataset.arm = '1'; el.btnClear.textContent = '再点一次确认';
      setTimeout(function () { el.btnClear.dataset.arm = ''; el.btnClear.textContent = '清除进度'; }, 4000);
      return;
    }
    el.btnClear.dataset.arm = ''; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, PASS);
    renderP0(); say('tip', '进度已清除', '训练和关卡都回到开头');
  };

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    var PAIRS = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
    function val(side, xv) {
      var v = 0;
      side.forEach(function (t) {
        if (t.t === 'var') v = xv * (t.coef || 1) * (t.neg ? -1 : 1);
        else if (t.t === 'const') v = (t.neg ? -1 : 1) * t.n;
        else if (t.t === 'add') v = v + t.n;
        else if (t.t === 'sub') v = v - t.n;
        else if (t.t === 'mul') v = v * t.n;
        else if (t.t === 'div') v = v / t.n;
      });
      return v;
    }
    function chkBridge(id, d) {
      if (!d || !d.left || !d.right) { errs.push(id + ' 缺 left/right'); return; }
      if (d.x === undefined) { errs.push(id + ' 缺 x'); return; }
      if (!Number.isInteger(d.x)) errs.push(id + ' x 不是整数');
      if (Math.abs(val(d.left, d.x) - val(d.right, d.x)) > 1e-9) errs.push(id + ' 代入 x=' + d.x + ' 两边不等');
      (d.moves || []).forEach(function (m, i) {
        if (PAIRS[m.from] !== m.to) errs.push(id + ' 第 ' + (i + 1) + ' 步不是互逆变号');
      });
    }
    (levels || []).forEach(function (L) {
      if (!L.pill) errs.push(L.id + ' 缺黄灯 pill');
      chkBridge(L.id, { left: L.left, right: L.right, x: L.answer, moves: L.moves });
      if (!L.story || !L.story.item) errs.push(L.id + ' 缺故事');
    });
    if (training && training.cards) {
      if (training.cards.length !== 7) errs.push('训练卡应为 7 张，实际 ' + training.cards.length);
      training.cards.forEach(function (C) {
        if (!C.pill) errs.push(C.id + ' 缺黄灯 pill');
        if (C.kind === 'flip') {
          (C.rows || []).forEach(function (r, i) {
            if (!r.from || !r.to || r.from[0] === r.to[0]) errs.push(C.id + ' 第 ' + (i + 1) + ' 行没变号');
          });
        } else {
          chkBridge(C.id, { left: C.left, right: C.right, x: C.x, moves: C.moves });
          if (C.solo) chkBridge(C.id + '/自己来', { left: C.solo.left, right: C.solo.right, x: C.solo.x, moves: C.solo.moves });
          if (C.solo && C.expr === C.solo.expr) errs.push(C.id + ' 自己来和跟做是同一个算式');
        }
      });
    }
    var used = {};
    ((training && training.cards) || []).forEach(function (C) {
      if (C.expr) used[C.expr] = C.id;
      if (C.solo && C.solo.expr) used[C.solo.expr] = C.id + '/自己来';
    });
    (levels || []).forEach(function (L) {
      if (used[L.expr]) errs.push(L.id + ' 的 ' + L.expr + ' 与训练卡 ' + used[L.expr] + ' 重复');
    });
    if (errs.length && window.console) console.warn('[A3 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');
  window.addEventListener('resize', function () { if (S.phase === 'move') renderBanks(); });

  try {
    fetch('../../levels/A3.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training || TRAIN; renderP0(); }
      }
    }).catch(function () {});
  } catch (e) {}

  window.A3 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel, openTrain: openTrain,
    trainNext: function () { el.tNext.click(); },
    trainAnswer: trainAnswer,
    trainStage: function () { return S.train.stage; },
    trainIndex: function () { return S.train.i; },
    move: function (id, side) {
      var all = S.left.concat(S.right);
      var t = null;
      all.forEach(function (x) { if (x.id === id) t = x; });
      if (!t) return false;
      var from = S.left.indexOf(t) >= 0 ? 'left' : 'right';
      doMove(t, from, side); return true;
    },
    screen: function () { return ['p0', 'pTrain', 'p1'].filter(function (id) { var e = $(id); return e && e.classList.contains('on'); })[0]; },
    DONE: function () { return DONE.slice(); },
    STARS: function () { return Object.assign({}, STARS); },
    PASS: function () { return PASS.slice(); }
  };
})();
