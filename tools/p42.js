// #42 METAと①基本内容を分ける（GPCMボードと同じ）／#43 飲み放題のみ人数は値があるときだけテキストに
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));s=s.replace(a,()=>b)};
// 1) 並べ替え（項目マスタは変えない）
R(`function isOwnFood41_(v){`,`// #42 GPCMボードと同じく、METAは管理用の6項目だけ。会社名・担当者は①基本内容の先頭、見積送付・見積書URLは①基本内容の末尾へ
const META42_=['顧客管理URL','予約管理URL','予約管理番号','予約サイト','営業担当','ステータス'];
const REQ42_=['会社名','担当者','見積送付'];   // METAから移した必須項目（必須のまま）
function metaSplit42_(){
  const meta=HEARING.find(s=>s.cat==='META'),base=HEARING.find(s=>s.cat==='基本情報');if(!meta||!base)return;
  const keep=[],move=[];meta.items.forEach(it=>(META42_.indexOf(it.item)>-1?keep:move).push(it));
  keep.sort((a,b)=>META42_.indexOf(a.item)-META42_.indexOf(b.item));meta.items=keep;
  const head=move.filter(it=>it.item==='会社名'||it.item==='担当者'),tail=move.filter(it=>!(it.item==='会社名'||it.item==='担当者'));
  base.items=head.concat(base.items,tail);
}
function isRequired42_(cat,item){return (cat==='META'&&META_OPTIONAL_ITEMS_.indexOf(item)===-1)||REQ42_.indexOf(item)>-1;}
function isOwnFood41_(v){`,'function metaSplit42_(');
R(`ensureStatusItem41_();ensureHeadcountItems_();done();`,`ensureStatusItem41_();ensureHeadcountItems_();metaSplit42_();done();`);
// 2) 必須の判定
R(`  const sec=HEARING.find(s=>s.cat==='META');
  if(!sec)return [];
  return sec.items.filter(it=>META_OPTIONAL_ITEMS_.indexOf(it.item)===-1&&!q(it.item)).map(it=>it.item);`,
`  const out=[];HEARING.forEach(sec=>sec.items.forEach(it=>{if(isRequired42_(sec.cat,it.item)&&!q(it.item))out.push(it.item);}));   // #42 METAと①基本内容の必須
  return out;`);
R(`      const required=sec.cat==='META'&&META_OPTIONAL_ITEMS_.indexOf(it.item)===-1;`,`      const required=isRequired42_(sec.cat,it.item);   // #42`);
s=s.split(`alert('①ヒアリングシートのMETA区分が未入力のため保存できません。\\n未入力項目: '`).join(`alert('①ヒアリングシートのMETA・①基本内容の必須項目が未入力のため保存できません。\\n未入力項目: '`);
// 3) 会場の行は①基本内容の先頭へ
R(`    const metaVenueRow=(sec.cat==='META')?`,`    const metaVenueRow=(sec.cat==='基本情報')?`);
// 4) #43 飲み放題のみ：値があるときだけ
R(`    L.push('お食事人数：'+(q('お食事人数')||'')+'名　飲み放題のみ：'+(q('飲み放題のみ人数')||'')+'名');  // GPCMと揃える(#33)`,
`    L.push('お食事人数：'+(q('お食事人数')||'')+'名'+(q('飲み放題のみ人数')?'　飲み放題のみ：'+q('飲み放題のみ人数')+'名':''));  // GPCMと揃える(#33)・#43 値があるときだけ`);
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
