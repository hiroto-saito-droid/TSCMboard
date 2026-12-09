// #56 現状確定請求金額（GPCMボードの①「現状確定請求金額」と同じ書き方）。ステータスが本予約のときだけ、ステータスの下に出す。
// TSCMは会場マスタの単価が無いので、金額は手入力（①最低保証 ②スペース料金＝単価×(時間−無料時間) ③オプション料金）。チェックした行だけ合計。
// 値は会場/日程ブロックの kk56 に保存（ヒアリングの項目名・snapshotには入れない）。予約フロー案内メールと、予約システムへ送る本予約に使う
function kk56St_(){const b=activeBlock();if(!b.kk56||typeof b.kk56!=='object')b.kk56={on:{mg:true,sf:true,op:true},mg:'',rate:'',hours:'',freeH:'',op:'',opNote:''};if(!b.kk56.on)b.kk56.on={mg:true,sf:true,op:true};return b.kk56;}
function kk56Num_(v){const n=Number(String(v==null?'':v).replace(/[,，円\s]/g,''));return isFinite(n)&&String(v).trim()!==''?n:null;}
function kk56Hours_(){const m=/(\d{1,2})[:：](\d{2})\s*[～〜~\-－ー]\s*(\d{1,2})[:：](\d{2})/.exec(q('利用時間')||'');if(!m)return null;let s=+m[1]+(+m[2])/60,e=+m[3]+(+m[4])/60;if(e<=s)e+=24;return Math.round((e-s)*100)/100;}
function kk56Eff_(){
  const k=kk56St_(),mg=kk56Num_(k.mg),rate=kk56Num_(k.rate),hrs=kk56Num_(k.hours)!=null?kk56Num_(k.hours):kk56Hours_(),fr=kk56Num_(k.freeH)||0,op=kk56Num_(k.op);
  const sfH=hrs!=null?Math.max(0,Math.round((hrs-fr)*100)/100):null,sf=(rate!=null&&sfH!=null)?Math.round(rate*sfH):null;
  let total=0;if(k.on.mg&&mg!=null)total+=mg;if(k.on.sf&&sf!=null)total+=sf;if(k.on.op&&op!=null)total+=op;
  return {k,mg,rate,hrs,fr,sfH,sf,op,total,any:(k.on.mg&&mg!=null)||(k.on.sf&&sf!=null)||(k.on.op&&op!=null)};
}
function kk56H_(n){return (Math.round(n*100)/100).toString();}
function kk56Text_(){
  if(q('ステータス')!=='本予約')return '';
  const e=kk56Eff_();if(!e.any)return '';
  const url=(typeof mitsumoriLinkUrl_==='function')?mitsumoriLinkUrl_():'';
  const L=['現状確定請求金額: '+e.total.toLocaleString()+'円  （税込）','内訳：'];
  if(e.k.on.mg&&e.mg!=null)L.push('　　①飲食プランの最低保証金額： '+e.mg.toLocaleString()+'円  （税込）');
  if(e.k.on.sf&&e.sf!=null)L.push('　　②会場費：'+e.rate.toLocaleString()+'円×'+kk56H_(e.hrs)+'時間'+(e.fr>0?'―'+kk56H_(e.fr)+'時間無料':'')+'＝'+e.sf.toLocaleString()+'円（税込）');
  if(e.k.on.op&&e.op!=null){L.push('　　③オプション料金：'+e.op.toLocaleString()+'円（税込）');String(e.k.opNote||'').split('\n').map(x=>x.trim()).filter(Boolean).forEach(x=>L.push('　　　・'+x.replace(/^[・\-]\s*/,'')));}
  L.push('　　現状確定請求金額：【'+e.total.toLocaleString()+'円（税込）】※御見積書'+(url?('（'+url+'）参照'):' No.（〇〇〇〇格納URL）参照'));
  return L.join('\n');
}
function kk56Html_(){
  const e=kk56Eff_(),k=e.k,v=x=>esc(x==null?'':String(x)),ck=n=>k.on[n]?' checked':'';
  const autoH=kk56Hours_();
  return '<div class="kk56-h" id="kk56H">現状確定請求金額（本予約時。チェックした行だけ合計し、予約フロー案内メール・予約システムへ反映）</div>'
    +'<div class="kk56-row"><label class="kk56-ck"><input type="checkbox" data-kk56on="mg"'+ck('mg')+'> ①飲食プランの最低保証金額</label><span class="kk56-in"><input type="text" inputmode="numeric" data-kk56="mg" value="'+v(k.mg)+'" placeholder="例 330000" aria-label="①飲食プランの最低保証金額（税込・円）"> 円（税込）</span></div>'
    +'<div class="kk56-row"><label class="kk56-ck"><input type="checkbox" data-kk56on="sf"'+ck('sf')+'> ②会場費（スペース料金）</label><span class="kk56-in"><input type="text" inputmode="numeric" data-kk56="rate" value="'+v(k.rate)+'" placeholder="単価" aria-label="②会場費の1時間あたり単価（税込・円）"> 円 × <input type="text" inputmode="decimal" data-kk56="hours" value="'+v(k.hours)+'" placeholder="'+(autoH!=null?kk56H_(autoH):'時間')+'" aria-label="②会場費の時間（空欄なら利用時間から）" class="kk56-s"> 時間 − <input type="text" inputmode="decimal" data-kk56="freeH" value="'+v(k.freeH)+'" placeholder="0" aria-label="②無料時間（パックの3時間など）" class="kk56-s"> 時間無料 ＝ <b class="kk56-sf">'+(e.sf!=null?e.sf.toLocaleString():'—')+'</b> 円</span></div>'
    +'<div class="kk56-row"><label class="kk56-ck"><input type="checkbox" data-kk56on="op"'+ck('op')+'> ③オプション料金</label><span class="kk56-in"><input type="text" inputmode="numeric" data-kk56="op" value="'+v(k.op)+'" placeholder="合計" aria-label="③オプション料金の合計（税込・円）"> 円（税込）</span></div>'
    +'<textarea data-kk56="opNote" rows="2" placeholder="③の内訳（1行に1品目。例：プロジェクター 11,000円）" aria-label="③オプション料金の内訳">'+esc(k.opNote||'')+'</textarea>'
    +'<div class="kk56-tot" role="status" aria-live="polite">現状確定請求金額（チェックした行の合計）：【<b class="kk56-total">'+e.total.toLocaleString()+'</b> 円（税込）】</div>'
    +'<div class="kk56-note">時間を空欄にすると①の利用時間から数えます。金額は税込で入れてください。</div>';
}
function kk56Recalc_(box){const e=kk56Eff_();const t=box.querySelector('.kk56-total');if(t)t.textContent=e.total.toLocaleString();const s=box.querySelector('.kk56-sf');if(s)s.textContent=e.sf!=null?e.sf.toLocaleString():'—';}
function kk56Mount_(){
  const st=getEl('ステータス');if(!st)return;const fl=st.closest('.field');if(!fl)return;
  let box=fl.querySelector('.kk56-box');
  if(!box){box=document.createElement('div');box.className='kk56-box';box.setAttribute('role','group');box.setAttribute('aria-labelledby','kk56H');fl.appendChild(box);
    st.addEventListener('change',()=>kk56Vis_());
    box.addEventListener('input',ev=>{const n=ev.target.getAttribute('data-kk56');if(n==null)return;kk56St_()[n]=ev.target.value;kk56Recalc_(box);});
    box.addEventListener('change',ev=>{const n=ev.target.getAttribute('data-kk56on');if(n==null)return;kk56St_().on[n]=ev.target.checked;kk56Recalc_(box);});}
  kk56Vis_();
}
function kk56Vis_(){const st=getEl('ステータス');if(!st)return;const box=st.closest('.field').querySelector('.kk56-box');if(!box)return;const on=q('ステータス')==='本予約';box.style.display=on?'':'none';if(on)box.innerHTML=kk56Html_();}
// 予約フロー案内メールの「■ 現状確定金額」：入れてあれば GPCM と同じ書き方に置き換える（未入力なら今までの○○のまま）
(function(){
  const PH='　　　①飲食プランの最低保証金額： ○○○○円  （税込）\n　　　　※スペース料金・オプションは別\n　　　②スペース料金：○○○○円 ×○○時間⁻3時間無料=○○○○円  （税込）\n　　現状確定請求金額（①＋②）：【○○○○円（税込）】\n';
  const t0=tmplYoyakuFlow_;tmplYoyakuFlow_=function(){const s=t0.apply(this,arguments);try{const kt=kk56Text_();if(kt&&s.indexOf(PH)>-1)return s.replace(PH,kt+'\n');}catch(e){}return s;};
  const st=document.createElement('style');st.textContent=[
    '.kk56-box{margin-top:10px;padding:14px 16px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;font-size:13px;line-height:1.6}',
    '.kk56-h{font-weight:600;font-size:13px;margin:0 0 8px}',
    '.kk56-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:6px 0;border-top:1px solid #f0f0f2}',
    '.kk56-ck{display:inline-flex;align-items:center;gap:8px;min-height:44px;min-width:210px;cursor:pointer}.kk56-ck input{width:18px;height:18px}',
    '.kk56-in{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}.kk56-in input{width:130px!important;min-width:0!important;flex:0 0 auto!important;min-height:44px;box-sizing:border-box}.kk56-in input.kk56-s{width:72px!important}',
    '.kk56-box textarea{width:100%;box-sizing:border-box;margin-top:6px;font-size:13px}',
    '.kk56-tot{margin-top:8px;font-weight:600;font-size:14px}.kk56-note{font-size:12px;color:#6e6e73;margin-top:4px}',
    '.kk56-box input:focus-visible,.kk56-box textarea:focus-visible{outline:2px solid #0066cc;outline-offset:2px}'
  ].join('');document.head.appendChild(st);
  const r0=renderHearing;renderHearing=function(){const x=r0.apply(this,arguments);try{kk56Mount_();}catch(e){console.warn('kk56',e);}return x;};
})();
