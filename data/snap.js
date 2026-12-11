/* =========================================================
   data/snap.js —— 「📋 复制本屏（给 AI）」通用版 (家长 2026-12-07 要求)
   用法：在每个游戏页 </body> 前加
         <script src=".../data/snap.js"></script>
   作用：1. 自动在「← 游戏列表」后面插一个按钮
         2. 点一下 = 把「当前这一屏的长相」变成一段文字复制给家长，
            家长直接粘给 AI，AI 就知道这一屏有什么、长什么样
   游戏可以自选补充：window.MM_SNAP = function(){ return ['……', '……'] }
   ========================================================= */
(function () {
  'use strict';

  var STYLE_ID = 'snap-style';
  if (!document.getElementById(STYLE_ID)) {
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.copyinfo{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px 6px;' +
      'min-height:38px;padding:0 14px;border-radius:12px;border:none;background:#fff8e6;' +
      'color:#7a5a12;font:800 13px/1 system-ui;cursor:pointer;box-shadow:inset 0 0 0 1px #ffe1a8}' +
      '.copyinfo:active{transform:scale(.97)}' +
      '.copyinfo.ok{background:#eafaf0;color:#0f7b3f;box-shadow:inset 0 0 0 1px #b7ebc9}';
    document.head.appendChild(st);
  }

  var GAME = (function () {
    var m = location.pathname.match(/prototypes\/([A-Za-z0-9_]+)\//);
    return m ? m[1].toUpperCase() : '';
  })();

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  }

  function curScreen() {
    var ss = document.querySelectorAll('.screen');
    for (var i = 0; i < ss.length; i++) if (visible(ss[i])) return ss[i];
    return null;
  }

  function one(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function lineText(screen) {
    var raw = (screen.innerText || screen.textContent || '').split('\n');
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i].replace(/\s+/g, ' ').trim();
      if (!s) continue;
      if (/^🏅\s*\d+\s*币$/.test(s)) continue; /* 币单独报 */
      out.push(s);
    }
    /* 数字键盘会连着出现 1 2 3 … . ⌫ 一行一个字，太吵：连续 ≥8 个单字行才当键盘去掉，
       键盘上有什么在「可点的字」里照样看得到（A9 的 ＋/− 单字牌不会被误删） */
    var runs = [], start = -1, j;
    for (j = 0; j <= out.length; j++) {
      var isOne = j < out.length && out[j].length === 1;
      if (isOne) { if (start < 0) start = j; }
      else if (start >= 0) { runs.push([start, j - 1]); start = -1; }
    }
    var drop = {};
    for (j = 0; j < runs.length; j++) {
      if (runs[j][1] - runs[j][0] + 1 >= 8) {
        for (var k = runs[j][0]; k <= runs[j][1]; k++) drop[k] = true;
      }
    }
    if (runs.length) out = out.filter(function (s, i) { return !drop[i]; });
    return out;
  }

  var MARK = [
    ['on', '选中'], ['sel', '选中'], ['active', '选中'], ['cur', '选中'],
    ['picked', '选中'], ['chosen', '选中'], ['lock', '锁'], ['locked', '锁'],
    ['done', '已过'], ['right', '对'], ['ok', '对'], ['wrong', '错'], ['bad', '错']
  ];

  function marks(el) {
    var out = [];
    if (el.disabled) out.push('灰');
    var cl = el.classList;
    for (var i = 0; i < MARK.length; i++) if (cl.contains(MARK[i][0])) out.push(MARK[i][1]);
    return out.length ? '·' + out.join('·') : '';
  }

  function buttonLines(screen) {
    var bs = screen.querySelectorAll('button');
    var list = [];
    for (var i = 0; i < bs.length; i++) {
      if (!visible(bs[i])) continue;
      var t = one(bs[i]);
      if (!t) t = '(无字)';
      list.push(t + marks(bs[i]));
    }
    return list;
  }

  function inputLines(screen) {
    var list = [];
    var es = screen.querySelectorAll('input,textarea,select');
    for (var i = 0; i < es.length; i++) {
      if (!visible(es[i])) continue;
      var v = es[i].value;
      list.push((es[i].placeholder ? es[i].placeholder + ' = ' : '') + (v ? v : '(空)'));
    }
    return list;
  }

  function nodeOf(screen, lines) {
    /* 开始页上会列「第 1 关…第 6 关」，那不是当前节点，别误报 */
    if (screen.id === 'p0') return '';
    var s = '';
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/第\s*(\d+)\s*关/);
      if (m) { s = '第 ' + m[1] + ' 关'; break; }
    }
    return s;
  }

  /* 「3 / 6」这种进度：关卡页是第几关 / 共几关，训练页是第几张 / 共几张 */
  function progOf(lines) {
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\d+)\s*\/\s*(\d+)$/) || lines[i].match(/第\s*(\d+)\s*\/\s*(\d+)\s*关/);
      if (m) return m[1] + ' / ' + m[2];
    }
    return '';
  }

  function build() {
    var screen = curScreen();
    var L = [];
    L.push('【小学数学游戏 · 界面快照】');
    var h1 = document.querySelector('.screen h1');
    L.push('游戏：' + (GAME || '?') + (h1 ? ' ' + one(h1) : ''));

    if (!screen) {
      L.push('屏：(没有可见的 .screen)');
    } else {
      var lines = lineText(screen);
      var node = nodeOf(screen, lines);
      var prog = progOf(lines);
      var ver = document.getElementById('ver');
      var coin = screen.querySelector('.coinrow b');
      L.push('屏：' + screen.id +
        (prog ? '｜进度：' + prog : '') +
        (node ? '｜' + node : '') +
        (screen.dataset && screen.dataset.state ? '｜状态：' + screen.dataset.state : ''));
      L.push('视口：' + innerWidth + '×' + innerHeight +
        '｜币：' + (coin ? one(coin) : '?') +
        (ver ? '｜页面版本：' + one(ver) : ''));

      L.push('');
      L.push('———— 屏幕文字（从上到下）————');
      if (!lines.length) L.push('(空)');
      for (var i = 0; i < lines.length; i++) L.push(lines[i]);

      L.push('');
      L.push('———— 可点的字 ————');
      var bs = buttonLines(screen);
      if (!bs.length) L.push('(没有可见按钮)');
      else for (var j = 0; j < bs.length; j++) L.push((j + 1) + ') ' + bs[j]);

      L.push('');
      L.push('———— 输入框 ————');
      var is = inputLines(screen);
      if (!is.length) L.push('(无)');
      else for (var k = 0; k < is.length; k++) L.push((k + 1) + ') ' + is[k]);
    }

    var extra = null;
    try { extra = window.MM_SNAP ? window.MM_SNAP() : null; } catch (e) { extra = null; }
    if (extra) {
      if (typeof extra === 'string') extra = [extra];
      if (extra.length) {
        L.push('');
        L.push('———— 这一屏的数据 ————');
        for (var n = 0; n < extra.length; n++) L.push(extra[n]);
      }
    }

    var text = L.join('\n');
    if (text.length > 4000) text = text.slice(0, 4000) + '\n…（截断）';
    return text;
  }

  function flash(msg) {
    var old = btn.textContent;
    btn.textContent = msg;
    btn.classList.add('ok');
    setTimeout(function () { btn.textContent = old; btn.classList.remove('ok'); }, 1400);
  }

  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    flash(ok ? '✓ 已复制' : '复制失败，请手动选中');
  }

  function copy() {
    var text = build();
    if (!text) { flash('这一屏没有内容'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash('✓ 已复制'); }, function () { fallback(text); });
    } else fallback(text);
  }

  var btn = null;

  function boot() {
    if (document.getElementById('copyInfo')) return;
    btn = document.createElement('button');
    btn.id = 'copyInfo';
    btn.type = 'button';
    btn.className = 'copyinfo';
    btn.textContent = '📋 复制本屏（给 AI）';
    var hb = document.getElementById('hubback');
    if (hb && hb.parentNode) hb.parentNode.insertBefore(btn, hb.nextSibling);
    else document.body.insertBefore(btn, document.body.firstChild);
    btn.onclick = copy;
  }

  window.MM_SNAP_TEXT = build;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
