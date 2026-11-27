/* =========================================================
   A2 除号搬家 · 逻辑
   四步：① 看（搬几位）② 搬（拖把手，两个数一起移）③ 算（选商）④ 验（商比被除数大/小）
   三屏：P0 开始页 / P1 主屏 / P2 结算
   设计文档：docs/games/A2-decimal-divide.md
   ========================================================= */
(function () {
  'use strict';

  /* ================= 兜底题库（必须与 levels/A2.json 一致） ================= */
  var FALLBACK = {
    version: 1, game: 'A2', title: '除号搬家',
    rule: '除数是小数：被除数和除数同时向右移同样多位，商不变；搬完就变成整数除法。',
    levels: [
      { id: 'A2-1', story: { item: '铅笔', deal: '3 支，一共 12.6 元', ask: '每支多少钱？' },
        a: '12.6', b: '3', k: 0, movedA: '12.6', movedB: '3', q: '4.2', bigger: false,
        training: '除数是整数：商的小数点要和被除数对齐',
        hint: '除数是整数，不用搬家；直接算 12.6 ÷ 3，商的小数点和被除数对齐。',
        wrongs: [['42', '小数点丢了：商的小数点要和被除数对齐'], ['0.42', '小数点退多了：4.2 才对'], ['4.02', '小数点位置错，应该是 4.2']] },

      { id: 'A2-2', story: { item: '泡泡糖', deal: '一颗 0.5 元，小朋友付了 2.5 元', ask: '能买几颗？' },
        a: '2.5', b: '0.5', k: 1, movedA: '25', movedB: '5', q: '5', bigger: true,
        training: '两个数一起搬 1 位',
        hint: '0.5 有一位小数，两个数一起往右搬 1 位：25 ÷ 5。',
        wrongs: [['0.5', '只把除数搬了（变成 2.5 ÷ 5）。两个数要一起搬'], ['50', '被除数多搬了一位（250 ÷ 5），搬的位数要一样'], ['2.5', '把 0.5 当成 1 了']] },

      { id: 'A2-3', story: { item: '果冻', deal: '一盒 0.25 元，阿姨有 6 元', ask: '能买几盒？' },
        a: '6', b: '0.25', k: 2, movedA: '600', movedB: '25', q: '24', bigger: true,
        training: '被除数位数不够，要补 0',
        hint: '0.25 要搬 2 位；6 是整数，要补两个 0 变成 600 → 600 ÷ 25。',
        wrongs: [['0.24', '只把除数搬了（6 ÷ 25）。两个数要一起搬'], ['240', '被除数多搬了一位（6000 ÷ 25），搬的位数要一样'], ['2.4', '搬完补 0 位数不对：6 要变成 600']] },

      { id: 'A2-4', story: { item: '橙汁', deal: '3 瓶，一共 1.8 元', ask: '一瓶多少钱？' },
        a: '1.8', b: '3', k: 0, movedA: '1.8', movedB: '3', q: '0.6', bigger: false,
        training: '商比 1 小：整数部分写 0',
        hint: '除数是整数，不用搬。商的整数部分不够 1，要写 0，小数点对齐。',
        wrongs: [['6', '小数点丢了：商的小数点要和被除数对齐'], ['0.06', '小数点退多了：0.6 才对'], ['0.18', '算错了：1.8 ÷ 3 = 0.6']] },

      { id: 'A2-5', story: { item: '橡皮', deal: '一块 0.05 元，同学有 1.5 元', ask: '能买几块？' },
        a: '1.5', b: '0.05', k: 2, movedA: '150', movedB: '5', q: '30', bigger: true,
        training: '搬 2 位 + 被除数补 0',
        hint: '0.05 要搬 2 位；1.5 只有一位小数，补一个 0 变成 150 → 150 ÷ 5。',
        wrongs: [['3', '只搬了一位（15 ÷ 5），0.05 要搬 2 位'], ['300', '被除数多搬了一位（1500 ÷ 5）'], ['0.3', '小数点位置错：150 ÷ 5 = 30']] }
    ]
  };
  var LEVELS = FALLBACK.levels;
  var NAMES = ['铅笔', '泡泡糖', '果冻', '橙汁', '橡皮'];
  var ICONS = ['✏️', '🍬', '🍮', '🧃', '🧽'];

  /* ================= 存储 ================= */
  var K_DONE = 'a2.done', K_STARS = 'a2.stars';
  function sget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DONE = sget(K_DONE, []); if (!(DONE instanceof Array)) DONE = [];
  var STARS = sget(K_STARS, {}); if (!STARS || typeof STARS !== 'object') STARS = {};

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var el = {
    p0: $('p0'), p1: $('p1'), p2: $('p2'),
    npcLine: $('npcLine'), btnStart: $('btnStart'), lvgrid: $('lvgrid'), btnClear: $('btnClear'), ver: $('ver'),
    btnBack: $('btnBack'), lvPill: $('lvPill'), trPill: $('trPill'), stars: $('stars'),
    receipt: $('receipt'), stepbar: $('stepbar'), expr: $('expr'),
    pCheck: $('pCheck'), bTxt: $('bTxt'), checkOpts: $('checkOpts'),
    pMove: $('pMove'), numA: $('numA'), numB: $('numB'), track: $('track'), knob: $('knob'), moveStatus: $('moveStatus'),
    pCalc: $('pCalc'), calcQ: $('calcQ'), calcOpts: $('calcOpts'),
    pVerify: $('pVerify'), aTxt: $('aTxt'), verOpts: $('verOpts'),
    feedback: $('feedback'), btnUndo: $('btnUndo'), btnReset: $('btnReset'), btnHint: $('btnHint'), btnNext: $('btnNext'),
    p2cnt: $('p2cnt'), slipList: $('slipList'), p2total: $('p2total'), btnAgain: $('btnAgain'), btnHome: $('btnHome')
  };

  /* ================= 状态 ================= */
  var S = {
    i: 0, L: null,
    phase: 'check',        // check | move | calc | verify | done
    steps: 0,              // 搬家杠当前搬了几位（拖动中实时变化）
    stars: 3, hintUsed: false, errors: 0,
    hist: [], drag: null, clearArm: false
  };
  var PHASES = ['check', 'move', 'calc', 'verify'];

  /* ================= 小工具 ================= */
  function dec(s) { var p = String(s).split('.'); return p.length > 1 ? p[1].length : 0; }
  function pow10(k) { return Math.pow(10, k); }
  function movedText(orig, steps) {
    var v = Number((Number(orig) * pow10(steps)).toFixed(6));
    return String(v);
  }
  function extraZeros(orig, steps) {
    var d = dec(orig);
    return Math.max(0, steps - d);
  }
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
  function isUnlocked(idx) { return idx === 0 || DONE.indexOf(LEVELS[idx - 1].id) >= 0; }

  /* ================= 屏幕切换 ================= */
  function show(id) {
    [el.p0, el.p1, el.p2].forEach(function (s) { s.classList.toggle('on', s.id === id); });
    window.scrollTo(0, 0);
  }

  /* ================= P0 渲染 ================= */
  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) if (DONE.indexOf(LEVELS[i].id) < 0) return i;
    return 0;
  }
  function renderP0() {
    var done = DONE.length, all = done >= LEVELS.length;
    var state = all ? 'cleared' : (done > 0 ? 'ongoing' : 'fresh');
    el.p0.dataset.state = state;
    var next = firstUnfinished();
    el.btnStart.innerHTML = all ? '↺ 再来一轮' : (done > 0 ? '▶ 继续第 ' + (next + 1) + ' 关' : '▶ 开始上班');
    el.npcLine.innerHTML = all
      ? '今天的单都结完了，厉害！<br><b>再来一轮练速度？</b>'
      : (done > 0
        ? '上次做到第 ' + (next + 1) + ' 张。<br><b>两个数要一起搬，搬得一样多。</b>'
        : '今天你当收银员。<br><b>两个数要一起搬，搬得一样多。</b>');

    el.lvgrid.innerHTML = '';
    LEVELS.forEach(function (L, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lvcard' + (DONE.indexOf(L.id) >= 0 ? ' done' : '') + (isUnlocked(idx) ? '' : ' lock');
      b.dataset.i = String(idx);
      b.innerHTML = '<span class="no">' + (idx + 1) + '</span>' +
        '<span class="ico">' + (DONE.indexOf(L.id) >= 0 ? '✅' : (isUnlocked(idx) ? ICONS[idx] : '🔒')) + '</span>' +
        '<span class="nm">' + NAMES[idx] + '</span>';
      b.onclick = function () {
        if (!isUnlocked(idx)) { say('tip', '这一关还没解锁', '先通过第 ' + idx + ' 关。'); return; }
        startLevel(idx);
      };
      el.lvgrid.appendChild(b);
    });
    el.ver.textContent = (window.GRADES && window.GRADES.appVersion) || 'v0.4.0';
  }

  /* ================= 关卡 ================= */
  function startLevel(idx) {
    S.i = Math.max(0, Math.min(idx, LEVELS.length - 1));
    S.L = LEVELS[S.i];
    S.phase = 'check';
    S.steps = 0;
    S.stars = 3;
    S.errors = 0;
    S.hintUsed = false;
    S.hist = [];
    S.drag = null;
    clearSay();
    show('p1');
    render();
    say('tip', '第 ' + (S.i + 1) + ' 关 · 先看除数', '除数 ' + S.L.b + ' 有几位小数？要搬几位？');
  }
  function snapshot() {
    return { phase: S.phase, steps: S.steps };
  }
  function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 30) S.hist.shift(); }

  function render() {
    var L = S.L;
    if (!L) return;
    /* 顶栏 */
    el.lvPill.textContent = '第 ' + (S.i + 1) + ' / ' + LEVELS.length + ' 关';
    el.trPill.textContent = L.training;
    renderStars();
    /* 小票 */
    el.receipt.innerHTML =
      '<div class="row"><span>' + (ICONS[S.i] || '🧾') + ' <b>' + L.story.item + '</b></span><span>' + L.story.deal + '</span></div>' +
      '<div class="ask">→ ' + L.story.ask + '</div>';
    /* 步骤条 */
    var cur = PHASES.indexOf(S.phase);
    [].forEach.call(el.stepbar.querySelectorAll('.sd'), function (d) {
      var i = PHASES.indexOf(d.dataset.s);
      d.classList.toggle('done', S.phase === 'done' || i < cur);
      d.classList.toggle('on', i === cur);
    });
    /* 式子 / 面板 */
    el.expr.textContent = L.a + ' ÷ ' + L.b + ' = ' + (S.phase === 'done' ? L.q : '?');
    el.pCheck.hidden = S.phase !== 'check';
    el.pMove.hidden = S.phase !== 'move';
    el.pCalc.hidden = S.phase !== 'calc';
    el.pVerify.hidden = S.phase !== 'verify';
    if (S.phase === 'done') { el.pCheck.hidden = true; el.pMove.hidden = true; el.pCalc.hidden = true; el.pVerify.hidden = true; }

    /* ① 看 */
    el.bTxt.textContent = L.b;
    if (S.phase === 'check') {
      el.checkOpts.innerHTML = '';
      [0, 1, 2].forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = n + ' 位';
        b.dataset.v = String(n);
        b.onclick = function () { ansCheck(n, b); };
        el.checkOpts.appendChild(b);
      });
    }
    /* ② 搬 */
    if (S.phase === 'move') {
      el.numA.textContent = L.a;
      el.numB.textContent = L.b;
      layoutTrack();
      setKnobPos(0, false);
    }
    /* ③ 算 */
    if (S.phase === 'calc') {
      el.calcQ.textContent = L.movedA + ' ÷ ' + L.movedB + ' = ?';
      el.calcOpts.innerHTML = '';
      buildCalcOptions().forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = v;
        b.dataset.v = v;
        if (v === L.q) b.dataset.ok = '1';
        b.onclick = function () { ansCalc(v, b); };
        el.calcOpts.appendChild(b);
      });
    }
    /* ④ 验 */
    if (S.phase === 'verify') {
      el.aTxt.textContent = L.a;
      [].forEach.call(el.verOpts.querySelectorAll('.opt'), function (b) {
        b.classList.remove('right', 'wrong', 'dim');
        b.onclick = function () { ansVerify(b.dataset.v, b); };
      });
    }
    el.btnNext.hidden = S.phase !== 'done';
    el.btnNext.textContent = (S.i + 1 < LEVELS.length) ? '下一关 →' : '看成绩 →';
  }

  /* ================= 选项生成 ================= */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildCalcOptions() {
    var out = [S.L.q];
    S.L.wrongs.forEach(function (w) { if (out.indexOf(String(w[0])) < 0 && out.length < 4) out.push(String(w[0])); });
    return shuffle(out).slice(0, 4);
  }

  /* ================= ① 看 ================= */
  function ansCheck(n, btn) {
    if (S.phase !== 'check') return;
    var ok = (n === S.L.k);
    if (ok) {
      btn.classList.add('right');
      pushHist();
      el.checkOpts.querySelectorAll('.opt').forEach(function (b) { if (b !== btn) b.classList.add('dim'); });
      say('ok', '✅ 除数 ' + S.L.b + ' 有 ' + S.L.k + ' 位小数，要搬 ' + S.L.k + ' 位',
        S.L.k === 0 ? '除数是整数，不用搬家 —— 直接算，注意商的小数点。' : '两个数都要搬 ' + S.L.k + ' 位，位数不够就补 0。');
      setTimeout(function () {
        if (S.L.k === 0) { S.phase = 'calc'; render(); say('tip', '不用搬家，直接算', ''); }
        else { S.phase = 'move'; render(); say('tip', '② 一起搬', '按住中间的把手，往右拖 ' + S.L.k + ' 格。'); }
      }, 700);
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    say('no', '❌ 数错了小数位', S.L.b + ' 有 ' + S.L.k + ' 位小数，要搬 ' + S.L.k + ' 位。');
  }

  /* ================= ② 搬（拖把手） ================= */
  var TRACK_PAD = 44, TRACK_MAX = 3;
  function trackGeom() {
    var w = el.track.clientWidth;
    var left = TRACK_PAD / 2, right = w - TRACK_PAD / 2;
    return { left: left, right: right, step: (right - left) / TRACK_MAX };
  }
  function layoutTrack() {
    var g = trackGeom();
    el.track.querySelectorAll('.tick').forEach(function (t) {
      var i = Number(t.dataset.i);
      t.style.left = (g.left + g.step * i) + 'px';
    });
  }
  function setKnobPos(steps, live) {
    var g = trackGeom();
    el.knob.style.left = (g.left + g.step * steps) + 'px';
    if (live) {
      el.numA.textContent = movedText(S.L.a, steps);
      el.numB.textContent = movedText(S.L.b, steps);
      var z = extraZeros(S.L.a, steps);
      el.moveStatus.textContent = '已搬 ' + steps + ' 位' + (z > 0 ? '（被除数补了 ' + z + ' 个 0）' : '');
    }
  }
  function stepFromX(x) {
    var r = el.track.getBoundingClientRect(), g = trackGeom();
    var local = x - r.left - g.left;
    var raw = local / g.step;
    return Math.max(0, Math.min(TRACK_MAX, Math.round(raw)));
  }
  el.knob.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'move') return;
    e.preventDefault();
    S.drag = { x0: e.clientX, base: S.steps, id: e.pointerId };
    el.knob.classList.add('drag');
    try { el.knob.setPointerCapture(e.pointerId); } catch (err) {}
    el.knob.addEventListener('pointermove', onKnobMove);
    el.knob.addEventListener('pointerup', onKnobUp);
    el.knob.addEventListener('pointercancel', onKnobUp);
  });
  function onKnobMove(e) {
    if (!S.drag) return;
    e.preventDefault();
    var st = stepFromX(e.clientX);
    if (st !== S.steps) { S.steps = st; setKnobPos(st, true); }
  }
  function onKnobUp(e) {
    if (!S.drag) return;
    S.drag = null;
    el.knob.classList.remove('drag');
    el.knob.removeEventListener('pointermove', onKnobMove);
    el.knob.removeEventListener('pointerup', onKnobUp);
    el.knob.removeEventListener('pointercancel', onKnobUp);
    var st = S.steps;
    if (st === S.L.k) {
      pushHist();
      el.numA.textContent = S.L.movedA;
      el.numB.textContent = S.L.movedB;
      say('ok', '✅ 两个数一起搬了 ' + S.L.k + ' 位：' + S.L.a + ' → ' + S.L.movedA + '，' + S.L.b + ' → ' + S.L.movedB,
        '商不变！接下来算整数除法。');
      setTimeout(function () { S.phase = 'calc'; render(); }, 800);
      return;
    }
    if (st < S.L.k) {
      say('tip', '还差 ' + (S.L.k - st) + ' 位', '搬家杠再往右拖一点 —— 两个数要搬一样多。');
    } else {
      say('tip', '搬多了', '除数会被搬成更大的数，商就变了。把手拉回原处再来一次。');
    }
    S.steps = 0;
    setKnobPos(0, true);
  }

  /* ================= ③ 算 ================= */
  function ansCalc(v, btn) {
    if (S.phase !== 'calc') return;
    if (v === S.L.q) {
      btn.classList.add('right');
      pushHist();
      S.phase = 'verify';
      render();
      say('ok', '✅ ' + S.L.movedA + ' ÷ ' + S.L.movedB + ' = ' + S.L.q, '最后检查一下：商比被除数大还是小？');
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    var why = '';
    S.L.wrongs.forEach(function (w) { if (String(w[0]) === v) why = w[1]; });
    el.calcOpts.querySelectorAll('.opt').forEach(function (b) { if (b.dataset.ok) b.classList.add('right'); });
    say('no', '❌ 商不对', why + (why ? '。' : '') + '正确答案是 <b>' + S.L.q + '</b>。');
  }

  /* ================= ④ 验 ================= */
  function ansVerify(v, btn) {
    if (S.phase !== 'verify') return;
    var want = S.L.bigger ? 'big' : 'small';
    if (v === want) {
      btn.classList.add('right');
      S.phase = 'done';
      S.stars = S.hintUsed ? 1 : (S.errors > 0 ? 2 : 3);
      if (DONE.indexOf(S.L.id) < 0) DONE.push(S.L.id);
      STARS[S.L.id] = Math.max(STARS[S.L.id] || 0, S.stars);
      sset(K_DONE, DONE); sset(K_STARS, STARS);
      render();
      var chain = S.L.k > 0
        ? S.L.a + ' ÷ ' + S.L.b + ' → 一起搬 ' + S.L.k + ' 位 → ' + S.L.movedA + ' ÷ ' + S.L.movedB + ' = ' + S.L.q
        : S.L.a + ' ÷ ' + S.L.b + ' = ' + S.L.q + '（除数是整数，商的小数点对齐）';
      say('ok', '🎉 ' + S.L.a + ' ÷ ' + S.L.b + ' = ' + S.L.q + '！',
        chain + '。得分 <b>' + '⭐'.repeat(S.stars) + '</b>' + (S.hintUsed ? '（用过提示）' : ''));
      return;
    }
    S.errors++; loseStar(2);
    btn.classList.add('wrong');
    setTimeout(function () { btn.classList.remove('wrong'); }, 420);
    say('no', '❌ 大小反了', S.L.b + (S.L.bigger
      ? ' 比 1 小，除以比 1 小的数，商反而<b>变大</b>（' + S.L.q + ' > ' + S.L.a + '）。'
      : ' 比 1 大，商比被除数<b>小</b>（' + S.L.q + ' < ' + S.L.a + '）。'));
  }

  /* ================= 按钮 ================= */
  el.btnStart.onclick = function () {
    var all = DONE.length >= LEVELS.length;
    startLevel(all ? 0 : firstUnfinished());
  };
  el.btnBack.onclick = function () { renderP0(); show('p0'); clearSay(); };
  el.btnUndo.onclick = function () {
    if (!S.hist.length) { say('tip', '没有可撤销的步骤', '还没有动过呢。'); return; }
    var h = S.hist.pop();
    S.phase = h.phase; S.steps = 0;
    if (S.phase === 'done') S.phase = 'verify';
    render();
    say('tip', '已撤销一步', '回到上一步再想一想。');
  };
  el.btnReset.onclick = function () { startLevel(S.i); say('tip', '已重来本关', '星级也回到三颗星，加油！'); };
  el.btnHint.onclick = function () {
    S.hintUsed = true; S.stars = 1; renderStars();
    say('tip', '💡 提示（用过提示后本关最多 1 星）', S.L.hint);
  };
  el.btnNext.onclick = function () {
    if (S.i + 1 < LEVELS.length) { startLevel(S.i + 1); return; }
    renderP2();
    show('p2');
  };
  el.btnClear.onclick = function () {
    if (!S.clearArm) {
      S.clearArm = true; el.btnClear.textContent = '再点一次确认清除';
      say('tip', '确定要清除进度吗？', '再点一次「再点一次确认清除」。');
      setTimeout(function () { if (S.clearArm) { S.clearArm = false; el.btnClear.textContent = '清除进度'; } }, 4000);
      return;
    }
    S.clearArm = false; el.btnClear.textContent = '清除进度';
    DONE = []; STARS = {}; sset(K_DONE, []); sset(K_STARS, {});
    renderP0(); clearSay();
    say('tip', '进度已清除', '从第 1 张小票重新开始。');
  };
  el.btnAgain.onclick = function () { startLevel(0); };
  el.btnHome.onclick = function () { renderP0(); show('p0'); clearSay(); };

  /* ================= P2 结算 ================= */
  function renderP2() {
    var total = 0;
    el.slipList.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var st = STARS[L.id] || 0;
      total += st;
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<span class="nm">' + (i + 1) + ' ' + NAMES[i] + '</span>' +
        '<span>' + L.a + ' ÷ ' + L.b + '</span>' +
        '<span class="ans">= ' + L.q + '</span>' +
        '<span class="st">' + (st ? '⭐'.repeat(st) : '—') + '</span>';
      el.slipList.appendChild(line);
    });
    el.p2cnt.textContent = DONE.length + ' / ' + LEVELS.length;
    el.p2total.textContent = '共 ' + total + ' ⭐' + (DONE.length >= LEVELS.length ? '　🏆 优秀收银员' : '');
  }

  /* ================= 数据自检 ================= */
  function validate(levels) {
    var errs = [];
    levels.forEach(function (L) {
      var db = dec(L.b), da = dec(L.a);
      if (db !== L.k) errs.push(L.id + ' k(' + L.k + ') ≠ 除数小数位(' + db + ')');
      var mvA = Number((Number(L.a) * pow10(L.k)).toFixed(6));
      var mvB = Number((Number(L.b) * pow10(L.k)).toFixed(6));
      if (Number(L.movedA) !== mvA) errs.push(L.id + ' movedA ' + L.movedA + ' ≠ ' + mvA);
      if (Number(L.movedB) !== mvB) errs.push(L.id + ' movedB ' + L.movedB + ' ≠ ' + mvB);
      if (!Number.isInteger(mvB)) errs.push(L.id + ' movedB 不是整数');
      var q = mvA / mvB;
      if (Math.abs(Number(L.q) - q) > 1e-9) errs.push(L.id + ' q ' + L.q + ' ≠ ' + q);
      if (L.k > 0 && !Number.isInteger(q)) errs.push(L.id + ' k>0 时商应为整数');
      var shouldBig = Number(L.q) > Number(L.a);
      if (L.bigger !== shouldBig) errs.push(L.id + ' bigger 应为 ' + shouldBig);
      if (!L.wrongs || L.wrongs.length !== 3) errs.push(L.id + ' wrongs 应为 3 条');
      else {
        var vals = L.wrongs.map(function (w) { return String(w[0]); });
        if (vals.indexOf(String(L.q)) >= 0) errs.push(L.id + ' wrongs 含正确答案');
        if (new Set(vals).size !== 3) errs.push(L.id + ' wrongs 有重复');
      }
      if (typeof da !== 'number') errs.push(L.id + ' 被除数写法异常');
    });
    if (errs.length && window.console) console.warn('[A2 数据自检]', errs);
    return errs;
  }

  /* ================= 启动 ================= */
  validate(LEVELS);
  renderP0();
  show('p0');
  window.addEventListener('resize', function () {
    if (S.phase === 'move' && S.L) { layoutTrack(); setKnobPos(S.steps, false); }
  });

  try {
    fetch('../../levels/A2.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.levels && d.levels.length) {
        var errs = validate(d.levels);
        if (!errs.length) { LEVELS = d.levels; renderP0(); }
      }
    }).catch(function () {});
  } catch (e) {}

  window.A2 = {
    get levels() { return LEVELS; },
    get state() { return S; },
    validate: function () { return validate(LEVELS); },
    startLevel: startLevel,
    renderP0: renderP0,
    DONE: function () { return DONE.slice(); },
    STARS: function () { return Object.assign({}, STARS); }
  };
})();
