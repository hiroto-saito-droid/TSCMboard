// Issue #40（12/08 指示・すぐ本番）TSCM のセクション構成とテキスト出力を GPCM ボードにそろえる
//   ①ヒアリングシート：見出しを GPCM と同じに（データのキー＝data-cat はそのまま）
//     META／①基本内容（基本情報）／②備品/使用エリア関係（レイアウト＋設備を1枚に）／
//     ③運営側OP利用内容（運営側オプション＋会場固有オプションを1枚に）／④飲食利用内容（ケータリング）／⑤★持込利用の場合（持込）
//   テキスト出力：GPCM #242 と同じ群分け（いつでも＝青／本予約から＝緑／コピー＝灰）。「1週間前共有」→「最終確定」
//     TSCM にはステータスの項目がまだ無いので、無いあいだは「本予約から」も常に出す（項目ができたら本予約のときだけ）
//   文面：成約報告・最終確定を GPCM と同じ並びに（※見出し行をやめ【予約情報】にまとめる・ボードURL・用途・プラン・レイアウト・最終確定日の自動計算）
//   node tools/p40.js
const fs = require('fs');
const F = __dirname + '/../src/IndexScript.html', FI = __dirname + '/../src/Index.html';
let s = fs.readFileSync(F, 'utf8'); const cr = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
function rep(a, b) { if (s.includes(b)) return; if (s.split(a).length !== 2) throw new Error('目印：' + a.slice(0, 60)); s = s.replace(a, () => b); }

// --- テキスト出力のボタン
rep(`      <div><button class="toolbtn" onclick="doExport()">📝 テキスト出力を生成</button>
      <button class="toolbtn sec" onclick="doExportTmpl('yoyakuflow')">📧 予約フロー</button>
      <button class="toolbtn sec" onclick="doExportTmpl('houkoku')">📣 成約報告</button>
      <button class="toolbtn sec" onclick="doExportTmpl('isshukan')">🗓️ 1週間前共有</button>
      <button class="toolbtn sec" onclick="doExportTmpl('zenjitsu')">📌 前日共有</button>
      <span id="ext222Btns" style="display:none">`,
`      <div class="tx242">
      <div class="tx242-g" data-g="always"><span class="tx242-h">いつでも</span><button class="toolbtn pc pc-blue" data-pcfix="1" onclick="doExport()">本予約サマリーを生成</button>
      <button class="toolbtn sec pc pc-blue" data-pcfix="1" onclick="doExportTmpl('yoyakuflow')">予約フロー</button>
      <button class="toolbtn sec pc pc-blue" data-pcfix="1" onclick="outputCaseUrl()">URL発行</button></div>
      <div class="tx242-g" data-g="hon" id="tx242Hon"><span class="tx242-h">本予約から</span><button class="toolbtn sec pc pc-green" data-pcfix="1" onclick="doExportTmpl('houkoku')">成約報告</button>
      <button class="toolbtn sec pc pc-green" data-pcfix="1" onclick="doExportTmpl('isshukan')">最終確定</button>
      <button class="toolbtn sec pc pc-green" data-pcfix="1" onclick="doExportTmpl('zenjitsu')">前日共有</button>
      <span id="ext222Btns" style="display:none">`);
rep(`</span>
      <button class="toolbtn sec" onclick="outputCaseUrl()">🔗 URL発行</button>
      <button class="toolbtn sec" onclick="copyOut()">コピー</button><span id="copyOutStatus" style="font-size:11px;margin-left:6px"></span></div>`,
`</span></div>
      <div class="tx242-g" data-g="copy"><span class="tx242-h"></span><button class="toolbtn sec pc pc-gray" data-pcfix="1" onclick="copyOut()">コピー</button><span id="copyOutStatus" style="font-size:11px;margin-left:6px"></span></div>
      </div>`);
rep(`placeholder="「テキスト出力を生成」を押すと表示されます"`, `placeholder="「本予約サマリーを生成」などを押すと表示されます"`);

// --- 見出しの付け替え・まとめ（描いたあとに DOM を整える）
rep(`  host.innerHTML=html;
  host.querySelectorAll('[data-toggle]')`,
`  host.innerHTML=html;
  try{sec40Unify_(host);}catch(e){console.warn('sec40',e);}   // #40 GPCM と同じセクション構成
  host.querySelectorAll('[data-toggle]')`);
const FN = `
// #40 ①ヒアリングシートの見出しを GPCM ボードと同じにする（data-cat＝データのキーは変えない）
const SEC40_NAME_={'基本情報':'①基本内容','レイアウト':'②備品/使用エリア関係','設備':'②備品/使用エリア関係','運営側オプション':'③運営側OP利用内容','ケータリング':'④飲食利用内容','持込':'⑤★持込利用の場合'};
function sec40Unify_(host){
  const cat=k=>host.querySelector('.cat[data-cat="'+k+'"]');
  const title=(c,t)=>{const sp=c&&c.querySelector(':scope>.head>span');if(sp)sp.textContent=t;};
  const sub=t=>{const d=document.createElement('div');d.className='sec40-sub';d.textContent=t;return d;};
  const merge=(a,b,ta,tb)=>{   // b の中身を a へ（小見出しつき）。b の見出しの件数は a に足す
    if(!a||!b)return;const ab=a.querySelector(':scope>.body'),bb=b.querySelector(':scope>.body');if(!ab||!bb)return;
    ab.insertBefore(sub(ta),ab.firstChild);bb.insertBefore(sub(tb),bb.firstChild);
    const bc=b.querySelector(':scope>.head .count');
    while(bb.firstChild)ab.appendChild(bb.firstChild);
    if(bc&&bc.id){const ac=a.querySelector(':scope>.head .count');if(ac){bc.classList.add('sec40-cnt');ac.parentNode.insertBefore(bc,ac.nextSibling);}}
    else{const ac=a.querySelector(':scope>.head .count'),na=(ac&&/(\\d+)/.exec(ac.textContent)),nb=(bc&&/(\\d+)/.exec(bc.textContent));if(ac&&na&&nb)ac.textContent='（'+(+na[1]+ +nb[1])+'項目）';}
    b.parentNode.removeChild(b);
  };
  Object.keys(SEC40_NAME_).forEach(k=>title(cat(k),SEC40_NAME_[k]));
  merge(cat('レイアウト'),cat('設備'),'レイアウト','設備');
  const free=(document.getElementById('hearingFreeTbody')||{closest:()=>null}).closest('.cat');
  if(free&&!free.getAttribute('data-cat'))merge(cat('運営側オプション'),free,'運営側オプション','会場固有オプション');
}
`;
rep(`const RAKU_NOTE={`, FN.trim() + `\nconst RAKU_NOTE={`);

// --- 群の出し分け（ステータスの項目があるときだけ本予約で絞る）
rep(`  const stEl=getEl('ステータス'); if(stEl)stEl.addEventListener('change',updateStatusPill);`,
`  const stEl=getEl('ステータス'); if(stEl){stEl.addEventListener('change',updateStatusPill);stEl.addEventListener('change',tx40Vis_);}
  try{tx40Vis_();}catch(e){}`);
rep(`function doExportTmpl(kind){`, `// #40 「本予約から」の群は、ステータスの項目があれば本予約のときだけ出す（TSCM のマスタに項目が無いあいだは常に出す）
function tx40Vis_(){const h=document.getElementById('tx242Hon');if(!h)return;const e=getEl('ステータス');h.style.display=(!e||String(e.value||'')==='本予約')?'':'none';}
function doExportTmpl(kind){`);

// --- 成約報告（GPCM と同じ並び）
rep(`  return '※成約報告\\n\\nお疲れ様です。\\n本件、成約となりました。\\n\\n'
    +'〇顧客管理URL：'+(q('顧客管理URL')||'')+'\\n'
    +'〇予約管理URL：'+(q('予約管理URL')||'')+'\\n'
    +'〇予約管理番号：'+(q('予約管理番号')||'')+'\\n'
    +'〇見積書URL：'+mitsumoriLinkUrl_()+'\\n'
    +'〇スペース名：'`,
`  return 'お疲れ様です。\\n本件、成約となりました。\\n\\n'   // #40 GPCM と同じ並び
    +'【予約情報】\\n'
    +'顧客管理URL：'+(q('顧客管理URL')||'')+'\\n'
    +'予約管理URL：'+(q('予約管理URL')||'')+'\\n'
    +'予約管理番号：'+(q('予約管理番号')||'')+'\\n'
    +'見積書URL：'+mitsumoriLinkUrl_()+'\\n'
    +'ボードURL：'+(currentCaseId?(WEBAPP_BASE_URL+'?case='+encodeURIComponent(currentCaseId)):'（未保存のため未発行・先に保存してください）')+'\\n\\n'
    +'〇スペース名：'`);
rep(`    +'〇プラン\\n・フード\\n・飲み放題'+drinkExtNoteSuffix_()+'\\n'
    +'〇人数：'+headcountLine_()+'\\n'
    +'〇【利用オプション】\\n'+(tscmOptLines_().length?tscmOptLines_().join('\\n'):'・なし')+'\\n'
    +(tscmMochikomiLines_().length?(tscmMochikomiLines_().join('\\n')+'\\n'):'')
    +'〇決済方法（予定）：'+payMethodText_()+'\\n'
    +'〇最終確定日：〇月●日（〇）\\n\\n'`,
`    +'〇プラン\\n・フード：'+(q('食事プラン')?(String(q('食事プラン')).indexOf('プラン')>-1?q('食事プラン'):q('食事プラン')+'プラン'):'未定')+'\\n・飲み放題：'+((q('ドリンクタイプ')&&q('ドリンクタイプ')!=='なし')?q('ドリンクタイプ'):'未定')+drinkExtNoteSuffix_()+'\\n'
    +(q('レイアウト提案')?('〇レイアウト：'+layoutText_()+'\\n'):'')
    +'〇人数：'+headcountLine_()+'\\n'
    +(String(q('用途')||'').trim()?('〇用途：'+String(q('用途')).trim()+'\\n'):'')
    +(q('スペース安心補償')?('〇スペース安心補償：'+q('スペース安心補償')+'\\n'):'')
    +'〇【利用オプション】\\n'+(tscmOptLines_().length?tscmOptLines_().join('\\n'):'・なし')+'\\n'
    +(tscmMochikomiLines_().length?(tscmMochikomiLines_().join('\\n')+'\\n'):'')
    +'〇決済方法（予定）：'+payMethodText_()+'\\n'
    +'〇最終確定日：'+(oneWeekBeforeBizDay_(q('利用日'))||'〇月●日（〇）')+' 18:00\\n\\n'`);

// --- 最終確定（旧 1週間前共有）
rep(`  return '※1週間前共有\\n\\nお疲れ様です。\\n1週間前の確定の共有内容です。\\n以下ご確認をお願い致いたします。\\n\\n'
    +'〇顧客管理URL：'+(q('顧客管理URL')||'')+'\\n'
    +'〇予約管理URL：'+(q('予約管理URL')||'')+'\\n'
    +'〇予約管理番号：'+(q('予約管理番号')||'')+'\\n'
    +'〇見積書URL：'+mitsumoriLinkUrl_()+'\\n'
    +'〇ボードURL：'+(currentCaseId?(WEBAPP_BASE_URL+'?case='+encodeURIComponent(currentCaseId)):'（未保存のため未発行・先に保存してください）')+'\\n'
    +'〇スペース名：'`,
`  return 'お疲れ様です。\\n1週間前の確定の共有内容です。\\n以下ご確認をお願い致いたします。\\n\\n'   // #40 GPCM と同じ並び
    +'【予約情報】\\n'
    +'顧客管理URL：'+(q('顧客管理URL')||'')+'\\n'
    +'予約管理URL：'+(q('予約管理URL')||'')+'\\n'
    +'予約管理番号：'+(q('予約管理番号')||'')+'\\n'
    +'見積書URL：'+mitsumoriLinkUrl_()+'\\n'
    +'ボードURL：'+(currentCaseId?(WEBAPP_BASE_URL+'?case='+encodeURIComponent(currentCaseId)):'（未保存のため未発行・先に保存してください）')+'\\n\\n'
    +'〇スペース名：'`);
rep(`    +'〇人数　： '+headcountLine_()+'\\n'
    +'〇 ケータリングお食事プラン：'`,
`    +'〇人数　： '+headcountLine_()+'\\n'
    +(String(q('用途')||'').trim()?('〇用途　： '+String(q('用途')).trim()+'\\n'):'')
    +'〇 ケータリングお食事プラン：'`);
rep(`    +'〇レイアウト：デフォルト/立食/着席 \\n※この時点でなるべくレイアウト図をもらって案件アプリにはる！\\n'`,
`    +'〇レイアウト：'+(layoutText_()||'デフォルト/立食/着席 ※この時点でなるべくレイアウト図をもらって案件アプリにはる！')+'\\n'
    +(q('スペース安心補償')?('〇スペース安心補償：'+q('スペース安心補償')+'\\n'):'')`);

if (/\/\*/.test(FN)) throw new Error('/* がある');
fs.writeFileSync(F, cr ? s.replace(/\n/g, '\r\n') : s);

// --- Index.html：群の見た目（GPCM #242 と同じ）・pastel は data-pcfix を塗り直さない・小見出し
let h = fs.readFileSync(FI, 'utf8'); const cr2 = h.includes('\r\n'); h = h.replace(/\r\n/g, '\n');
const PA = '  function pastel(b){\n', PB = "  function pastel(b){\n    if (b.getAttribute('data-pcfix')) return;   // #40\n";
if (!h.includes(PB)) { if (h.split(PA).length !== 2) throw new Error('pastel'); h = h.replace(PA, () => PB); }
const CSS = '.tx242{display:flex;flex-direction:column;gap:6px;margin-top:6px}.tx242-g{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.tx242-g .toolbtn{margin:0!important}.tx242-h{flex:0 0 100%;font-size:12px;color:var(--ap-mute,#6e6e73);font-weight:600;letter-spacing:.02em;margin-top:2px}@media (min-width:761px){.tx242-h{flex:0 0 96px;margin-top:0}}\n'
  + '.sec40-sub{margin:14px 0 4px;padding:0 0 6px;border-bottom:1px solid var(--ap-hair,#e8e8ed);font-size:14px;font-weight:600;color:var(--ap-ink,#1d1d1f)}.sec40-sub:first-child{margin-top:6px}.cat>.head .sec40-cnt{margin-left:4px}.cat>.head .sec40-cnt::before{content:"会場固有"}\n';
if (!h.includes('.sec40-sub{')) { const k = h.indexOf('</style>'); h = h.slice(0, k) + '/* #40 */\n'.replace('/* #40 */\n', '') + CSS + h.slice(k); }
fs.writeFileSync(FI, cr2 ? h.replace(/\n/g, '\r\n') : h);
console.log('ok');
// --- 追加：最終確定の備考は GPCM と同じく、あるときだけ【飲食提供備考】【会場利用備考】で出す
{
  let s2 = fs.readFileSync(F, 'utf8'); const c3 = s2.includes('\r\n'); s2 = s2.replace(/\r\n/g, '\n');
  const NL = '\\' + 'n';   // ソースの中の「\n」の2文字
  const A = "    +'〇飲食提供重要事項：'+(foodServiceNotes_()?('" + NL + "'+foodServiceNotes_()):'')+'" + NL + "'\n    +'〇会場貸出重要事項：'+(venueRentalNotes_()?('" + NL + "'+venueRentalNotes_()):'')";
  const B = "    +(foodServiceNotes_()?('【飲食提供備考】" + NL + "'+foodServiceNotes_()+'" + NL + "'):'')   // #40 GPCM と同じ\n    +(venueRentalNotes_()?('【会場利用備考】" + NL + "'+venueRentalNotes_()):'')";
  if (!s2.includes(B)) { if (s2.split(A).length !== 2) throw new Error('備考の目印'); s2 = s2.replace(A, () => B); fs.writeFileSync(F, c3 ? s2.replace(/\n/g, '\r\n') : s2); }
  console.log('備考 ok');
}
