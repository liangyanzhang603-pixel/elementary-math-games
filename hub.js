/* =========================================================
   小学数学游戏 · 入口页（Hub）逻辑
   数据源：data/grades.js（window.GRADES）
   进度：读各游戏自己的键（例如 a1.done），经 data/profiles.js 的 MM 自动按档案隔离
   币：MM.coinsOf() —— 币 = 已通关关卡数（1 关 1 币，AX-22）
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
  var MM = window.MM || null;
  var el = {
    gradebar: document.getElementById('gradebar'),
    gradeNote: document.getElementById('gradeNote'),
    listLayer: document.getElementById('listLayer'),
    progressText: document.getElementById('progressText'),
    continueBtn: document.getElementById('continueBtn'),
    infoBtn: document.getElementById('infoBtn'),
    overlay: document.getElementById('overlay'),
    sheet: document.getElementById('sheet'),
    ver: document.getElementById('ver'),
    whoBtn: document.getElementById('whoBtn'), whoName: document.getElementById('whoName'), whoAv: document.getElementById('whoAv'),
    gradePill: document.getElementById('gradePill'), coinChip: document.getElementById('coinChip'),
    switchBtn: document.getElementById('switchBtn'), profileBar: document.getElementById('profileBar')
  };

  function storeGet(k, d) {
    try { if (MM) return MM.get(k, d); var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function storeSet(k, v) { try { if (MM) return MM.set(k, v); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }

  var S = {
    role: 'kid',   /* kid | admin（不持久化：刷新后回到普通档案） */
    grade: (MM ? MM.grade() : Number(storeGet(KEY_GRADE, G.defaultGrade))) || G.defaultGrade,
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
        if (MM) MM.setGrade(g.id);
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
    /* 只统计「有关卡的正式游戏」：综合练习里那 4 个小游戏没有关卡进度，不计入分母 */
    var games = allGames(g).filter(function (gm) { return gm.levels > 0; });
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


  /* ---------------- 身份与权限（AX-21 v0.9.2） ----------------
     角色有两种：普通档案（孩子）/ 超级管理者。
     · 普通档案之间切换：不用密码
     · 切到超级管理者：必须输密码（第一次进时设置）
     · 超级管理者不跨刷新保存：刷新后自动回到普通档案，防止孩子留在管理员界面 */

  function allReadyGames() {
    var out = [];
    G.grades.forEach(function (g) { allGames(g).forEach(function (gm) { out.push(gm); }); });
    return out;
  }
  function coinTotal() {
    if (!MM) return 0;
    return MM.balance();          /* 余额 = 已通关关卡数 − 已花币（AX-22） */
  }
  function isAdmin() { return S.role === 'admin'; }

  function renderProfileBar() {
    var p = MM ? MM.current() : null;
    if (el.whoName) el.whoName.textContent = isAdmin() ? '超级管理者' : (p ? p.name : (MM ? MM.DEFAULT_NAME : '本机'));
    if (el.whoAv) el.whoAv.textContent = isAdmin() ? '🛡️' : '👤';
    if (el.gradePill) {
      var g = gradeById(S.grade);
      el.gradePill.textContent = isAdmin() ? '管理台' : (g ? g.name : '');
    }
    if (el.coinChip) el.coinChip.textContent = '🏅 ' + coinTotal() + ' 币';
    if (el.profileBar) el.profileBar.hidden = !MM;
    if (el.switchBtn) el.switchBtn.textContent = isAdmin() ? '⏻' : '🔄';
    if (el.switchBtn) el.switchBtn.setAttribute('aria-label', isAdmin() ? '退出管理员' : '切换身份');
    if (el.whoBtn) el.whoBtn.title = isAdmin() ? '超级管理者' : '当前小朋友';
  }

  /* 切换身份：普通档案直接切；超级管理者要密码 */
  function openSwitch() {
    if (!MM) return;
    if (isAdmin()) { exitAdmin(); return; }
    var list = MM.profiles, cur = MM.current();
    var rows = list.map(function (p) {
      return '<div class="profrow" data-id="' + p.id + '">' +
        '<b>' + p.name + '</b><span>' + ((gradeById(p.grade) || {}).name || '') + '</span>' +
        (p.id === cur.id ? '<i>使用中</i>' : '<button class="btn small" data-act="switch" data-id="' + p.id + '">切换</button>') +
        '</div>';
    }).join('');
    el.sheet.innerHTML =
      '<h3>切换身份</h3>' +
      '<p class="sub">小朋友之间可以随便切；<b>超级管理者要密码</b>。</p>' +
      '<div class="proflist">' + rows + '</div>' +
      '<div class="proflist"><div class="profrow adminrow">' +
      '<span class="av2">🛡️</span><b>超级管理者</b><span>' + (MM.pinSet() ? '🔒 需要密码' : '首次进入时设密码') + '</span>' +
      '<button class="btn small" id="toAdmin" type="button">进入</button></div></div>' +
      '<div class="row"><button class="btn primary" id="newProf" type="button">＋ 新档案</button>' +
      '<button class="btn ghost" id="sheetOk" type="button">关闭</button></div>';
    el.overlay.hidden = false;
    el.overlay.onclick = function (e) { if (e.target === el.overlay) closeSheet(); };
    document.getElementById('sheetOk').onclick = closeSheet;
    document.getElementById('newProf').onclick = newProfileForm;
    document.getElementById('toAdmin').onclick = askAdminPin;
    [].forEach.call(el.sheet.querySelectorAll('button[data-act=switch]'), function (b) {
      b.onclick = function () {
        if (MM.switchTo(b.dataset.id)) {
          S.grade = MM.grade();
          closeSheet();
          render();
        }
      };
    });
  }

  function newProfileForm() {
    el.sheet.innerHTML =
      '<h3>＋ 新档案</h3>' +
      '<p class="sub">起个名字，选个年级。</p>' +
      '<label class="fld">名字 <input id="pName" maxlength="8" placeholder="例如：小明"></label>' +
      '<label class="fld">年级 <select id="pGrade">' +
      G.grades.map(function (g) { return '<option value="' + g.id + '"' + (g.id === S.grade ? ' selected' : '') + '>' + g.name + '</option>'; }).join('') +
      '</select></label>' +
      '<div class="row"><button class="btn primary" id="pSave" type="button">保存</button>' +
      '<button class="btn ghost" id="pBack" type="button">返回</button></div>';
    document.getElementById('pBack').onclick = openSwitch;
    document.getElementById('pSave').onclick = function () {
      var nm = (document.getElementById('pName').value || '').trim() || MM.DEFAULT_NAME;
      var gid = Number(document.getElementById('pGrade').value) || S.grade;
      var np = MM.create(nm, gid);
      MM.switchTo(np.id);
      S.grade = gid;
      closeSheet();
      render();
    };
  }

  /* 进入超级管理者：没设过密码就先设一个 */
  function askAdminPin() {
    if (!MM.pinSet()) {
      el.sheet.innerHTML =
        '<h3>🛡️ 设置管理员密码</h3>' +
        '<p class="sub">第一次进入，先设一个 4 位数字密码（记牢，忘了没法找回）。</p>' +
        '<input class="pinin" id="pinNew" inputmode="numeric" maxlength="6" type="password" placeholder="4 位数字">' +
        '<input class="pinin" id="pinNew2" inputmode="numeric" maxlength="6" type="password" placeholder="再输一次">' +
        '<div class="row"><button class="btn primary" id="pinSetOk" type="button">设好并进入</button>' +
        '<button class="btn ghost" id="sheetOk" type="button">取消</button></div>' +
        '<p class="sub" id="pinErr"></p>';
      el.overlay.hidden = false;
      el.overlay.onclick = function (e) { if (e.target === el.overlay) closeSheet(); };
      document.getElementById('sheetOk').onclick = closeSheet;
      document.getElementById('pinSetOk').onclick = function () {
        var a = (document.getElementById('pinNew').value || '').trim();
        var b = (document.getElementById('pinNew2').value || '').trim();
        if (!/^\d{4,6}$/.test(a)) { document.getElementById('pinErr').textContent = '要 4~6 位数字'; return; }
        if (a !== b) { document.getElementById('pinErr').textContent = '两次不一样'; return; }
        MM.setPin(a);
        enterAdmin();
      };
      return;
    }
    el.sheet.innerHTML =
      '<h3>🛡️ 超级管理者</h3>' +
      '<p class="sub">输入管理员密码</p>' +
      '<input class="pinin" id="pinIn" inputmode="numeric" maxlength="6" type="password">' +
      '<div class="row"><button class="btn primary" id="pinOk" type="button">进入</button>' +
      '<button class="btn ghost" id="sheetOk" type="button">取消</button></div>' +
      '<p class="sub" id="pinErr"></p>';
    el.overlay.hidden = false;
    el.overlay.onclick = function (e) { if (e.target === el.overlay) closeSheet(); };
    document.getElementById('sheetOk').onclick = closeSheet;
    document.getElementById('pinOk').onclick = function () {
      if (MM.pinCheck(document.getElementById('pinIn').value)) { closeSheet(); enterAdmin(); }
      else document.getElementById('pinErr').textContent = '密码不对，再试一次';
    };
  }

  function enterAdmin() {
    S.role = 'admin';
    closeSheet();
    render();
    window.scrollTo(0, 0);
  }
  function exitAdmin() {
    S.role = 'kid';
    S.grade = MM ? MM.grade() : S.grade;
    render();
  }

  /* ---------------- 管理台（只有超级管理者看得到） ---------------- */
  function renderAdmin() {
    var games = allReadyGames().filter(function (gm) { return gm.status === 'ready' && gm.progress; });
    var profs = MM.profiles;
    var acc = profs.map(function (p) {
      var lines = games.map(function (gm) {
        var d = MM.getFor(p.id, gm.progress, []);
        d = d instanceof Array ? d : [];
        return '<span class="mini">' + gm.name + ' ' + d.length + '/' + (gm.levels || 0) + '</span>';
      }).join('');
      return '<div class="admcard" data-pid="' + p.id + '">' +
        '<div class="admhd"><b>' + p.name + '</b><span>' + ((gradeById(p.grade) || {}).name || '') + '</span>' +
        '<button class="btn small" data-rename="' + p.id + '">改名</button>' +
        '<button class="btn small" data-grade="' + p.id + '">年级</button>' +
        '<button class="btn small" data-reset="' + p.id + '">清空他的进度</button>' +
        (profs.length > 1 ? '<button class="btn small" data-del="' + p.id + '">删除</button>' : '') +
        '</div><div class="admline">' + lines + '</div></div>';
    }).join('');

    var cur = MM.current();
    el.listLayer.innerHTML =
      '<section class="adm">' +
      '<h2 class="admtitle">🛡️ 超级管理者</h2>' +
      '<p class="admsub">当前小朋友：<b>' + cur.name + '</b> · 🏅 ' + coinTotal() + ' 币 · 已花 ' + MM.spent() + ' 币</p>' +
      '<div class="admsec"><h3>档案</h3>' + acc +
      '<div class="row"><button class="btn primary" id="admNew" type="button">＋ 新档案</button></div></div>' +
      '<div class="admsec"><h3>玩法开关</h3>' +
      '<div class="admrow"><b>提示用币换（3 币，不降星）</b>' +
      '<button class="btn small" id="admHintCoin" type="button">' + (MM.hintPolicy() ? '已开' : '已关') + '</button></div></div>' +
      '<div class="admsec"><h3>存档</h3>' +
      '<div class="admrow"><b>导出（复制下面这段）</b><button class="btn small" id="admExport" type="button">导出</button></div>' +
      '<textarea class="savebox" id="admBox" placeholder="导出后粘贴到这里可以导入"></textarea>' +
      '<div class="admrow"><b>导入</b><button class="btn small" id="admImport" type="button">导入上面这段</button></div></div>' +
      '<div class="admsec"><h3>管理员密码</h3>' +
      '<div class="admrow"><b>改密码</b><input class="tin" id="admPin" maxlength="6" inputmode="numeric" placeholder="新的 4~6 位数字">' +
      '<button class="btn small" id="admPinSave" type="button">保存</button></div>' +
      '<div class="admrow"><b>密码现在：</b><span>' + (MM.pinSet() ? '已设置' : '未设置') + '</span></div></div>' +
      '<div class="row"><button class="btn ghost" id="admExit" type="button">⏻ 退出管理员</button></div>' +
      '</section>';

    document.getElementById('admExit').onclick = exitAdmin;
    document.getElementById('admNew').onclick = function () {
      var np = MM.create('小朋友' + (profs.length + 1), S.grade);
      renderAdmin();
    };
    document.getElementById('admHintCoin').onclick = function () {
      MM.setHintPolicy(!MM.hintPolicy());
      renderAdmin();
    };
    document.getElementById('admExport').onclick = function () {
      document.getElementById('admBox').value = JSON.stringify(MM.exportAll());
      document.getElementById('admBox').select();
    };
    document.getElementById('admImport').onclick = function () {
      try {
        var obj = JSON.parse(document.getElementById('admBox').value);
        if (MM.importAll(obj)) { S.grade = MM.grade(); render(); }
        else alert('存档格式不对');
      } catch (e) { alert('存档格式不对'); }
    };
    document.getElementById('admPinSave').onclick = function () {
      var v = (document.getElementById('admPin').value || '').trim();
      if (!/^\d{4,6}$/.test(v)) { alert('要 4~6 位数字'); return; }
      MM.setPin(v);
      document.getElementById('admPin').value = '';
      renderAdmin();
    };
    [].forEach.call(el.listLayer.querySelectorAll('button[data-rename]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.rename;
        var cur2 = MM.profiles.filter(function (x) { return x.id === id; })[0];
        var nm = prompt('新名字（≤8 字）', cur2 ? cur2.name : '');
        if (nm) { MM.rename(id, nm); renderAdmin(); }
      };
    });
    [].forEach.call(el.listLayer.querySelectorAll('button[data-grade]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.grade;
        var cur2 = MM.profiles.filter(function (x) { return x.id === id; })[0];
        var gid = prompt('年级 1~6', cur2 ? cur2.grade : 5);
        if (gid && Number(gid) >= 1 && Number(gid) <= 6) {
          if (id === MM.current().id) MM.setGrade(Number(gid));
          else MM.setGradeFor(id, Number(gid));
          if (id === MM.current().id) S.grade = MM.grade();
          renderAdmin();
        }
      };
    });
    [].forEach.call(el.listLayer.querySelectorAll('button[data-reset]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.reset;
        if (!confirm('清空这个档案的全部进度？（币也会一起清零）')) return;
        games.forEach(function (gm) {
          MM.setFor(id, gm.progress, []);
          MM.setFor(id, gm.progress.replace('.done', '.stars'), {});
          MM.setFor(id, gm.progress.replace('.done', '.train'), []);
        });
        MM.setFor(id, 'coins.spent', 0);
        renderAdmin();
      };
    });
    [].forEach.call(el.listLayer.querySelectorAll('button[data-del]'), function (b) {
      b.onclick = function () {
        var id = b.dataset.del;
        if (!confirm('删除这个档案和它的进度？')) return;
        if (MM.remove(id)) { S.grade = MM.grade(); renderAdmin(); }
      };
    });
  }
  function render() {
    renderProfileBar();
    var admin = isAdmin();
    if (el.gradebar) el.gradebar.hidden = admin;
    if (el.gradeNote) el.gradeNote.hidden = admin;
    if (el.progressBar) el.progressBar.hidden = admin;
    if (admin) { renderAdmin(); return; }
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

  if (el.switchBtn) el.switchBtn.onclick = function () { if (isAdmin()) exitAdmin(); else openSwitch(); };
  if (el.whoBtn) el.whoBtn.onclick = function () { if (isAdmin()) return; openSwitch(); };

  render();

  /* 从游戏返回（含 bfcache 恢复）时重新读进度与币 */
  window.addEventListener("pageshow", function () { render(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) render(); });

  /* 调试接口（自动化验收用，不影响孩子） */
  window.HUB = {
    get state() { return S; },
    get grades() { return G.grades; },
    games: function (id) { return allGames(gradeById(id || S.grade)); },
    doneCount: doneCount,
    isComplete: isComplete,
    openGame: openGame,
    render: render,
    coins: coinTotal,
    profiles: function () { return MM ? MM.profiles : []; },
    profile: function () { return MM ? MM.current() : null; },
    openSwitch: openSwitch,
    askAdminPin: askAdminPin,
    enterAdmin: enterAdmin,
    exitAdmin: exitAdmin,
    isAdmin: isAdmin,
    setPin: function (v) { if (MM) MM.setPin(v); }
  };
})();
