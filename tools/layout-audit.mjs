/* =========================================================
   布局量尺（AX-25）：一条命令扫全部游戏的横向溢出 / 折行 / 黄灯 / 顶栏
   用法：
     node tools/layout-audit.mjs              # 扫全部 6 个游戏
     node tools/layout-audit.mjs A2 A3        # 只扫指定游戏
   依赖：本机 Chrome（默认 C:\Program Files\Google\Chrome\Application\chrome.exe）
        可用环境变量 CHROME_PATH 覆盖；不需要装任何 npm 包。
   判据（AX-14/AX-19）：
     · body 实测宽度 ≤ 视口宽度
     · 任何可见元素 right > 视口宽 + 0.6px → 横向溢出
     · 文字被截断（scrollWidth > clientWidth + 1 且没有滚动）→ 截字
     · 黄灯（.lamp）必须单行、字号 ≥ 15px
     · 顶栏（.topbar/.pthead）里的星星必须完整在视口内
   ========================================================= */
'use strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const ALL = ['A1', 'A2', 'A3', 'A9', 'B1', 'C1', 'D1', 'D2', 'D3'];
const WIDTHS = (process.env.MM_WIDTHS || '390,375,320').split(',').map(Number).filter(n => n >= 200);
const GAMES = (process.argv.slice(2).filter(a => !a.startsWith('-')))
  .map(s => s.toUpperCase())
  .filter(s => ALL.indexOf(s) >= 0);
const TARGETS = GAMES.length ? GAMES : ALL;

const CHROME = process.env.CHROME_PATH ||
  ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    .filter(p => { try { return fs.existsSync(p); } catch (e) { return false; } })[0];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8'
};

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, url);
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); res.end('404'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch() {
  if (!CHROME) throw new Error('找不到 Chrome，请设置 CHROME_PATH 环境变量');
  const port = 9400 + Math.floor(Math.random() * 200);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-audit-'));
  const child = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + port,
    '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try {
      const r = await fetch('http://127.0.0.1:' + port + '/json/version');
      if (r.ok) return { child, port, dir };
    } catch (e) { /* 还没起来 */ }
  }
  throw new Error('Chrome 没起来（端口 ' + port + '）');
}

async function openPage(port, url) {
  const r = await fetch('http://127.0.0.1:' + port + '/json/new?url=' + encodeURIComponent(url), { method: 'PUT' });
  const t = await r.json();
  return t;
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(); const errs = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      errs.push(String(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
    }
  };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    const d = r.result;
    if (d && d.exceptionDetails) return { __err: String(d.exceptionDetails.exception && d.exceptionDetails.exception.description || d.exceptionDetails.text) };
    return d && d.result ? d.result.value : undefined;
  };
  return { ws, send, ev, errs };
}

/* 一屏的体检：只在「可见」元素上判断，避免 hidden 节点误报 */
const SCAN = `(function(tag){
  var probs=[], W=window.innerWidth;
  function vis(e){ if(!e.getBoundingClientRect) return false; var r=e.getBoundingClientRect(), cs=getComputedStyle(e);
    return r.width>0.5 && r.height>0.5 && cs.visibility!=='hidden' && cs.display!=='none' && Number(cs.opacity)>0; }
  var all=[].slice.call(document.querySelectorAll('body *')).filter(vis);
  all.forEach(function(e){
    var r=e.getBoundingClientRect();
    if(r.right>W+0.6) probs.push({k:'溢出', what:(e.id?'#'+e.id:'.'+String(e.className).split(' ')[0])||e.tagName, right:Math.round(r.right)});
    if(e.children.length===0 && (e.textContent||'').trim() && e.scrollWidth>e.clientWidth+1){
      var cs=getComputedStyle(e);
      if(cs.textOverflow==='ellipsis') return;   /* 有意省略（AX-11 药丸）不算问题 */
      if(cs.overflowX==='visible'||cs.overflowX==='hidden') probs.push({k:'截字', what:(e.id?'#'+e.id:'.'+String(e.className).split(' ')[0])||e.tagName, need:e.scrollWidth, have:e.clientWidth});
    }
  });
  var bodyR=document.body.getBoundingClientRect();
  if(bodyR.width>W+0.6) probs.push({k:'body宽', what:'body', w:Math.round(bodyR.width), W:W});
  var lamp=document.querySelector('.lamp');
  var lampInfo=null;
  if(lamp && vis(lamp)){
    var lr=lamp.getBoundingClientRect(), lcs=getComputedStyle(lamp);
    var fs=parseFloat(lcs.fontSize), lh=parseFloat(lcs.lineHeight)||fs*1.2;
    lampInfo={txt:lamp.textContent.trim(), fs:fs, lines:Math.round(lr.height/lh)};
    if(fs<15) probs.push({k:'黄灯字小', what:lamp.textContent.trim(), fs:fs});
    if(lr.height>lh*1.7) probs.push({k:'黄灯折行', what:lamp.textContent.trim(), h:Math.round(lr.height), lh:Math.round(lh)});
  }
  var star=document.getElementById('stars');
  if(star && vis(star)){
    var sr=star.getBoundingClientRect();
    if(sr.right>W-2) probs.push({k:'星星被挤', what:'#stars', right:Math.round(sr.right)});
    if(sr.height>(parseFloat(getComputedStyle(star).lineHeight)||20)*1.6) probs.push({k:'星星折行', what:'#stars'});
  }
  return {tag:tag, W:W, probs:probs, lamp:lampInfo,
    screen:(document.querySelector('.screen.on')||{}).id||'?',
    bodyW:Math.round(bodyR.width)};
})`;

/* 关掉页面里可能挡住量测的滚动偏移 */
const RESET = "(function(){window.scrollTo(0,0);return 1})()";

async function auditGame(webPort, cdpPort, game) {
  const url = 'http://127.0.0.1:' + webPort + '/prototypes/' + game + '/index.html?t=' + Date.now();
  const target = await openPage(cdpPort, url);
  const { ws, send, ev, errs } = await connect(target.webSocketDebuggerUrl);
  await send('Runtime.enable'); await send('Page.enable');
  const rows = [];
  const push = (w, tag, r) => rows.push({ w, tag, r });

  for (const w of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 844, deviceScaleFactor: 2, mobile: false });
    await send('Page.navigate', { url: url + '&w=' + w });
    await sleep(1500);
    await ev(RESET);
    await sleep(200);
    push(w, 'P0 开始页', await ev(SCAN + "('P0')"));
    /* 进训练 ①看：v0.21.1 起 P0 不再有「学一学」按钮，点关卡卡直接进训练 */
    const clicked = await ev(`(function(){
      function seen(x){var r=x.getBoundingClientRect();return r.width>0.5&&r.height>0.5&&getComputedStyle(x).visibility!=='hidden';}
      var bs=[].slice.call(document.querySelectorAll('button')).filter(seen);
      var b=bs.filter(function(x){return (x.textContent||'').indexOf('学一学')>=0;})[0] ||
            bs.filter(function(x){return x.id==='btnStart'||x.id==='btnTrain';})[0] ||
            bs.filter(function(x){return x.classList.contains('lvcard');})[0];
      if(!b) return false;
      b.click(); return b.textContent.trim();
    })()`);
    if (clicked) {
      await sleep(900);
      await ev(RESET); await sleep(150);
      push(w, '训练 ①看', await ev(SCAN + "('训练①看')"));
    }
    /* 若游戏暴露了 openTrain，就把每张卡的 ①看 都量一遍 */
    const hasTrain = await ev(`!!(window.${game} && window.${game}.openTrain)`);
    if (hasTrain) {
      const n = await ev(`(window.${game}.training && window.${game}.training.cards || []).length`);
      for (let i = 0; i < n; i++) {
        await ev(`window.${game}.openTrain(${i}); 1`); await sleep(420);
        await ev(RESET); await sleep(120);
        push(w, '卡' + (i + 1) + ' ①看', await ev(SCAN + "('卡" + (i + 1) + "①看')"));
      }
    }
    /* 若暴露了 startLevel，就把每关 ①看 量一遍 */
    const hasLv = await ev(`!!(window.${game} && window.${game}.startLevel)`);
    if (hasLv) {
      const n = await ev(`(window.${game}.levels || []).length`);
      for (let i = 0; i < n; i++) {
        await ev(`window.${game}.startLevel(${i}); 1`); await sleep(460);
        await ev(RESET); await sleep(120);
        push(w, '关' + (i + 1) + ' ①看', await ev(SCAN + "('关" + (i + 1) + "①看')"));
      }
    }
  }
  try { ws.close(); } catch (e) {}
  return { rows, errs };
}

(async () => {
  const { srv, port: webPort } = await serve();
  const { child, port, dir } = await launch();
  const report = [];
  let bad = 0;
  try {
    for (const game of TARGETS) {
      let res;
      try { res = await auditGame(webPort, port, game); } catch (e) { console.log('✗ ' + game + ' 打不开：' + e.message); bad++; continue; }
      const probs = [];
      res.rows.forEach(row => (row.r.probs || []).forEach(p => probs.push({ w: row.w, state: row.tag, ...p })));
      const states = res.rows.length;
      const byTag = {};
      res.rows.forEach(r => { const k = r.tag.split(' ')[0].replace(/\d+/, 'N'); byTag[k] = (byTag[k] || 0) + 1; });
      console.log('【' + game + '】' + states + ' 行量测（' + Object.keys(byTag).map(k => k + '×' + byTag[k]).join(' ') + '），问题 ' + probs.length + ' 项' +
        (res.errs.length ? '，运行时异常 ' + res.errs.length + ' 条' : ''));
      probs.slice(0, 12).forEach(p => console.log('   ✗ ' + p.w + 'px ' + p.state + '：' + p.k + ' ' + (p.what || '') +
        (p.right ? '（right=' + p.right + '）' : '') + (p.fs ? '（font-size=' + p.fs + '）' : '') + (p.h ? '（含 h=' + p.h + ' lh=' + p.lh + '）' : '')));
      if (probs.length > 12) console.log('   …还有 ' + (probs.length - 12) + ' 项');
      res.errs.slice(0, 3).forEach(e => console.log('   ! 异常：' + e));
      if (probs.length) bad += probs.length;
      report.push({ game, states, probs: probs.length });
    }
  } finally {
    try { child.kill(); } catch (e) {}
    srv.close();
    for (let i = 0; i < 5; i++) { try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch (e) { await sleep(300); } }
  }
  console.log('\n===== 总计：' + TARGETS.length + ' 个游戏，' + bad + ' 项布局问题 =====');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('量尺跑失败：' + (e && e.stack || e)); process.exit(2); });
