/* =========================================================
   小学数学游戏 · 入口页（Hub）逻辑
   数据源：data/grades.js（window.GRADES）
   进度：读各游戏自己的 localStorage 键（例如 a1.done）
   ========================================================= */
(function () {
  'use strict';

  var G = window.GRADES;
  if (!G || !G.grades) {
    document.getElementById('listLayer').innerHTML =
      '<div class="planbox"><h3>数据没读到</h3><p>请确认 <code>data/grades.js</code> 与 index.html 在同一目录下。</p></div>';
    return;
  }

  var KEY_GRADE = 'ems.grade';
  var el = {
    gradebar: document.getElementById('gradebar'),
    gradeNote: document.getElementById('gradeNote'),
    listLayer: document.getElementById('listLayer'),
    progressText: document.getElementById('progressText'),
    continueBtn: document.getElementById('continueBtn'),
    infoBtn: document.getElementById('infoBtn'),
    overlay: document.getElementById('overlay'),
    sheet: document.getElementById('sheet'),
    ver: document.getElementById('ver')
  };

  function storeGet(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }

  var S = {
    grade: Number(storeGet(KEY_GRADE, G.defaultGrade)) || G.defaultGrade,
    openCode: null
  };
  if (el.ver) el.ver.textContent = G.appVersion || '';

  function gradeById(id) {
    for (var i = 0; i < G.grades.length; i++) if (G.grades[i].id === id) return G.grades[i];
    return G.grades[0];
  }
  /* 一个年级里所有游戏（按学期顺序） */
  function allGames(g) {
    var out = [];
    (g.terms || []).forEach(function (t) {
      (t.games || []).forEach(function (gm) { out.push(gm); });
    });
    return out;
  }
  /* 进度：done 键里已有几关 */
  function doneCount(gm) {
    if (!gm.progress) return 0;
    var v = storeGet(gm.progress, []);
    return v instanceof Array ? v.length : 0;
  }
  function isComplete(gm) {
    return gm.status === 'ready' && gm.levels > 0 && doneCount(gm) >= gm.levels;
  }
  function badgeOf(gm) {
    if (gm.status === 'ready') {
      if (gm.levels > 0) return isComplete(gm) ? '✅ 已通关' : ('⏳ ' + doneCount(gm) + '/' + gm.levels + ' 关');
      return '✅ 可玩';
    }
    if (gm.status === 'designed') return '📝 剧本已定';
    if (gm.status === 'wip') return '🚧 制作中';
    return '⏳ 计划中';
  }

  /* ---------------- 渲染 ---------------- */
  function renderGradeBar() {
    el.gradebar.innerHTML = '';
    G.grades.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gtab' + (g.id === S.grade ? ' on' : '') + (g.status === 'planned' ? ' soon' : '');
      b.dataset.gid = String(g.id);
      b.innerHTML = '<span>' + g.short + '</span><span class="gsub">' +
        (g.status === 'active' ? '年' : '🔜') + '</span>';
      b.title = g.name;
      b.onclick = function () {
        S.grade = g.id;
        storeSet(KEY_GRADE, g.id);
        render();
        window.scrollTo(0, 0);
      };
      el.gradebar.appendChild(b);
    });
  }

  function cardOf(gm) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gcard';
    b.dataset.status = gm.status;
    b.dataset.code = gm.code;
    b.innerHTML =
      '<span class="top"><span class="ico">' + (gm.icon || '🎮') + '</span>' +
      '<span class="name">' + gm.name + '</span>' +
      '<span class="star">' + (gm.star || '') + '</span></span>' +
      '<span class="topic">' + gm.code + ' · ' + (gm.topic || '') + '</span>' +
      '<span class="badge ' + gm.status + '">' + badgeOf(gm) + '</span>';
    b.onclick = function () { openGame(gm); };
    return b;
  }

  function renderList() {
    var g = gradeById(S.grade);
    el.gradeNote.textContent = g.note || '';
    el.listLayer.innerHTML = '';

    if (g.status === 'planned') {
      var box = document.createElement('div');
      box.className = 'planbox';
      box.innerHTML = '<h3>' + g.name + ' · 内容规划中</h3>' +
        '<p>' + (g.note || '') + '</p>' +
        ((g.plan && g.plan.length) ? '<ul>' + g.plan.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' : '') +
        '<p style="margin:12px 0 0;font-size:12.5px;color:#8b97b6">想先做哪个？可以到 GitHub 提个建议，或者直接告诉我。</p>';
      el.listLayer.appendChild(box);
    } else {
      (g.terms || []).forEach(function (t) {
        var sec = document.createElement('section');
        sec.className = 'term';
        var games = t.games || [];
        sec.innerHTML = '<div class="termhd"><h2>' + t.name + '</h2><span class="cnt">' +
          games.length + ' 个</span></div>';
        var grid = document.createElement('div');
        grid.className = 'grid';
        games.forEach(function (gm) { grid.appendChild(cardOf(gm)); });
        sec.appendChild(grid);
        el.listLayer.appendChild(sec);
      });
    }
  }

  function renderProgress() {
    var g = gradeById(S.grade);
    var games = allGames(g).filter(function (gm) { return gm.code !== 'SUITE'; });
    var done = games.filter(isComplete).length;
    el.progressText.innerHTML = g.name + '已通关 <b>' + done + '</b> / ' + games.length;
    var next = firstUnfinished(g);
    el.continueBtn.disabled = !next;
    el.continueBtn.textContent = next ? ('▶ 继续「' + next.name + '」') : '✅ 这个年级都通关了';
    el.continueBtn.onclick = function () { if (next) openGame(next); };
  }

  function firstUnfinished(g) {
    var games = allGames(g);
    for (var i = 0; i < games.length; i++) {
      var gm = games[i];
      if (gm.status === 'ready' && gm.levels > 0 && !isComplete(gm)) return gm;
    }
    for (var j = 0; j < games.length; j++) if (games[j].status === 'ready') return games[j];
    return null;
  }

  function render() {
    renderGradeBar();
    renderList();
    renderProgress();
  }

  /* ---------------- 打开游戏 / 说明 ---------------- */
  function openGame(gm) {
    if (gm.status === 'ready' && gm.play) {
      /* 带上 ?from=hub，游戏页就会显示「← 游戏列表」 */
      var sep = gm.play.indexOf('?') >= 0 ? '&' : '?';
      location.href = gm.play + sep + 'from=hub';
      return;
    }
    var lines = [];
    lines.push('<h3>' + (gm.icon || '🎮') + ' ' + gm.name + '</h3>');
    lines.push('<div class="sub">' + gm.code + ' · ' + (gm.topic || '') + ' · ' + (gm.star || '') + ' · ' + badgeOf(gm) + '</div>');
    if (gm.pitch) lines.push('<p><b>玩法设想：</b>' + gm.pitch + '</p>');
    if (gm.status === 'designed') {
      lines.push('<p><b>现在到哪一步了：</b>剧本与关卡脚本已经写好（店长台词、5 关剧情、四步操作、失败对白），' +
        '只等确认后开始画设计图和写代码。</p>');
    } else if (gm.status === 'wip') {
      lines.push('<p><b>现在到哪一步了：</b>正在开发，很快就能玩。</p>');
    } else {
      lines.push('<p><b>现在到哪一步了：</b>还在计划里。想先做它的话，跟我说一声就行。</p>');
    }
    lines.push('<div class="row"><button class="btn primary" id="sheetOk" type="button">知道了</button></div>');
    el.sheet.innerHTML = lines.join('');
    el.overlay.hidden = false;
    $('#sheetOk').onclick = closeSheet;
    el.overlay.onclick = function (e) { if (e.target === el.overlay) closeSheet(); };
  }
  function openInfo() {
    el.sheet.innerHTML =
      '<h3>ⓘ 怎么玩</h3>' +
      '<p><b>选年级 → 点游戏卡 → 直接开玩。</b>每个游戏都是独立的小页面，退出后回到这里换别的。</p>' +
      '<p><b>进度：</b>保存在这台设备上（不清浏览器数据就不会丢），卡片上会显示"已通关 x/y 关"。</p>' +
      '<p><b>隐私：</b>不联网、不注册、不收集任何数据、没有广告。可以断网玩（把整个文件夹拷到手机上也行）。</p>' +
      '<p><b>给家长：</b>每天 10 分钟就够；答错时先别急着说答案，问一句"它是怎么变的？"</p>' +
      '<div class="row"><button class="btn primary" id="sheetOk" type="button">开始吧</button></div>';
    el.overlay.hidden = false;
    $('#sheetOk').onclick = closeSheet;
    el.overlay.onclick = function (e) { if (e.target === el.overlay) closeSheet(); };
  }
  function closeSheet() { el.overlay.hidden = true; }

  /* Esc 关闭浮层 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el.overlay.hidden) closeSheet();
  });

  el.infoBtn.onclick = openInfo;

  /* 支持 index.html?grade=5 直接指定年级 */
  (function () {
    var m = location.search.match(/[?&]grade=(\d)/);
    if (m) {
      var id = Number(m[1]);
      for (var i = 0; i < G.grades.length; i++) if (G.grades[i].id === id) { S.grade = id; storeSet(KEY_GRADE, id); }
    }
  })();

  render();

  /* 调试接口（自动化验收用，不影响孩子） */
  window.HUB = {
    get state() { return S; },
    get grades() { return G.grades; },
    games: function (id) { return allGames(gradeById(id || S.grade)); },
    doneCount: doneCount,
    isComplete: isComplete,
    openGame: openGame,
    render: render
  };
})();
