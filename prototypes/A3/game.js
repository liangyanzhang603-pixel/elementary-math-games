/* =========================================================
   A3 移项过桥 · 逻辑
   - 纯原生 JS（ES5 语法 + IIFE），无依赖
   - file:// 双击打开时用内置兜底题库；http 打开时优先读 ../../levels/A3.json
   - 设计文档：docs/games/A3-equation-bridge.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底关卡数据 =================
     必须与 levels/A3.json 完全一致（字段、顺序、数值）。
     启动时会做数据自检：answer 必须等于逐步移项后的计算值。 */
  var FALLBACK = {
    version: 1, game: 'A3', title: '移项过桥',
    display: { op: { add: '+', sub: '−', mul: '×', div: '÷' } },
    levels: [
      { id: 'A3-1', title: 'x + 3 = 8', answer: 5, training: '加变减',
        hint: '左边的 ＋3 挡着 x。要让 ＋3 消失，两边同时减 3。',
        principle: '两边同时减 3',
        left: [{ id: 'x', t: 'var', coef: 1 }, { id: 'c', t: 'add', n: 3 }],
        right: [{ id: 'r', t: 'const', n: 8 }],
        steps: [{ id: 'c', flip: 'sub', n: 3, why: '两边同时减 3' }] },

      { id: 'A3-2', title: 'x − 4 = 7', answer: 11, training: '减变加',
        hint: '左边是「减 4」。要把它消掉，两边同时加 4。',
        principle: '两边同时加 4',
        left: [{ id: 'x', t: 'var', coef: 1 }, { id: 'c', t: 'sub', n: 4 }],
        right: [{ id: 'r', t: 'const', n: 7 }],
        steps: [{ id: 'c', flip: 'add', n: 4, why: '两边同时加 4' }] },

      { id: 'A3-3', title: '3x = 12', answer: 4, training: '乘变除',
        hint: '3x 表示 x 乘了 3。要把 3 去掉，两边同时除以 3。',
        principle: '两边同时除以 3',
        left: [{ id: 'x', t: 'var', coef: 3 }],
        right: [{ id: 'r', t: 'const', n: 12 }],
        steps: [{ id: 'x', flip: 'div', n: 3, why: '两边同时除以 3' }] },

      { id: 'A3-4', title: 'x ÷ 5 = 2', answer: 10, training: '除变乘',
        hint: '左边是「除以 5」。要把它消掉，两边同时乘 5。',
        principle: '两边同时乘 5',
        left: [{ id: 'x', t: 'var', coef: 1 }, { id: 'd', t: 'div', n: 5 }],
        right: [{ id: 'r', t: 'const', n: 2 }],
        steps: [{ id: 'd', flip: 'mul', n: 5, why: '两边同时乘 5' }] },

      { id: 'A3-5', title: '2x + 3 = 11', answer: 4, training: '两步：先加减后乘除，且右边先合并',
        hint: '分两步：先把 ＋3 移过去，再把 2x 里的 ×2 移过去。',
        principle: '先两边同时减 3，再两边同时除以 2',
        left: [{ id: 'x', t: 'var', coef: 2 }, { id: 'c', t: 'add', n: 3 }],
        right: [{ id: 'r', t: 'const', n: 11 }],
        steps: [{ id: 'c', flip: 'sub', n: 3, why: '两边同时减 3' },
                { id: 'x', flip: 'div', n: 2, why: '两边同时除以 2' }] },

      { id: 'A3-6', title: 'x ÷ 3 − 2 = 4', answer: 18, training: '两步：先移最右边的项，再处理乘除',
        hint: '分两步：先把 −2 移过去（变 +2），再把 ÷3 移过去（变 ×3）。',
        principle: '先两边同时加 2，再两边同时乘 3',
        left: [{ id: 'x', t: 'var', coef: 1 }, { id: 'd', t: 'div', n: 3 }, { id: 'c', t: 'sub', n: 2 }],
        right: [{ id: 'r', t: 'const', n: 4 }],
        steps: [{ id: 'c', flip: 'add', n: 2, why: '两边同时加 2' },
                { id: 'd', flip: 'mul', n: 3, why: '两边同时乘 3' }] }
    ]
  };

  var OP = { add: '+', sub: '−', mul: '×', div: '÷' };
  var FLIP = { add: 'sub', sub: 'add', mul: 'div', div: 'mul' };
  var LEVELS = FALLBACK.levels;

  /* ================= 进度（localStorage，可一键清除） ================= */
  var KEY_DONE = 'a3.done';
  function storeGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = storeGet(KEY_DONE, []);            // 已通关的关卡 id 数组
  if (!(DONE instanceof Array)) DONE = [];

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    stars: $('stars'), levelPill: $('levelPill'), trainPill: $('trainPill'), stepPill: $('stepPill'),
    lvchips: $('lvchips'), clearBtn: $('clearBtn'),
    stage: $('stage'), leftSide: $('leftSide'), rightSide: $('rightSide'), bridge: $('bridge'),
    eqline: $('eqline'), principle: $('principle'),
    chooser: $('chooser'), cq: $('cq'), cbtns: $('cbtns'),
    calcBox: $('calcBox'), calcQ: $('calcQ'), calcBtns: $('calcBtns'),
    feedback: $('feedback'), calcBtn: $('calcBtn'), nextBtn: $('nextBtn'),
    undoBtn: $('undoBtn'), resetBtn: $('resetBtn'), hintBtn: $('hintBtn')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    left: [], right: [],
    step: 0,
    stars: 3, hintUsed: false, errors: 0,
    phase: 'move',            // move | calc | done
    pending: null,            // {term, st} 等待变号确认
    hideTimer: null,
    history: [],
    drag: null,
    clearArm: false
  };

  /* ================= 数学小工具 ================= */
  function deep(o) { return JSON.parse(JSON.stringify(o)); }
  function termVal(t) { return t.t === 'var' ? t.coef : t.n; }
  function isPM(t) { return t.t === 'add' || t.t === 'sub'; }
  function evalSide(side) {
    var v = termVal(side[0]);
    for (var i = 1; i < side.length; i++) {
      var t = side[i];
      v = t.t === 'add' ? v + t.n : t.t === 'sub' ? v - t.n : t.t === 'mul' ? v * t.n : v / t.n;
    }
    return v;
  }
  /* 把最后一个运算符取反后的值：用来造"运算搞反"的干扰项 */
  function evalFlipLast(side) {
    if (side.length < 2) return null;
    var v = termVal(side[0]);
    for (var i = 1; i < side.length; i++) {
      var t = side[i];
      var tt = (i === side.length - 1) ? FLIP[t.t] : t.t;
      v = tt === 'add' ? v + t.n : tt === 'sub' ? v - t.n : tt === 'mul' ? v * t.n : v / t.n;
    }
    return v;
  }
  function round6(v) { return Math.round(v * 1e6) / 1e6; }

  /* ---- 显示规则 ----
     平时按教材写法：首位的正项不写 +（x、3、2x、8）；其余带自己的运算符（+3、−4、÷5、×2）。
     拿起卡片时一定显式带符号（+x、+3、×3）。 */
  function mag(t) {
    if (t.t === 'var') return (t.coef > 1 ? t.coef + 'x' : 'x');
    return String(Math.abs(t.n));
  }
  function opChar(t) {
    if (t.t === 'add') return '+';
    if (t.t === 'sub') return '−';
    if (t.t === 'mul') return '×';
    if (t.t === 'div') return '÷';
    return (t.n >= 0) ? '+' : '−';       // const
  }
  /* 首位且为正号语义的项：不写运算符 */
  function plainAtFirst(t) {
    return t.t === 'var' || t.t === 'add' || t.t === 'mul' || (t.t === 'const' && t.n >= 0);
  }
  function chipText(t, idx) {
    if (idx === 0 && plainAtFirst(t)) return mag(t);
    return opChar(t) + mag(t);
  }
  /* 显式带符号：+x、+3、−4、÷5；系数写成 ×3（因为移走的是"乘 3"这个动作） */
  function signedText(t) {
    if (t.t === 'var') return t.coef > 1 ? ('×' + t.coef) : '+x';
    return opChar(t) + mag(t);
  }
  /* 提示里给项起名字："2x 里的 ×2" / "+3" */
  function moveName(t) {
    if (t.t === 'var' && t.coef > 1) return '<b>' + mag(t) + '</b> 里的 <b>×' + t.coef + '</b>';
    return '<b>' + signedText(t) + '</b>';
  }
  function sideLine(arr) {
    if (!arr.length) return '0';
    return arr.map(function (t, i) {
      if (i === 0) return (plainAtFirst(t) ? '' : opChar(t)) + mag(t);
      return opChar(t) + ' ' + mag(t);
    }).join(' ');
  }
  /* 颜色：未知数蓝；正号语义绿；负号语义红 */
  function colorClass(t) {
    if (t.t === 'var') return 'var';
    return plainAtFirst(t) ? 'pos' : 'neg';
  }
  /* 移项源：var 的系数当作 ×n */
  function srcOf(term) {
    return term.t === 'var'
      ? { sym: '×', n: term.coef, isVar: true }
      : { sym: OP[term.t], n: term.n, isVar: false };
  }
  function pmSym(s) { return s === '+' || s === '−'; }

  /* ================= 反馈 ================= */
  function say(kind, title, why) {
    el.feedback.className = 'feedback ' + kind;
    el.feedback.innerHTML = '<span class="big">' + title + '</span>' + (why ? '<span class="why">' + why + '</span>' : '');
  }
  function clearSay() { el.feedback.className = 'feedback'; el.feedback.innerHTML = ''; }
  function loseStar(n) { S.stars = Math.max(1, Math.min(S.stars, n)); renderStars(); }

  /* ================= 渲染 ================= */
  function renderStars() {
    var h = '';
    for (var i = 0; i < 3; i++) h += i < S.stars ? '⭐' : '<span class="off">⭐</span>';
    el.stars.innerHTML = h;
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
      b.title = L.id + ' · ' + L.title;
      if (DONE.indexOf(L.id) >= 0) b.classList.add('done');
      if (idx === S.i) b.classList.add('on');
      if (!isUnlocked(idx)) b.classList.add('lock');
      el.lvchips.appendChild(b);
    });
  }
  function renderHud() {
    el.levelPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.trainPill.textContent = S.L.training;
    var total = S.L.steps.length;
    el.stepPill.textContent = S.phase === 'move'
      ? '第 ' + Math.min(S.step + 1, total) + ' / ' + total + ' 步'
      : (S.phase === 'calc' ? '可以算 x 了' : '完成');
  }
  function renderSides() {
    el.leftSide.innerHTML = '';
    el.rightSide.innerHTML = '';
    S.left.forEach(function (t, i) {
      var d = document.createElement('div');
      d.className = 'card ' + colorClass(t) +
        ((t.t === 'var' && t.coef === 1) ? ' locked' : ' grab');
      d.dataset.id = t.id;
      d.textContent = chipText(t, i);
      el.leftSide.appendChild(d);
    });
    S.right.forEach(function (t, i) {
      var d = document.createElement('div');
      d.className = 'card ' + colorClass(t);
      d.textContent = chipText(t, i);
      el.rightSide.appendChild(d);
    });
  }
  function render() {
    renderHud();
    renderSides();
    el.eqline.textContent = sideLine(S.left) + ' = ' + sideLine(S.right);
    renderStars();
    renderChips();
    el.calcBtn.disabled = S.phase !== 'calc';
    el.nextBtn.hidden = S.phase !== 'done';
    el.nextBtn.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '再来一轮 ↺';
    if (S.phase === 'move' && !S.pending) {
      var st = S.L.steps[S.step];
      var t = st ? S.left.filter(function (x) { return x.id === st.id; })[0] : null;
      if (t) el.principle.innerHTML = '想一想：要让 <b>' + signedText(t) + '</b> 从左边消失，两边要同时做什么运算？';
    }
  }

  /* ================= 载入关卡 ================= */
  function loadLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.left = deep(S.L.left);
    S.right = deep(S.L.right);
    S.step = 0;
    S.stars = 3;
    S.hintUsed = false;
    S.errors = 0;
    S.phase = 'move';
    S.pending = null;
    S.history = [];
    S.drag = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    el.chooser.hidden = true;
    el.calcBox.hidden = true;
    clearSay();
    render();
  }

  /* ================= 拖动 ================= */
  function bridgeCX() {
    var r = el.bridge.getBoundingClientRect();
    return r.left + r.width / 2;
  }
  el.leftSide.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'move' || S.pending) return;
    var card = e.target.closest ? e.target.closest('.card') : null;
    if (!card || !card.dataset.id) return;
    var term = S.left.filter(function (t) { return t.id === card.dataset.id; })[0];
    if (!term) return;

    /* 裸 x 拖不走：它不是"挡路的项" */
    if (term.t === 'var' && term.coef === 1) {
      say('tip', 'x 要留在左边', '把挡着 x 的那个数或符号先移过去，别把 x 自己搬走。');
      return;
    }
    e.preventDefault();
    var r = card.getBoundingClientRect();
    var ghost = card.cloneNode(true);
    ghost.classList.add('drag');
    ghost.textContent = signedText(term);            // 拿起来才显出符号：x → +x、3 → +3
    ghost.style.width = r.width + 'px';
    ghost.style.height = r.height + 'px';
    ghost.style.left = r.left + 'px';
    ghost.style.top = (r.top - 12) + 'px';   /* 上移 12px，避免被手指盖住 */
    document.body.appendChild(ghost);
    card.style.visibility = 'hidden';
    S.drag = {
      term: term, card: card, ghost: ghost,
      dx: e.clientX - r.left, dy: e.clientY - r.top,
      startX: e.clientX, startY: e.clientY, cross: false
    };
    try { card.setPointerCapture(e.pointerId); } catch (err) {}
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onUp);
  });

  function onMove(e) {
    var d = S.drag;
    if (!d) return;
    e.preventDefault();
    d.ghost.style.left = (e.clientX - d.dx) + 'px';
    d.ghost.style.top = (e.clientY - d.dy - 12) + 'px';
    var cross = e.clientX > bridgeCX() - 8;
    if (cross !== d.cross) {
      d.cross = cross;
      d.ghost.classList.toggle('cross', cross);
      /* 过桥瞬间预览"变号后的样子" */
      d.ghost.textContent = cross ? flipPreview(d.term) : signedText(d.term);
    }
  }
  function flipPreview(term) {
    if (term.t === 'var') return '÷' + term.coef;      // 3x 过桥 → ÷3
    var f = FLIP[term.t];
    return OP[f] + term.n;
  }
  function onUp(e) {
    var d = S.drag;
    if (!d) return;
    S.drag = null;
    d.card.removeEventListener('pointermove', onMove);
    d.card.removeEventListener('pointerup', onUp);
    d.card.removeEventListener('pointercancel', onUp);
    if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    d.card.style.visibility = '';

    var moved = Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY);
    if (!d.cross) {
      if (moved < 12) say('tip', '按住往对面拖', '按住这张卡片，拖到等号另一边，它就会自动变号。');
      else say('tip', '还没过桥哦', '要拖到等号另一半去，才会变号。');
      return;
    }
    var st = S.L.steps[S.step];
    if (!st) return;
    if (st.id !== d.term.id) {
      S.errors++;
      loseStar(2);
      var should = S.left.filter(function (t) { return t.id === st.id; })[0];
      say('no', '❌ 移错项了',
        (should ? '这一步应该移 <b>' + signedText(should) + '</b>。' : '') +
        '顺序很重要：先搬<b>最右边</b>那一项（离 x 最远的），一层层把运算脱掉，x 才会单独留下。');
      d.card.classList.add('shake');
      setTimeout(function () { d.card.classList.remove('shake'); }, 400);
      return;
    }
    openChooser(d.term, st);
  }

  /* ================= 变号确认 ================= */
  function openChooser(term, st) {
    S.pending = { term: term, st: st };
    var ask = (term.t === 'var' && term.coef > 1)
      ? '把 <b>' + mag(term) + '</b> 里的 <b>×' + term.coef + '</b> 移过桥，它变成下面哪一个？'
      : '「<b>' + signedText(term) + '</b>」过桥以后，变成下面哪一个？';
    el.cq.innerHTML = ask +
      '<br><span style="font-size:12px;color:#6b7aa1;font-weight:700">过桥要变号：加变减、减变加、乘变除、除变乘</span>';
    el.cbtns.innerHTML = '';
    var okSym = OP[st.flip];
    ['+', '−', '×', '÷'].forEach(function (sym) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.sym = sym;
      b.textContent = sym + st.n;
      if (sym === okSym) b.dataset.ok = '1';
      b.onclick = function () { choose(b); };
      el.cbtns.appendChild(b);
    });
    el.chooser.hidden = false;
    render();
  }

  function choose(btn) {
    if (!S.pending) return;
    var term = S.pending.term, st = S.pending.st;
    var src = srcOf(term);
    var okSym = OP[st.flip];
    var pick = btn.dataset.sym;

    if (pick === okSym) {
      btn.classList.add('right');
      applyMove(term, st);
      return;
    }

    /* 错误：符号没变 / 运算类型错 */
    S.errors++;
    loseStar(2);
    Array.prototype.forEach.call(el.cbtns.children, function (b) {
      b.classList.add('dim');
      if (b.dataset.ok) b.classList.add('right');
    });
    btn.classList.remove('dim');
    btn.classList.add('wrong');

    var isMD = src.isVar || !pmSym(src.sym);
    if (pick === src.sym) {
      say('no', '❌ 符号没变',
        '「' + signedText(term) + '」过桥以后不能还是 <b>' + src.sym + '</b>。记住：' +
        (isMD ? '<b>乘变除、除变乘</b>' : '<b>加变减、减变加</b>') +
        ' —— 正确写法是 <b>' + okSym + st.n + '</b>。');
    } else {
      say('no', '❌ 运算类型弄错了',
        '这里移的是 <b>' + (isMD ? '乘/除' : '加/减') + '</b>，过桥以后还是同一类运算，只是方向相反：' +
        (isMD ? '× 变 ÷、÷ 变 ×' : '＋ 变 −、− 变 ＋') +
        '。正确写法是 <b>' + okSym + st.n + '</b>。');
    }
    if (S.hideTimer) clearTimeout(S.hideTimer);
    var myPend = S.pending;
    S.hideTimer = setTimeout(function () {
      S.hideTimer = null;
      if (S.pending !== myPend) return;
      el.chooser.hidden = true;
      S.pending = null;
      clearSay();
      render();
    }, 1800);
  }

  /* ================= 执行移项 ================= */
  function applyMove(term, st) {
    S.history.push({ left: deep(S.left), right: deep(S.right), step: S.step, phase: S.phase });
    var flipped = { id: 'm' + st.id + '_' + S.step, t: st.flip, n: st.n };

    /* 1. 从左边去掉这一项（var：去掉系数，x 留在左边） */
    if (term.t === 'var') {
      var k = -1;
      for (var i = 0; i < S.left.length; i++) if (S.left[i].id === term.id) k = i;
      if (k >= 0) S.left[k] = { id: term.id, t: 'var', coef: 1 };
    } else {
      S.left = S.left.filter(function (t) { return t.id !== term.id; });
    }

    /* 2. 乘除过桥 + 目的边有多项 → 先合并成一个数 */
    if ((st.flip === 'mul' || st.flip === 'div') && S.right.length > 1) {
      S.right = [{ id: 'v', t: 'const', n: round6(evalSide(S.right)) }];
    }

    /* 3. 追加到右边 */
    S.right.push(flipped);

    S.step++;
    S.phase = (S.step >= S.L.steps.length) ? 'calc' : 'move';
    el.chooser.hidden = true;
    S.pending = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    render();

    el.principle.innerHTML = '✔ <b>' + st.why + '</b> —— 左边这样就去掉了 ' + signedText(term) +
      '，右边也要做同样的事，所以右边变成了 ' + sideLine(S.right);
    if (S.phase === 'calc') {
      say('ok', '✅ 移项完成！', '现在左边只剩 x 了，点下面的「🧮 计算」算出 x 是多少。');
    } else {
      say('ok', '✅ 这一步对了！', '继续把下一个挡路的项移过去。');
    }
    var cards = el.rightSide.querySelectorAll('.card');
    var last = cards[cards.length - 1];
    if (last) { last.classList.add('flash'); setTimeout(function () { last.classList.remove('flash'); }, 560); }
  }

  /* ================= 计算 ================= */
  el.calcBtn.onclick = function () {
    if (S.phase !== 'calc') return;
    var v = round6(evalSide(S.right));
    var pool = [v];
    [evalFlipLast(S.right), v + 1, v - 1, v + 2, v - 2, v * 2, v + 10].forEach(function (x) {
      if (x != null && isFinite(x) && pool.length < 4 && pool.indexOf(round6(x)) < 0) pool.push(round6(x));
    });
    while (pool.length < 4) pool.push(pool.length * 7 + v + 3);
    pool = pool.slice(0, 4);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    el.calcQ.innerHTML = 'x = <b>' + sideLine(S.right) + '</b> = ？';
    el.calcBtns.innerHTML = '';
    pool.forEach(function (num) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.v = String(num);
      b.textContent = String(num);
      if (num === v) b.dataset.ok = '1';
      b.onclick = function () { pickCalc(b, v); };
      el.calcBtns.appendChild(b);
    });
    el.calcBox.hidden = false;
    say('tip', '🧮 算一算', '先看看右边写的是什么算式，再算它的结果。');
  };

  function pickCalc(btn, right) {
    var pick = Number(btn.dataset.v);
    if (pick === right) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      if (DONE.indexOf(S.L.id) < 0) { DONE.push(S.L.id); storeSet(KEY_DONE, DONE); }
      renderStars();
      render();
      el.calcBox.hidden = true;
      el.eqline.textContent = 'x = ' + sideLine(S.right) + ' = ' + right;
      el.principle.innerHTML = '最终结果：<b>x = ' + right + '</b>';
      say('ok', '🎉 x = ' + right + '！',
        '检验：把 x = ' + right + ' 代回原方程 ' + S.L.title + '，两边是相等的。得分 <b>' +
        '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : ''));
    } else {
      S.errors++;
      loseStar(2);
      btn.classList.add('wrong');
      setTimeout(function () { btn.classList.remove('wrong'); }, 420);
      var lastT = S.right[S.right.length - 1];
      var flipVal = evalFlipLast(S.right);
      var isPMlast = lastT && pmSym(OP[lastT.t]);
      say('no', '❌ 计算错误',
        '你算的是 <b>' + pick + '</b>。右边是 ' + sideLine(S.right) + '，' +
        (flipVal != null && round6(pick) === round6(flipVal)
          ? '把运算搞反了（该' + (isPMlast ? '减' : '除') + '的算成了' + (isPMlast ? '加' : '乘') + '）。'
          : '再算一遍。') +
        '正确答案是 <b>' + right + '</b>。');
      Array.prototype.forEach.call(el.calcBtns.children, function (b) {
        if (b.dataset.ok) b.classList.add('right');
      });
    }
  }

  /* ================= 按钮 ================= */
  el.undoBtn.onclick = function () {
    if (!S.history.length) { say('tip', '没有可撤销的步骤', '还没有移过项呢。'); return; }
    var h = S.history.pop();
    S.left = h.left; S.right = h.right; S.step = h.step; S.phase = h.phase;
    S.pending = null;
    if (S.hideTimer) { clearTimeout(S.hideTimer); S.hideTimer = null; }
    el.chooser.hidden = true;
    el.calcBox.hidden = true;
    render();
    say('tip', '已撤销一步', '回到上一步重新想一想。');
  };
  el.resetBtn.onclick = function () {
    loadLevel(S.i);
    say('tip', '已重来本关', '星级也回到三颗星，加油！');
  };
  el.hintBtn.onclick = function () {
    S.hintUsed = true;
    S.stars = 1;
    renderStars();
    say('tip', '💡 提示（用过提示后本关最多 1 星）', S.L.hint);
  };
  el.nextBtn.onclick = function () {
    loadLevel(S.i + 1 < LEVELS.length ? S.i + 1 : 0);
    if (S.i === 0) say('tip', '全部通关 🎉 再来一轮', '每关都试一遍，速度会越来越快。');
  };

  /* 关卡点：点击切换（未解锁无效） */
  el.lvchips.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lvchip') : null;
    if (!b) return;
    var idx = Number(b.dataset.idx);
    if (!isUnlocked(idx)) {
      say('tip', '这一关还没解锁', '先通过第 ' + idx + ' 关（第 ' + (idx + 1) + ' 关），它就会打开。');
      return;
    }
    loadLevel(idx);
    clearSay();
  });

  /* 清除进度（点两次确认） */
  el.clearBtn.onclick = function () {
    if (!S.clearArm) {
      S.clearArm = true;
      el.clearBtn.textContent = '再点一次确认清除';
      say('tip', '确定要清除进度吗？', '再点一次「再点一次确认清除」，所有关卡勾选会清空。');
      setTimeout(function () {
        if (!S.clearArm) return;
        S.clearArm = false;
        el.clearBtn.textContent = '清除进度';
      }, 4000);
      return;
    }
    S.clearArm = false;
    el.clearBtn.textContent = '清除进度';
    DONE = [];
    storeSet(KEY_DONE, DONE);
    loadLevel(0);
    say('tip', '进度已清除', '从第 1 关重新开始。');
  };

  /* ================= 数据自检 ================= */
  function validate(levels) {
    var errs = [];
    levels.forEach(function (L) {
      var left = deep(L.left), right = deep(L.right);
      L.steps.forEach(function (st, k) {
        if (FLIP[st.flip] === undefined) { errs.push(L.id + ' 第 ' + (k + 1) + ' 步 flip 非法：' + st.flip); return; }
        var ti = -1;
        for (var i = 0; i < left.length; i++) if (left[i].id === st.id) ti = i;
        if (ti < 0) { errs.push(L.id + ' 第 ' + (k + 1) + ' 步左侧找不到项 ' + st.id); return; }
        var t = left[ti];
        if (t.t === 'var') left[ti] = { id: t.id, t: 'var', coef: 1 };
        else left.splice(ti, 1);
        if ((st.flip === 'mul' || st.flip === 'div') && right.length > 1) right = [{ id: 'v', t: 'const', n: round6(evalSide(right)) }];
        right.push({ id: 'm' + st.id, t: st.flip, n: st.n });
      });
      var onlyX = left.length === 1 && left[0].t === 'var' && left[0].coef === 1;
      if (!onlyX) errs.push(L.id + ' 移项后左边不是单独的 x');
      var v = round6(evalSide(right));
      if (v !== L.answer) errs.push(L.id + ' 逐步计算得 ' + v + '，与 answer=' + L.answer + ' 不符');
    });
    if (errs.length && window.console) console.warn('[A3 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS);
  /* 若上次通过过，直接从第一个未通关的关卡开始；全部通过则从第 1 关 */
  var start = 0;
  for (var s = 0; s < LEVELS.length; s++) {
    if (DONE.indexOf(LEVELS[s].id) < 0) { start = s; break; }
  }
  loadLevel(start);

  /* http 打开时优先读 levels/A3.json（方便改题库）；file:// 下会失败，用兜底数据 */
  try {
    fetch('../../levels/A3.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels);
        if (!errs.length) { LEVELS = d.levels; loadLevel(Math.min(S.i, LEVELS.length - 1)); }
      }
    }).catch(function () {});
  } catch (e) {}

  /* 供自动化验收使用的最小调试接口（不影响孩子使用） */
  window.A3 = {
    get levels() { return LEVELS; },
    get state() { return S; },
    validate: function () { return validate(LEVELS); },
    loadLevel: loadLevel,
    line: sideLine,
    evalSide: evalSide
  };
})();
