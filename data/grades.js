/* =========================================================
   小学数学游戏 · 年级与游戏清单（唯一数据源）
   ---------------------------------------------------------
   用 <script> 加载而不是 fetch JSON：
   这样双击 index.html（file:// 协议）也能读到数据，不需要维护两份兜底。
   新增游戏 = 在对应年级的 games 里加一条，不用改任何代码。

   status 四档：
     ready     可玩（有 play 路径）
     designed  剧本/设计已定，还没开发（有 story 或 doc）
     wip       制作中
     planned   计划中（有 pitch 一句话玩法）
   ========================================================= */
window.GRADES = {
  version: 1,
  appName: '小学数学游戏',
  appVersion: 'v0.21.1',
  defaultGrade: 5,
  grades: [
    {
      id: 1, name: '一年级', short: '一', status: 'planned',
      note: '内容规划中：数的认识、20 以内加减、认识图形、认识钟表。',
      plan: ['20 以内加减（凑十法）', '数的组成与位值', '认识图形与分类']
    },
    {
      id: 2, name: '二年级', short: '二', status: 'planned',
      note: '内容规划中：表内乘除法、100 以内加减、长度单位、认识时间。',
      plan: ['乘法口诀（表内乘法）', '100 以内加减', '长度单位与测量']
    },
    {
      id: 3, name: '三年级', short: '三', status: 'planned',
      note: '内容规划中：多位数乘除、分数初步、面积、年月日。',
      plan: ['多位数乘一位数', '分数的初步认识', '长方形正方形面积']
    },
    {
      id: 4, name: '四年级', short: '四', status: 'planned',
      note: '内容规划中：大数认识、三位数乘两位数、角的度量、平行四边形与梯形。',
      plan: ['大数的认识', '三位数乘两位数', '角的度量与平行垂直']
    },
    {
      id: 5, name: '五年级', short: '五', status: 'active',
      note: '现在可以玩：小数点借还、除号搬家、移项过桥、拆符号、方格纸剪拼、种树规划师、爱心超市（上）+ 天平找次品（下）+ 转一转 / 找对称轴 / 数学王者赛 / 数学家模拟器。',
      terms: [
        {
          term: '上', name: '五年级上册',
          games: [
            { code: 'A1', name: '小数点借还', topic: '小数乘法', star: '★★☆', icon: '🔟',
              status: 'ready', play: 'prototypes/A1/index.html', progress: 'a1.done', levels: 6 },
            { code: 'A2', name: '除号搬家', topic: '小数除法', star: '★★☆', icon: '🏪',
              status: 'ready', play: 'prototypes/A2/index.html', progress: 'a2.done', levels: 5 },
            { code: 'A3', name: '移项过桥', topic: '简易方程', star: '★★☆', icon: '🌉',
              status: 'ready', play: 'prototypes/A3/index.html', progress: 'a3.done', levels: 6 },
            { code: 'A9', name: '拆符号', topic: '去括号与乘法分配律', star: '★★☆', icon: '🧰',
              status: 'ready', play: 'prototypes/A9/index.html', progress: 'a9.done', levels: 7,
              pitch: '括号是打包箱：＋ 照抄、− 全反、× 每件都乘；每件的符号自己选，拆完两边一样多才过关。' },
            { code: 'D3', name: '爱心超市', topic: '小数乘法 + 用字母表示数', star: '★★★', icon: '🏪',
              status: 'ready', play: 'prototypes/D3/index.html', progress: 'd3.done', levels: 6,
              pitch: '前台收银：挑货算小计→合计→找零；后台记账：价签没写数字，用字母写式子（4a / 5p+8 / 100−6t）。' },
            { code: 'B1', name: '方格纸剪拼', topic: '多边形的面积', star: '★★☆', icon: '📐',
              status: 'ready', play: 'prototypes/B1/index.html', progress: 'b1.done', levels: 4,
              pitch: '自己量底和高，沿高剪一刀拼成长方形；三角形梯形再要一块，÷2 自己说。' },
            { code: 'C1', name: '幸运街·可能性', topic: '可能性', star: '★★☆', icon: '🎪',
              status: 'ready', play: 'prototypes/C1/index.html', progress: 'c1.done', levels: 6,
              pitch: '四个摊位：摸球判一定/可能/不可能、比多少、转盘看格子、一次摸两个算概率（分数键盘）、判公平、看记录反推袋子。' },
            { code: 'D1', name: '种树规划师', topic: '植树问题', star: '★★☆', icon: '🌳',
              status: 'ready', play: 'prototypes/D1/index.html', progress: 'd1.done', levels: 5,
              pitch: '先算间隔数，再拖树苗到刻度点；+1 / 不变 / −1 自己数出来，环路首尾重合。' },
            { code: 'S1', name: '转一转还是照镜子', topic: '图形的旋转', star: '★★☆', icon: '🔄',
              status: 'ready', play: 'suite/space-thinking.html?game=g3',
              pitch: '抓住图形真的转（不许翻面），转到和下面那张一模一样；转 4 次回到原样。' },
            { code: 'S2', name: '找对称轴', topic: '轴对称', star: '★★☆', icon: '📐',
              status: 'ready', play: 'suite/space-thinking.html?game=g4',
              pitch: '在图形上划一条线折过去，两边正好重合才是对称轴；等腰三角形、长方形、圆各几条。' },
            { code: 'S3', name: '数学王者赛', topic: '速算', star: '★★☆', icon: '⚡',
              status: 'ready', play: 'suite/space-thinking.html?game=g8',
              pitch: '和电脑抢答：看算式直接答，错了按错因归因（数位 / 少乘一个 0 / 小数点位置）。' },
            { code: 'S4', name: '数学家模拟器', topic: '逆向拼算式', star: '★★★', icon: '🧩',
              status: 'ready', play: 'suite/space-thinking.html?game=g9',
              pitch: '用给的一组数字和运算符，自己拼出一个等于目标数的算式，每个数字用一次。' }
          ]
        },
        {
          term: '下', name: '五年级下册',
          games: [
            { code: 'A4', name: '因数心脏病', topic: '因数与倍数', star: '★★☆', icon: '🃏',
              status: 'planned', pitch: '翻出 12，快速拍出 3、4、6 这些因数牌，不能拍非因数。' },
            { code: 'A5', name: '披萨叠叠乐', topic: '分数的意义与性质', star: '★★☆', icon: '🍕',
              status: 'planned', pitch: '拖分割线把 6/8 叠到 3/4 上，看它们是不是同一个大小。' },
            { code: 'A6', name: '分数卡牌凑 1', topic: '分数加减法', star: '★★☆', icon: '🎴',
              status: 'planned', pitch: '1/2、1/3、1/6 拖到一起凑成 1，系统自动通分给你看。' },
            { code: 'B2', name: '包装设计师', topic: '长方体与正方体', star: '★★☆', icon: '📦',
              status: 'planned', pitch: '先算六个面要多少纸（表面积），再填小方块算能装多少（体积）。' },
            { code: 'B3', name: '3D 积木拍照', topic: '观察物体', star: '★★★', icon: '🧊',
              status: 'planned', pitch: '搭好积木，分别拍正面、上面、左面，选出正确的视图。' },
            { code: 'C2', name: '数据侦探', topic: '折线统计图', star: '★★☆', icon: '📈',
              status: 'planned', pitch: '折线图上有几个点被遮住了，点开来读数值，再判断哪天上升最快。' },
            { code: 'D2', name: '天平找次品', topic: '找次品', star: '★★★', icon: '⚖️',
              status: 'ready', play: 'prototypes/D2/index.html', progress: 'd2.done', levels: 5,
              pitch: '自己把硬币分成三份、拖到天平上称；分得越匀，称得越少（5/9/8/27 枚 + 反推 3ⁿ）。' }
          ]
        }
      ]
    },
    {
      id: 6, name: '六年级', short: '六', status: 'planned',
      note: '内容规划中：分数乘除法、圆、百分数、统计（扇形图）。',
      plan: ['分数乘除法（分数王国闯关）', '圆的周长与面积', '百分数与折扣'],
      terms: [
        {
          term: '上', name: '六年级上册',
          games: [
            { code: 'A7', name: '分数王国闯关', topic: '分数乘除法', star: '★★☆', icon: '👑',
              status: 'planned', pitch: '先数 1 里有几个 1/4，再发现 ÷1/4 就是 ×4，最后自己出题。' }
          ]
        }
      ]
    }
  ]
};
