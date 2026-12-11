/* =========================================================
   C1 幸运街·可能性
   通用项按 docs/07 v1.15：P0 / 训练 6 卡（①看 ②跟做 ③自己来）/ 门槛 /
   三星 / 进度键 / 白灯 pill / FALLBACK / validate() / AX-24 关卡不重复训练题
   ========================================================= */
(function () {
  'use strict';

  var FALLBACK = /*__DATA__*/ {
    "version": 1,
    "game": "C1",
    "title": "幸运街·可能性",
    "subtitle": "周末小集市",
    "rule": "先看结果有几种、各几个，再说哪个更可能；格子 / 个数一样多，才一样可能。",
    "colors": {
      "white": "白球",
      "blue": "蓝球",
      "orange": "橙球",
      "purple": "紫球"
    },
    "training": {
      "intro": "学一学：6 张卡",
      "cards": [
        {
          "id": "T1",
          "kind": "certain",
          "pill": "一定·可能·不可能",
          "title": "三种说法",
          "stage": {
            "kind": "bags",
            "bags": [
              {
                "name": "A",
                "balls": [
                  {
                    "c": "orange",
                    "n": 5
                  }
                ]
              },
              {
                "name": "B",
                "balls": [
                  {
                    "c": "orange",
                    "n": 3
                  },
                  {
                    "c": "white",
                    "n": 2
                  }
                ]
              },
              {
                "name": "C",
                "balls": [
                  {
                    "c": "orange",
                    "n": 4
                  },
                  {
                    "c": "white",
                    "n": 1
                  }
                ]
              }
            ]
          },
          "questions": [
            {
              "bag": "A",
              "color": "orange",
              "q": "从 A 袋摸一个，会摸到橙球吗？",
              "opts": [
                "一定",
                "可能",
                "不可能"
              ],
              "ok": 0
            },
            {
              "bag": "B",
              "color": "orange",
              "q": "从 B 袋摸一个，会摸到橙球吗？",
              "opts": [
                "一定",
                "可能",
                "不可能"
              ],
              "ok": 1
            },
            {
              "bag": "C",
              "color": "blue",
              "q": "从 C 袋摸一个，会摸到蓝球吗？",
              "opts": [
                "一定",
                "可能",
                "不可能"
              ],
              "ok": 2
            }
          ],
          "why": [
            "袋里全是橙球 → 一定",
            "有橙有白 → 可能",
            "一个蓝球都没有 → 不可能"
          ],
          "solo": {
            "stage": {
              "kind": "bags",
              "bags": [
                {
                  "name": "A",
                  "balls": [
                    {
                      "c": "blue",
                      "n": 6
                    }
                  ]
                },
                {
                  "name": "B",
                  "balls": [
                    {
                      "c": "orange",
                      "n": 3
                    },
                    {
                      "c": "white",
                      "n": 3
                    }
                  ]
                },
                {
                  "name": "C",
                  "balls": [
                    {
                      "c": "orange",
                      "n": 4
                    },
                    {
                      "c": "white",
                      "n": 2
                    }
                  ]
                }
              ]
            },
            "questions": [
              {
                "bag": "A",
                "color": "blue",
                "q": "从 A 袋摸一个，会摸到蓝球吗？",
                "opts": [
                  "一定",
                  "可能",
                  "不可能"
                ],
                "ok": 0
              },
              {
                "bag": "B",
                "color": "orange",
                "q": "从 B 袋摸一个，会摸到橙球吗？",
                "opts": [
                  "一定",
                  "可能",
                  "不可能"
                ],
                "ok": 1
              },
              {
                "bag": "C",
                "color": "purple",
                "q": "从 C 袋摸一个，会摸到紫球吗？",
                "opts": [
                  "一定",
                  "可能",
                  "不可能"
                ],
                "ok": 2
              }
            ]
          }
        },
        {
          "id": "T2",
          "kind": "more",
          "pill": "个数多 → 更容易",
          "title": "谁更容易",
          "stage": {
            "kind": "bags",
            "bags": [
              {
                "name": "A",
                "balls": [
                  {
                    "c": "orange",
                    "n": 5
                  },
                  {
                    "c": "white",
                    "n": 2
                  }
                ]
              }
            ]
          },
          "questions": [
            {
              "compare": [
                "orange",
                "white"
              ],
              "q": "摸一个，摸到橙球还是白球更容易？",
              "opts": [
                "橙球",
                "白球",
                "一样"
              ],
              "ok": 0
            }
          ],
          "why": [
            "袋里橙球 5 个、白球 2 个",
            "橙球多 → 摸到橙球的机会大"
          ],
          "solo": {
            "stage": {
              "kind": "bags",
              "bags": [
                {
                  "name": "A",
                  "balls": [
                    {
                      "c": "orange",
                      "n": 2
                    },
                    {
                      "c": "white",
                      "n": 5
                    }
                  ]
                }
              ]
            },
            "questions": [
              {
                "compare": [
                  "orange",
                  "white"
                ],
                "q": "摸一个，摸到橙球还是白球更容易？",
                "opts": [
                  "橙球",
                  "白球",
                  "一样"
                ],
                "ok": 1
              }
            ]
          }
        },
        {
          "id": "T3",
          "kind": "more",
          "pill": "一样多 → 一样可能",
          "title": "一样多的时候",
          "stage": {
            "kind": "bags",
            "bags": [
              {
                "name": "A",
                "balls": [
                  {
                    "c": "orange",
                    "n": 2
                  },
                  {
                    "c": "white",
                    "n": 2
                  }
                ]
              }
            ]
          },
          "questions": [
            {
              "compare": [
                "orange",
                "white"
              ],
              "q": "摸一个，橙球和白球哪个更容易？",
              "opts": [
                "橙球",
                "白球",
                "一样"
              ],
              "ok": 2
            }
          ],
          "why": [
            "橙球 2 个、白球 2 个",
            "个数一样多 → 机会一样"
          ],
          "solo": {
            "stage": {
              "kind": "bags",
              "bags": [
                {
                  "name": "A",
                  "balls": [
                    {
                      "c": "orange",
                      "n": 3
                    },
                    {
                      "c": "white",
                      "n": 3
                    }
                  ]
                }
              ]
            },
            "questions": [
              {
                "compare": [
                  "orange",
                  "white"
                ],
                "q": "摸一个，橙球和白球哪个更容易？",
                "opts": [
                  "橙球",
                  "白球",
                  "一样"
                ],
                "ok": 2
              }
            ]
          }
        },
        {
          "id": "T4",
          "kind": "wheel",
          "pill": "格大 → 机会大",
          "title": "看转盘",
          "stage": {
            "kind": "wheel",
            "cells": 4,
            "slots": {
              "blue": 1,
              "orange": 2,
              "white": 1
            }
          },
          "questions": [
            {
              "q": "指针最可能停在哪一块？",
              "opts": [
                "橙",
                "白",
                "蓝"
              ],
              "ok": 0
            }
          ],
          "why": [
            "转盘 4 格：橙 2 格、白 1 格、蓝 1 格",
            "格子多 → 停的机会大"
          ],
          "solo": {
            "stage": {
              "kind": "wheel",
              "cells": 6,
              "slots": {
                "orange": 3,
                "white": 2,
                "purple": 1
              }
            },
            "questions": [
              {
                "q": "指针最可能停在哪一块？",
                "opts": [
                  "橙",
                  "白",
                  "紫"
                ],
                "ok": 0
              }
            ]
          }
        },
        {
          "id": "T5",
          "kind": "pair",
          "pill": "摸两个算概率",
          "title": "一次摸两个",
          "stage": {
            "kind": "pair",
            "draw": 2,
            "balls": [
              {
                "c": "orange",
                "n": 4
              },
              {
                "c": "blue",
                "n": 3
              }
            ]
          },
          "questions": [
            {
              "type": "firstSame",
              "q": "第一次摸到橙球，是几分之几？",
              "take": null,
              "g": 1
            },
            {
              "type": "secondSame",
              "q": "摸走一个橙球后，第二次还是橙球，是几分之几？",
              "take": "orange",
              "g": 1
            },
            {
              "type": "twoSame",
              "q": "两次都橙：4/7 × 3/6 = 几分之几？",
              "take": null,
              "g": 1
            },
            {
              "type": "firstSame",
              "q": "第一次摸到橙球，是几分之几？",
              "take": null,
              "g": 2
            },
            {
              "type": "secondOther",
              "q": "摸走一个橙球后，第二次摸到蓝球，是几分之几？",
              "take": "orange",
              "g": 2
            },
            {
              "type": "sameThenOther",
              "q": "先橙后蓝（从头算）：第一次橙 4/6，拿走后第二次蓝 2/5 —— 相乘是几分之几？",
              "take": null,
              "g": 2
            },
            {
              "type": "firstOther",
              "q": "第一次摸到蓝球，是几分之几？",
              "take": null,
              "g": 3
            },
            {
              "type": "secondOtherSame",
              "q": "摸走一个蓝球后，第二次还是蓝球，是几分之几？",
              "take": "blue",
              "g": 3
            },
            {
              "type": "twoOther",
              "q": "两次都蓝：3/5 × 2/4 = 几分之几？",
              "take": null,
              "g": 3
            }
          ],
          "why": [
            "三个袋子各不相同，各算各的",
            "每个袋子都是「第一次几分之几 × 第二次几分之几」",
            "第 1 组 7 个球，第 2 组 6 个球，第 3 组 5 个球"
          ],
          "solo": {
            "stage": {
              "kind": "pair",
              "draw": 2,
              "balls": [
                {
                  "c": "orange",
                  "n": 2
                },
                {
                  "c": "blue",
                  "n": 3
                }
              ]
            },
            "questions": [
              {
                "type": "twoSame",
                "q": "两次都橙：2/5 × 1/4 = 几分之几？",
                "take": null,
                "g": 1
              },
              {
                "type": "sameThenOther",
                "q": "先橙后蓝：2/4 × 2/3 = 几分之几？",
                "take": null,
                "g": 2
              },
              {
                "type": "twoOther",
                "q": "两次都蓝：3/4 × 2/3 = 几分之几？",
                "take": null,
                "g": 3
              }
            ],
            "groups": [
              {
                "i": 1,
                "t": "2 个橙",
                "stage": {
                  "kind": "pair",
                  "draw": 2,
                  "balls": [
                    {
                      "c": "orange",
                      "n": 2
                    },
                    {
                      "c": "blue",
                      "n": 3
                    }
                  ]
                }
              },
              {
                "i": 2,
                "t": "1 橙 1 蓝",
                "stage": {
                  "kind": "pair",
                  "draw": 2,
                  "balls": [
                    {
                      "c": "orange",
                      "n": 2
                    },
                    {
                      "c": "blue",
                      "n": 2
                    }
                  ]
                }
              },
              {
                "i": 3,
                "t": "2 个蓝",
                "stage": {
                  "kind": "pair",
                  "draw": 2,
                  "balls": [
                    {
                      "c": "orange",
                      "n": 1
                    },
                    {
                      "c": "blue",
                      "n": 3
                    }
                  ]
                }
              }
            ]
          },
          "groups": [
            {
              "i": 1,
              "t": "2 个橙",
              "stage": {
                "kind": "pair",
                "draw": 2,
                "balls": [
                  {
                    "c": "orange",
                    "n": 4
                  },
                  {
                    "c": "blue",
                    "n": 3
                  }
                ]
              }
            },
            {
              "i": 2,
              "t": "1 橙 1 蓝",
              "stage": {
                "kind": "pair",
                "draw": 2,
                "balls": [
                  {
                    "c": "orange",
                    "n": 4
                  },
                  {
                    "c": "blue",
                    "n": 2
                  }
                ]
              }
            },
            {
              "i": 3,
              "t": "2 个蓝",
              "stage": {
                "kind": "pair",
                "draw": 2,
                "balls": [
                  {
                    "c": "orange",
                    "n": 2
                  },
                  {
                    "c": "blue",
                    "n": 3
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "T6",
          "kind": "fair",
          "pill": "一样多才公平",
          "title": "公平吗",
          "stage": {
            "kind": "fair",
            "ways": [
              {
                "a": [
                  1,
                  2,
                  3
                ],
                "b": [
                  4,
                  5,
                  6
                ]
              }
            ]
          },
          "questions": [
            {
              "type": "fair",
              "way": 0,
              "q": "甲押 1~3、乙押 4~6，公平吗？",
              "opts": [
                "公平",
                "不公平",
                "说不准"
              ],
              "ok": 0
            }
          ],
          "why": [
            "甲有 3 个点数，乙也有 3 个",
            "两边机会一样 → 公平"
          ],
          "solo": {
            "stage": {
              "kind": "fair",
              "ways": [
                {
                  "a": [
                    1,
                    2
                  ],
                  "b": [
                    3,
                    4,
                    5,
                    6
                  ]
                }
              ]
            },
            "questions": [
              {
                "type": "fair",
                "way": 0,
                "q": "甲押 1~2、乙押 3~6，公平吗？",
                "opts": [
                  "公平",
                  "不公平",
                  "说不准"
                ],
                "ok": 1
              }
            ]
          }
        }
      ]
    },
    "levels": [
      {
        "id": "C1-1",
        "kind": "certain",
        "pill": "一定·可能·不可能",
        "npc": "阿福",
        "item": "三个口袋",
        "order": "先别急着押 —— 摸一个试试嘛。",
        "stage": {
          "kind": "bags",
          "bags": [
            {
              "name": "A",
              "balls": [
                {
                  "c": "orange",
                  "n": 6
                }
              ]
            },
            {
              "name": "B",
              "balls": [
                {
                  "c": "orange",
                  "n": 4
                },
                {
                  "c": "white",
                  "n": 2
                }
              ]
            },
            {
              "name": "C",
              "balls": [
                {
                  "c": "orange",
                  "n": 5
                },
                {
                  "c": "white",
                  "n": 1
                }
              ]
            }
          ]
        },
        "trial": {
          "bag": "A",
          "n": 10
        },
        "ask": [
          {
            "bag": "A",
            "color": "orange",
            "q": "从 A 袋摸一个，会摸到橙球吗？",
            "opts": [
              "一定",
              "可能",
              "不可能"
            ],
            "ok": 0
          },
          {
            "bag": "B",
            "color": "orange",
            "q": "从 B 袋摸一个，会摸到橙球吗？",
            "opts": [
              "一定",
              "可能",
              "不可能"
            ],
            "ok": 1
          },
          {
            "bag": "C",
            "color": "blue",
            "q": "从 C 袋摸一个，会摸到蓝球吗？",
            "opts": [
              "一定",
              "可能",
              "不可能"
            ],
            "ok": 2
          }
        ],
        "why": "全橙 → 一定；有橙有白 → 可能；没有蓝 → 不可能",
        "hint": "先看袋里有几种颜色、各几个",
        "wrongs": [
          [
            "一定|可能",
            "袋里全是橙球，摸几次都是橙"
          ],
          [
            "可能|不可能",
            "袋里有橙有白，两种都可能"
          ],
          [
            "不可能|可能",
            "袋里一个蓝球都没有，它出不来"
          ]
        ]
      },
      {
        "id": "C1-2",
        "kind": "more",
        "pill": "个数多 → 更容易",
        "npc": "小满",
        "item": "两个袋子",
        "order": "两袋都是 4 个球，你比一比。",
        "stage": {
          "kind": "bags",
          "bags": [
            {
              "name": "甲",
              "balls": [
                {
                  "c": "orange",
                  "n": 4
                },
                {
                  "c": "white",
                  "n": 2
                }
              ]
            },
            {
              "name": "乙",
              "balls": [
                {
                  "c": "orange",
                  "n": 2
                },
                {
                  "c": "white",
                  "n": 4
                }
              ]
            }
          ]
        },
        "trial": {
          "bag": "甲",
          "n": 10
        },
        "ask": [
          {
            "bags": [
              "甲",
              "乙"
            ],
            "color": "orange",
            "q": "蒙眼摸一个，哪个袋子更容易摸到橙球？",
            "opts": [
              "甲",
              "乙",
              "一样"
            ],
            "ok": 0
          },
          {
            "bag": "甲",
            "compare": [
              "orange",
              "white"
            ],
            "q": "只从甲袋摸，摸到橙球还是白球更容易？",
            "opts": [
              "橙球",
              "白球",
              "一样"
            ],
            "ok": 0
          }
        ],
        "why": "两袋都 4 个球：甲的橙球 3 个 > 乙的 2 个",
        "hint": "两袋球一样多，才比橙球的个数",
        "wrongs": [
          [
            "乙",
            "甲的橙球 3 个，乙只有 2 个"
          ],
          [
            "一样",
            "两袋都是 4 个球，可橙的个数不同"
          ],
          [
            "白球",
            "甲袋橙球 3 个、白球 1 个"
          ]
        ]
      },
      {
        "id": "C1-3",
        "kind": "fair",
        "pill": "一样多才公平",
        "npc": "两个小孩",
        "item": "一个骰子",
        "order": "他押 1~3、我押 4~6 —— 这样公平吗？",
        "stage": {
          "kind": "fair",
          "ways": [
            {
              "label": "① 甲押 1~3、乙押 4~6",
              "a": [
                1,
                2,
                3
              ],
              "b": [
                4,
                5,
                6
              ]
            },
            {
              "label": "② 甲押 1~2、乙押 3~6",
              "a": [
                1,
                2
              ],
              "b": [
                3,
                4,
                5,
                6
              ]
            }
          ]
        },
        "trial": {
          "n": 12
        },
        "ask": [
          {
            "type": "fair",
            "way": 0,
            "q": "规则① 公平吗？",
            "opts": [
              "公平",
              "不公平"
            ],
            "ok": 0
          },
          {
            "type": "fair",
            "way": 1,
            "q": "规则② 公平吗？",
            "opts": [
              "公平",
              "不公平"
            ],
            "ok": 1
          },
          {
            "type": "who",
            "way": 1,
            "q": "规则② 谁占便宜？",
            "opts": [
              "甲",
              "乙"
            ],
            "ok": 1
          }
        ],
        "why": "① 各 3 个点数 → 公平；② 甲 2 个、乙 4 个 → 乙占便宜",
        "hint": "数一数每个点数归谁，两边个数一样才公平",
        "wrongs": [
          [
            "不公平|公平",
            "① 两边各 3 个点数，机会一样"
          ],
          [
            "公平|不公平",
            "② 甲只有 2 个点数，乙有 4 个"
          ],
          [
            "甲|乙",
            "② 乙的点数多，是乙占便宜"
          ]
        ]
      },
      {
        "id": "C1-4",
        "kind": "wheel",
        "pill": "格大 → 机会大",
        "npc": "转盘婆婆",
        "item": "8 格转盘",
        "order": "指针落在哪儿，数格子最准。",
        "stage": {
          "kind": "wheel",
          "cells": 8,
          "slots": {
            "blue": 1,
            "orange": 4,
            "white": 2,
            "purple": 1
          }
        },
        "trial": {
          "n": 12
        },
        "ask": [
          {
            "q": "指针最可能停在哪一块？",
            "opts": [
              "橙",
              "白",
              "蓝",
              "紫"
            ],
            "ok": 0
          },
          {
            "q": "最不容易停在哪一块？",
            "opts": [
              "蓝和紫一样",
              "蓝",
              "紫"
            ],
            "ok": 0
          }
        ],
        "why": "橙占 4 格最多；蓝和紫各 1 格，一样少",
        "hint": "数一数每种颜色占几格",
        "wrongs": [
          [
            "白",
            "白只有 2 格，橙有 4 格"
          ],
          [
            "蓝",
            "蓝和紫都只有 1 格，一样不容易"
          ],
          [
            "紫",
            "蓝和紫都只有 1 格，一样不容易"
          ]
        ]
      },
      {
        "id": "C1-5",
        "kind": "pair",
        "pill": "摸两个看组合",
        "npc": "小满",
        "item": "一次摸两个（算概率）",
        "order": "袋里 3 个橙球、4 个蓝球。一次摸两个，摸出的不放回 —— 算算每种结果的可能性。",
        "stage": {
          "kind": "pair",
          "draw": 2,
          "balls": [
            {
              "c": "orange",
              "n": 3
            },
            {
              "c": "blue",
              "n": 4
            }
          ]
        },
        "trial": {
          "n": 20
        },
        "ask": [
          {
            "type": "firstSame",
            "q": "第一次摸到橙球，是几分之几？",
            "take": null,
            "g": 1
          },
          {
            "type": "secondSame",
            "q": "摸走一个橙球后，第二次还是橙球，是几分之几？",
            "take": "orange",
            "g": 1
          },
          {
            "type": "twoSame",
            "q": "两次都橙：3/7 × 2/6 = 几分之几？",
            "take": null,
            "g": 1
          },
          {
            "type": "firstSame",
            "q": "第一次摸到橙球，是几分之几？",
            "take": null,
            "g": 2
          },
          {
            "type": "secondOther",
            "q": "摸走一个橙球后，第二次摸到蓝球，是几分之几？",
            "take": "orange",
            "g": 2
          },
          {
            "type": "sameThenOther",
            "q": "先橙后蓝（从头算）：第一次橙 3/6，拿走后第二次蓝 3/5 —— 相乘是几分之几？",
            "take": null,
            "g": 2
          },
          {
            "type": "firstOther",
            "q": "第一次摸到蓝球，是几分之几？",
            "take": null,
            "g": 3
          },
          {
            "type": "secondOtherSame",
            "q": "摸走一个蓝球后，第二次还是蓝球，是几分之几？",
            "take": "blue",
            "g": 3
          },
          {
            "type": "twoOther",
            "q": "两次都蓝：3/5 × 2/4 = 几分之几？",
            "take": null,
            "g": 3
          }
        ],
        "why": "三个袋子各算各的，互不相干：<b>第 1 组</b> 7 个球，两次都橙 3/7 × 2/6 = 1/7；<b>第 2 组</b> 6 个球，先橙后蓝 3/6 × 3/5 = 3/10；<b>第 3 组</b> 5 个球，两次都蓝 3/5 × 2/4 = 3/10。",
        "hint": "先看这一组袋子一共几个球，再看要摸的颜色有几个",
        "wrongs": [],
        "groups": [
          {
            "i": 1,
            "t": "2 个橙",
            "stage": {
              "kind": "pair",
              "draw": 2,
              "balls": [
                {
                  "c": "orange",
                  "n": 3
                },
                {
                  "c": "blue",
                  "n": 4
                }
              ]
            }
          },
          {
            "i": 2,
            "t": "1 橙 1 蓝",
            "stage": {
              "kind": "pair",
              "draw": 2,
              "balls": [
                {
                  "c": "orange",
                  "n": 3
                },
                {
                  "c": "blue",
                  "n": 3
                }
              ]
            }
          },
          {
            "i": 3,
            "t": "2 个蓝",
            "stage": {
              "kind": "pair",
              "draw": 2,
              "balls": [
                {
                  "c": "orange",
                  "n": 2
                },
                {
                  "c": "blue",
                  "n": 3
                }
              ]
            }
          }
        ]
      },
      {
        "id": "C1-6",
        "kind": "reverse",
        "pill": "看数据反推口袋",
        "npc": "摊主奶奶",
        "item": "30 次记录",
        "order": "我记了 30 次：橙 18、白 9、蓝 3 —— 猜是哪个口袋？",
        "stage": {
          "kind": "counts",
          "counts": {
            "white": 9,
            "blue": 3,
            "orange": 18
          },
          "bags": [
            {
              "name": "甲",
              "balls": [
                {
                  "c": "orange",
                  "n": 6
                },
                {
                  "c": "white",
                  "n": 3
                },
                {
                  "c": "blue",
                  "n": 1
                }
              ],
              "ok": true
            },
            {
              "name": "乙",
              "balls": [
                {
                  "c": "orange",
                  "n": 3
                },
                {
                  "c": "white",
                  "n": 3
                },
                {
                  "c": "blue",
                  "n": 3
                }
              ]
            },
            {
              "name": "丙",
              "balls": [
                {
                  "c": "orange",
                  "n": 1
                },
                {
                  "c": "white",
                  "n": 3
                },
                {
                  "c": "blue",
                  "n": 6
                }
              ]
            }
          ]
        },
        "trial": {
          "n": 0
        },
        "ask": [
          {
            "q": "最像哪个口袋？",
            "opts": [
              "甲",
              "乙",
              "丙"
            ],
            "ok": 0
          }
        ],
        "why": "橙最多、白次之、蓝最少（18 : 9 : 3 = 6 : 3 : 1）→ 甲袋",
        "hint": "看哪种颜色最多、哪种最少，再对一对口袋",
        "wrongs": [
          [
            "乙",
            "乙袋三种球一样多，橙不会多出那么多"
          ],
          [
            "丙",
            "丙袋橙最少、蓝最多，跟记录反了"
          ]
        ]
      }
    ]
  }

  var COLORNAME = { orange: '橙球', blue: '蓝球', purple: '紫球', white: '白球' };
  var COLORLABEL = { orange: '橙', blue: '蓝', purple: '紫', white: '白' };
  var COLORS = { orange: '#e07b1a', blue: '#2166ac', purple: '#7b4fa8', white: '#cfd6e4' };
  var TRIAL_TXT = { bags: '摸一个', wheel: '转一下', pair: '摸两个', fair: '掷一次', reverse: '' };

  var K_DONE = 'c1.done', K_STARS = 'c1.stars', K_TRAIN = 'c1.train';
  /* AX-21：进度走当前档案 */
  function sget(k, d) {
    try { if (window.MM) return window.MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.MM) return window.MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); }
    catch (e) { }
  }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};
  var PASS = sget(K_TRAIN, []); if (!(PASS instanceof Array)) PASS = [];

  var DATA = FALLBACK;
  var LEVELS = DATA.levels || [];
  var TRAIN = DATA.training || { cards: [] };

  /* ---------- DOM ---------- */
  var el = {};
  function $(id) { return document.getElementById(id); }
  function bindEl() {
    el = {
      p0: $('p0'), pTrain: $('pTrain'), p1: $('p1'), p2: $('p2'),
      npcLine: $('npcLine'), btnTrain: $('btnTrain'), btnStart: $('btnStart'),
      lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
      trainBack: $('trainBack'), tPill: $('tPill'), tStagePill: $('tStagePill'),
      tSteps: $('tSteps'), tTitle: $('tTitle'), tStage: $('tStage'), tBody: $('tBody'),
      tFeedback: $('tFeedback'), tActions: $('tActions'), tNext: $('tNext'), tSkip: $('tSkip'),
      btnBack: $('btnBack'), lvPill: $('lvPill'), lvLamp: $('lvLamp'), stars: $('stars'),
      order: $('order'), stage: $('stage'), stageView: $('stageView'), stats: $('stats'), stageTip: $('stageTip'), askGroup: $('askGroup'),
      btnTrial: $('btnTrial'), btnTen: $('btnTen'), trialNote: $('trialNote'),
      pAsk: $('pAsk'), askQ: $('askQ'), askOpts: $('askOpts'),
      aFrac: $('aFrac'), aNum: $('aNum'), aDen: $('aDen'), aPad: $('aPad'),
      tFrac: $('tFrac'), tNum: $('tNum'), tDen: $('tDen'), tPad: $('tPad'),
      feedback: $('feedback'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnHow: $('btnHow'), btnNext: $('btnNext'),
      p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'),
      btnAgain: $('btnAgain'), btnHome: $('btnHome'),
      hintLayer: $('hintLayer'), hintText: $('hintText'), hintTiny: $('hintTiny'), btnHintOk: $('btnHintOk'),
      howLayer: $('howLayer'), howBody: $('howBody'), btnHowOk: $('btnHowOk')
    };
  }

  bindEl();
  buildPad(el.aPad); buildPad(el.tPad);

  /* ---------- 状态 ---------- */
  var S = {
    i: 0, L: null, qi: 0, errors: 0, stars: 3, hintUsed: false, done: false,
    stats: {}, trialN: 0, bag: null, way: 0, cleared: false,
    train: null
  };

  /* ---------- 小工具 ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var s = {}, o = []; a.forEach(function (v) { var k = String(v); if (!s[k]) { s[k] = 1; o.push(v); } }); return o; }
  function ballsOf(bag) { var out = []; (bag.balls || []).forEach(function (b) { for (var i = 0; i < Number(b.n); i++) out.push(b.c); }); return out; }
  function colorCount(bag, c) { var n = 0; (bag.balls || []).forEach(function (b) { if (b.c === c) n += Number(b.n); }); return n; }
  function bagTotal(bag) { return ballsOf(bag).length; }
  function bagByName(stage, name) { var out = null; (stage.bags || []).forEach(function (b) { if (b.name === name) out = b; }); return out; }

  function show(id) {
    ['p0', 'pTrain', 'p1', 'p2'].forEach(function (s) { if ($(s)) $(s).classList.toggle('on', s === id); });
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  function say(node, kind, big, why) {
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
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    if (el.stars) el.stars.innerHTML = h;
  }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }

  /* ---------- 进度 ---------- */
  function trainCount() { return PASS.length; }
  function trainAll() { return PASS.length >= (TRAIN.cards || []).length; }
  function firstUnfinishedCard() {
    for (var i = 0; i < (TRAIN.cards || []).length; i++) if (PASS.indexOf(TRAIN.cards[i].id) < 0) return i;
    return 0;
  }
  function isUnlocked(idx) { return idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0; }

  /* ================= P0 ================= */
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var all = DONE.length >= LEVELS.length;
    el.p0.dataset.state = all ? 'cleared' : (DONE.length ? 'ongoing' : 'fresh');
    var next = firstUnfinished();
    var allT = trainAll(), kT = trainCount(), n = (TRAIN.cards || []).length;

    el.btnTrain.hidden = !allT;
    el.btnTrain.textContent = '🎓 复习训练卡';
    el.btnStart.hidden = !allT;
    el.btnStart.textContent = (all ? '↺ 再来一轮' : (DONE.length ? '▶ 继续第 ' + (next + 1) + ' 关' : '▶ 开工'));
    el.npcLine.innerHTML = !allT
      ? '先学完 <b>' + n + ' 张卡</b>，再接单'
      : (all ? '六张单子都交完了，厉害！<br><b>再来一轮？</b>'
        : (DONE.length ? '上次做到第 ' + (next + 1) + ' 张。<br><b>接着来吧。</b>' : '今天你来当小帮工。<br><b>先看有几种结果，再猜哪个更可能。</b>'));

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var done = DONE.indexOf(L.id) >= 0;
      var open = allT && isUnlocked(idx);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (done ? ' done' : '') + (open ? '' : ' lock');
      b.innerHTML = '<span class="no">第 ' + (idx + 1) + ' 关</span>' +
        '<span class="ico">' + (done ? '✅' : (open ? '🎪' : '🔒')) + '</span>' +
        '<span class="nm">' + (L.npc || '') + '</span>';
      b.onclick = function () {
        if (!allT) { say(el.tFeedback, 'tip', '先学完 ' + n + ' 张卡', ''); openTrain(firstUnfinishedCard()); return; }
        if (!isUnlocked(idx)) { el.npcLine.innerHTML = '先过第 ' + idx + ' 关'; return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });
    if (window.GRADES && window.GRADES.appVersion) el.ver.textContent = window.GRADES.appVersion;
  }

  /* ================= 摊位画面 ================= */
  /* 一次摸两个：拿法分类（两种颜色） */
  function pairArr(stage) { var out = []; (stage.balls || []).forEach(function (b) { for (var i = 0; i < Number(b.n); i++) out.push(b.c); }); return out; }
  function pairInfo(stage) {
    var bs = stage.balls || [], c1 = bs[0] ? bs[0].c : 'orange', c2 = bs[1] ? bs[1].c : 'blue';
    var n1 = bs[0] ? Number(bs[0].n) : 0, n2 = bs[1] ? Number(bs[1].n) : 0;
    return { c1: c1, c2: c2, n1: n1, n2: n2, total: (n1 + n2) * (n1 + n2 - 1),
      rr: n1 * (n1 - 1), bb: n2 * (n2 - 1), mix: 2 * n1 * n2 };
  }
  function pairLabel(info, key) {
    if (key === 'rr') return '2 个' + COLORLABEL[info.c1] + '球';
    if (key === 'bb') return '2 个' + COLORLABEL[info.c2] + '球';
    return '1 ' + COLORLABEL[info.c1] + ' 1 ' + COLORLABEL[info.c2];
  }
  function pairKey(info, a, b) { return a === b ? (a === info.c1 ? 'rr' : 'bb') : 'mix'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function frac(n, d) { var g = gcd(n, d) || 1; return (n / g) + '/' + (d / g); }
  /* ---- 分数输入（第 5 关 / T5）：小键盘，等值就算对 ---- */
  var STEP_TYPES = ['firstSame', 'secondSame', 'twoSame', 'secondOther', 'sameThenOther', 'otherThenSame', 'mixed', 'firstOther', 'secondOtherSame', 'twoOther'];
  function isStepQ(q) { return q && STEP_TYPES.indexOf(q.type) >= 0; }
  function buildPad(node) {
    if (!node) return;
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '/', '0', '⌫'];
    node.innerHTML = keys.map(function (k) {
      return '<button type="button" class="kbtn' + (k === '/' || k === '⌫' ? ' fn' : '') + '" data-k="' + k + '">' + k + '</button>';
    }).join('') + '<button type="button" class="kbtn ok" data-k="ok">确定</button>';
    node.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('[data-k]') : null;
      if (!b) return;
      var k = b.dataset.k;
      if (k === 'ok') { if (node === el.tPad) submitFracTrain(); else submitFracLevel(); return; }
      if (k === '/') { S.frac.f = 'd'; fracPaint(); return; }
      if (k === '⌫') {
        if (S.frac.f === 'd' && S.frac.d) S.frac.d = S.frac.d.slice(0, -1);
        else if (S.frac.n) S.frac.n = S.frac.n.slice(0, -1);
        else S.frac.f = 'n';
        if (S.frac.f === 'd' && !S.frac.d) S.frac.f = 'n';
        fracPaint(); return;
      }
      if (/^\d$/.test(k)) {
        if (S.frac.f === 'n') S.frac.n = (S.frac.n + k).slice(-3);
        else S.frac.d = (S.frac.d + k).slice(-3);
        fracPaint();
      }
    };
  }
  function fracReset() { S.frac = { n: '', d: '', f: 'n' }; fracPaint(); }
  function fracPaint() {
    if (!S.frac) S.frac = { n: '', d: '', f: 'n' };
    ['a', 't'].forEach(function (p) {
      var n = el[p + 'Num'], d = el[p + 'Den'];
      if (n) n.textContent = S.frac.n || '?';
      if (d) d.textContent = S.frac.d || '?';
      if (n) n.classList.toggle('focus', S.frac.f === 'n');
      if (d) d.classList.toggle('focus', S.frac.f === 'd');
    });
  }
  function fracVal() { return { n: Number(S.frac.n || 0), d: Number(S.frac.d || 0) }; }
  function fracEq(a, b) { return a.d > 0 && b.d > 0 && a.n * b.d === b.n * a.d; }
  function groupStage(d, q) {
    var gs = (d && d.groups) || [];
    for (var i = 0; i < gs.length; i++) if (gs[i].i === (q && q.g)) return gs[i].stage || d.stage;
    return (d && d.stage) || {};
  }
  function pairExpect(stage, type) {
    var info = pairInfo(stage), tot = info.n1 + info.n2, T = info.total;
    if (type === 'firstSame') return { n: info.n1, d: tot };
    if (type === 'firstOther') return { n: info.n2, d: tot };
    if (type === 'secondOtherSame') return { n: info.n2 - 1, d: tot - 1 };
    if (type === 'secondSame') return { n: info.n1 - 1, d: tot - 1 };
    if (type === 'twoSame') return { n: info.n1 * (info.n1 - 1), d: T };
    if (type === 'secondOther') return { n: info.n2, d: tot - 1 };
    if (type === 'sameThenOther') return { n: info.n1 * info.n2, d: T };
    if (type === 'otherThenSame') return { n: info.n2 * info.n1, d: T };
    if (type === 'mixed') return { n: 2 * info.n1 * info.n2, d: T };
    if (type === 'twoOther') return { n: info.n2 * (info.n2 - 1), d: T };
    return { n: 0, d: 1 };
  }
  function judgeStep(q, stage) {
    var got = fracVal(), exp = pairExpect(stage, q.type), info = pairInfo(stage);
    if (!(got.n > 0) || !(got.d > 0)) return { ok: false, why: '要先填好分子和分母（分母不能是 0）' };
    if (fracEq(got, exp)) {
      var g = gcd(got.n, got.d);
      var simp = (g > 1) ? (got.n / g) + '/' + (got.d / g) : '';
      var nudge = (simp && simp !== (exp.n + '/' + exp.d)) ? ('（' + got.n + '/' + got.d + ' 就是 ' + simp + '）') : '';
      return { ok: true, nudge: nudge };
    }
    var why = '';
    if (got.n === exp.d && got.d === exp.n) why = '分子分母弄反了：分子是有几种拿法，分母是总共几种';
    else if ((q.type === 'secondSame' || q.type === 'secondOther' || q.type === 'secondOtherSame') && got.d === (info.n1 + info.n2)) why = '第一次拿走一个球后，第二次是按 ' + (info.n1 + info.n2 - 1) + ' 个球算';
    else if (q.type === 'twoSame') why = '两次都要橙，是 ' + info.n1 + ' × ' + (info.n1 - 1) + ' = ' + exp.n + ' 种，不是加起来';
    else why = '一共 ' + info.total + ' 种拿法，再看看有几种';
    return { ok: false, why: why };
  }
  function submitFracLevel() {
    var L = S.L, q = L.ask[S.qi];
    if (!q || !isStepQ(q) || S.done) return;
    var r = judgeStep(q, groupStage(L, q));
    if (r.ok) {
      say(el.feedback, 'ok', '叮！' + (r.nudge || ''), '');
      S.qi++;
      if (S.qi < L.ask.length) { setTimeout(function () { fracReset(); renderAsk(); }, 380); }
      else { finishLevel(); }
      return;
    }
    S.errors++; loseStar(2);
    say(el.feedback, 'no', '咦？再想想', r.why);
  }
  function submitFracTrain() {
    var c = S.train.card, solo = S.train.stage === 'solo';
    var d = solo ? (c.solo || {}) : c;
    var q = (d.questions || [])[S.train.qi];
    if (!q || !isStepQ(q)) return;
    var r = judgeStep(q, groupStage(d, q));
    if (r.ok) { say(el.tFeedback, 'ok', '叮！' + (r.nudge || ''), ''); trainAdvance(); return; }
    say(el.tFeedback, 'no', '咦？再想想', r.why);
  }
  function ballHtml(c, small, extra) {
    return '<span class="ball ' + c + (small ? ' small' : '') + (extra ? ' ' + extra : '') + '"></span>';
  }
  function bagHtml(bag) {
    var dots = ballsOf(bag).map(function (c) { return ballHtml(c, false); }).join('');
    return '<div class="bag"><div class="bn">' + bag.name + ' 袋</div><div class="balls">' + dots + '</div></div>';
  }
  function renderStage(stage, holder, opts) {
    if (!holder || !stage) return;
    opts = opts || {};
    if (stage.kind === 'bags') {
      var nb = (stage.bags || []).length;
      holder.innerHTML = '<div class="bags" data-n="' + nb + '" style="--n:' + nb + '">' + (stage.bags || []).map(function (b) { return bagHtml(b); }).join('') + '</div>' +
        '<div class="rollmsg" id="rollMsg">' + (opts.msg || '') + '</div>';
      if (opts.onBag) {
        [].forEach.call(holder.querySelectorAll('.bag'), function (node, i) {
          node.onclick = function () { opts.onBag(stage.bags[i], node); };
        });
      }
      if (opts.selBag) {
        [].forEach.call(holder.querySelectorAll('.bag'), function (node, i) {
          if (stage.bags[i].name === opts.selBag) node.classList.add('sel');
        });
      }
    } else if (stage.kind === 'wheel') {
      var cells = Number(stage.cells) || 8, slots = stage.slots || {};
      var colors = Object.keys(slots), acc = 0, stops = [];
      colors.forEach(function (c) {
        var pct = Number(slots[c]) / cells * 100;
        stops.push(COLORS[c] + ' ' + acc.toFixed(2) + '% ' + (acc + pct).toFixed(2) + '%');
        acc += pct;
      });
      var labs = '', accCell = 0;
      colors.forEach(function (c) {
        var mid = accCell + Number(slots[c]) / 2;
        var ang = mid / cells * 360;
        labs += '<span class="wlab" style="color:' + (c === 'white' ? '#22306b' : '#fff') + ';text-shadow:' + (c === 'white' ? 'none' : '0 1px 2px rgba(0,0,0,.5)') + ';transform:translate(-50%,-50%) rotate(' + ang + 'deg) translateY(var(--lbl-r)) rotate(-' + ang + 'deg)">' + COLORLABEL[c] + '</span>';
        accCell += Number(slots[c]);
      });
      holder.innerHTML = '<div class="wheelbox"><div class="wheel" id="wheel" style="background:conic-gradient(from 0deg,' + stops.join(',') + ')">' +
        '<div class="pointer"></div><div class="needle" id="needle"></div>' + labs + '<div class="hubcap"></div></div>' +
        '<div class="wlegend">' + colors.map(function (c) {
          return '<span><i style="background:' + COLORS[c] + '"></i>' + COLORLABEL[c] + ' ' + slots[c] + ' 格</span>';
        }).join('') + '</div><div class="rollmsg" id="rollMsg">' + (opts.msg || '') + '</div></div>';
    } else if (stage.kind === 'pair') {
      var pballs = pairArr(stage), take = opts.take || null, marked = false;
      var ballsHtml = pballs.map(function (c) {
        if (take && !marked && c === take) { marked = true; return ballHtml(c, false, 'dashed'); }
        return ballHtml(c, false);
      }).join('');
      holder.innerHTML = '<div class="bags" data-n="1" style="--n:1"><div class="bag"><div class="bn">共 ' + pballs.length + ' 个</div><div class="balls">' +
        ballsHtml + '</div></div></div>' +
        '<div class="rollmsg" id="rollMsg">' + (opts.msg || '') + '</div>';
    } else if (stage.kind === 'fair') {
      var ways = stage.ways || [], way = $('way_' + (opts.way || 0)), cur = ways[opts.way || 0] || { a: [], b: [] };
      var h = '<div class="waybar">' + ways.map(function (w, i) {
        return '<button type="button" class="waybtn' + (i === (opts.way || 0) ? ' on' : '') + '" data-w="' + i + '">' + (w.label || ('规则' + (i + 1))) + '</button>';
      }).join('') + '</div><div class="faces">';
      for (var k = 1; k <= 6; k++) {
        var own = cur.a.indexOf(k) >= 0 ? 'a' : 'b';
        h += '<div class="face6"><div class="pn">' + k + '</div><div class="own ' + own + '">' + (own === 'a' ? '甲' : '乙') + '</div></div>';
      }
      holder.innerHTML = h + '</div><div class="rollmsg" id="rollMsg">' + (opts.msg || '') + '</div>';
      if (opts.onWay) {
        [].forEach.call(holder.querySelectorAll('.waybtn'), function (b) {
          b.onclick = function () { opts.onWay(Number(b.dataset.w)); };
        });
      }
    } else if (stage.kind === 'counts') {
      var cs = stage.counts || {};
      var nb2 = (stage.bags || []).length;
      holder.innerHTML = '<div class="counts">' + Object.keys(cs).map(function (c) {
        return '<div class="cnt"><div class="cv"><span class="dot" style="background:' + COLORS[c] + '"></span>' + cs[c] + '</div><div class="cl">' + COLORNAME[c] + '</div></div>';
      }).join('') + '</div><div class="bags" data-n="' + nb2 + '" data-stack="1" style="--n:' + nb2 + '">' + (stage.bags || []).map(function (b) { return bagHtml(b); }).join('') + '</div>' +
        '<div class="rollmsg" id="rollMsg">' + (opts.msg || '') + '</div>';
    }
  }
  function rollMsg(t) { var m = $('rollMsg'); if (m) m.textContent = t; }

  /* ================= 训练 ================= */
  function trainData(solo) { var c = S.train.card; return (solo && c.solo) ? c.solo : c; }
  function openTrain(idx) {
    idx = Math.max(0, Math.min(idx || 0, TRAIN.cards.length - 1));
    S.train = { i: idx, card: TRAIN.cards[idx], stage: 'see', qs: [], qi: 0, done: false };
    clearSay(el.tFeedback);
    show('pTrain');
    renderTrain();
  }
  function renderTrain() {
    var c = S.train.card, st = S.train.stage;
    var solo = st === 'solo';
    var d = solo ? (c.solo || {}) : c;
    el.tPill.textContent = (S.train.i + 1) + ' / ' + TRAIN.cards.length;
    el.tStagePill.textContent = st === 'see' ? '① 看' : '② 自己做';
    [].forEach.call(el.tSteps.querySelectorAll('.psdot'), function (p) {
      var k = p.dataset.s;
      p.classList.toggle('on', k === st);
      p.classList.toggle('done', st === 'solo' && k === 'see');
    });
    el.tTitle.textContent = c.pill || c.title;
    var qsNow = d.questions || [];
    var qNow = (st !== 'see') ? qsNow[S.train.qi] : null;
    renderStage(groupStage(d, qNow || {}), el.tStage, { small: true, take: qNow ? (qNow.take || null) : null });
    el.tBody.innerHTML = '';
    el.tActions.hidden = st !== 'see';
    el.tNext.textContent = '自己做';
    if (el.tFrac) el.tFrac.hidden = true;

    if (st === 'see') {
      var ul = document.createElement('ul');
      ul.className = 'twhy';
      (c.why || []).forEach(function (t) { var li = document.createElement('li'); li.innerHTML = t; ul.appendChild(li); });
      el.tBody.appendChild(ul);
      return;
    }
    var qs = (d.questions || []);
    var q = qs[S.train.qi];
    if (!q) { return; }
    var gp1 = document.createElement('p');
    gp1.className = 'askgroup';
    paintGroup(gp1, q, d);
    if (gp1.textContent) el.tBody.appendChild(gp1);
    var p = document.createElement('p');
    p.className = 'tq'; p.textContent = ('①②③④⑤⑥⑦⑧⑨⑩'[groupNo(qs, S.train.qi) - 1] || '') + ' ' + q.q;
    el.tBody.appendChild(p);
    if (isStepQ(q)) { el.tFrac.hidden = false; fracReset(); return; }
    var box = document.createElement('div');
    box.className = 'opts' + (q.opts.length === 3 ? ' three' : '');
    q.opts.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = v;
      b.onclick = function () { trainAnswer(v, b); };
      box.appendChild(b);
    });
    el.tBody.appendChild(box);
  }
  function trainAdvance() {
    var c = S.train.card, solo = S.train.stage === 'solo';
    var d = solo ? (c.solo || {}) : c;
    S.train.qi++;
    if (S.train.qi < (d.questions || []).length) setTimeout(renderTrain, 380);
    else if (!solo) {
      say(el.tFeedback, 'ok', '叮！换一题，你来', '');
      setTimeout(function () { S.train.stage = 'solo'; S.train.qi = 0; clearSay(el.tFeedback); renderTrain(); }, 1300);
    } else trainCardDone();
  }
  function trainAnswer(v, btn) {
    var c = S.train.card, solo = S.train.stage === 'solo';
    var d = solo ? (c.solo || {}) : c;
    var q = (d.questions || [])[S.train.qi];
    if (!q) return;
    if (String(v) === String(q.opts[q.ok])) { if (btn) btn.classList.add('right'); trainAdvance(); return; }
    if (btn) { btn.classList.add('wrong'); setTimeout(function () { btn.classList.remove('wrong'); }, 420); }
    say(el.tFeedback, 'no', '咦？再想想', (c.why && c.why[0]) || '数一数有条理地看');
  }
  function trainCardDone() {
    var c = S.train.card;
    S.train.done = true;
    if (PASS.indexOf(c.id) < 0) { PASS.push(c.id); sset(K_TRAIN, PASS); }
    say(el.tFeedback, 'ok', '这张过了', PASS.length + ' / ' + TRAIN.cards.length);
    setTimeout(function () {
      if (trainAll()) {
        say(el.tFeedback, 'ok', '🎉 学会啦！去摆摊', '');
        setTimeout(function () { startLevel(0); }, 1200);
      } else {
        openTrain(firstUnfinishedCard());
      }
    }, 1200);
  }

  /* ================= 关卡 ================= */
  function startLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.qi = 0; S.errors = 0; S.stars = 3; S.hintUsed = false; S.done = false;
    S.stats = {}; S.trialN = 0; S.bag = null; S.way = 0;
    el.askOpts.innerHTML = '';
    el.askOpts.hidden = false;
    if (el.aFrac) el.aFrac.hidden = true;
    fracReset();
    clearSay(el.feedback);
    show('p1');
    renderLevel();
  }
  function trialReady() {
    var k = S.L.kind;
    if (k === 'bags') {
      var t = S.L.trial || {};
      S.bag = t.bag || ((S.L.stage.bags || [])[0] || {}).name;
      return;
    }
    if (k === 'wheel') {
      var slots = S.L.stage.slots || {};
      var keys = Object.keys(slots);
      S.stats = {};
      keys.forEach(function (c) { S.stats[c] = 0; });
    }
    if (k === 'pair') { var pi = pairInfo(groupStage(S.L, (S.L.ask || [])[0] || {})); S.stats = {}; S.stats[pairLabel(pi, 'rr')] = 0; S.stats[pairLabel(pi, 'mix')] = 0; S.stats[pairLabel(pi, 'bb')] = 0; }
    if (k === 'fair') { S.stats = { '甲': 0, '乙': 0 }; }
  }
  function renderLevel() {
    var L = S.L;
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.lvLamp.textContent = L.pill || '';
    renderStars();
    el.order.innerHTML = '<div><span class="who">' + L.npc + '</span> · <span class="item">' + L.item + '</span></div>' +
      '<div class="ask">' + L.order + '</div>';
    trialReady();
    renderStageView(false);
    renderAsk();
    el.btnTrial.textContent = TRIAL_TXT[L.kind] || '试一次';
    el.btnTrial.hidden = L.kind === 'reverse';
    el.btnTen.hidden = L.kind === 'reverse';
    el.btnNext.hidden = !S.done;
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看记录单 →';
    el.btnHow.hidden = !S.done;
    el.stageTip.textContent = L.kind === 'reverse' ? '看记录，猜是哪个口袋'
      : (L.kind === 'pair' ? pairTip(L) : '先试一试，再看有几种结果');
    el.trialNote.textContent = '';
  }
  function renderStageView(keepMsg) {
    var L = S.L;
    renderStage(groupStage(L, L.ask[S.qi]), el.stageView, {
      small: false,
      time: null,
      take: S.take || null,
      way: S.way,
      msg: keepMsg || '',
      selBag: S.bag,
      onBag: L.kind === 'bags' && !S.done ? function (bag, node) {
        S.bag = bag.name;
        [].forEach.call(el.stageView.querySelectorAll('.bag'), function (x) { x.classList.remove('sel'); });
        node.classList.add('sel');
        renderStats();
      } : null,
      onWay: L.kind === 'fair' && !S.done ? function (w) {
        S.way = w;
        renderStageView(true);
      } : null
    });
    renderStats();
  }
  function statKeys() {
    var L = S.L;
    if (L.kind === 'bags') {
      var bag = bagByName(L.stage, S.bag) || (L.stage.bags || [])[0] || {};
      return uniq(ballsOf(bag)).map(function (c) { return COLORLABEL[c]; });
    }
    if (L.kind === 'wheel') return Object.keys(L.stage.slots || {}).map(function (c) { return COLORLABEL[c]; });
    if (L.kind === 'pair') { var pi = pairInfo(groupStage(L, L.ask[S.qi])); return [pairLabel(pi, 'rr'), pairLabel(pi, 'mix'), pairLabel(pi, 'bb')]; }
    if (L.kind === 'fair') return ['甲', '乙'];
    return [];
  }
  function renderStats() {
    var keys = statKeys();
    if (!keys.length) { el.stats.innerHTML = ''; return; }
    var max = 1;
    keys.forEach(function (k) { max = Math.max(max, S.stats[k] || 0); });
    el.stats.innerHTML = keys.map(function (k) {
      var n = S.stats[k] || 0;
      return '<div class="stat"><span class="nm">' + k + '</span><span class="bar"><i style="width:' + Math.round(n / max * 100) + '%"></i></span><span class="n">' + n + '</span></div>';
    }).join('');
  }
  /* 三种摸法各算各的：每组开头把「这一组从几个球重新开始」写清楚 */
  function pairTip(d) {
    var q = (d.ask || [])[S.qi] || (d.questions || [])[S.train ? S.train.qi : 0] || {};
    var info = pairInfo(groupStage(d, q)), tot = info.n1 + info.n2;
    return tot + ' 个球：' + info.n1 + ' 橙 + ' + info.n2 + ' 蓝';
  }
  function groupNo(qs, qi) {
    var q = qs[qi], n = 0;
    for (var i = 0; i <= qi; i++) if (qs[i].g === q.g) n++;
    return n;
  }
  function paintGroup(node, q, d) {
    if (!node) return;
    var gs = (d && d.groups) || [];
    var g = null;
    for (var i = 0; i < gs.length; i++) if (gs[i].i === q.g) g = gs[i];
    var info = pairInfo(groupStage(d, q)), tot = info.n1 + info.n2;
    if (!g) { node.hidden = true; node.textContent = ''; return; }
    node.hidden = false;
    node.textContent = '摸 ' + g.t;
  }
  function renderAsk() {
    var L = S.L;
    el.pAsk.hidden = S.done;
    if (S.done) return;
    var q = L.ask[S.qi];
    if (!q) { el.pAsk.hidden = true; if (el.aFrac) el.aFrac.hidden = true; return; }
    paintGroup(el.askGroup, q, L);
    if (L.kind === 'pair') el.stageTip.textContent = pairTip(L);
    S.take = q.take || null;
    if (q.way !== undefined && q.way !== S.way) { S.way = q.way; renderStageView(true); }
    renderStageView(true);
    el.askQ.textContent = ('①②③④⑤⑥⑦⑧⑨⑩'[groupNo(L.ask, S.qi) - 1] || '') + ' ' + q.q;
    el.askOpts.innerHTML = '';
    el.askOpts.hidden = isStepQ(q);
    el.aFrac.hidden = !isStepQ(q);
    if (isStepQ(q)) { fracReset(); return; }
    el.askOpts.className = 'opts' + (q.opts.length === 3 ? ' three' : '');
    q.opts.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = v;
      b.onclick = function () { pickAnswer(v, b); };
      el.askOpts.appendChild(b);
    });
  }
  function pickAnswer(v, btn) {
    var L = S.L, q = L.ask[S.qi];
    if (!q || S.done) return;
    var correct = q.opts[q.ok];
    if (String(v) === String(correct)) {
      if (btn) btn.classList.add('right');
      S.qi++;
      if (S.qi < L.ask.length) { setTimeout(renderAsk, 380); }
      else { finishLevel(); }
      return;
    }
    S.errors++; loseStar(2);
    if (btn) { btn.classList.add('wrong'); setTimeout(function () { btn.classList.remove('wrong'); }, 420); }
    var why = '';
    (L.wrongs || []).forEach(function (w) {
      if (!why && String(w[0]).split('|')[0] === String(v) && String(w[0]).split('|')[1] === String(correct)) why = w[1];
    });
    if (!why) (L.wrongs || []).forEach(function (w) { if (!why && String(w[0]).split('|')[0] === String(v)) why = w[1]; });
    say(el.feedback, 'no', '咦？' + (L.hint ? '' : '再想想'), why || (L.hint || '数一数、对一对'));
    el.pAsk.hidden = false;
  }
  function trialOnce(animate) {
    var L = S.L;
    if (S.done || L.kind === 'reverse') return;
    if (L.kind === 'bags') {
      var bag = bagByName(L.stage, S.bag) || (L.stage.bags || [])[0];
      var all = ballsOf(bag);
      if (!all.length) return;
      var c = all[rnd(all.length)];
      var k = COLORLABEL[c];
      S.stats[k] = (S.stats[k] || 0) + 1;
      rollMsg('摸到了 ' + COLORNAME[c] + '！');
      if (animate) pulse(el.stageView, 'pop');
    } else if (L.kind === 'wheel') {
      var cells = Number(L.stage.cells) || 8, slots = L.stage.slots || {};
      var arr = [];
      Object.keys(slots).forEach(function (cc) { for (var i = 0; i < Number(slots[cc]); i++) arr.push(cc); });
      var idx = rnd(cells), color = arr[idx];
      var deg = idx * (360 / cells) + (360 / cells) / 2;
      var nd = $('needle');
      if (nd) { nd.style.transition = 'transform 1.1s cubic-bezier(.17,.67,.2,1)'; nd.style.transform = 'translate(-50%,-100%) rotate(' + deg + 'deg)'; }
      var kk = COLORLABEL[color];
      S.stats[kk] = (S.stats[kk] || 0) + 1;
      rollMsg('指针停在 ' + COLORLABEL[color] + ' 上');
    } else if (L.kind === 'pair') {
      var arr = pairArr(groupStage(L, L.ask[S.qi])), i1 = rnd(arr.length), a = arr[i1];
      var rest = arr.slice(0, i1).concat(arr.slice(i1 + 1));
      var b = rest[rnd(rest.length)], info = pairInfo(groupStage(L, L.ask[S.qi]));
      var lab = pairLabel(info, pairKey(info, a, b));
      S.stats[lab] = (S.stats[lab] || 0) + 1;
      rollMsg('摸到 ' + COLORNAME[a] + ' 和 ' + COLORNAME[b] + ' → ' + lab);
      if (animate) pulse(el.stageView, 'pop');
    } else if (L.kind === 'fair') {
      var ways = L.stage.ways || [], cur = ways[S.way] || { a: [], b: [] };
      var face = 1 + rnd(6);
      var winner = cur.a.indexOf(face) >= 0 ? '甲' : '乙';
      S.stats[winner] = (S.stats[winner] || 0) + 1;
      rollMsg('掷出 ' + face + ' → ' + winner + ' 赢');
    }
    S.trialN++;
    renderStats();
  }
  function trialTen() {
    if (S.done || S.L.kind === 'reverse') return;
    var oldAnimate = false;
    for (var i = 0; i < 10; i++) trialOnce(oldAnimate);
    el.trialNote.textContent = '一共试了 ' + S.trialN + ' 次';
  }
  function finishLevel() {
    var L = S.L;
    S.done = true;
    S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
    var isNew = DONE.indexOf(L.id) < 0;
    if (isNew) DONE.push(L.id);
    STARS[L.id] = Math.max(STARS[L.id] || 0, S.stars);
    sset(K_DONE, DONE); sset(K_STARS, STARS);
    renderStars();
    el.pAsk.hidden = true;
    el.btnTrial.hidden = true; el.btnTen.hidden = true;
    el.btnNext.hidden = false;
    el.btnHow.hidden = false;
    pulse(el.stars, 'pop');
    say(el.feedback, 'ok', '🎉 ' + (L.item || '') + ' 交卷！',
      L.why + '<br>得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : '') + (isNew ? '<br>🏅 +1 币' : ''));
  }

  /* ---------- 看规律 ---------- */
  function howItWorks() {
    var L = S.L, k = L.kind, h = '';
    if (k === 'bags') {
      h = '<p>把口袋里的球全摆出来数一数：</p><div class="bags">' +
        (L.stage.bags || []).map(function (b) { return bagHtml(b); }).join('') + '</div>' +
        '<p>球越多 → 摸到的机会越大；一个都没有 → 不可能；只有它 → 一定。</p>';
    } else if (k === 'wheel') {
      var slots = L.stage.slots || {}, cells = L.stage.cells;
      h = '<p>把转盘切成 ' + cells + ' 个一样大的格子：</p><ul class="rulelist">' +
        Object.keys(slots).map(function (c) {
          return '<li>' + COLORLABEL[c] + '：<b>' + slots[c] + ' 格</b>（' + (cells / cells * slots[c]) + '/' + cells + '）</li>';
        }).join('') + '</ul><p>格子多 → 停下来的机会大。</p>';
    } else if (k === 'pair') {
      h = '';
      (L.groups || [{ i: 1, t: '摸两个', stage: L.stage }]).forEach(function (g) {
        var info = pairInfo(g.stage), arr = pairArr(g.stage), tot = info.n1 + info.n2;
        h += '<p><b>第 ' + g.i + ' 组 · ' + g.t + '</b>：' + tot + ' 个球（' + info.n1 + ' 橙 + ' + info.n2 + ' 蓝），摸两个不放回 → ' + arr.length + ' × ' + (arr.length - 1) + ' = <b>' + info.total + '</b> 种拿法。</p>';
        h += '<p>' + pairLabel(info, 'rr') + ' <b>' + info.rr + '</b> 种（' + frac(info.rr, info.total) + '）；' +
          pairLabel(info, 'mix') + ' <b>' + info.mix + '</b> 种（' + frac(info.mix, info.total) + '）；' +
          pairLabel(info, 'bb') + ' <b>' + info.bb + '</b> 种（' + frac(info.bb, info.total) + '）。</p>';
        h += '<div class="pairgrid" style="grid-template-columns:repeat(' + (arr.length - 1) + ',1fr)">';
        arr.forEach(function (a, i) {
          for (var j = 0; j < arr.length; j++) {
            if (j === i) continue;
            h += '<span class="pg ' + pairKey(info, a, arr[j]) + '"></span>';
          }
        });
        h += '</div>';
      });
      h += '<p><b>结论：</b>三个袋子各算各的（7 / 6 / 5 个球），互不相干；每个袋子都是「第一次几分之几 × 第二次几分之几」。</p>';
    } else if (k === 'fair') {
      var ways = L.stage.ways || [];
      h = '<p>6 个点数分给甲、乙：</p>' + ways.map(function (w) {
        return '<p><b>' + (w.label || '') + '</b>：甲 ' + w.a.join('、') + '（' + w.a.length + ' 个）；乙 ' + w.b.join('、') + '（' + w.b.length + ' 个）→ ' +
          (w.a.length === w.b.length ? '公平' : '不公平') + '</p>';
      }).join('') + '<p>两边个数一样多，才公平。</p>';
    } else if (k === 'reverse') {
      h = '<p>按记录里的比例找口袋（橙 18 : 白 9 : 蓝 3 = 6 : 3 : 1）：</p><div class="bags">' +
        (L.stage.bags || []).map(function (b) { return bagHtml(b); }).join('') + '</div>' +
        '<p>橙最多、白次之、蓝最少 → 甲袋。</p>';
    }
    el.howBody.innerHTML = h;
    el.howLayer.hidden = false;
  }

  /* ================= P2 ================= */
  function renderP2() {
    var total = 0;
    el.slipList.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0;
      total += st;
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + (L.npc || '') + ' · ' + (L.item || '') + '</span>' +
        '<span class="ans">' + (L.pill || '') + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 幸运街出师' : '');
  }

  /* ================= 事件 ================= */
  el.btnStart.onclick = function () {
    if (!trainAll()) { openTrain(firstUnfinishedCard()); return; }
    var all = DONE.length >= LEVELS.length;
    startLevel(all ? 0 : firstUnfinished());
  };
  el.btnTrain.onclick = function () { openTrain(firstUnfinishedCard()); };
  el.trainBack.onclick = function () { renderP0(); show('p0'); };
  el.tSkip.onclick = function () { renderP0(); show('p0'); };
  el.tNext.onclick = function () {
    if (S.train && S.train.stage === 'see') { S.train.stage = 'solo'; S.train.qi = 0; clearSay(el.tFeedback); renderTrain(); }
  };
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(el.feedback); };
  el.btnTrial.onclick = function () { trialOnce(true); };
  el.btnTen.onclick = trialTen;
  el.btnReset.onclick = function () { startLevel(S.i); say(el.feedback, 'tip', '已重来本关', '星级也回到三颗星'); };
  el.btnHint.onclick = function () {
    var paid = !!(window.MM && MM.hintByCoin());
    if (!paid) { S.hintUsed = true; S.stars = 1; renderStars(); }
    el.hintText.innerHTML = S.L.hint + '<br><br>原理：' + S.L.why;
    el.hintTiny.textContent = paid ? '花了 3 币，本关星保住' : '用过提示，本关最多 1 星';
    el.hintLayer.hidden = false;
  };
  el.btnHow.onclick = howItWorks;
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2(); show('p2');
  };
  el.btnHintOk.onclick = function () { el.hintLayer.hidden = true; };
  el.btnHowOk.onclick = function () { el.howLayer.hidden = true; };
  el.hintLayer.onclick = function (e) { if (e.target === el.hintLayer) el.hintLayer.hidden = true; };
  el.howLayer.onclick = function (e) { if (e.target === el.howLayer) el.howLayer.hidden = true; };
  el.btnAgain.onclick = function () { startLevel(0); };
  el.btnHome.onclick = function () { renderP0(); show('p0'); };
  el.btnClear.onclick = function () {
    if (!S.cleared) {
      S.cleared = true; el.btnClear.textContent = '再点一次确认';
      setTimeout(function () { if (S.cleared) { S.cleared = false; el.btnClear.textContent = '清除进度'; } }, 4000);
      return;
    }
    S.cleared = false; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; PASS = [];
    sset(K_DONE, DONE); sset(K_STARS, STARS); sset(K_TRAIN, PASS);
    renderP0();
  };

  /* ================= 数据自检 ================= */
  function validate(levels, training) {
    var errs = [];
    var KINDS = ['certain', 'more', 'wheel', 'pair', 'fair', 'reverse'];
    function chkQ(id, q, stage) {
      if (!q) { errs.push(id + ' 缺题目'); return; }
      if (STEP_TYPES.indexOf(q.type) >= 0) {
        if (!stage || stage.kind !== 'pair') { errs.push(id + ' ' + q.type + ' 题缺 pair 摊位'); return; }
        var pe = pairExpect(stage, q.type);
        if (!(pe.d > 0) || !(pe.n >= 0)) errs.push(id + ' ' + q.type + ' 期望值非法');
        if (q.opts) errs.push(id + ' ' + q.type + ' 应该是填分数，不该带 opts');
        if (q.take) {
          if (!COLORS[q.take]) errs.push(id + ' take 颜色非法：' + q.take);
          else if (colorCount({ balls: stage.balls }, q.take) <= 0) errs.push(id + ' take 的球不在袋里');
        }
        return;
      }
      if (!q.opts || !(q.ok >= 0 && q.ok < q.opts.length)) { errs.push(id + ' 选项/ok 非法'); return; }
      var correct = q.opts[q.ok];
      if (q.type === 'fair') {
        var w = (stage && stage.ways || [])[q.way || 0];
        if (!w) { errs.push(id + ' fair 缺 way ' + (q.way || 0)); return; }
        var want = w.a.length === w.b.length ? '公平' : '不公平';
        if (correct !== want) errs.push(id + ' 公平题答案应为 ' + want + '，实为 ' + correct);
      } else if (q.type === 'who') {
        var w2 = (stage && stage.ways || [])[q.way || 0];
        if (!w2) { errs.push(id + ' who 缺 way'); return; }
        var more = w2.a.length > w2.b.length ? '甲' : '乙';
        if (correct !== more) errs.push(id + ' 占便宜的人应为 ' + more + '，实为 ' + correct);
      } else if (stage && stage.kind === 'bags' && q.bag && !q.compare && !q.bags) {
        var bag = bagByName(stage, q.bag);
        if (!bag) { errs.push(id + ' 找不到袋子 ' + q.bag); return; }
        var n = colorCount(bag, q.color), tot = bagTotal(bag);
        var want5 = n === 0 ? '不可能' : (n === tot ? '一定' : '可能');
        if (correct !== want5) errs.push(id + ' ' + q.bag + ' 袋 ' + q.color + ' 应为 ' + want5 + '，实为 ' + correct);
      } else if (stage && stage.kind === 'bags' && q.bags) {
        var bA = bagByName(stage, q.bags[0]), bB = bagByName(stage, q.bags[1]);
        if (!bA || !bB) { errs.push(id + ' 比较题缺袋子 ' + q.bags.join('/')); return; }
        var nA = colorCount(bA, q.color), nB = colorCount(bB, q.color);
        var want7 = nA === nB ? '一样' : (nA > nB ? q.bags[0] : q.bags[1]);
        if (correct !== want7) errs.push(id + ' 哪袋更容易的答案应为 ' + want7 + '，实为 ' + correct);
      } else if (stage && stage.kind === 'bags' && q.compare) {
        var bag2 = q.bag ? bagByName(stage, q.bag) : (stage.bags || [])[0];
        if (!bag2) { errs.push(id + ' 比较题缺 bag'); return; }
        var c1 = colorCount(bag2, q.compare[0]), c2 = colorCount(bag2, q.compare[1]);
        var want6 = c1 === c2 ? '一样' : (c1 > c2 ? COLORNAME[q.compare[0]] : COLORNAME[q.compare[1]]);
        if (correct !== want6) errs.push(id + ' 比较答案应为 ' + want6 + '，实为 ' + correct);
      }
    }
    function chkStage(id, st) {
      if (!st) { errs.push(id + ' 缺 stage'); return; }
      if (st.kind === 'bags') {
        (st.bags || []).forEach(function (b) {
          if (!b.name) errs.push(id + ' 袋子缺名字');
          if (!b.balls || !b.balls.length) errs.push(id + ' 袋子 ' + b.name + ' 没球');
          (b.balls || []).forEach(function (x) {
            if (!COLORS[x.c]) errs.push(id + ' 未知颜色 ' + x.c);
            if (!(Number(x.n) > 0)) errs.push(id + ' 球数应为正');
          });
        });
      } else if (st.kind === 'pair') {
        var bs = st.balls || [];
        if (bs.length !== 2) errs.push(id + ' 摸两个的摊位应有两种球');
        bs.forEach(function (b) {
          if (!COLORS[b.c]) errs.push(id + ' 未知颜色 ' + b.c);
          if (!(Number(b.n) > 0)) errs.push(id + ' 球数应为正');
        });
      } else if (st.kind === 'wheel') {
        var cells = Number(st.cells);
        if ([4, 6, 8].indexOf(cells) < 0) errs.push(id + ' 转盘格子数应为 4/6/8，实为 ' + cells);
        var sum = 0;
        Object.keys(st.slots || {}).forEach(function (c) { sum += Number(st.slots[c]); if (!COLORS[c]) errs.push(id + ' 转盘未知颜色 ' + c); });
        if (sum !== cells) errs.push(id + ' 转盘格子加起来 ' + sum + ' ≠ ' + cells);
      } else if (st.kind === 'fair') {
        (st.ways || []).forEach(function (w, i) {
          var all = (w.a || []).concat(w.b || []).slice().sort();
          if (all.join(',') !== '1,2,3,4,5,6') errs.push(id + ' 规则' + (i + 1) + ' 点数不是 1~6 各一次：' + all.join(','));
        });
      } else if (st.kind === 'counts') {
        var cnt = st.counts || {}, okBags = 0, okBag = null;
        Object.keys(cnt).forEach(function (c) { if (!(Number(cnt[c]) > 0)) errs.push(id + ' 记录 ' + c + ' 应为正'); });
        (st.bags || []).forEach(function (b) { if (b.ok) { okBags++; okBag = b; } });
        if (okBags !== 1) errs.push(id + ' 反推关应有且只有 1 个正确口袋');
        else {
          var k = null, good = true;
          Object.keys(cnt).forEach(function (c) {
            var n = colorCount(okBag, c);
            if (n <= 0) { good = false; return; }
            var r = Number(cnt[c]) / n;
            if (k === null) k = r; else if (Math.abs(r - k) > 1e-9) good = false;
          });
          if (!good) errs.push(id + ' 记录比例与正确口袋不符');
        }
      }
    }
    if (training && training.cards) {
      if (training.cards.length !== 6) errs.push('训练卡应为 6 张，实际 ' + training.cards.length);
      training.cards.forEach(function (c) {
        if (!c.pill) errs.push(c.id + ' 缺白灯 pill');
        else if (String(c.pill).replace(/\s+/g, '').length > 10) errs.push(c.id + ' 白灯文字超过 10 字');
        if (!c.solo) { errs.push(c.id + ' 缺 solo'); return; }
        chkStage(c.id + '/跟做', c.stage);
        chkStage(c.id + '/自己来', c.solo.stage);
        (c.questions || []).forEach(function (q, i) { chkQ(c.id + '/跟做 第' + (i + 1) + '问', q, groupStage(c, q)); });
        (c.solo.questions || []).forEach(function (q, i) { chkQ(c.id + '/自己来 第' + (i + 1) + '问', q, groupStage(c.solo, q)); });
        if (JSON.stringify(c.stage) === JSON.stringify(c.solo.stage) && JSON.stringify(c.questions) === JSON.stringify(c.solo.questions)) {
          errs.push(c.id + ' 「跟做」与「自己来」完全相同');
        }
      });
    }
    var usedStage = {};
    (training && training.cards || []).forEach(function (c) {
      usedStage[JSON.stringify(c.stage)] = c.id + '/跟做';
      if (c.solo && c.solo.stage) usedStage[JSON.stringify(c.solo.stage)] = c.id + '/自己来';
    });
    (levels || []).forEach(function (L) {
      if (KINDS.indexOf(L.kind) < 0) errs.push(L.id + ' kind 非法：' + L.kind);
      if (!L.pill) errs.push(L.id + ' 缺白灯 pill');
      else if (String(L.pill).replace(/\s+/g, '').length > 10) errs.push(L.id + ' 白灯文字超过 10 字');
      chkStage(L.id, L.stage);
      if (!L.ask || !L.ask.length) errs.push(L.id + ' 缺 ask');
      (L.ask || []).forEach(function (q, i) { chkQ(L.id + ' 第' + (i + 1) + '问', q, groupStage(L, q)); });
      if (!L.hint || !L.why) errs.push(L.id + ' 缺 hint / why');
      if (L.kind === 'pair') {
        var needStep = ['firstSame', 'secondSame', 'twoSame', 'firstSame', 'secondOther', 'sameThenOther', 'firstOther', 'secondOtherSame', 'twoOther'];
        var gotStep = (L.ask || []).map(function (q) { return q.type; });
        if (gotStep.join(',') !== needStep.join(',')) errs.push(L.id + ' 摸两个应是 9 步（3 组各 3 问），实为 ' + gotStep.join(','));
      }
      if (L.kind === 'pair') {
        var gs = L.groups || [];
        if (gs.length !== 3) errs.push(L.id + ' 摸两个应是 3 个袋子，实为 ' + gs.length);
        gs.forEach(function (g) {
          if (!g.t) errs.push(L.id + ' 第 ' + g.i + ' 组缺名称');
          if (!g.stage || g.stage.kind !== 'pair') errs.push(L.id + ' 第 ' + g.i + ' 组缺 pair 袋子');
        });
        var lastG = 0;
        (L.ask || []).forEach(function (qq, qi) {
          if (!qq.g) errs.push(L.id + ' 第 ' + (qi + 1) + ' 问缺分组 g');
          else if (qq.g < lastG) errs.push(L.id + ' 分组倒退了（第 ' + (qi + 1) + ' 问）');
          else lastG = qq.g;
        });
      }
      if (!L.wrongs || !(L.wrongs.length || L.kind === 'pair')) errs.push(L.id + ' 缺 wrongs');
      if (L.stage) {
        var key = JSON.stringify(L.stage);
        if (usedStage[key]) errs.push(L.id + ' 的摊位数据与训练卡 ' + usedStage[key] + ' 重复（AX-24）');
      }
    });
    if (errs.length && window.console) console.warn('[C1 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  bindEl();
  buildPad(el.aPad); buildPad(el.tPad);
  validate(LEVELS, TRAIN);
  renderP0();
  show('p0');

  try {
    fetch('../../levels/C1.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels, d.training);
        if (!errs.length) { LEVELS = d.levels; TRAIN = d.training || TRAIN; renderP0(); }
      }
    }).catch(function () { });
  } catch (e) { }

  /* ================= 验收接口 ================= */
  window.C1 = {
    get levels() { return LEVELS; },
    get training() { return TRAIN; },
    get state() { return S; },
    validate: function () { return validate(LEVELS, TRAIN); },
    startLevel: startLevel, openTrain: openTrain,
    trainNext: function () { el.tNext.click(); },
    trainAnswer: trainAnswer,
    pickAnswer: pickAnswer,
    trial: function () { trialOnce(true); return S.trialN; },
    trialTen: trialTen,
    setFrac: function (n, d) { S.frac = { n: String(n === undefined ? '' : n), d: String(d === undefined ? '' : d), f: 'd' }; fracPaint(); return true; },
    fracState: function () { return S.frac; },
    fracKey: function (k) {
      var pad = el.aPad, b = [].slice.call(pad.querySelectorAll('[data-k]')).filter(function (x) { return x.dataset.k === String(k); })[0];
      if (b) b.click(); return true;
    },
    fracSubmit: function () { submitFracLevel(); },
    trainFracSubmit: function () { submitFracTrain(); },
    pairExpect: function (type) { var L = S.L; return pairExpect(groupStage(L, L && L.ask[S.qi]), type); },
    trainPairExpect: function (type) { var c = S.train.card, solo = S.train.stage === 'solo'; var d = solo ? (c.solo || {}) : c; return pairExpect(groupStage(d, (d.questions || [])[S.train.qi] || {}), type); },
    how: howItWorks,
    hint: function () { el.btnHint.click(); },
    next: function () { el.btnNext.click(); },
    screen: function () { return ['p0', 'pTrain', 'p1', 'p2'].filter(function (s) { return $(s) && $(s).classList.contains('on'); })[0]; },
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
