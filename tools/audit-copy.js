/* =========================================================
   tools/audit-copy.js —— 文案尺（AX-11 / AX-12 / AX-23）
   用法：node tools/audit-copy.js            # 检查全部 levels/*.json
        node tools/audit-copy.js B1         # 只查指定游戏

   它把「文字别生硬」变成可检查的规则：
     1. 说明类文案（订单 / 提示 / 成功台词 / 猜一猜 / 推导 / 错误归因 / 训练卡 why）
        **整条 ≤28 字**（含算式的句子放宽到 34），按标点断开后**每小句 ≤14 字**（含算式放宽到 18），
        让手机上每行都在标点处自然断开
     2. 禁词：请 / 点击 / 需要 / 注意 / 以下 / 操作 / 执行
     3. 文案里不许出现 ✅ / ❌（用「叮！/咦？」代替）
     4. 黄灯 pill 必须存在、≤10 字（AX-23）
     5. 训练卡 why 必须是 3 条动作句

   严格名单：已经按文案标准收口的游戏。不在名单里的游戏只报「待收口」条数，不判失败 ——
   免得旧游戏的历史文案把它变成噪音。按 AX 规则，推广到新游戏前先问家长。
   ========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const only = process.argv.slice(2).map(s => String(s).toUpperCase());

/* 已收口：这里加游戏编号才算「必须通过」 */
const STRICT = ['B1', 'A9'];

const BAN = ['请', '点击', '需要', '注意', '以下', '操作', '执行'];
const MAX_LINE = 28;    /* 整条 */
const MAX_CLAUSE = 14;  /* 一小句 */
const MAX_LINE_MATH = 34;
const MAX_CLAUSE_MATH = 18;

const strip = s => String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim();
const isMath = s => /[=×÷]/.test(s);
/* 按标点（含破折号、省略号、换行）断成小句 */
const clauses = s => strip(s).split(/[。！？；，,、：\n]|——|…+/).map(x => x.trim()).filter(Boolean);
const len = s => Array.from(strip(s)).length;

const errs = [];
const todo = [];

function checkText(where, text, game) {
  const raw = strip(text);
  if (!raw) return;
  const strict = STRICT.indexOf(game) >= 0;
  const push = msg => (strict ? errs : todo).push(where + ' ' + msg);
  const maxLine = isMath(raw) ? MAX_LINE_MATH : MAX_LINE;
  if (len(raw) > maxLine) push('整条 ' + len(raw) + ' 字 > ' + maxLine + '：' + raw);
  clauses(raw).forEach(c => {
    const maxCl = isMath(c) ? MAX_CLAUSE_MATH : MAX_CLAUSE;
    if (Array.from(c).length > maxCl) push('小句 ' + Array.from(c).length + ' 字 > ' + maxCl + '：' + c);
  });
  BAN.forEach(w => { if (raw.indexOf(w) >= 0) push('禁词「' + w + '」：' + raw); });
  if (/[✅❌]/.test(raw)) push('出现 ✅/❌：' + raw);
}

const files = fs.readdirSync(path.join(root, 'levels'))
  .filter(f => /^[A-Z]\d\.json$/.test(f))
  .filter(f => !only.length || only.indexOf(f.replace('.json', '')) >= 0)
  .sort();

files.forEach(file => {
  const g = file.replace('.json', '');
  const D = JSON.parse(fs.readFileSync(path.join(root, 'levels', file), 'utf8'));
  const cards = (D.training && D.training.cards) || [];
  const levels = D.levels || [];

  cards.forEach(c => {
    (Array.isArray(c.why) ? c.why : [c.why]).forEach((w, i) => checkText(g + '/' + c.id + '.why' + (i + 1), w, g));
    checkText(g + '/' + c.id + '.q', c.q, g);
    if (STRICT.indexOf(g) >= 0) {
      const pill = strip(c.pill);
      if (!pill) errs.push(g + '/' + c.id + ' 缺黄灯 pill');
      else if (Array.from(pill).length > 10) errs.push(g + '/' + c.id + ' 黄灯 ' + Array.from(pill).length + ' 字 > 10：' + pill);
      if (Array.isArray(c.why) && c.why.filter(x => strip(x)).length !== 3) errs.push(g + '/' + c.id + ' why 应为 3 条');
    }
  });

  levels.forEach(L => {
    const pre = g + '/' + L.id;
    [['order', L.order], ['hint', L.hint], ['success', L.success]]
      .forEach(p => checkText(pre + '.' + p[0], p[1], g));
    (L.derive || []).forEach((d, i) => checkText(pre + '.derive' + (i + 1), d, g));
    if (L.guess) {
      checkText(pre + '.guess.q', L.guess.q, g);
      checkText(pre + '.guess.why', L.guess.why, g);
      (L.guess.opts || []).forEach((o, i) => checkText(pre + '.guess.opt' + (i + 1), o, g));
    }
    if (L.second) checkText(pre + '.second.tip', L.second.tip, g);
    if (L.showHow) checkText(pre + '.showHow.line', L.showHow.line, g);
    /* wrongs 可能是 [[值,原因]×3] 数组，也可能（新游戏）是对象，两种都容错 */
    const wrongs = [].concat((L.ask && L.ask.wrongs) || L.wrongs || [])
      .filter(w => Array.isArray(w) || (w && typeof w === 'object'));
    wrongs.forEach((w, i) => {
      const txt = Array.isArray(w) ? w[1] : (w.why || w.tip || w.msg || '');
      checkText(pre + '.wrongs' + (i + 1), txt, g);
    });
    if (STRICT.indexOf(g) >= 0) {
      const pill = strip(L.pill);
      if (!pill) errs.push(pre + ' 缺黄灯 pill');
      else if (Array.from(pill).length > 10) errs.push(pre + ' 黄灯 ' + Array.from(pill).length + ' 字 > 10：' + pill);
    }
  });

  /* 反馈符号：游戏脚本里不许再有 ❌（状态图标 ✅ 不算文案） */
  const js = path.join(root, 'prototypes', g, 'game.js');
  /* 题号：不许用「1.」形式（会被看成小数 1.7），必须用 ① ② ③（家长 2026-12-06 指出） */
  if (fs.existsSync(js)) {
    const srcNo = fs.readFileSync(js, 'utf8');
    const m1 = srcNo.match(/['"]\d+\.\s/g) || [];
    const m2 = srcNo.match(/\+\s*'\.\s*'/g) || [];
    if (m1.length + m2.length) (STRICT.indexOf(g) >= 0 ? errs : todo).push(g + '/game.js 题号用了「1.」形式（改成 ① ② ③）：' + (m1.length + m2.length) + ' 处');
  }

  if (fs.existsSync(js)) {
    const src = fs.readFileSync(js, 'utf8');
    const bad = (src.match(/❌/g) || []).length;
    if (bad) (STRICT.indexOf(g) >= 0 ? errs : todo).push(g + '/game.js 还有 ' + bad + ' 处 ❌');
  }
});

if (todo.length) {
  const byGame = {};
  todo.forEach(t => { const k = t.split('/')[0]; byGame[k] = (byGame[k] || 0) + 1; });
  console.log('ℹ 待收口的游戏（不算失败）：' +
    Object.keys(byGame).sort().map(k => k + ' ' + byGame[k] + ' 条').join(' / '));
}

if (errs.length) {
  console.log('❌ 文案检查未通过（' + errs.length + ' 项）：');
  errs.forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('✅ 文案检查通过：已收口游戏 ' + STRICT.join('/') +
  ' 的文案 ≤' + MAX_LINE + ' 字（含算式 ' + MAX_LINE_MATH + '）、小句 ≤' + MAX_CLAUSE +
  ' 字（含算式 ' + MAX_CLAUSE_MATH + '）、无禁词、无 ✅❌、黄灯齐全');
