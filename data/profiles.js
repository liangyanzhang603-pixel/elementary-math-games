/* =========================================================
   data/profiles.js —— 本机多档案（AX-21）+ 游戏币（AX-22）
   设计：docs/07-game-architecture.md
   - 纯 localStorage，不需要服务器；file:// 双击可用
   - 每个档案独立的游戏进度：键名 mm.u.{档案id}.{原键}（如 mm.u.p1.a1.done）
   - 游戏币**不单独存**：币 = 已通关关卡数（1 关 1 币），随 {游戏}.done 自然增长
   - 老版本无前缀的键（a1.done 等）首次启动时迁到默认档案
   ========================================================= */
(function () {
  'use strict';

  var K_LIST = 'mm.profiles';
  var K_CUR = 'mm.current';
  var K_PIN = 'mm.pin';
  var K_MIGRATED = 'mm.migrated';
  var LEGACY_GRADE = 'ems.grade';
  var PREFIX = 'mm.u.';
  var DEFAULT_NAME = '小朋友';
  var LEGACY_KEYS = [
    'a1.done', 'a1.stars', 'a1.train', 'a1.mode',
    'a2.done', 'a2.stars', 'a2.train',
    'a3.done', 'a3.stars', 'a3.train',
    'b1.done', 'b1.stars', 'b1.train',
    'd1.done', 'd1.stars', 'd1.train',
    'd2.done', 'd2.stars', 'd2.train'
  ];

  function raw(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function rawSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function rawDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function uid() { return 'p' + (Date.now().toString(36) + Math.random().toString(36).slice(2, 5)); }

  var LIST = raw(K_LIST, []);
  if (!(LIST instanceof Array)) LIST = [];
  var CUR = raw(K_CUR, '');

  function find(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return null;
  }
  function save() { rawSet(K_LIST, LIST); rawSet(K_CUR, CUR); }

  function create(name, grade) {
    var p = { id: uid(), name: String(name || DEFAULT_NAME).slice(0, 8), grade: Number(grade) || 5 };
    LIST.push(p);
    if (!CUR) CUR = p.id;
    save();
    return p;
  }
  function current() {
    var p = find(CUR);
    if (p) return p;
    if (!LIST.length) { p = create(DEFAULT_NAME, raw(LEGACY_GRADE, 5)); return p; }
    p = LIST[0]; CUR = p.id; save();
    return p;
  }
  function switchTo(id) {
    if (!find(id)) return false;
    CUR = id; save(); return true;
  }
  function rename(id, name) {
    var p = find(id); if (!p) return false;
    p.name = String(name || p.name).slice(0, 8); save(); return true;
  }
  function remove(id) {
    if (LIST.length <= 1) return false;          // 至少留一个档案
    var p = find(id); if (!p) return false;
    LIST = LIST.filter(function (x) { return x.id !== id; });
    LEGACY_KEYS.forEach(function (k) { rawDel(ns(id) + k); });
    if (CUR === id) CUR = LIST[0].id;
    save();
    return true;
  }
  function ns(id) { return PREFIX + (id || current().id) + '.'; }

  /* 进度读写（自动带档案前缀） */
  function get(k, d) { return raw(ns() + k, d); }
  function set(k, v) { return rawSet(ns() + k, v); }
  function del(k) { rawDel(ns() + k); }

  /* 按指定档案读写（管理台用） */
  function getFor(id, k, d) { return raw(ns(id) + k, d); }
  function setFor(id, k, v) { return rawSet(ns(id) + k, v); }
  function setGradeFor(id, g) {
    var p2 = find(id); if (!p2) return false;
    p2.grade = Number(g) || 5; save(); return true;
  }

  /* 年级：存在当前档案里 */
  function grade() { return Number(current().grade) || 5; }
  function setGrade(g) {
    var p = current(); p.grade = Number(g) || 5; save();
    rawSet(LEGACY_GRADE, p.grade);               // 兼容老 Hub 的浏览年级
  }

  /* 老数据迁移：无前缀的键 → 当前档案 */
  function migrate() {
    if (raw(K_MIGRATED, false)) return;
    var p = current();
    LEGACY_KEYS.forEach(function (k) {
      var v = localStorage.getItem(k);
      if (v == null) return;
      if (localStorage.getItem(ns(p.id) + k) == null) localStorage.setItem(ns(p.id) + k, v);
    });
    rawSet(K_MIGRATED, true);
  }

  /* 家长模式 PIN（本机 4 位数字，只防误触，不是密码学安全） */
  function pinSet() { return raw(K_PIN, '') !== ''; }
  function pinCheck(p) { return String(p) === String(raw(K_PIN, '')); }
  function setPin(p) { rawSet(K_PIN, String(p || '').slice(0, 6)); return true; }
  function clearPin() { rawDel(K_PIN); }

  /* 存档导出 / 导入（整机所有档案） */
  function exportAll() {
    var data = { v: 1, at: new Date().toISOString(), profiles: LIST, current: CUR, pin: raw(K_PIN, ''), store: {} };
    LIST.forEach(function (p) {
      LEGACY_KEYS.forEach(function (k) {
        var v = localStorage.getItem(ns(p.id) + k);
        if (v != null) data.store[p.id + '.' + k] = v;
      });
    });
    return data;
  }
  function importAll(obj) {
    if (!obj || !(obj.profiles instanceof Array) || !obj.profiles.length) return false;
    LIST = obj.profiles.map(function (p) { return { id: p.id, name: String(p.name || DEFAULT_NAME).slice(0, 8), grade: Number(p.grade) || 5 }; });
    CUR = obj.current && find(obj.current) ? obj.current : LIST[0].id;
    LEGACY_KEYS.forEach(function (k) { rawDel(k); });
    LIST.forEach(function (p) {
      Object.keys(obj.store || {}).forEach(function (key) {
        if (key.indexOf(p.id + '.') === 0) rawSet(ns(p.id) + key.slice(p.id.length + 1), JSON.parse(obj.store[key]));
      });
    });
    if (obj.pin) rawSet(K_PIN, obj.pin);
    rawSet(K_MIGRATED, true);
    save();
    return true;
  }

  /* 币账本（AX-22 v0.9.1）：赚 = 已通关关卡数（由 {游戏}.done 推导）；花 = coins.spent；余额 = 赚 − 花 */
  var CODES = ['a1', 'a2', 'a3', 'a9', 'b1', 'c1', 'd1', 'd2', 'd3'];
  function earned() {
    var total = 0;
    CODES.forEach(function (c) { var v = get(c + '.done', []); if (v instanceof Array) total += v.length; });
    return total;
  }
  function spent() { return Number(get('coins.spent', 0)) || 0; }
  function balance() { return Math.max(0, earned() - spent()); }
  function spend(n) {
    n = Math.floor(Number(n) || 0);
    if (n <= 0) return false;
    if (balance() < n) return false;
    return set('coins.spent', spent() + n);
  }
  /* 花币换提示（v0.9.1）：默认开；余额够就扣 3 币、本次提示不降星 */
  function hintPolicy() { return Number(get('policy.hintCoin', 1)) !== 0; }
  function setHintPolicy(on) { return set('policy.hintCoin', on ? 1 : 0); }
  function hintByCoin() {
    if (!hintPolicy()) return false;
    return spend(3);
  }
  /* 币 = 当前档案已通关关卡总数（1 关 1 币；由 {游戏}.done 推导，不额外存） */
  function coinsOf(games) {
    var total = 0;
    (games || []).forEach(function (gm) {
      if (!gm || !gm.progress) return;
      var v = get(gm.progress, []);
      if (v instanceof Array) total += v.length;
    });
    return total;
  }

  migrate();

  window.MM = {
    get profiles() { return LIST.slice(); },
    current: current,
    switchTo: switchTo,
    create: create,
    rename: rename,
    remove: remove,
    grade: grade,
    setGrade: setGrade,
    get: get,
    set: set,
    getFor: getFor,
    setFor: setFor,
    setGradeFor: setGradeFor,
    del: del,
    coinsOf: coinsOf,
    earned: earned,
    spent: spent,
    balance: balance,
    spend: spend,
    COIN_HINT: 3,
    hintByCoin: hintByCoin,
    hintPolicy: hintPolicy,
    setHintPolicy: setHintPolicy,
    pinSet: pinSet,
    pinCheck: pinCheck,
    setPin: setPin,
    clearPin: clearPin,
    exportAll: exportAll,
    importAll: importAll,
    DEFAULT_NAME: DEFAULT_NAME,
    LEGACY_KEYS: LEGACY_KEYS.slice()
  };
})();
