// #53 本予約を作成（予約システム連携）：グレイドパーク秋葉原・池袋。GPCM の rlBox と同じ流れ（①確認→②送る）。お客様へは何も送らない
let RL53_T_=null,RL53_OK_=false;
// #56 秋葉原・池袋のときだけ「④ 本予約フォーム」タブを出す（GPCMボードの②本予約フォームと同じ位置づけ）。ほかの会場では隠し、開いていたら①へ戻す
function rl53TabVis_(){
  const tb=document.getElementById('tabRl53');if(!tb)return;
  const on=!!rl53Venue_();tb.style.display=on?'':'none';tb.hidden=!on;
  if(!on&&tb.classList.contains('active')){const h=document.querySelector('.tabs button[data-tab="hearing"]');if(h)h.click();}
  if(on)try{rl53Fill_();}catch(e){}
}
['input','change'].forEach(function(t){document.addEventListener(t,function(e){const id=e.target&&e.target.id;if(id==='venueNameInput'||id==='favoriteVenueSelect')setTimeout(rl53TabVis_,0);},true);});
document.addEventListener('click',function(e){const b=e.target&&e.target.closest&&e.target.closest('.tabs button[data-tab="rl53tab"]');if(b)setTimeout(function(){try{rl53Mount_();rl53Fill_();}catch(x){}},0);},true);
function rl53Venue_(){const n=String((activeBlock()||{}).venueName||'');return /秋葉原/.test(n)?'秋葉原':(/池袋/.test(n)?'池袋':'');}
function rl53Html_(){
  return '<section id="rl53Box" aria-labelledby="rl53H"><h2 id="rl53H" class="rl53-h">本予約フォーム（グレイドパーク秋葉原・池袋の予約システムへ送る）</h2>'
    +'<p class="rl53-note">開いている会場・日程の本予約サマリーを、会場の予約システムへ送って本予約を作ります。ここからお客様にメールは送りません（お客様への送付は予約システムの管理画面から）。送れるのはグレイドパーク秋葉原・池袋です。同じ案件を送り直すと、作った予約を最新の内容に更新します。</p>'
    +'<div class="rl53-bar"><label for="rl53Venue" class="rl53-lab">送り先</label><select id="rl53Venue"><option value="">送り先の会場を選択</option></select>'
    +'<button type="button" class="rl53-btn" id="rl53Btn">① 送る内容を確認（まだ送りません）</button></div>'
    +'<div id="rl53Msg" role="status" aria-live="polite" class="rl53-msg"></div>'
    +'<textarea id="rl53Out" readonly rows="10" aria-label="送る内容" placeholder="「① 送る内容を確認」を押すと、送る中身がここに出ます（まだ送りません）"></textarea>'
    +'<div id="rl53Links" class="rl53-links" hidden></div></section>';
}
function rl53Msg_(t,k){const m=document.getElementById('rl53Msg');if(m){m.textContent=t||'';m.className='rl53-msg'+(k?' '+k:'');}}
function rl53Reset_(){RL53_OK_=false;const b=document.getElementById('rl53Btn');if(b){b.textContent='① 送る内容を確認（まだ送りません）';b.classList.remove('pri');}}
function rl53Fill_(){
  const sel=document.getElementById('rl53Venue');if(!sel||!RL53_T_)return;
  const want=sel.value||rl53Venue_();   // 選んであればそのまま。未選択なら開いている会場名から
  sel.innerHTML='<option value="">送り先の会場を選択</option>'+RL53_T_.map(t=>'<option value="'+esc(t.venue)+'"'+(t.ready?'':' disabled')+(t.venue===want&&t.ready?' selected':'')+'>グレイドパーク'+esc(t.venue)+(t.ready?'':'（接続先が未設定）')+'</option>').join('');
}
function rl53Mount_(){
  const pane=document.getElementById('rl53tab');if(!pane||document.getElementById('rl53Box'))return;
  pane.insertAdjacentHTML('beforeend',rl53Html_());
  document.getElementById('rl53Btn').onclick=rl53Create_;
  document.getElementById('rl53Venue').onchange=()=>{rl53Reset_();rl53Msg_('');};
  if(RL53_T_){rl53Fill_();return;}
  if(typeof google!=='undefined'&&google.script&&google.script.run){
    google.script.run.withSuccessHandler(function(r){RL53_T_=Array.isArray(r)?r:[];rl53Fill_();})
      .withFailureHandler(function(e){rl53Msg_('送り先の一覧を読み込めませんでした：'+(e&&e.message||e),'err');}).apiRl53Targets();
  }
}
function rl53Summary_(){
  try{snapshot();}catch(e){}
  const L=[];
  L.push('ボードURL：'+WEBAPP_BASE_URL+'?case='+encodeURIComponent(currentCaseId));
  L.push('ボード会場ブロック：'+activeBlock().id);
  const rep=q('営業担当');if(rep)L.push('営業担当：'+rep);
  let out=L.join('\n')+'\n'+buildOutput(true);
  try{const kt=(typeof kk56Text_==='function')?kk56Text_():'';if(kt)out+='\n\n【現状確定金額】\n'+kt;}catch(e){}   // #56 GPCM #77 と同じく本予約のときだけ
  return out;
}
function rl53Links_(r){
  const box=document.getElementById('rl53Links');if(!box)return;
  while(box.firstChild)box.removeChild(box.firstChild);
  if(!r||(!r.adminUrl&&!r.sheetUrl)){box.hidden=true;return;}
  [['管理画面',r.adminUrl],['予約スプレッドシート',r.sheetUrl]].forEach(([lab,u])=>{
    if(!u)return;const d=document.createElement('div'),s=document.createElement('span'),a=document.createElement('a');
    s.textContent=lab+'：';a.href=u;a.target='_blank';a.rel='noopener';a.textContent=lab+'を開く';d.appendChild(s);d.appendChild(a);box.appendChild(d);});
  const n=document.createElement('div');n.className='rl53-note';n.textContent='お客様への送付は管理画面から行ってください。ここでは何も送っていません。';box.appendChild(n);
  box.hidden=false;
}
function rl53Create_(){
  const sel=document.getElementById('rl53Venue'),btn=document.getElementById('rl53Btn'),out=document.getElementById('rl53Out');
  if(sel&&!sel.value)rl53Fill_();
  const v=sel?sel.value:'';
  if(!v){rl53Msg_('送り先の会場を選んでください。','err');if(sel)sel.focus();return;}
  if(!currentCaseId){rl53Msg_('先に上の「保存」で案件を保存してください（予約システムの予約とボードの案件をつなぐため）。','err');return;}
  const bv=rl53Venue_();
  if(bv!==v){rl53Msg_('いま開いている会場（'+(activeBlock().venueName||'会場未入力')+'）と送り先（グレイドパーク'+v+'）が違います。会場名を確かめてください。','err');return;}
  if(!q('利用日')){rl53Msg_('利用日が入っていません。','err');return;}
  const summary=rl53Summary_();
  if(!RL53_OK_){
    out.value=['■ 送り先：グレイドパーク'+v,'','■ 本予約サマリー',summary,'','この内容で予約システムへ送ります。よければ「② この内容で予約システムへ送る」を押してください。','※ここからお客様にメールは送りません。'].join('\n');
    btn.textContent='② この内容で予約システムへ送る';btn.classList.add('pri');RL53_OK_=true;
    rl53Msg_('送る内容を下に出しました。まだ送っていません。');return;
  }
  btn.disabled=true;btn.setAttribute('aria-busy','true');rl53Msg_('予約システムへ送っています…');rl53Links_(null);
  google.script.run.withSuccessHandler(function(r){
    btn.disabled=false;btn.removeAttribute('aria-busy');rl53Reset_();
    if(!r||!r.ok){rl53Msg_('作成できませんでした：'+((r&&r.error)||'原因不明'),'err');return;}
    out.value=[(r.updated?'同じ案件の予約を最新の内容に更新しました':'本予約を作りました'),'　会場：'+r.venueName,'　予約ID：'+r.id,'',r.next].join('\n');
    rl53Msg_(r.updated?'予約を更新しました（予約ID '+r.id+'）。':'本予約を作りました（予約ID '+r.id+'）。','ok');rl53Links_(r);
  }).withFailureHandler(function(e){btn.disabled=false;btn.removeAttribute('aria-busy');rl53Msg_('作成できませんでした：'+(e&&e.message||e),'err');})
    .apiRl53Create(JSON.stringify({venueName:v,summary:summary}));
}
(function(){
  const st=document.createElement('style');st.textContent=[
    '#rl53Box{max-width:880px;margin:0 auto;padding:20px 22px;border:1px solid #e8e8ed;border-radius:14px;background:#fff}#rl53Box .rl53-h{font-size:19px!important;font-weight:600!important;color:#1d1d1f!important;margin:0 0 6px!important;padding:0!important;background:none!important;border:0!important;letter-spacing:0}',
    '#rl53Box .rl53-note{font-size:12px;color:#6e6e73;line-height:1.6;margin:6px 0}',
    '#rl53Box .rl53-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
    '#rl53Box .rl53-lab{font-size:13px;color:#1d1d1f}',
    '#rl53Box select{min-height:44px;font-size:14px;min-width:200px}',
    '#rl53Box .rl53-btn{min-height:44px!important;padding:0 20px!important;border-radius:999px!important;border:1px solid #0066cc!important;background:#fff!important;color:#0066cc!important;font-size:14px!important;cursor:pointer;box-shadow:none!important}',
    '#rl53Box .rl53-btn.pri{background:#0066cc!important;color:#fff!important}',
    '#rl53Box .rl53-btn:disabled{opacity:.5;cursor:progress}',
    '#rl53Box .rl53-btn:focus-visible,#rl53Box select:focus-visible{outline:2px solid #0066cc;outline-offset:2px}',
    '#rl53Box textarea{width:100%;box-sizing:border-box;min-height:160px;font-size:13px;line-height:1.5}',
    '#rl53Box .rl53-msg{font-size:13px;line-height:1.6;color:#1d1d1f;min-height:1em;margin:4px 0}#rl53Box .rl53-msg.err{color:#b3261e}',
    '#rl53Box .rl53-links{margin-top:8px;padding:10px 12px;border:1px solid #e8e8ed;border-radius:8px;font-size:13px;line-height:1.9}#rl53Box .rl53-links a{color:#0066cc}',
    '@media (max-width:640px){#rl53Box .rl53-bar>*{flex:1 1 100%}}'
  ].join('');document.head.appendChild(st);
  const r0=renderHearing;renderHearing=function(){const x=r0.apply(this,arguments);try{rl53Mount_();rl53TabVis_();}catch(e){console.warn('rl53',e);}return x;};
})();
