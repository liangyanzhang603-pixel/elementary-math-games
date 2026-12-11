/* =========================================================
   data/coinrow.js —— 每一屏都显示「🏅 N 币」（家长 2026-12-06 要求）
   用法：页面 <script src=".../data/coinrow.js"></script>
   自动：给每个 <section class="screen"> 顶部插一行币数；800ms 刷新一次；
        读 window.MM.balance()（没有 MM 就显示 0）。
   ========================================================= */
(function () {
  'use strict';

  var STYLE_ID = 'coinrow-style';
  if (!document.getElementById(STYLE_ID)) {
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = '.coinrow{display:flex;justify-content:flex-end;align-items:center;gap:5px;' +
      'font-size:11.5px;font-weight:800;color:#7a86a6;margin:0 4px 4px;line-height:1.4}' +
      '.coinrow b{color:#b4690e;font-size:12.5px}' +
      '.coinrow .cn{background:#fff8e6;border:1px solid #ffe1a8;border-radius:999px;padding:2px 9px}';
    document.head.appendChild(st);
  }

  function coins() {
    try { if (window.MM && window.MM.balance) return Number(window.MM.balance()) || 0; } catch (e) { }
    return 0;
  }

  function rows() { return document.querySelectorAll('.screen'); }

  function inject() {
    [].forEach.call(rows(), function (sec) {
      if (sec.querySelector(':scope > .coinrow')) return;
      var d = document.createElement('div');
      d.className = 'coinrow';
      d.innerHTML = '<span class="cn">🏅 <b>0</b> 币</span>';
      sec.insertBefore(d, sec.firstChild);
    });
  }

  function update() {
    var n = coins();
    [].forEach.call(document.querySelectorAll('.coinrow b'), function (b) {
      if (b.textContent !== String(n)) b.textContent = String(n);
    });
  }

  function boot() {
    inject();
    update();
    setInterval(update, 800);
    window.addEventListener('pageshow', function () { inject(); update(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) update(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
