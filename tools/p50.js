// #50 項目ごとの備考メモを【会場利用備考】【飲食提供備考】で共有（GPCMボード #149/#255 とそろえる）
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));s=s.replace(a,()=>b)};
R(String.raw`function foodServiceNotes_(){return sectionMemo_('ケータリング');}
function venueRentalNotes_(){
  const lines=[];
  HEARING.forEach(sec=>{if(sec.cat==='ケータリング')return;const m=sectionMemo_(sec.cat);if(m)lines.push(m);});
  return lines.join('\n');
}`,String.raw`// #50 項目ごとの「備考メモ（任意）」に担当が書いた内容（GPCM #149/#255 と同じく備考として共有する。【備考メモ】の段は作らない）
//   マスタの既定メモのまま・未選択（空／なし）・非表示の項目・本文に括弧で出している項目は出さない
const ITEMMEMO50_SKIP_=['ラクラクパック','レイアウト提案','見積送付','見積書URL'];
function itemMemoLines50_(cat){
  const sec=HEARING.find(x=>x.cat===cat);if(!sec)return [];
  const out=[];
  sec.items.forEach(it=>{
    if(ITEMMEMO50_SKIP_.indexOf(it.item)>=0)return;
    const el=getEl(it.item);if(!el)return;
    const row=el.closest('.row');if(row&&row.classList.contains('hidden'))return;
    const v=String(q(it.item)||'').trim();if(!v||v==='なし'||v==='無し')return;
    const mm=qmemo(it.item);if(!mm)return;
    if(mm===String(it.memo||'').split('\n')[0].trim())return;
    out.push('・'+it.item+'：'+mm.replace(/^⇒/,''));
  });
  return out;
}
function foodServiceNotes_(){
  const L=itemMemoLines50_('ケータリング'),m=sectionMemo_('ケータリング');
  if(m)L.push(m);
  return L.join('\n');
}
function venueRentalNotes_(){
  const lines=[];
  HEARING.forEach(sec=>{if(sec.cat==='ケータリング')return;
    const im=itemMemoLines50_(sec.cat);if(im.length){lines.push('〇'+sec.cat+'備考');im.forEach(x=>lines.push(x));}   // #50
    const m=sectionMemo_(sec.cat);if(m)lines.push(m);});
  return lines.join('\n');
}`,'function itemMemoLines50_(');
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
