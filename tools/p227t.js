// #227/#228 TSCMボード：起動時の段階表示（Index.html。TSCMは起動の作りがGPCMと違うので専用）。
//   node tools/p227t.js  → そのあと SKIP_INDEX=1 node ../GPCMboard/tools/p227.js C:/Users/hi_saitou/TSCMboard/src（案件読込・アップロード進捗）
const fs = require('fs');
const F = 'C:/Users/hi_saitou/TSCMboard/src/Index.html';
const WAIT = fs.readFileSync('C:/Users/hi_saitou/GPCMboard/tools/_ap_wait.html', 'utf8').trim();
let s = fs.readFileSync(F, 'utf8'); const crlf = s.indexOf('\r\n') >= 0; s = s.replace(/\r\n/g, '\n');
if (s.indexOf('AP-WAIT') >= 0) { console.log('当て済み'); process.exit(0); }
function rep(a, b, tag) { const n = s.split(a).length - 1; if (n !== 1) throw new Error('置き換え先が ' + n + ' 件：' + tag); s = s.replace(a, b); }
rep('<div id="nowLoadingOverlay"><div class="spin"></div><div class="msg">Now Loading…（本体スクリプトを読み込み中）</div></div>',
  '<div id="nowLoadingOverlay"><div id="apwBoot"></div></div>\n' + WAIT + "\n<script>var APWB=APW.open(document.getElementById('apwBoot'),'TSCM 管理ボードを準備しています',['画面の部品を取得','マスタと設定を読み込み','画面を作成']).step(0);</script>", 'overlay');
rep("      if((hearing&&hearing.children.length>0)||tries>=150){\n        clearInterval(iv);\n        hideLoadingOverlay();",
  "      if((hearing&&hearing.children.length>0)||tries>=150){\n        clearInterval(iv);\n        try{APWB.done();}catch(e){}\n        setTimeout(hideLoadingOverlay,250);", 'hide');
rep("    s.textContent=parts.join('');\n    document.body.appendChild(s);\n    waitForContentReady();",
  "    s.textContent=parts.join('');\n    try{APWB.step(1);}catch(e){}\n    document.body.appendChild(s);\n    try{APWB.step(2);}catch(e){}\n    waitForContentReady();", 'run');
rep("          parts[idx]=chunk;\n          if(--remaining===0)runScript(parts);",
  "          parts[idx]=chunk;\n          try{APWB.sub((total-remaining+1)+'/'+total);}catch(e){}\n          if(--remaining===0)runScript(parts);", 'chunk');
rep("  function showLoadError(err){\n    hideLoadingOverlay();",
  "  function showLoadError(err){\n    try{if(document.getElementById('apwBoot')){APWB.fail('読み込めませんでした（'+String(err&&err.message||err).slice(0,80)+'）',function(){location.reload();});return;}}catch(e){}\n    hideLoadingOverlay();", 'err');
fs.writeFileSync(F, crlf ? s.replace(/\n/g, '\r\n') : s, 'utf8');
console.log('当てた');
