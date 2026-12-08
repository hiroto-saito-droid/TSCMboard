// #41 ステータス項目の追加（GPCMと同じ選択肢）・飲食有無の選択肢をGPCMと共通に（パックプランは除く）
//   どちらもマスタに同名の行があればそちらを優先（ensureFoodItem_ と同じ考え方）
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');
const CRLF='\r\n';const cr=s.includes(CRLF);s=s.split(CRLF).join('\n');const s0=s;
const R=(a,b)=>{if(s.includes(b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,60));s=s.replace(a,()=>b)};
const FOOD="['なし','持込','併用','オードブル','自:未定','社内利用','キッチンOP','外注(VTC)','外注(結)']";
R(`sec.items.splice(idx,0,{item:'飲食有無',type:'select',options:['自社','持込','併用','外注(VTC)','外注(結)'],value:'',memo:''});
}`,`sec.items.splice(idx,0,{item:'飲食有無',type:'select',options:FOOD41_.slice(),value:'',memo:''});
}
// #41 GPCMボードと共通の選択肢（パックプランはTSCMに無いので除く）。旧「自社」は「自:未定」に読み替える。
const FOOD41_=${FOOD};
const STATUS41_=['問合せ','自己仮','仮予約','本予約','失注','見積確定'];
function ensureStatusItem41_(){
  if(HEARING.some(s=>s.items.some(i=>i.item==='ステータス')))return;
  const sec=HEARING.find(s=>s.cat==='META');if(!sec)return;
  let idx=sec.items.findIndex(i=>i.item==='予約サイト');idx=idx>-1?idx+1:sec.items.length;
  sec.items.splice(idx,0,{item:'ステータス',type:'select',options:STATUS41_.slice(),value:'',memo:''});
}
function isOwnFood41_(v){return v==='自社'||/^自:/.test(v||'');}`);
R(`const LEGACY_SELECT_VALUES_={'見積送付':{'送付済':'作成済'}};`,`const LEGACY_SELECT_VALUES_={'見積送付':{'送付済':'作成済'},'飲食有無':{'自社':'自:未定'}};`);
R(`const META_OPTIONAL_ITEMS_=['予約管理URL','予約管理番号','見積書URL'];`,`const META_OPTIONAL_ITEMS_=['予約管理URL','予約管理番号','見積書URL','ステータス'];   // #41 ステータスは任意（古い案件も保存できるように）`);
R(`ensureMitsumoriUrlItem_();ensureFoodItem_();ensureHeadcountItems_();done();`,`ensureMitsumoriUrlItem_();ensureFoodItem_();ensureStatusItem41_();ensureHeadcountItems_();done();`);
R(`const showCatering=fv?(fv==='自社'||fv==='併用'):(kbn&&kbn!=='なし'&&kbn!=='持込');`,`const showCatering=fv?(isOwnFood41_(fv)||fv==='併用'):(kbn&&kbn!=='なし'&&kbn!=='持込');`);
R(`const STATUS_COLOR={'問合せ':'#0ea5e9','仮予約':'#d97706','本予約':'#f43f5e','失注':'#64748b','見積確定':'#8b5cf6'};`,`const STATUS_COLOR={'問合せ':'#0ea5e9','自己仮':'#d97706','仮予約':'#d97706','本予約':'#f43f5e','失注':'#64748b','見積確定':'#8b5cf6'};`);
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join(CRLF):s);console.log(s!==s0?'入れた':'同じ');
