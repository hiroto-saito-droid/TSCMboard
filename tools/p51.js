// #51 【会場利用備考】【飲食提供共有事項】は③利用確認書タブの入力欄で、必要なときだけ入れる（GPCMボード #256 と同じ・12/09 齋藤さん指示）
//   ・無記入なら本予約サマリー・ご成約内容サマリー・1週間前共有に出さない
//   ・備考メモ（#50）・セクションメモが反映される仕組みはなくす。備考メモは営業が確認するだけ
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,80));s=s.replace(a,()=>b)};
// 1) 関数（venueRentalNotes_ の前に置く）
R('function venueRentalNotes_(){',String.raw`// #51 ③利用確認書タブで入れた【会場利用備考】【飲食提供共有事項】（日程ごと cf.venueNote51 / cf.foodNote51）。備考メモからは作らない
function notes51_(){let cf={};try{const b=activeBlock();if(b)cf=ensureConf_(b);}catch(e){}return {v:String(cf.venueNote51||'').trim(),f:String(cf.foodNote51||'').trim()};}
function notes51Html_(cf){
  const ta=(id,lab,v,ph)=>'<label for="'+id+'" style="display:block;font-size:13px;font-weight:600;color:#1d1d1f;margin:10px 0 4px">'+lab+'</label>'
    +'<textarea id="'+id+'" rows="3" style="width:100%;box-sizing:border-box;min-height:76px;font-size:14px;line-height:1.5;padding:8px 10px;border:1px solid #d2d2d7;border-radius:8px;color:#1d1d1f" placeholder="'+ph+'">'+esc(v||'')+'</textarea>';
  return '<div class="cfg"><h3>【会場利用備考】【飲食提供共有事項】</h3>'
    +'<div style="font-size:12px;color:#6e6e73">必要なときだけ入力してください。空欄のときは、利用確認書・ご成約内容サマリー・本予約サマリー・1週間前共有に出ません。</div>'
    +ta('confVenueNote51','【会場利用備考】',cf.venueNote51,'会場の利用で現場に伝えること（例：搬入は裏導線から 10:00〜）')
    +ta('confFoodNote51','【飲食提供共有事項】',cf.foodNote51,'飲食の提供で現場に伝えること（例：乾杯は18:15）')
    +'<div id="notes51Msg" role="status" aria-live="polite" style="font-size:12px;color:#6e6e73;margin-top:6px;min-height:1em"></div></div>';
}
function notes51Bind_(){
  const b=activeBlock();if(!b)return;const cf=ensureConf_(b);let tm=null;
  const msg=t=>{const m=document.getElementById('notes51Msg');if(m)m.textContent=t;};
  const sync=()=>{
    const ss=document.getElementById('seiyakuSummary');
    if(cf.summaryHtml==null||(cf.summaryAutoHtml!=null&&cf.summaryHtml===cf.summaryAutoHtml)){if(ss){refreshSeiyakuSummary_();cf.summaryHtml=ss.innerHTML;cf.summaryAutoHtml=cf.summaryHtml;}msg('ご成約内容サマリーにも反映しました。');}
    else msg('ご成約内容サマリーを手で直しているため自動では入りません。入れるときは「テキスト出力を反映」を押してください。');
  };
  [['confVenueNote51','venueNote51'],['confFoodNote51','foodNote51']].forEach(([id,k])=>{const el=document.getElementById(id);if(!el)return;
    el.oninput=()=>{cf[k]=el.value;clearTimeout(tm);tm=setTimeout(sync,400);};});
}
(function(){const r0=renderConfirmation;renderConfirmation=function(){const x=r0.apply(this,arguments);try{notes51Bind_();}catch(e){}return x;};})();
function venueRentalNotes_(){`,'function notes51_(');
// 2) 本予約サマリー・ご成約内容サマリー
R(`  const venueNotes=venueRentalNotes_();
  if(venueNotes){L.push('');notesHead48_(venueNotes,'【会場利用備考】').split('\\n').forEach(x=>L.push(x));}
  const foodNotes=foodServiceNotes_();
  if(foodNotes){L.push('');notesHead48_(foodNotes,'【飲食提供備考】').split('\\n').forEach(x=>L.push(x));}`,
`  {const n51=notes51_();   // #51 ③利用確認書タブで入れたときだけ（備考メモ・セクションメモからは作らない）
    if(n51.v){L.push('');L.push('【会場利用備考】');n51.v.split('\\n').forEach(x=>L.push(x));}
    if(n51.f){L.push('');L.push('【飲食提供共有事項】');n51.f.split('\\n').forEach(x=>L.push(x));}}`);
// 3) 1週間前共有
R(`    +(foodServiceNotes_()?('【飲食提供備考】\\n'+foodServiceNotes_()+'\\n'):'')   // #40 GPCM と同じ
    +(venueRentalNotes_()?('【会場利用備考】\\n'+venueRentalNotes_()):'')`,
`    +(notes51_().f?('【飲食提供共有事項】\\n'+notes51_().f+'\\n'):'')   // #51 ③利用確認書タブで入れたときだけ
    +(notes51_().v?('【会場利用備考】\\n'+notes51_().v+'\\n'):'')`);
// 4) 入力欄（立会スタッフ共有事項の下・追加料金の上）
R('  <div class="cfg"><h3>◆追加料金</h3>','  ${notes51Html_(cf)}\n  <div class="cfg"><h3>◆追加料金</h3>');
// 5) 自動で作ったサマリーを覚える（手で直したかどうかを見分ける）
R(`function refreshSeiyakuSummary_(){const el=document.getElementById('seiyakuSummary');if(!el)return;el.textContent=buildOutput(false);syncRichEdit_(el);}`,
`function refreshSeiyakuSummary_(){const el=document.getElementById('seiyakuSummary');if(!el)return;el.textContent=buildOutput(false);syncRichEdit_(el);try{ensureConf_(activeBlock()).summaryAutoHtml=el.innerHTML;}catch(e){}}   // #51`);
R(`    if(cf.summaryHtml==null){ss.textContent=buildOutput(false);cf.summaryHtml=ss.innerHTML;}`,
`    if(cf.summaryHtml==null){ss.textContent=buildOutput(false);cf.summaryHtml=ss.innerHTML;cf.summaryAutoHtml=cf.summaryHtml;}   // #51`);
for(const bad of ['venueRentalNotes_()?','foodServiceNotes_()?','const venueNotes=venueRentalNotes_()'])if(s.includes(bad))throw new Error('残っている:'+bad);
if(/\/\*|https:\/\//.test(s.slice(s.indexOf('function notes51_('),s.indexOf('function venueRentalNotes_(){'))))throw new Error('GASで壊れる文字列');
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
