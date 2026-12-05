// #222 TSCMボード：飲食有無「外注(VTC)」「外注(結)」→ 外注スプシに反映・外注の報告文3種（GPCMボードの画面部品を移植）
//   node tools/p222t.js   （GPCMboard/src/IndexScript.html から関数を写し、TSCMの項目名で包む）
const fs = require('fs');
const G = fs.readFileSync('C:/Users/hi_saitou/GPCMboard/src/IndexScript.html', 'utf8').replace(/\r\n/g, '\n');
const F = 'C:/Users/hi_saitou/TSCMboard/src/IndexScript.html';
let s = fs.readFileSync(F, 'utf8'); const crlf = s.indexOf('\r\n') >= 0; s = s.replace(/\r\n/g, '\n');
if (s.indexOf('vtc221Html_') >= 0) { console.log('当て済み'); process.exit(0); }
function rep(a, b, tag) { const n = s.split(a).length - 1; if (n !== 1) throw new Error('置き換え先が ' + n + ' 件：' + tag); s = s.replace(a, b); }
function cut(from, to) { const i = G.indexOf(from), j = G.indexOf(to, i + 1); if (i < 0 || j < 0) throw new Error('GPCMに無い：' + from); return G.slice(i, j); }

// 1) テキスト出力に外注の3ボタン（飲食有無が外注のときだけ見える）
rep(`<button class="toolbtn sec" onclick="doExportTmpl('zenjitsu')">📌 前日共有</button>`,
  `<button class="toolbtn sec" onclick="doExportTmpl('zenjitsu')">📌 前日共有</button>
      <span id="ext222Btns" style="display:none"><button class="toolbtn sec" onclick="ext222Report_('houkoku',this)">外注(成約報告)</button><button class="toolbtn sec" onclick="ext222Report_('isshukan',this)">外注(1週間前確定)</button><button class="toolbtn sec" onclick="ext222Report_('zenjitsu',this)">外注(前日共有)</button></span>`, 'buttons');
rep(`      <textarea id="outText" readonly placeholder="「テキスト出力を生成」を押すと表示されます"></textarea></details></div>`,
  `      <div id="ext222Note" role="status" aria-live="polite" style="display:none;font-size:12px;margin:4px 0;line-height:1.6"></div>
      <textarea id="outText" readonly placeholder="「テキスト出力を生成」を押すと表示されます"></textarea></details></div>`, 'note');
// 2) 飲食有無の欄の下に「外注スプシに反映」
rep(`      if(it.item==='持込内容'){`, `      if(it.item==='飲食有無'){extra=vtc221Html_();}   // #222 外注スプシに反映
      if(it.item==='持込内容'){`, 'field');
// 3) 飲食有無を変えたら・案件を開いたら出し分け
rep(`  const foodEl=getEl('飲食有無'); if(foodEl)foodEl.addEventListener('change',applyCatering);`,
  `  const foodEl=getEl('飲食有無'); if(foodEl){foodEl.addEventListener('change',applyCatering);foodEl.addEventListener('change',()=>{try{vtc221Vis_();}catch(e){}});}`, 'listener');
rep(`  restore(b.snap);\n  try{initMultiServe_();}catch(e){}`, `  restore(b.snap);\n  try{vtc221Vis_();}catch(e){}   // #222\n  try{initMultiServe_();}catch(e){}`, 'restore');

// 4) 関数（GPCMと同じ中身。TSCMの項目名は下の vtc221Payload_ と置き換えで合わせる）
let fn = cut('// #221 飲食有無「外注」：', '// 乾杯の単価は会場マスタ') + cut('function ext222Report_(kind,btn){', '// #229 グレイドパーク渋谷') + cut('function vtc221Send_(btn){', 'function doExport(){');
fn = fn.replace("if(!q('日付')){say('日付を入れてから押してください',true);return;}", "if(!q('利用日')){say('利用日を入れてから押してください',true);return;}");
if (fn.indexOf("q('利用日')") < 0) throw new Error('日付の置き換え失敗');
fn += `// TSCMの項目名で外注スプシへ送る内容を組む（会場名・住所は上部の会場バーの自由入力）
function salesRepText_(){return String(q('営業担当')||'').trim();}
function vtc221Payload_(){
  const b=activeBlock(),d=q('利用日')||'',tr=parseTimeRangeStr_(q('利用時間')||''),m=/^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(d),wd=m?WEEKDAY_JP_[new Date(+m[1],+m[2]-1,+m[3]).getDay()]:'';
  const num=v=>{const x=/(\\d+)/.exec(String(v||'').normalize('NFKC'));return x?Number(x[1]):0;};
  const co=String(q('会社名')||'').trim(),pe=String(q('担当者')||'').trim();
  const people=num(q('来場人数')),mealN=num(q('お食事人数'))||(q('食事プラン')?people:0);
  return {caseId:currentCaseId||'',blockId:b.id||'',inshoku:q('飲食有無'),date:d,dateText:d?(d.replace(/-/g,'/')+'('+wd+')'+(tr?tr.start+'～'+tr.end:'')):'',
    sales:salesRepText_(),status:q('ステータス'),venueId:'',venueName:String(b.venueName||'').trim(),address:String(b.venueAddress||'').trim(),
    customer:(co?co+(pe?'　':''):'')+(pe?withSama(pe):''),serve:q('ドリンクタイプ（提供時間帯）')||q('食事プラン（提供時間帯）')||'',
    mealPlan:q('食事プラン'),mealOther:'',mealExtras:[],mealN:mealN,drinkOnlyN:num(q('飲み放題のみ人数')),people:people,
    drinkPlan:q('ドリンクタイプ'),extMin:num(q('飲み放題延長分数')),kampai:[],extraNote:''};
}
`;
{ const k = s.lastIndexOf('</script>'); if (k < 0) throw new Error('</script> が無い'); s = s.slice(0, k) + fn + s.slice(k); }
fs.writeFileSync(F, crlf ? s.replace(/\n/g, '\r\n') : s, 'utf8');
console.log('当てた');
