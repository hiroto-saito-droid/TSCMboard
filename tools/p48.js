// #48 本予約サマリーを GPCMボードと同じ並び・見出しに（TSCMの項目で）／本予約サマリー・最終確定・前日共有の末尾に「■前日共有リンク」（#47 の共有リンク）
//   GPCM：会場→会社名/団体名→担当者→ご予約日時→人数→用途→飲食有無→レイアウト→事前レイアウト→ラクラクパック→スペース安心補償
//         →【利用オプション】（無ければ・なし）→【ケータリング詳細】→【持込詳細】→【会場利用備考】→【飲食提供備考】
//   TSCM だけの「会場住所」は会場の次に残す。【設備】【会場固有オプション】は【利用オプション】にまとめる（GPCMと同じ）。
//   前日共有の【利用オプション】もお茶・水（#46）を含む tscmOptLines_ に。
const fs=require('fs');const F=__dirname+'/../src/IndexScript.html';let s=fs.readFileSync(F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;
const R=(a,b,mark)=>{if(s.includes(mark||b))return;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));s=s.replace(a,()=>b)};
// 1) 本予約サマリー本体
const i0=s.indexOf('function buildOutput(includeHeader){'),i1=s.indexOf('function doExport(){document.getElementById(\'outText\').value=buildOutput();}');
if(!s.includes('#48 本予約サマリー')){
  if(i0<0||i1<0||i1<i0)throw new Error('buildOutput の位置');
  s=s.slice(0,i0)+`function buildOutput(includeHeader){   // #48 本予約サマリー：GPCMボードの buildOutput と同じ並び・見出し（TSCMの項目で）
  if(includeHeader==null)includeHeader=true;
  const b=activeBlock();
  const L=[];
  if(includeHeader){
    L.push('顧客管理URL：'+q('顧客管理URL'));
    L.push('予約管理URL：'+q('予約管理URL'));
    L.push('予約管理番号：'+q('予約管理番号'));
    L.push('見積書URL：'+mitsumoriLinkUrl_());
    L.push('');
  }
  L.push('会場：'+(b.venueName||''));
  if(b.venueAddress)L.push('会場住所：'+b.venueAddress);
  if(q('会社名'))L.push('会社名/団体名：'+q('会社名'));
  L.push('担当者：'+withSama(q('担当者')));
  const d=q('利用日'),tm=q('利用時間');
  L.push('ご予約日時：'+d+(tm?' '+tm:''));
  L.push('人数：'+withN(q('来場人数')||''));
  if(String(q('用途')||'').trim())L.push('用途：'+String(q('用途')).trim());
  if(getEl('飲食有無'))L.push('飲食有無：'+foodText_());
  if(q('レイアウト提案'))L.push('レイアウト：'+layoutText_());
  L.push('事前レイアウト：'+(q('事前レイアウト')||'なし'));
  rakuLines48_().forEach(x=>L.push(x));
  const anshin=q('スペース安心補償');if(anshin&&anshin!=='なし')L.push('スペース安心補償：'+anshin);
  const opt=tscmOptLines_();
  L.push('');L.push('【利用オプション】');if(opt.length)opt.forEach(x=>L.push(x));else L.push('・なし');
  const fv=q('飲食有無'),kbn=q('ケータリング区分');
  const showCatering=fv?(isOwnFood41_(fv)||fv==='併用'):(kbn&&kbn!=='なし'&&kbn!=='持込');
  if(showCatering){
    L.push('');L.push('【ケータリング詳細】');
    L.push('お食事プラン：'+(q('食事プラン')||''));
    L.push('ドリンクプラン：'+(q('ドリンクタイプ')||''));
    {const _dxn=drinkExtensionNote_();if(_dxn)L.push(_dxn);}   // ※飲み放題延長あり:〇〇分 (#32)
    L.push('お食事人数：'+(q('お食事人数')||'')+'名'+(q('飲み放題のみ人数')?'　飲み放題のみ：'+q('飲み放題のみ人数')+'名':''));   // #33・#43
    L.push('ケータリング時間：'+serveTimeText_('食事プラン（提供時間帯）'));
    L.push('飲み放題時間：'+serveTimeText_('ドリンクタイプ（提供時間帯）'));
  }
  tscmMochikomiLines_().forEach(x=>L.push(x));
  const venueNotes=venueRentalNotes_();
  if(venueNotes){L.push('');notesHead48_(venueNotes,'【会場利用備考】').split('\\n').forEach(x=>L.push(x));}
  const foodNotes=foodServiceNotes_();
  if(foodNotes){L.push('');notesHead48_(foodNotes,'【飲食提供備考】').split('\\n').forEach(x=>L.push(x));}
  return L.join('\\n');
}
// #48 見出しが本文の先頭にすでにあれば重ねない（GPCM notesHead157_ と同じ）
function notesHead48_(t,head){t=String(t||'').trim();if(!t)return '';if(t.indexOf(head)===0)return t;return head+'\\n'+t.split('\\n').filter(x=>x.trim()!==head).join('\\n');}
// #48 ラクラクパックの行（前日共有と同じ書き方：フル＝あり、ライト＝【片付込】）
function rakuLines48_(){
  const rk=q('ラクラクパック'),rkm=qmemo('ラクラクパック');
  if(rk==='フル')return ['ラクラクパック：あり'+(rkm?'（'+rkm+'）':'')];
  if(rk==='ライト')return ['ラクラクパック：なし','【片付込】ラクラクパック：あり'+(rkm?'（'+rkm+'）':'')];
  return ['ラクラクパック：なし'];
}
// #48 本予約サマリー・最終確定・前日共有の末尾に「■前日共有リンク：」（GPCMボード #201/#218/#242 と同じ。未保存の案件は保存後に押し直す）
function zenLink48_(t,btn){
  const base=t.value.replace(/\\s+$/,'');
  const put=url=>{if(t.value.indexOf(base)!==0)return;t.value=base+'\\n\\n■前日共有リンク：'+url;};
  if(!currentCaseId){put('（案件を保存してから、もう一度「'+btn+'」を押すと入ります）');return;}
  put('発行中…');
  google.script.run.withSuccessHandler(r=>{put(r&&r.ok?r.url:'（発行できませんでした。ボード側で再度お試しください）');})
    .withFailureHandler(()=>{put('（発行できませんでした。ボード側で再度お試しください）');})
    .apiIssueConfirmShareLink(currentCaseId,activeBlock().id);
}
function doExport(){const t=document.getElementById('outText');t.value=buildOutput();zenLink48_(t,'本予約サマリーを生成');}`+s.slice(i1+'function doExport(){document.getElementById(\'outText\').value=buildOutput();}'.length);
}
// 2) 最終確定・前日共有にもリンク
R(`    const build=(amountLine)=>{t.value=(kind==='houkoku'?tmplHoukoku_(amountLine):tmplIsshukan_(amountLine));};`,
`    const build=(amountLine)=>{t.value=(kind==='houkoku'?tmplHoukoku_(amountLine):tmplIsshukan_(amountLine));if(kind==='isshukan')zenLink48_(t,'最終確定');};   // #48`);
R(`  const fn=kind==='yoyakuflow'?tmplYoyakuFlow_:tmplZenjitsu_;
  document.getElementById('outText').value=fn();`,`  const fn=kind==='yoyakuflow'?tmplYoyakuFlow_:tmplZenjitsu_;
  document.getElementById('outText').value=fn();
  if(kind==='zenjitsu')zenLink48_(document.getElementById('outText'),'前日共有');   // #48`);
// 3) 前日共有の【利用オプション】はお茶・水も含む共通の行で
R(`  const optLines=[];
  const proj=q('プロジェクター・スクリーン'); if(proj&&proj!=='なし'&&proj!=='無し')optLines.push('・プロジェクター・スクリーン：'+proj);
  const mic=q('マイク'); if(mic&&mic!=='なし'&&mic!=='無し')optLines.push('・マイク：'+mic);
  ensureFreeFees_(b).filter(freeFeeOn_).forEach(o=>optLines.push('・'+(o.name||'(品目名未入力)')+'：あり'));`,
`  const optLines=tscmOptLines_();   // #48 設備・お茶・水（#46）・会場固有オプション（本予約サマリー・成約報告と同じ）`);
R(`// (TSCMには共有リンクの仕組みが無いため、テキスト版のみ)。`,`// (#48 末尾に前日共有リンク。#47 で共有リンクができた)。`);
if(s!==s0)fs.writeFileSync(F,cr?s.split('\n').join('\r\n'):s);console.log(s!==s0?'入れた':'同じ');
