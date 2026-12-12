// fl36:start
// #71（安達 12/12 No.36）⑤フォーム連携・⑥案件ファイル（GPCMボード ⑥フォーム連携 #111/#112・⑦案件ファイル #126〜#129 と同じ仕組み）
//   ⑤：ステータスが本予約のときだけ。最終確定金額・お支払い・ご利用にあたっての注意事項・予約申込書PDF・（秋葉原・池袋は）メール送信。
//      内容は日程（ブロック）の formLink に持つ（GPCMと同じ形）。予約システム（秋葉原・池袋）が最終確定・前日のメールに使う。
//   ⑥：案件ファイル（日程ごと b.timetableFiles。GPCMと同じデータ名）。
let FL36_NOTES_=null,FL36_T_=null;
function fl36State_(b){
  b=b||activeBlock();
  if(!b.formLink||b.formLink.v!==1)b.formLink={v:1,finalUrl:'',final:null,common:null,venue:null,mailTo:'',sent:[]};
  if(!Array.isArray(b.formLink.sent))b.formLink.sent=[];
  return b.formLink;
}
function fl36VenueName_(){return String((activeBlock()||{}).venueName||'').trim();}
function fl36Rl_(){const n=fl36VenueName_();return /秋葉原/.test(n)?'秋葉原':(/池袋/.test(n)?'池袋':'');}
function fl36TabVis_(){
  const tb=document.getElementById('tabFl36');if(!tb)return;
  const on=q('ステータス')==='本予約';tb.style.display=on?'':'none';tb.hidden=!on;
  if(!on&&tb.classList.contains('active')){const h=document.querySelector('.tabs button[data-tab="hearing"]');if(h)h.click();}
  if(on&&tb.classList.contains('active'))fl36Render_();
}
function fl36Save_(){try{if(typeof as115Schedule_==='function')as115Schedule_();}catch(e){}}
function fl36VenueRow_(){
  if(!FL36_NOTES_)return null;
  const nm=fl36VenueName_();let hit=null;
  (FL36_NOTES_.venues||[]).forEach(r=>{if(!hit&&r.key&&nm.indexOf(r.key)>=0)hit=r;});
  return hit;
}
function fl36CommonText_(){const f=fl36State_(),cm=FL36_NOTES_&&FL36_NOTES_.common;return f.common!=null?f.common:(cm?cm.text:'');}
function fl36VenueText_(){const f=fl36State_(),vr=fl36VenueRow_();return f.venue!=null?f.venue:(vr?vr.text:'');}
function fl36NotesText_(){
  const vr=fl36VenueRow_(),out=[];
  const c=String(fl36CommonText_()||'').trim(),v=String(fl36VenueText_()||'').trim();
  if(c)out.push('【共通の注意事項】\n'+c);
  if(v)out.push('【'+(vr?vr.label:fl36VenueName_())+'の注意事項】\n'+v);
  return out.join('\n\n');
}
function fl36Yen_(n){const x=Math.round(Number(String(n==null?'':n).replace(/[^\d.\-]/g,''))||0);return (x<0?'-¥':'¥')+Math.abs(x).toLocaleString();}
function fl36Final_(){const f=fl36State_();if(!f.final||typeof f.final!=='object')f.final={amount:'',items:[],at:'',src:''};if(!Array.isArray(f.final.items))f.final.items=[];return f.final;}
function fl36Stamp_(src){const d=new Date(),p=n=>('0'+n).slice(-2);const fin=fl36Final_();fin.at=d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());fin.src=src||'';}
// お支払い（③利用確認書と同じ選択。ここで変えると③も変わる）
function fl36PayNoteFor_(v){
  v=v||'';
  if(/^【代理店】/.test(v))return '【代理店】請求については、ご予約サイトからご案内させていただきます。';
  if(/GMO/.test(v))return 'GMO銀行振込・カード決済の場合：領収書をご希望の際は、マイページからダウンロードいただけます。';
  if(/みずほ/.test(v))return 'みずほ銀行振込の場合：領収書をご希望の際は、後日PDFにて発行いたします。';
  if(/後払い/.test(v))return 'ご利用月締めの翌月末払いにて請求書を発行いたします。請求書は翌月３営業日以内にビジネスアカウントのマイページよりダウンロード可能となります。\n※別で送付が必要な場合は、送付先のメールアドレスをお知らせください。\n※別で領収書発行をご希望の場合は、精算確認後に発行させていただきます。';
  if(/予約サイト/.test(v))return '予約サイトを通じてのお支払いとなります。お支払い方法は予約サイトにてご確認ください。';
  if(/当日/.test(v))return '領収書は後日PDFにて発行いたします。\n※ジョブカン領収書の但書は「スペース利用に関する費用として」となります。但書のご指定がある場合はお知らせください。';
  return '';
}
function fl36PayMethodText_(){
  const cf=ensureConf_(activeBlock()),pre=cf.prePayMethod||'',add=cf.addPayMethod||'';
  if(!pre&&!add)return '';
  if(!add||add===pre)return pre;
  return '事前確定分：'+pre+'／追加分：'+add;
}
function fl36PayNoteAuto_(){
  const cf=ensureConf_(activeBlock()),pn=fl36PayNoteFor_(cf.prePayMethod),an=fl36PayNoteFor_(cf.addPayMethod);
  if(!an||an===pn)return pn;
  return '【事前確定分】'+pn+'\n【追加分】'+an;
}
function fl36PayNoteText_(){const f=fl36State_();return f.payNote!=null?f.payNote:fl36PayNoteAuto_();}
// お客様に送る「ご予約内容」：本予約サマリーから社内向けの行（URL・営業担当・備考・備考メモ）を外す
function fl36SummaryText_(){
  const src=buildOutput(true).split('\n'),L=[];
  const pre=q('事前レイアウト'),rk=q('ラクラクパック');
  let skip=false,rakuDone=false;
  src.forEach(function(l){
    if(/^【[^】：:]+】\s*$/.test(l))skip=/^【(会場利用備考|飲食提供備考|飲食提供共有事項|会場貸出重要事項|飲食提供重要事項)】/.test(l);
    if(skip)return;
    if(/^(顧客管理URL|予約管理URL|予約管理番号|ボードURL|ボード会場ブロック|営業担当)[：:]/.test(l))return;
    if(/^[\s　]*⇒/.test(l))return;   // GPCM #293：備考メモはお客様に出さない
    if(/^(ラクラクパック|【片付込】ラクラク)[：:]/.test(l)){
      if(rakuDone)return;rakuDone=true;
      L.push('ラクラク：'+(rk==='フル'?'あり':'なし'));
      if(pre!=='あり'&&rk!=='フル')L.push('※レイアウトの設営・原状復帰はご予約時間内にお客様側にてご対応お願いいたします。');
      return;
    }
    if(/^ご予約日時：/.test(l)){L.push(typeof wd267Sum_==='function'?wd267Sum_(l):l);return;}
    L.push(l);
  });
  return L.join('\n').replace(/\n{3,}/g,'\n\n').replace(/\n+$/,'');
}
// 予約システムの最終確定・前日メールに使う「お客様向けのご予約内容」「お支払い方法と案内」を案件に残す（内容が変わったときだけ）
function fl36Capture_(){
  try{
    if(!state||!activeBlock()||q('ステータス')!=='本予約')return;
    const f=fl36State_(),m={summary:fl36SummaryText_(),payMethod:fl36PayMethodText_(),payNote:String(fl36PayNoteText_()||'')};
    const o=f.mail||{};if(o.summary===m.summary&&o.payMethod===m.payMethod&&o.payNote===m.payNote)return;
    const d=new Date(),p=n=>('0'+n).slice(-2);m.at=d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
    f.mail=m;
  }catch(e){}
}
(function(){const s0=snapshot;snapshot=function(){const x=s0.apply(this,arguments);fl36Capture_();return x;};})();
function fl36ItemsHtml_(items){
  items=(items||[]).filter(it=>String(it.name||'').trim());
  if(!items.length)return '';
  return '<div style="font-size:12px;color:#1d1d1f;margin-top:6px;line-height:1.6">'+items.map(it=>it.note?'<div style="color:#6e6e73">'+esc(it.name)+'</div>':'<div>・'+esc(it.name)+'　'+esc(String(it.qty||''))+esc(String(it.unit||''))+(it.amount!==''&&it.amount!=null?'　'+esc(fl36Yen_(it.amount)):'')+'</div>').join('')+'</div>';
}
function fl36Render_(){
  const host=document.getElementById('formlink36');if(!host)return;
  if(!FL36_NOTES_){
    host.innerHTML='<div class="banner">注意事項を読み込んでいます…</div>';
    google.script.run.withSuccessHandler(function(r){FL36_NOTES_=r||{common:null,venues:[]};fl36Render_();})
      .withFailureHandler(function(e){host.innerHTML='<div class="banner">注意事項を読み込めませんでした：'+esc((e&&e.message)||e)+'</div>';}).apiFormLinkNotes36();
    return;
  }
  fl36Capture_();
  const f=fl36State_(),fin=f.final||{},vr=fl36VenueRow_(),cf=ensureConf_(activeBlock()),rl=fl36Rl_();
  if(!f.finalUrl){try{const u0=String(mitsumoriLinkUrl_()||'').trim();if(/^httpS+$/.test(u0))f.finalUrl=u0;}catch(e){}}
  const tag=k=>'<span id="fl36Tag_'+k+'" style="font-size:11px;margin-left:8px;color:'+(f[k]!=null?'#b45309':'#6e6e73')+'">'+(f[k]!=null?'この案件だけ書き換え中':'既定のまま')+'</span>';
  const amt=(fin.amount!==''&&fin.amount!=null&&Number(fin.amount))?'￥'+Number(fin.amount).toLocaleString():'';
  host.innerHTML='<div class="banner">⑤フォーム連携（会場：<b>'+esc(fl36VenueName_()||'未入力')+'</b>）。最終確定金額・お支払い・ご利用にあたっての注意事項を入れ、予約申込書PDFを作れます。'+(rl?'グレイドパーク'+esc(rl)+'は、予約システムの最終確定・前日のメールにもここの内容が使われます。':'')+'内容は自動保存で案件に残ります。</div>'
    +'<div class="cfg"><h3>◆最終確定金額</h3><div style="font-size:12px;color:#6e6e73;margin-bottom:6px">見積書（ジョブカン）から読み取るか、数字を入力してください。</div>'
    +'<div class="inl" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">'
    +'<label class="inl" style="font-size:12px">見積書PDFから読み取る<input type="file" id="fl36Pdf" accept="application/pdf" style="margin-left:6px"></label>'
    +'<label class="inl" style="font-size:12px;width:100%">見積書の共有リンク（ジョブカンの「共有」で発行したURL）から読み取る'
    +'<input type="text" id="fl36Url" value="'+esc(f.finalUrl||'')+'" placeholder="ジョブカンの共有リンクを貼り付け" style="margin-left:6px;flex:1;min-width:260px">'
    +'<button type="button" class="toolbtn sec" id="fl36UrlBtn" style="margin-left:6px">読み取る</button></label>'
    +'<span id="fl36ReadStatus" role="status" aria-live="polite" style="font-size:12px;color:#6e6e73;width:100%"></span>'
    +'<div id="fl36Items" style="width:100%">'+fl36ItemsHtml_(fin.items)+'</div></div>'
    +'<div class="grid2"><label class="inl">最終確定金額(税込) <input id="fl36Amount" type="text" inputmode="numeric" value="'+amt+'" placeholder="数字のみ入力"></label>'
    +'<span style="font-size:11px;color:#6e6e73;align-self:center">'+(fin.at?'最終更新 '+esc(fin.at)+(fin.src?'（'+esc(fin.src)+'）':''):'')+'</span></div>'
    +'<div class="grid2" style="margin-top:8px"><label class="inl">事前確定分の支払方法 <select id="fl36PrePay">'+payOptHtml(PAY_PRE,cf.prePayMethod||PAY_PRE[0])+'</select></label>'
    +'<label class="inl">追加分の支払方法 <select id="fl36AddPay">'+payOptHtml(PAY_ADD,cf.addPayMethod||PAY_ADD[0])+'</select></label></div>'
    +'<div style="font-size:12px;font-weight:600;color:#1d1d1f;margin:10px 0 4px">お支払い方法の注意事項（お客様へのメール・予約申込書に載ります。支払方法から自動で入り、書き換えもできます）'
    +'<span id="fl36PayTag" style="font-weight:normal;margin-left:8px;color:'+(f.payNote!=null?'#b45309':'#6e6e73')+'">'+(f.payNote!=null?'書き換え中':'支払方法から自動')+'</span></div>'
    +'<textarea id="fl36PayNote" rows="4" style="width:100%">'+esc(fl36PayNoteText_())+'</textarea>'
    +'<button type="button" class="toolbtn sec" id="fl36PayReset" style="font-size:12px;margin-top:4px">支払方法から作り直す</button></div>'
    +'<div class="cfg"><h3>◆ご利用にあたっての注意事項（お客様へのメール・前日／1週間前のメールに載ります）</h3>'
    +'<div style="font-size:12px;font-weight:600;margin:4px 0">共通の注意事項'+tag('common')+'</div>'
    +'<textarea id="fl36Common" rows="12" style="width:100%">'+esc(fl36CommonText_())+'</textarea>'
    +'<div class="inl" style="gap:6px;margin:4px 0 10px"><button type="button" class="toolbtn sec" data-fl36reset="common">この案件を既定に戻す</button><button type="button" class="toolbtn sec" data-fl36def="common">この内容を既定にする（全案件）</button></div>'
    +'<div style="font-size:12px;font-weight:600;margin:4px 0">'+esc(vr?vr.label:(fl36VenueName_()||'会場'))+'の注意事項'+tag('venue')+'</div>'
    +(vr?'':'<div style="font-size:12px;color:#b45309">この会場の既定がありません（GPCMボードの案件データの「注意事項」タブに、会場名に含まれる語をキーにして行を足すと既定にできます）</div>')
    +'<textarea id="fl36Venue" rows="6" style="width:100%">'+esc(fl36VenueText_())+'</textarea>'
    +'<div class="inl" style="gap:6px;margin:4px 0"><button type="button" class="toolbtn sec" data-fl36reset="venue">この案件を既定に戻す</button>'+(vr?'<button type="button" class="toolbtn sec" data-fl36def="venue">この内容を既定にする（'+esc(vr.label)+'の全案件）</button>':'')
    +'<span id="fl36NoteStatus" role="status" aria-live="polite" style="font-size:12px;color:#6e6e73"></span></div></div>'
    +'<div class="cfg"><h3>◆予約申込書PDF</h3>'
    +'<div style="font-size:12px;color:#6e6e73;margin-bottom:6px">予約システムの予約申込書と同じレイアウトで、①ヒアリングシート・③利用確認書・このタブの最終的な内容から作ります（社内のフォルダにも控えを残します）。</div>'
    +'<div class="inl" style="gap:8px;flex-wrap:wrap"><button type="button" class="toolbtn" id="fl36PdfBtn">予約申込書PDFを作成</button><span id="fl36PdfOut" role="status" aria-live="polite" style="font-size:12px;color:#1d1d1f"></span></div></div>'
    +(rl?'<div class="cfg"><h3>◆予約フォームを使っていない案件（メール送信）</h3>'
      +'<div style="font-size:12px;color:#6e6e73;margin-bottom:6px">予約システムの本予約フォームを使っていない案件だけに使います。ご予約内容・最終確定金額・お支払い・注意事項を、入れたアドレスへ予約システムから送ります。</div>'
      +'<div class="inl" style="flex-wrap:wrap;gap:6px"><input id="fl36To" type="email" autocomplete="off" value="'+esc(f.mailTo||'')+'" placeholder="お客様のメールアドレス" aria-label="お客様のメールアドレス" style="flex:1;min-width:240px">'
      +'<button type="button" class="toolbtn sec" id="fl36PreviewBtn">送る内容を確認</button><button type="button" class="toolbtn" id="fl36SendBtn" disabled>送信</button></div>'
      +'<textarea id="fl36MailPreview" readonly rows="12" style="width:100%;margin-top:6px" placeholder="「送る内容を確認」を押すと、送る本文がここに出ます"></textarea>'
      +'<div id="fl36Sent" style="font-size:12px;color:#1d1d1f;margin-top:4px">'+(f.sent.length?'送信履歴：'+f.sent.map(s=>esc(s.at)+' → '+esc(s.to)).join('／'):'')+'</div></div>':'');
  fl36Bind_();
}
function fl36Bind_(){
  const f=fl36State_(),cf=ensureConf_(activeBlock());
  const st=()=>document.getElementById('fl36ReadStatus');
  const say=(t,c)=>{const s=st();if(s){s.textContent=t;s.style.color=c||'#6e6e73';}};
  const apply=(res,src)=>{
    if(!res||!res.ok){say((res&&res.error)||'取得に失敗しました。手入力をお願いします。','#c62828');return;}
    const fin=fl36Final_();fin.amount=Number(String(res.amount||'').replace(/[^\d]/g,''))||'';fin.items=res.items||[];fl36Stamp_(src);
    const a=document.getElementById('fl36Amount');if(a)a.value=fin.amount?'￥'+Number(fin.amount).toLocaleString():'';
    const it=document.getElementById('fl36Items');if(it)it.innerHTML=fl36ItemsHtml_(fin.items);
    say('取得しました：￥'+Number(fin.amount||0).toLocaleString()+(fin.items.length?'／内訳'+fin.items.length+'件':'')+'（内容をご確認ください）','#15803d');fl36Save_();
  };
  const am=document.getElementById('fl36Amount');
  if(am){let comp=false;const fmt=()=>formatMoneyInput_(am,raw=>{fl36Final_().amount=raw;fl36Stamp_('手入力');fl36Save_();});
    am.addEventListener('compositionstart',()=>{comp=true;});am.addEventListener('compositionend',()=>{comp=false;fmt();});
    am.addEventListener('input',e=>{if(comp||e.isComposing)return;fmt();});}
  const pdf=document.getElementById('fl36Pdf');
  if(pdf)pdf.onchange=()=>{const file=pdf.files[0];if(!file)return;if(file.type!=='application/pdf'){say('PDFファイルを選択してください','#c62828');return;}
    say('読み取り中…（数十秒かかる場合があります）');const rd=new FileReader();rd.onload=()=>{const b64=String(rd.result).split(',')[1]||'';
      google.script.run.withSuccessHandler(r=>apply(r,'見積書PDF')).withFailureHandler(e=>say('取得に失敗しました：'+((e&&e.message)||e),'#c62828')).apiExtractMitsumoriAmount(b64,file.name);};rd.readAsDataURL(file);};
  const ub=document.getElementById('fl36UrlBtn');
  if(ub)ub.onclick=()=>{const url=((document.getElementById('fl36Url')||{}).value||'').trim();if(!url){say('共有リンクを貼り付けてください','#c62828');return;}
    f.finalUrl=url;say('読み取り中…（数十秒かかる場合があります）');
    google.script.run.withSuccessHandler(r=>apply(r,'ジョブカン共有リンク')).withFailureHandler(e=>say('取得に失敗しました：'+((e&&e.message)||e),'#c62828')).apiExtractMitsumoriFromUrl(url);};
  const ui=document.getElementById('fl36Url');if(ui)ui.oninput=()=>{f.finalUrl=ui.value.trim();fl36Save_();};
  const payTag=()=>{const t=document.getElementById('fl36PayTag');if(t){t.textContent=f.payNote!=null?'書き換え中':'支払方法から自動';t.style.color=f.payNote!=null?'#b45309':'#6e6e73';}};
  const payRefresh=()=>{if(f.payNote==null){const n=document.getElementById('fl36PayNote');if(n)n.value=fl36PayNoteAuto_();}payTag();fl36Save_();};
  const pp=document.getElementById('fl36PrePay');if(pp)pp.onchange=()=>{cf.prePayMethod=pp.value;payRefresh();};
  const ap=document.getElementById('fl36AddPay');if(ap)ap.onchange=()=>{cf.addPayMethod=ap.value;payRefresh();};
  const pn=document.getElementById('fl36PayNote');if(pn)pn.oninput=()=>{f.payNote=(pn.value===fl36PayNoteAuto_())?null:pn.value;payTag();fl36Save_();};
  const pr=document.getElementById('fl36PayReset');if(pr)pr.onclick=()=>{f.payNote=null;payRefresh();};
  ['common','venue'].forEach(k=>{
    const el=document.getElementById(k==='common'?'fl36Common':'fl36Venue');
    if(el)el.oninput=()=>{const def=k==='common'?((FL36_NOTES_&&FL36_NOTES_.common&&FL36_NOTES_.common.text)||''):((fl36VenueRow_()||{}).text||'');
      f[k]=(el.value===def)?null:el.value;const tg=document.getElementById('fl36Tag_'+k);if(tg){tg.textContent=f[k]!=null?'この案件だけ書き換え中':'既定のまま';tg.style.color=f[k]!=null?'#b45309':'#6e6e73';}
      const sb=document.getElementById('fl36SendBtn');if(sb)sb.disabled=true;fl36Save_();};
  });
  document.querySelectorAll('#formlink36 [data-fl36reset]').forEach(b=>b.onclick=()=>{f[b.getAttribute('data-fl36reset')]=null;fl36Save_();fl36Render_();});
  document.querySelectorAll('#formlink36 [data-fl36def]').forEach(b=>b.onclick=()=>fl36SaveDefault_(b.getAttribute('data-fl36def')));
  const pb=document.getElementById('fl36PdfBtn');if(pb)pb.onclick=fl36MakePdf_;
  const pv=document.getElementById('fl36PreviewBtn');if(pv)pv.onclick=fl36Preview_;
  const sd=document.getElementById('fl36SendBtn');if(sd)sd.onclick=fl36Send_;
}
function fl36SaveDefault_(k){
  const el=document.getElementById(k==='common'?'fl36Common':'fl36Venue');if(!el)return;
  const row=k==='common'?(FL36_NOTES_&&FL36_NOTES_.common):fl36VenueRow_();if(!row){alert('既定の行がありません');return;}
  if(!confirm('「'+row.label+'」の既定を、いまの内容に書き換えます。\nGPCMボード・予約システムも含め、既定のままの全案件に効きます。よろしいですか？'))return;
  const st=document.getElementById('fl36NoteStatus');st.textContent='保存中…';const text=el.value;
  google.script.run.withSuccessHandler(function(r){
    if(!r||!r.ok){st.textContent='保存できませんでした：'+((r&&r.error)||'');return;}
    row.text=text;fl36State_()[k]=null;fl36Save_();fl36Render_();const s2=document.getElementById('fl36NoteStatus');if(s2)s2.textContent='既定を書き換えました';
  }).withFailureHandler(function(e){st.textContent='保存できませんでした：'+((e&&e.message)||e);}).apiSaveFormLinkNote36(row.key,text);
}
// 予約申込書PDF：予約システムの申込書と同じ項目名で、最終的な内容を詰める
function fl36AppData_(){
  const f=fl36State_(),vr=fl36VenueRow_(),d={},rng=v=>parseTimeRangeStr_(v)||{start:'',end:''};
  d.VENUE_NAME=fl36VenueName_()||(vr?vr.label:'');
  d.COMPANY=q('会社名');d.CLIENT=String(q('担当者')||'').replace(/\s*様$/,'');
  d.CUSTOMER_TYPE=d.COMPANY?'法人':'個人';
  d.ATTENDEES=String(q('来場人数')||'').replace(/名$/,'');
  d.DATE=formatDateJp_(q('利用日'))+(q('利用時間')?' '+q('利用時間'):'');
  d.EMAIL=f.mailTo||'';
  const fv=q('飲食有無');d.CATERING=fv?((typeof foodText_==='function'?foodText_():fv)):(q('ケータリング区分')||'');
  d.MEAL_PLANS=q('食事プラン')||'';d.DRINK_PLAN=q('ドリンクタイプ')||'';
  d.MEAL_ATT=String(q('お食事人数')||'').replace(/名$/,'');d.DRINK_ONLY_ATT=String(q('飲み放題のみ人数')||'').replace(/名$/,'');
  const cr=rng(q('食事プラン（提供時間帯）')),dr=rng(q('ドリンクタイプ（提供時間帯）'));
  d.CAT_TIME_S=cr.start;d.CAT_TIME_E=cr.end;d.DRK_TIME_S=dr.start;d.DRK_TIME_E=dr.end;
  const em=parseInt(String(q('飲み放題延長分数')||''),10);d.DRINK_EXT=em>0?'あり':'なし';d.EXT_MIN=em>0?String(em):'';
  d.FIRST_DRINK=q('ファーストドリンク用意希望')||'なし';d.FD_DETAIL='';   // 申込書（お客様向け）には備考メモを出さない
  d.MO_VENDOR=q('持込業者名');d.MO_CONTENT=q('持込内容');
  try{d.OPTIONS=tscmOptLines_().map(x=>String(x).replace(/^・/,'')).join('\n');}catch(e){d.OPTIONS='';}
  d.USAGE=q('用途')||'';
  try{d.PRICE_TEXT=(q('ステータス')==='本予約'&&typeof kk56Text_==='function')?(kk56Text_()||''):'';}catch(e){d.PRICE_TEXT='';}
  if(f.final&&Number(f.final.amount)){
    d.FINAL_PRICE=fl36Yen_(f.final.amount)+'（税込）';
    d.FINAL_ITEMS=(f.final.items||[]).filter(it=>String(it.name||'').trim()).map(it=>it.note?{note:true,name:it.name}:{name:it.name,qty:it.qty||'',unit:it.unit||'',unitPrice:(it.unitPrice!==''&&it.unitPrice!=null)?fl36Yen_(it.unitPrice):'',amount:(it.amount!==''&&it.amount!=null)?fl36Yen_(it.amount):''});
  }
  d.PAYMENT=fl36PayMethodText_();d.PAY_NOTE=fl36PayNoteText_();
  const t=new Date(),p2=n=>('0'+n).slice(-2);d.APPROVED_AT=t.getFullYear()+'/'+p2(t.getMonth()+1)+'/'+p2(t.getDate());
  try{d.APPROVED_BY=salesRepText_()||'';}catch(e){d.APPROVED_BY='';}
  try{const fd=oneWeekBeforeBizDay_(q('利用日'));d.FINAL_DEADLINE=fd?fd+' 17:00':'';}catch(e){d.FINAL_DEADLINE='';}
  return d;
}
function fl36MakePdf_(){
  const btn=document.getElementById('fl36PdfBtn'),out=document.getElementById('fl36PdfOut');
  btn.disabled=true;out.textContent='作成中…（数十秒かかる場合があります）';
  google.script.run.withSuccessHandler(function(r){
    btn.disabled=false;
    if(!r||!r.ok||!r.b64){out.textContent='作成できませんでした：'+((r&&r.error)||'原因不明');return;}
    ts49Save_({b64:r.b64,mime:r.mime,fileName:r.name},out);   // ③利用確認書PDFと同じ保存のしかた（Drive のURLは返さない）
  }).withFailureHandler(function(e){btn.disabled=false;out.textContent='作成できませんでした：'+((e&&e.message)||e);}).apiMakeApplicationPdf36(JSON.stringify(fl36AppData_()));
}
function fl36MailText_(){
  const f=fl36State_(),L=[],bar='━━━━━━━━━━━━━━━━━━━━━━━━━━━';
  L.push('ご予約内容と、ご利用にあたっての注意事項をお送りいたします。ご確認をお願いいたします。','');
  L.push(bar,'■ ご予約内容',bar,fl36SummaryText_());
  if(f.final&&Number(f.final.amount)){
    L.push('','■ 最終確定金額：'+fl36Yen_(f.final.amount)+'（税込）');
    (f.final.items||[]).forEach(it=>{if(!String(it.name||'').trim())return;if(it.note)L.push('　'+it.name);else L.push('　・'+it.name+'　'+(it.qty||'')+(it.unit||'')+(it.amount!==''&&it.amount!=null?'　'+fl36Yen_(it.amount):''));});
  }
  const pm=fl36PayMethodText_(),pn=String(fl36PayNoteText_()||'').trim();
  if(pm)L.push('','■ お支払い方法：'+pm);
  if(pn)L.push(pn);
  const n=fl36NotesText_();
  if(n)L.push('',bar,'■ ご利用にあたっての注意事項',bar,n);
  return L.join('\n');
}
function fl36Preview_(){
  const to=(document.getElementById('fl36To').value||'').trim();
  document.getElementById('fl36MailPreview').value='宛先：'+(to||'（未入力）')+'\n件名：【'+fl36VenueName_()+'】ご予約内容とご利用にあたっての注意事項\n\n'+fl36MailText_();
  document.getElementById('fl36SendBtn').disabled=!to;
}
function fl36Send_(){
  const f=fl36State_(),to=(document.getElementById('fl36To').value||'').trim(),btn=document.getElementById('fl36SendBtn'),pv=document.getElementById('fl36MailPreview');
  if(!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(to)){alert('メールアドレスの形式が正しくありません');return;}
  const rl=fl36Rl_();if(!rl){alert('この会場は予約システムからメールを送れません');return;}
  if(!confirm(to+' へ送信します。よろしいですか？'))return;
  btn.disabled=true;pv.value='送信しています…\n\n'+pv.value;
  const name=[q('会社名'),q('担当者')].filter(Boolean).join('\n');
  google.script.run.withSuccessHandler(function(r){
    if(!r||!r.ok){btn.disabled=false;pv.value='送信できませんでした：'+((r&&r.error)||'原因不明');return;}
    f.mailTo=to;f.sent.push({to:r.to,at:r.at});fl36Save_();
    pv.value='送信しました（'+r.at+' → '+r.to+'）。';
    const s=document.getElementById('fl36Sent');if(s)s.textContent='送信履歴：'+f.sent.map(x=>x.at+' → '+x.to).join('／');
  }).withFailureHandler(function(e){btn.disabled=false;pv.value='送信できませんでした：'+((e&&e.message)||e);})
    .apiSendNotesMail36(JSON.stringify({venueName:rl,to:to,name:name,venueLabel:fl36VenueName_(),text:fl36MailText_()}));
}
// ---------- ⑥案件ファイル ----------
const CF36_MAX_=20*1024*1024,CF36_EXT_=/\.(pdf|jpe?g|png|gif|webp|bmp|heic|heif|docx?|xlsx?|pptx?|txt|csv)$/i,CF36_IMG_={};
function cf36Files_(b){b=b||activeBlock();if(!Array.isArray(b.timetableFiles))b.timetableFiles=[];return b.timetableFiles;}
function cf36IsPdf_(f){return /pdf/i.test(String(f&&f.mime||''))||/\.pdf$/i.test(String(f&&f.name||''));}
function cf36IsImg_(f){const m=String(f&&f.mime||'');return m?/^image\//i.test(m):/\.(jpe?g|png|gif|webp|bmp|heic|heif)$/i.test(String(f&&f.name||''));}
function cf36Kind_(f){const n=String(f&&f.name||''),m=String(f&&f.mime||'');if(cf36IsPdf_(f))return 'PDF';if(/word|\.docx?$/i.test(m+' '+n))return 'Word';if(/excel|spreadsheet|\.xlsx?$/i.test(m+' '+n))return 'Excel';if(/csv|\.csv$/i.test(m+' '+n))return 'CSV';if(/powerpoint|presentation|\.pptx?$/i.test(m+' '+n))return 'PowerPoint';if(/^text\//i.test(m)||/\.txt$/i.test(n))return 'テキスト';return 'ファイル';}
function cf36Viewable_(f){return !cf36IsPdf_(f)&&(cf36IsImg_(f)||/^text\/plain/i.test(String(f&&f.mime||''))||/\.txt$/i.test(String(f&&f.name||'')));}
function cf36Render_(){
  const host=document.getElementById('casefiles36');const b=activeBlock();if(!host||!b)return;
  const fs=cf36Files_(b),d=(typeof blockDateShort_==='function')?blockDateShort_(b):'';
  const items=fs.map((f,i)=>{
    const nm=esc(f.name||('ファイル'+(i+1))),img=cf36IsImg_(f),cached=CF36_IMG_[f.driveFileId]||'';
    const view=img?'<img data-cf36="'+esc(f.driveFileId)+'"'+(cached?' src="'+esc(cached)+'"':'')+' alt="'+nm+'" data-i="'+i+'" style="width:100%;height:160px;object-fit:contain;background:#f5f5f7;border-radius:8px;cursor:zoom-in">'
      :'<button type="button" data-cf36open="'+i+'" style="display:flex;align-items:center;justify-content:center;width:100%;height:160px;background:#f5f5f7;border:none;border-radius:8px;font-size:15px;font-weight:600;color:#1d1d1f;cursor:pointer">'+cf36Kind_(f)+'</button>';
    return '<div style="border:1px solid #d2d2d7;border-radius:10px;padding:8px;background:#fff">'+view
      +'<div style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:12px"><span style="flex:1;word-break:break-all">'+(i+1)+'. '+nm+'</span>'
      +'<button type="button" class="toolbtn sec" data-cf36open="'+i+'" style="font-size:12px">'+(cf36Viewable_(f)?'開く':'開く（保存）')+'</button>'
      +'<button type="button" class="toolbtn sec" data-cf36del="'+i+'" style="font-size:12px">削除</button></div></div>';
  }).join('');
  host.innerHTML='<div class="banner">⑥案件ファイル（会場：<b>'+esc(b.venueName||'未入力')+'</b>'+(d?' '+esc(d):'')+'）。タイムテーブル・進行台本・作業届などを複数アップロードできます（PDF・画像・Word・Excel・PowerPoint・テキスト/CSV、1ファイル20MBまで）。日程ごとに別々に保存されます（社内のみ）。</div>'
    +'<div class="cfg"><div class="inl" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><label class="toolbtn" style="cursor:pointer">ファイルを選択（複数可）<input type="file" id="cf36Input" multiple accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.bmp,.heic,.heif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" style="display:none"></label>'
    +'<span id="cf36Status" role="status" aria-live="polite" style="font-size:12px;color:#6e6e73"></span></div>'
    +'<div id="cf36Drop" style="min-height:120px;border:1px dashed #d2d2d7;border-radius:10px;padding:10px">'
    +(fs.length?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">'+items+'</div>':'<div style="padding:30px 0;text-align:center;color:#6e6e73">ファイルを選択、またはここにドラッグ＆ドロップ</div>')
    +'</div></div>';
  const inp=document.getElementById('cf36Input');if(inp)inp.onchange=()=>{const fl=[].slice.call(inp.files||[]);inp.value='';cf36Upload_(fl);};
  const dz=document.getElementById('cf36Drop');
  if(dz){dz.ondragover=e=>{e.preventDefault();dz.style.borderColor='#0066cc';};dz.ondragleave=()=>{dz.style.borderColor='#d2d2d7';};
    dz.ondrop=e=>{e.preventDefault();dz.style.borderColor='#d2d2d7';cf36Upload_(e.dataTransfer?e.dataTransfer.files:[]);};}
  host.querySelectorAll('[data-cf36open]').forEach(x=>x.onclick=()=>cf36Open_(+x.getAttribute('data-cf36open')));
  host.querySelectorAll('[data-cf36del]').forEach(x=>x.onclick=()=>cf36Remove_(+x.getAttribute('data-cf36del')));
  host.querySelectorAll('img[data-cf36]').forEach(x=>x.onclick=()=>{if(x.src&&typeof showImgFull_==='function')showImgFull_(x.src);});
  cf36LoadImgs_(b);
}
function cf36Status_(b,t){const el=document.getElementById('cf36Status');if(el&&b===activeBlock())el.textContent=t;}
function cf36Upload_(list){
  const files=[].slice.call(list||[]);if(!files.length)return;
  const b=activeBlock();let left=files.length;const ng=[];
  const done=()=>{left--;cf36Status_(b,left>0?'アップロード中…（残り'+left+'件）':'');if(left>0)return;
    if(b===activeBlock())cf36Render_();fl36Save_();
    if(ng.length)alert('アップロードできなかったファイルがあります。\n'+ng.join('\n'));};
  cf36Status_(b,'アップロード中…（'+files.length+'件）');
  files.forEach(f=>{
    if(!CF36_EXT_.test(f.name||'')){ng.push(f.name+'（PDF・画像・Word・Excel・PowerPoint・テキスト/CSVのみ）');done();return;}
    if(f.size>CF36_MAX_){ng.push(f.name+'（20MBまで）');done();return;}
    const r=new FileReader();
    r.onload=e=>{google.script.run.withSuccessHandler(res=>{
        if(res&&res.ok)cf36Files_(b).push({driveFileId:res.id,name:res.name,mime:res.mime,at:res.at});
        else ng.push(f.name+'（'+((res&&res.error)||'失敗')+'）');
        done();
      }).withFailureHandler(err=>{ng.push(f.name+'（'+err+'）');done();}).apiUploadCaseFile36(f.name,f.type||'',String(e.target.result||''));};
    r.onerror=()=>{ng.push(f.name+'（読み込めません）');done();};
    r.readAsDataURL(f);
  });
}
function cf36Remove_(i){
  const b=activeBlock(),fs=cf36Files_(b),f=fs[i];if(!f)return;
  if(!confirm('「'+(f.name||'ファイル')+'」をこの日程の案件ファイルから削除します（保管しているファイルも消えます）。よろしいですか？'))return;
  google.script.run.withSuccessHandler(function(){}).withFailureHandler(function(){}).apiTrashCaseFile36(currentCaseId||'',String(b.id||''),f.driveFileId);   // 先に消してから一覧から外す（サーバーは保存済みの一覧で確かめる）
  fs.splice(i,1);cf36Render_();fl36Save_();
}
function cf36Blob_(r){const bin=atob(r.b64||'');const u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);return new Blob([u],{type:r.mime||'application/octet-stream'});}
function cf36Fetch_(b,id,ok,ng){google.script.run.withSuccessHandler(r=>{if(r&&r.ok)ok(r);else ng((r&&r.error)||'開けませんでした');}).withFailureHandler(e=>ng(String(e&&e.message||e))).apiCaseFile36(currentCaseId||'',String(b&&b.id||''),id);}
function cf36LoadImgs_(b){
  const host=document.getElementById('casefiles36');if(!host)return;
  host.querySelectorAll('img[data-cf36]').forEach(el=>{
    const id=el.getAttribute('data-cf36');if(CF36_IMG_[id]||el.getAttribute('data-loading'))return;
    el.setAttribute('data-loading','1');
    cf36Fetch_(b,id,r=>{if(!/^image\//i.test(r.mime||'')){el.alt='画像を表示できません（開くで保存してください）';return;}CF36_IMG_[id]='data:'+r.mime+';base64,'+r.b64;el.src=CF36_IMG_[id];},e=>{el.alt='画像を表示できませんでした（'+e+'）';});
  });
}
function cf36Open_(i){
  const b=activeBlock(),f=cf36Files_(b)[i];if(!f)return;
  const view=cf36Viewable_(f);let w=null;
  if(view){try{w=window.open('','_blank');if(w)w.document.write('<p style="font-family:sans-serif;color:#6e6e73">読み込み中…</p>');}catch(e){w=null;}}   // クリックの直後に開かないとポップアップが止められる
  cf36Status_(b,'「'+(f.name||'ファイル')+'」を読み込み中…');
  cf36Fetch_(b,f.driveFileId,r=>{
    const url=URL.createObjectURL(cf36Blob_(r)),name=f.name||'file';
    if(view&&w){try{w.location.href=url;cf36Status_(b,'');return;}catch(e){}}
    if(w)try{w.close();}catch(e){}
    const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    cf36Status_(b,'「'+name+'」を保存しました（ダウンロードから開けます）');
  },e=>{if(w)try{w.close();}catch(x){}cf36Status_(b,'');alert('「'+(f.name||'ファイル')+'」を開けませんでした：'+e);});
}
// タブを開いたとき・日程や案件を切り替えたとき・ステータスが変わったときに描き直す
document.addEventListener('click',function(e){const t=e.target&&e.target.closest&&e.target.closest('.tabs button');if(!t)return;const k=t.getAttribute('data-tab');if(k==='formlink36')setTimeout(fl36Render_,0);else if(k==='casefiles36')setTimeout(cf36Render_,0);},true);
document.addEventListener('change',function(e){const t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-item')==='ステータス')setTimeout(fl36TabVis_,0);},true);
(function(){const r0=renderAll;renderAll=function(){const x=r0.apply(this,arguments);try{fl36TabVis_();const a=document.querySelector('.tabs button.active');const k=a&&a.getAttribute('data-tab');if(k==='casefiles36')cf36Render_();else if(k==='formlink36')fl36Render_();}catch(e){}return x;};})();
// fl36:end
