// #46 お茶・水（ペットボトル24本/1ケース）の発注OP：①運営側オプションのケース数を利用オプションの文面と料金表（共通オプション TEA24/WATER24）の数量へ
//   項目・料金は TSCM_共通マスタ（ヒアリング項目マスタ・共通オプション・料金マスタ）
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));s=s.replace(a,()=>b)};
R(`  var mic=q('マイク');if(mic&&mic!=='なし'&&mic!=='無し')L.push('・マイク：'+mic);`,`  var mic=q('マイク');if(mic&&mic!=='なし'&&mic!=='無し')L.push('・マイク：'+mic);
  TEA46_.forEach(function(t){var n=parseInt(q(t[1]),10)||0;if(n>0)L.push('・'+t[1]+'：'+n+'ケース');});   // #46`);
R(`function ensureStandardFees_(b){
  if(!b.standardFees){
    b.standardFees=STANDARD_OPTIONS.map(o=>({code:o.code,name:o.name,kind:o.kind,price:o.price,qty:'',unit:o.unit,taxType:o.taxType,rate:o.rate}));
  }
  return b.standardFees;
}`,`// #46 お茶・水のケース発注：①のケース数 → 料金表（共通オプション）の数量
const TEA46_=[['TEA24','ペットボトル飲料（お茶）'],['WATER24','ペットボトル飲料（水）']];
function ensureStandardFees_(b){
  if(!b.standardFees){
    b.standardFees=STANDARD_OPTIONS.map(o=>({code:o.code,name:o.name,kind:o.kind,price:o.price,qty:'',unit:o.unit,taxType:o.taxType,rate:o.rate}));
  }
  try{if(b===activeBlock()&&getEl(TEA46_[0][1]))TEA46_.forEach(function(t){
    var n=parseInt(q(t[1]),10)||0,f=b.standardFees.find(function(x){return x.code===t[0];});
    if(!f&&n>0){var o=STANDARD_OPTIONS.find(function(x){return x.code===t[0];});if(o){f={code:o.code,name:o.name,kind:o.kind,price:o.price,qty:'',unit:o.unit,taxType:o.taxType,rate:o.rate};b.standardFees.push(f);}}
    if(f&&(n>0||f.auto46)){f.qty=n>0?String(n):'';f.auto46=n>0;}
  });}catch(e){}
  return b.standardFees;
}`);
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
