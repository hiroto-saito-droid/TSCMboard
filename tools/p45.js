// #45 営業担当をGPCMボードと同じ仕様に（選択式＋その他は手入力・社用携帯つき）
//   選択肢はマスタ（TSCM_共通マスタ「ヒアリング項目マスタ」）で持つ。ここでは表示・読み書き・出力だけ
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));s=s.replace(a,()=>b)};
// 1) 名前の取り出し・社用携帯（GPCMボード #165 と同じ表）
R(`function salesRepText_(){return String(q('営業担当')||'').trim();}`,
`// #45 営業担当（GPCMボードと同じ）：「その他（名前）」は名前だけにする
function salesRepText_(){const v=String(q('営業担当')||'').trim(),m=/^その他（(.*)）$/.exec(v);return m?m[1].trim():(v==='その他'?'':v);}
// #45 営業担当の社用携帯（GPCMボード #165 と同じ。「齋藤」だけは齋藤(洸)、「齊藤」だけは齊藤(由)）
var SALES_TEL165_ = {'森山':'070-3194-6530','安達':'080-4800-1474','佐々木':'070-1641-3268','新井':'080-7037-8315','齋藤(洸)':'080-7037-9283','齋藤洸翔':'080-7037-9283','齋藤':'080-7037-9283','清水':'070-1597-5297','関口':'070-6578-3004','竹内':'070-3364-3590','森田':'080-7037-8253','山本':'090-8476-9077','松本':'080-7037-9516','齊藤(由)':'080-7037-9165','齊藤由也':'080-7037-9165','齊藤':'080-7037-9165'};
function salesWithTel165_(n) { n = String(n || '').trim(); if (!n) return ''; if (/\\d{2,4}-\\d{2,4}-\\d{3,4}/.test(n)) return n; var k = n.normalize('NFKC').replace(/\\s+/g, ''); var t = SALES_TEL165_[k] || ''; return t ? n + '（' + t + '）' : n; }`,'function salesWithTel165_(');
// 2) 選択肢に無い名前（自由入力だったころの案件）は「その他（名前）」で開く。名前を消さない
R(`    const legacy=LEGACY_SELECT_VALUES_[el.getAttribute('data-item')];
    if(legacy&&legacy[v]&&![...el.options].some(o=>o.value===v))v=legacy[v];`,
`    const legacy=LEGACY_SELECT_VALUES_[el.getAttribute('data-item')];
    if(legacy&&legacy[v]&&![...el.options].some(o=>o.value===v))v=legacy[v];
    if(el.getAttribute('data-item')==='営業担当'&&String(v||'').trim()&&!/^その他（.*）$/.test(String(v))&&![...el.options].some(o=>o.value===v)){   // #45 選択肢に無い名前
      const k=String(v).normalize('NFKC').replace(/\\s+/g,''),hit=[...el.options].find(o=>o.value&&o.value.normalize('NFKC').replace(/\\s+/g,'')===k);
      v=hit?hit.value:'その他（'+String(v).trim()+'）';
    }`);
// 3) 出力は名前（社用携帯つきは GPCM と同じ箇所：利用確認書・外注スプシ）
R(`    +venueName+'を運営しております、株式会社あどばるの'+(q('営業担当')||'')+'でございます。\\n\\n'`,
`    +venueName+'を運営しております、株式会社あどばるの'+(salesRepText_()||'')+'でございます。\\n\\n'   // #45`);
R(`<input id="confSalesRep" type="text" value="\${esc(q('営業担当')||'')}"`,`<input id="confSalesRep" type="text" value="\${esc(salesWithTel165_(salesRepText_()))}"`);
R(`    salesRep:q('営業担当'),attendant:cf.attendant,`,`    salesRep:salesWithTel165_(salesRepText_()),attendant:cf.attendant,   // #45 GPCMと同じく社用携帯つき`);
R(`    sales:salesRepText_(),status:q('ステータス'),venueId:'',`,`    sales:salesWithTel165_(salesRepText_()),status:q('ステータス'),venueId:'',`);
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
