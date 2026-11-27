/* =========================================================
   A1 小数点借还 · 逻辑
   - 四步：借（拖 ×10 借条）→ 算（整数积）→ 还（拖回 ÷10 桶）→ 选（最终积）
   - 纯原生 JS、无依赖；file:// 双击用内置兜底题库，http 打开优先读 ../../levels/A1.json
   - 设计文档：docs/games/A1-decimal-multiply.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底关卡数据（必须与 levels/A1.json 完全一致） ================= */
  var FALLBACK = {
    version: 1, game: 'A1', title: '小数点借还',
    rule: '借几个 10，就要还几个 10：先把两个因数都借成整数算积，再把借条一张张还回去（÷10）。',
    levels: [
      { id: 'A1-1', a: '0.3', b: '4', da: 1, db: 0, ia: 3, ib: 4, ip: 12, answer: '1.2',
        training: '一位小数 × 整数',
        hint: '0.3 借 1 个 10 变成 3；3 × 4 = 12；再把 1 个 10 还回去（÷10）= 1.2' },
      { id: 'A1-2', a: '0.25', b: '4', da: 2, db: 0, ia: 25, ib: 4, ip: 100, answer: '1',
        training: '两位小数 × 整数（积末尾有 0）',
        hint: '0.25 借 2 个 10 变成 25；25 × 4 = 100；还 2 个 10（÷100）= 1，末尾的 0 要划掉' },
      { id: 'A1-3', a: '1.2', b: '0.3', da: 1, db: 1, ia: 12, ib: 3, ip: 36, answer: '0.36',
        training: '小数 × 小数（各借几个）',
        hint: '1.2 借 1 个、0.3 借 1 个，一共 2 个；12 × 3 = 36；÷100 = 0.36' },
      { id: 'A1-4', a: '0.5', b: '0.6', da: 1, db: 1, ia: 5, ib: 6, ip: 30, answer: '0.3',
        training: '积比 1 小（末尾 0 要划掉）',
        hint: '两个都借 1 个，共 2 个；5 × 6 = 30；÷100 = 0.30，末尾的 0 划掉 → 0.3' },
      { id: 'A1-5', a: '0.25', b: '0.4', da: 2, db: 1, ia: 25, ib: 4, ip: 100, answer: '0.1',
        training: '借 3 个 10（2 + 1）',
        hint: '0.25 借 2 个、0.4 借 1 个，共 3 个；25 × 4 = 100；÷1000 = 0.100 → 0.1' },
      { id: 'A1-6', a: '0.12', b: '0.25', da: 2, db: 2, ia: 12, ib: 25, ip: 300, answer: '0.03',
        training: '借 4 个 10（2 + 2）',
        hint: '0.12 借 2 个、0.25 借 2 个，共 4 个；12 × 25 = 300；÷10000 = 0.0300 → 0.03' }
    ]
  };
  var LEVELS = FALLBACK.levels;

  /* ================= 进度 ================= */
  var KEY = 'a1.done';
  function storeGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = storeGet(KEY, []);
  if (!(DONE instanceof Array)) DONE = [];

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    stars: $('stars'), levelPill: $('levelPill'), trainPill: $('trainPill'),
    lvchips: $('lvchips'), clearBtn: $('clearBtn'), stepbar: $('stepbar'), expr: $('expr'),
    pBorrow: $('pBorrow'), pMul: $('pMul'), pReturn: $('pReturn'), pPick: $('pPick'),
    fnumA: $('fnumA'), fnumB: $('fnumB'), ftagA: $('ftagA'), ftagB: $('ftagB'),
    deck: $('deck'), intline: $('intline'), mulOpts: $('mulOpts'),
    prodNum: $('prodNum'), retChips: $('retChips'), bucket: $('bucket'),
    pickAsk: $('pickAsk'), pickOpts: $('pickOpts'),
    feedback: $('feedback'), nextBtn: $('nextBtn'),
    undoBtn: $('undoBtn'), resetBtn: $('resetBtn'), hintBtn: $('hintBtn')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    a: null, b: null,          // {int, dec, borrowed, raw}
    n: 0,                      // 借条总数
    ip: 0,                     // 整数积
    prod: 0,                   // 当前"积"（还的过程会 ÷10）
    remaining: 0,              // 还没还的借条
    phase: 'borrow',           // borrow | multiply | return | pick | done
    mulOpts: null, pickOpts: null,
    stars: 3, errors: 0, hintUsed: false,
    history: [], drag: null, clearArm: false
  };

  /* ================= 数字格式 ================= */
  function pow10(k) { return Math.pow(10, k); }
  function fmt(v) {
    var r = Math.round(v * 1e10) / 1e10;
    return String(r);
  }
  function fixed(v, d) { return Number(v).toFixed(d); }
  function factorText(f) {
    var d = f.dec - f.borrowed;
    return d > 0 ? fixed(f.int / pow10(d), d) : String(f.int);
  }
  function totalBorrowed() { return S.a.borrowed + S.b.borrowed; }

  /* ================= 反馈 / 星级 ================= */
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

  /* ================= 渲染 ================= */
  var PHASE_ORDER = ['borrow', 'multiply', 'return', 'pick'];
  function renderHud() {
    el.levelPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.trainPill.textContent = S.L.training;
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
      b.title = L.id + ' · ' + L.a + ' × ' + L.b;
      if (DONE.indexOf(L.id) >= 0) b.classList.add('done');
      if (idx === S.i) b.classList.add('on');
      if (!isUnlocked(idx)) b.classList.add('lock');
      el.lvchips.appendChild(b);
    });
  }
  function renderStepbar() {
    var cur = PHASE_ORDER.indexOf(S.phase === 'done' ? 'pick' : S.phase);
    [].forEach.call(el.stepbar.querySelectorAll('.sdot'), function (dot) {
      var i = PHASE_ORDER.indexOf(dot.dataset.s);
      dot.classList.toggle('done', S.phase === 'done' ? true : i < cur);
      dot.classList.toggle('on', i === cur && S.phase !== 'done');
    });
  }
  function renderFactors() {
    el.fnumA.textContent = factorText(S.a);
    el.fnumB.textContent = factorText(S.b);
    el.ftagA.innerHTML = '';
    el.ftagB.innerHTML = '';
    for (var i = 0; i < S.a.borrowed; i++) {
      var t = document.createElement('span');
      t.className = 'tagchip';
      t.textContent = '×10';
      el.ftagA.appendChild(t);
    }
    for (var j = 0; j < S.b.borrowed; j++) {
      var t2 = document.createElement('span');
      t2.className = 'tagchip';
      t2.textContent = '×10';
      el.ftagB.appendChild(t2);
    }
    el.fnumA.parentNode.classList.toggle('donef', S.a.borrowed >= S.a.dec);
    el.fnumB.parentNode.classList.toggle('donef', S.b.borrowed >= S.b.dec);
  }
  function renderDeck() {
    el.deck.innerHTML = '';
    /* 牌堆始终给 4 张：借够了自己就不让再借，孩子要自己判断"每个数借几张" */
    for (var i = 0; i < 4; i++) {
      var c = document.createElement('div');
      c.className = 'chip';
      c.dataset.kind = 'borrow';
      c.textContent = '×10';
      el.deck.appendChild(c);
    }
  }
  function renderReturnChips() {
    el.retChips.innerHTML = '';
    for (var i = 0; i < S.remaining; i++) {
      var c = document.createElement('div');
      c.className = 'chip';
      c.dataset.kind = 'ret';
      c.textContent = '×10';
      el.retChips.appendChild(c);
    }
  }
  function renderSections() {
    el.pBorrow.hidden = S.phase !== 'borrow';
    el.pMul.hidden = S.phase !== 'multiply';
    el.pReturn.hidden = S.phase !== 'return';
    el.pPick.hidden = S.phase !== 'pick' && S.phase !== 'done';
    el.intline.textContent = S.a.int + ' × ' + S.b.int + ' = ?';
    el.prodNum.textContent = fmt(S.prod);
    renderDeck();
    renderReturnChips();
  }
  function optionBtn(label, onclick, ok) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.textContent = label;
    if (ok) b.dataset.ok = '1';
    b.onclick = onclick;
    return b;
  }
  function renderOptions() {
    if (S.phase === 'multiply' && !S.mulOpts) {
      S.mulOpts = buildMulOptions();
      renderMulOptions();
    }
    if (S.phase === 'multiply' && S.mulOpts) renderMulOptions();
    if (S.phase === 'pick' || S.phase === 'done') {
      if (!S.pickOpts) S.pickOpts = buildPickOptions();
      renderPickOptions();
    }
  }
  function renderMulOptions() {
    el.mulOpts.innerHTML = '';
    S.mulOpts.forEach(function (v) {
      el.mulOpts.appendChild(optionBtn(v, function (e) { pickMul(v, e.currentTarget); }, Number(v) === S.ip));
    });
  }
  function renderPickOptions() {
    el.pickOpts.innerHTML = '';
    S.pickOpts.forEach(function (v) {
      el.pickOpts.appendChild(optionBtn(v, function (e) { pickFinal(v, e.currentTarget); }, v === S.L.answer));
    });
    el.pickAsk.textContent = '积是哪一个？（' + S.L.a + ' × ' + S.L.b + '）';
  }
  function render() {
    renderHud();
    renderChips();
    renderStepbar();
    renderFactors();
    renderSections();
    renderOptions();
    renderStars();
    el.expr.textContent = S.L.a + ' × ' + S.L.b + ' = ' + (S.phase === 'done' ? S.L.answer : '?');
    el.nextBtn.hidden = S.phase !== 'done';
    el.nextBtn.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '再来一轮 ↺';
  }

  /* ================= 选项生成 ================= */
  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (v) {
      var k = String(v);
      if (seen[k]) return;
      seen[k] = 1;
      out.push(k);
    });
    return out;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function buildMulOptions() {
    var p = S.ip, ia = S.a.int, ib = S.b.int;
    var cands = uniq([String(p), String(p - ia), String(p + ib), String(ia + ib), String(ia * (ib + 1)), String(p + 10)]);
    cands = cands.filter(function (s) { return Number(s) > 0 && Number(s) !== p; }).slice(0, 3);
    return shuffle([String(p)].concat(cands));
  }
  function buildPickOptions() {
    var ans = S.L.answer, ip = S.ip, n = S.n, p = pow10(n);
    var cands = uniq([
      ans,
      String(ip),                       // 没还
      fmt(ip / (p / 10)),               // 少还一个 10
      fmt(ip / (p * 10)),               // 多还一个 10
      fmt(Number(ans) * 10),            // 小数点挪错
      fmt(Number(ans) / 10),
      fmt(Number(ans) * 100),           // 兜底：小数点挪错两位
      fmt(ip * 10),
      String(ip + 10)
    ]).filter(function (s) { return s !== ans; }).slice(0, 3);
    return shuffle([ans].concat(cands));
  }

  /* ================= 载入关卡 ================= */
  function loadLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.a = { int: S.L.ia, dec: S.L.da, borrowed: 0, raw: S.L.a };
    S.b = { int: S.L.ib, dec: S.L.db, borrowed: 0, raw: S.L.b };
    S.n = S.L.da + S.L.db;
    S.ip = S.L.ip;
    S.prod = S.ip;
    S.remaining = S.n;
    S.phase = 'borrow';
    S.mulOpts = null;
    S.pickOpts = null;
    S.stars = 3;
    S.errors = 0;
    S.hintUsed = false;
    S.history = [];
    S.drag = null;
    clearSay();
    render();
    say('tip', '第 1 步：借 ' + S.n + ' 个 10', '把「×10」借条拖到小数上（或直接点一下），把两个数都变成整数。');
  }

  /* ================= 历史 / 撤销 ================= */
  function snap() {
    return {
      a: { int: S.a.int, dec: S.a.dec, borrowed: S.a.borrowed, raw: S.a.raw },
      b: { int: S.b.int, dec: S.b.dec, borrowed: S.b.borrowed, raw: S.b.raw },
      phase: S.phase, prod: S.prod, remaining: S.remaining
    };
  }
  function pushHistory() {
    S.history.push(snap());
    if (S.history.length > 40) S.history.shift();
  }

  /* ================= 第 1 步：借 ================= */
  function borrowTo(key) {
    if (S.phase !== 'borrow') return;
    var f = key === 'a' ? S.a : S.b;
    var name = key === 'a' ? '第一个因数' : '第二个因数';
    if (f.borrowed >= f.dec) {
      say('tip', name + '已经是整数了', '它的小数位已经借完了，把借条拖到另一个还有小数的数上。');
      return;
    }
    var before = factorText(f);
    pushHistory();
    f.borrowed++;
    var d = f.dec - f.borrowed;
    render();
    say('ok', '✅ ' + before + ' 借了 1 个 10 → ' + factorText(f),
      '一共借了 ' + totalBorrowed() + ' 个 10（' + S.n + ' 个都借完，两个数就都是整数了）。');
    if (totalBorrowed() === S.n) setTimeout(toMultiply, 560);
  }
  function toMultiply() {
    if (S.phase !== 'borrow') return;
    S.phase = 'multiply';
    S.mulOpts = null;
    render();
    say('ok', '✅ 两个数都是整数了！', '现在算整数积：' + S.a.int + ' × ' + S.b.int + ' = ？');
  }

  /* ================= 第 2 步：算整数积 ================= */
  function pickMul(label, btn) {
    if (S.phase !== 'multiply') return;
    if (Number(label) === S.ip) {
      btn.classList.add('right');
      pushHistory();
      S.phase = 'return';
      S.prod = S.ip;
      S.remaining = S.n;
      S.mulOpts = null;
      render();
      say('ok', '✅ 对！' + S.a.int + ' × ' + S.b.int + ' = ' + S.ip,
        '接下来把 ' + S.n + ' 张借条一张张还回去（每还一张 ÷10）。');
      return;
    }
    S.errors++;
    loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    Array.prototype.forEach.call(el.mulOpts.children, function (b) {
      if (b.dataset.ok) b.classList.add('right');
    });
    say('no', '❌ 整数乘法算错了',
      '借成整数以后是 ' + S.a.int + ' × ' + S.b.int + '，可以用口诀算：正确答案是 <b>' + S.ip + '</b>。');
  }

  /* ================= 第 3 步：还 ================= */
  function returnOne() {
    if (S.phase !== 'return' || S.remaining <= 0) return;
    pushHistory();
    var before = S.prod;
    S.prod = S.prod / 10;
    S.remaining--;
    render();
    el.prodNum.classList.add('bump');
    setTimeout(function () { el.prodNum.classList.remove('bump'); }, 380);
    say('ok', '还掉 1 个 10：' + fmt(before) + ' ÷ 10 = ' + fmt(S.prod),
      S.remaining > 0 ? '还剩 ' + S.remaining + ' 张借条没还。' : '借条还完了，看看积是多少？');
    if (S.remaining === 0) setTimeout(toPick, 520);
  }
  function toPick() {
    if (S.phase !== 'return') return;
    S.phase = 'pick';
    S.pickOpts = null;
    render();
    var p = pow10(S.n);
    var rawFixed = fixed(S.ip / p, S.n);
    var note = rawFixed !== S.L.answer
      ? S.ip + ' ÷ ' + p + ' = ' + rawFixed + '，末尾的 0 要划掉 → ' + S.L.answer
      : S.ip + ' ÷ ' + p + ' = ' + S.L.answer;
    say('ok', '✅ 借条全部还完了', '借了 ' + S.n + ' 个 10，就要 ÷' + p + '：' + note + '。最后选一下积的正确写法。');
  }

  /* ================= 第 4 步：选最终积 ================= */
  function pickFinal(label, btn) {
    if (S.phase !== 'pick') return;
    if (label === S.L.answer) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      if (DONE.indexOf(S.L.id) < 0) { DONE.push(S.L.id); storeSet(KEY, DONE); }
      renderStars();
      render();
      var p = pow10(S.n);
      say('ok', '🎉 ' + S.L.a + ' × ' + S.L.b + ' = ' + S.L.answer + '！',
        '完整过程：' + S.L.a + '、' + S.L.b + ' 一共借了 ' + S.n + ' 个 10 → ' + S.a.int + ' × ' + S.b.int + ' = ' + S.ip +
        ' → 再 ÷' + p + ' 还回去 = ' + S.L.answer + '。得分 <b>' + '⭐'.repeat(S.stars) + '</b>' +
        (S.hintUsed ? '（用过提示）' : ''));
      return;
    }
    S.errors++;
    loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    Array.prototype.forEach.call(el.pickOpts.children, function (b) {
      if (b.dataset.ok) b.classList.add('right');
    });
    var p2 = pow10(S.n);
    var kind = '❌ 小数点位置不对';
    var why = '正确答案是 <b>' + S.L.answer + '</b>（' + S.ip + ' ÷ ' + p2 + '）。';
    if (label === String(S.ip)) {
      kind = '❌ 借条还没还完';
      why = S.ip + ' 是"借大的积"（两个数都乘过 10 的结果），还要 ÷' + p2 + ' 才是真正的积 → ' + S.L.answer + '。';
    } else if (label === fmt(S.ip / (p2 / 10))) {
      kind = '❌ 还少了';
      why = '借了 ' + S.n + ' 个 10 就要 ÷' + p2 + '；你只还了 ' + (S.n - 1) + ' 个（÷' + (p2 / 10) + '）→ ' + label + '。正确答案是 <b>' + S.L.answer + '</b>。';
    } else if (label === fmt(S.ip / (p2 * 10))) {
      kind = '❌ 还多了';
      why = '借了 ' + S.n + ' 个 10 只要 ÷' + p2 + '；你多除了一次 10（÷' + (p2 * 10) + '）→ ' + label + '。正确答案是 <b>' + S.L.answer + '</b>。';
    }
    say('no', kind, why);
  }

  /* ================= 拖拽（借条） ================= */
  function hotspotAt(x, y, kind) {
    var e = document.elementFromPoint(x, y);
    if (!e || !e.closest) return null;
    return kind === 'borrow' ? e.closest('.fcard') : e.closest('.bucket');
  }
  function clearHot() {
    [].forEach.call(document.querySelectorAll('.fcard.hot, .bucket.hot'), function (n) { n.classList.remove('hot'); });
  }
  function bindDeck(container) {
    container.addEventListener('pointerdown', function (e) {
      var chip = e.target.closest ? e.target.closest('.chip') : null;
      if (!chip) return;
      if (S.drag) return;
      e.preventDefault();
      var r = chip.getBoundingClientRect();
      S.drag = {
        chip: chip, kind: chip.dataset.kind,
        x0: e.clientX, y0: e.clientY, moved: false,
        dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height,
        ghost: null
      };
      try { chip.setPointerCapture(e.pointerId); } catch (err) {}
      chip.addEventListener('pointermove', onDragMove);
      chip.addEventListener('pointerup', onDragEnd);
      chip.addEventListener('pointercancel', onDragEnd);
    });
  }
  function onDragMove(e) {
    var d = S.drag;
    if (!d) return;
    e.preventDefault();
    if (!d.moved && (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0)) > 6) {
      d.moved = true;
      var g = document.createElement('div');
      g.className = 'chip ghost';
      g.textContent = '×10';
      g.style.width = d.w + 'px';
      g.style.height = d.h + 'px';
      g.style.left = d.chip.getBoundingClientRect().left + 'px';
      g.style.top = (d.chip.getBoundingClientRect().top - 12) + 'px';   /* 上移 12px，避免被手指盖住 */
      document.body.appendChild(g);
      d.ghost = g;
      d.chip.style.visibility = 'hidden';
    }
    if (d.ghost) {
      d.ghost.style.left = (e.clientX - d.dx) + 'px';
      d.ghost.style.top = (e.clientY - d.dy - 12) + 'px';
      clearHot();
      var t = hotspotAt(e.clientX, e.clientY, d.kind);
      if (t) t.classList.add('hot');
    }
  }
  function onDragEnd(e) {
    var d = S.drag;
    if (!d) return;
    S.drag = null;
    d.chip.removeEventListener('pointermove', onDragMove);
    d.chip.removeEventListener('pointerup', onDragEnd);
    d.chip.removeEventListener('pointercancel', onDragEnd);
    if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    d.chip.style.visibility = '';
    clearHot();

    if (!d.moved) {
      /* 轻点也当作"借 / 还一张"，方便手指不灵活的时候 */
      if (d.kind === 'borrow') borrowTo(firstNeedyFactor());
      else returnOne();
      return;
    }
    var t = hotspotAt(e.clientX, e.clientY, d.kind);
    if (d.kind === 'borrow') {
      if (!t) { say('tip', '要拖到因数上', '把「×10」借条拖到 0.3 这样的数上面，松手就借 1 个 10。'); return; }
      borrowTo(t.dataset.k);
    } else {
      if (!t) { say('tip', '要拖进「÷10」桶', '把借条拖进中间那个「÷10」框里，才算还掉 1 个 10。'); return; }
      returnOne();
    }
  }
  function firstNeedyFactor() {
    if (S.a.borrowed < S.a.dec) return 'a';
    if (S.b.borrowed < S.b.dec) return 'b';
    return 'a';   // 都借满了：borrowTo 会提示"已经是整数了"
  }
  bindDeck(el.deck);
  bindDeck(el.retChips);

  /* ================= 按钮 ================= */
  el.undoBtn.onclick = function () {
    if (!S.history.length) { say('tip', '没有可撤销的步骤', '还没有动过呢。'); return; }
    var h = S.history.pop();
    S.a = h.a; S.b = h.b; S.phase = h.phase; S.prod = h.prod; S.remaining = h.remaining;
    S.mulOpts = null; S.pickOpts = null;
    S.drag = null;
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
    var last = S.i + 1 >= LEVELS.length;
    loadLevel(last ? 0 : S.i + 1);
    if (last) say('tip', '全部通关 🎉 再来一轮', '六种情况都试过了，速度会越来越快。');
  };
  el.lvchips.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lvchip') : null;
    if (!b) return;
    var idx = Number(b.dataset.idx);
    if (!isUnlocked(idx)) {
      say('tip', '这一关还没解锁', '先通过第 ' + idx + ' 关，它就会打开。');
      return;
    }
    loadLevel(idx);
  });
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
    storeSet(KEY, DONE);
    loadLevel(0);
    say('tip', '进度已清除', '从第 1 关重新开始。');
  };

  /* ================= 数据自检 ================= */
  function validate(levels) {
    var errs = [];
    levels.forEach(function (L) {
      var da = (String(L.a).split('.')[1] || '').length;
      var db = (String(L.b).split('.')[1] || '').length;
      if (da !== L.da) errs.push(L.id + ' da 与小数位不符（' + L.da + ' vs ' + da + '）');
      if (db !== L.db) errs.push(L.id + ' db 与小数位不符（' + L.db + ' vs ' + db + '）');
      var ia = Math.round(Number(L.a) * pow10(da));
      var ib = Math.round(Number(L.b) * pow10(db));
      if (ia !== L.ia) errs.push(L.id + ' ia 不符（' + L.ia + ' vs ' + ia + '）');
      if (ib !== L.ib) errs.push(L.id + ' ib 不符（' + L.ib + ' vs ' + ib + '）');
      if (L.ia * L.ib !== L.ip) errs.push(L.id + ' ip 不等于 ia×ib（' + L.ip + ' vs ' + (L.ia * L.ib) + '）');
      var n = L.da + L.db;
      var ans = fmt(L.ip / pow10(n));
      if (ans !== L.answer) errs.push(L.id + ' answer 不符（' + L.answer + ' vs ' + ans + '）');
    });
    if (errs.length && window.console) console.warn('[A1 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS);
  var start = 0;
  for (var s = 0; s < LEVELS.length; s++) {
    if (DONE.indexOf(LEVELS[s].id) < 0) { start = s; break; }
  }
  loadLevel(start);

  try {
    fetch('../../levels/A1.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels);
        if (!errs.length) { LEVELS = d.levels; loadLevel(Math.min(S.i, LEVELS.length - 1)); }
      }
    }).catch(function () {});
  } catch (e) {}

  /* 供自动化验收的调试接口（不影响孩子使用） */
  window.A1 = {
    get levels() { return LEVELS; },
    get state() { return S; },
    validate: function () { return validate(LEVELS); },
    loadLevel: loadLevel,
    borrowTo: borrowTo,
    returnOne: returnOne
  };
})();
