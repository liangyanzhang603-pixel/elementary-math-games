#!/usr/bin/env node
/* =========================================================
   tools/audit-all.mjs —— 一次跑完四个交付前审计（省时间做法 2026-12-11）
   用法：
     node tools/audit-all.mjs                 # 全部 9 个游戏 + 入口键
     node tools/audit-all.mjs A1 A9           # 只跑 A1 / A9（布局量尺按范围）
   说明：
     · audit-cards / audit-copy / layout-audit 都支持传游戏编号（只查这几家）
     · audit-hubback 是静态扫描、很快，每次都跑
     · 退出码：0 = 全部通过；1 = 有失败（会列出是哪一段）
   ========================================================= */
import { spawnSync } from 'node:child_process';

const games = process.argv.slice(2).filter(a => !a.startsWith('-'));
const STEPS = [
  { name: '卡片数据（audit-cards）', file: 'tools/audit-cards.js', scoped: true },
  { name: '文案尺（audit-copy）', file: 'tools/audit-copy.js', scoped: true },
  { name: '入口键（audit-hubback）', file: 'tools/audit-hubback.js', scoped: false },
  { name: '布局量尺（layout-audit）', file: 'tools/layout-audit.mjs', scoped: true }
];

const bad = [];
for (const s of STEPS) {
  const args = (s.scoped && games.length) ? [s.file, ...games] : [s.file];
  console.log('\n══════ ' + s.name + (games.length && s.scoped ? '（' + games.join(' ') + '）' : '') + ' ══════');
  const r = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (r.status !== 0) bad.push(s.name);
}

console.log('');
if (bad.length) {
  console.log('❌ 有审计没过：' + bad.join('、'));
  process.exit(1);
}
console.log('✅ 四段审计全部通过' + (games.length ? '（范围：' + games.join(' ') + '）' : ''));
