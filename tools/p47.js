// #47 ③利用確認書の共有リンク（GPCMボードと同じ：閲覧専用・Googleログイン＋メール確認コード・利用日まで/発行から14日・アクセス履歴）
//   共有ビューは GPCM の共有ビュー（public-calc、同じURL）で TSCM の案件も開く（GPCMboard #254）。
//   ボード側はトークンの発行・無効化・保存時の引き継ぎ・アクセス履歴（この案件の分だけ）を持つ。
const fs=require('fs');const D=__dirname+'/../src/';
const rw=(F,fn)=>{let s=fs.readFileSync(D+F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;s=fn(s);if(s!==s0)fs.writeFileSync(D+F,cr?s.split('\n').join('\r\n'):s);return s!==s0;};
const R=(s,a,b,mark)=>{if(s.includes(mark||b))return s;if(s.split(a).length!==2)throw new Error('目印:'+a.slice(0,70));return s.replace(a,()=>b);};
// 1) サーバー：発行・無効化・アクセス履歴・保存時の引き継ぎ
fs.writeFileSync(D+'Share47.gs',`/************************************************************
 * #47 ③利用確認書の共有リンク（GPCMボードと同じ仕組み）
 *   閲覧は GPCM の共有ビュー（別プロジェクト public-calc、書き込み関数を持たない）で行う。
 *   ここではトークンの発行・無効化・アクセス履歴の表示だけを行う（このボードは社内ドメイン限定）。
 *   ・リンクには案件ID・会場/日程ID・ランダムのトークン（128bit）が要る。無効化すれば後から失効できる
 *   ・閲覧にはGoogleログイン＋その場で届くメール確認コード（adval.jp はコード不要）。監査ログに残る
 *   ・期限：ご利用日の翌日から見られない。発行から14日（利用日が先なら利用日の14日前を基準にして利用日まで持たせる）
 ************************************************************/
var TS47_PUBLIC_CONFIRM_BASE_URL = 'https://script.google.com/macros/s/AKfycbzHNvVh0M2fbaQkOavnIAcT4pdOUKhxMkoqZYVAruqFKMcvQxBLVA9LokGTi0P5cyp5yQ/exec';
var TS47_AUDIT_LOG_SPREADSHEET_ID = '1Rzq2vzUicOLAQDKjfMAY10Hzgdk0Nu8a4Xk3yQLZDvY';   // 共有ビューの監査ログ（GPCMと共通）
var TS47_SHARE_MAX_AGE_DAYS = 14;
var TS47_SHARE_FIELDS = ['shareToken', 'shareIssuedAt'];
function ts47AddDays_(dateStr, days) {
  var p = dateStr.split('-'), d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
  d.setUTCDate(d.getUTCDate() + days);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}
function ts47IssuedAt_(block) {
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  var d = (block && block.snap && block.snap.vals && block.snap.vals['利用日']) || '';
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(d)) return today;
  var lim = ts47AddDays_(d, -TS47_SHARE_MAX_AGE_DAYS);
  return lim > today ? lim : today;
}
function ts47ShareUrl_(caseId, blockId, token) {
  return TS47_PUBLIC_CONFIRM_BASE_URL + '?ci=' + encodeURIComponent(caseId) + '&b=' + encodeURIComponent(blockId) +
    '&t=' + encodeURIComponent(token) + '&openExternalBrowser=1';   // LINE で開いたときは外部ブラウザで（PDFを保存できるように）
}
function ts47FindRow_(sh, caseId) {
  var lastRow = sh.getLastRow();
  if (lastRow < 2 || !caseId) return 0;
  var ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(caseId)) return i + 2;
  return 0;
}
function ts47Blocks_(cell) { try { return JSON.parse(String(cell || '') || '[]') || []; } catch (e) { return []; } }
// 保存時：画面から来たトークンは使わず、保存済みのものを引き継ぐ（古い画面で保存してもリンクが消えない・書き換えられない）
function ts47KeepShare_(blocks, oldCell) {
  var old = {};
  ts47Blocks_(oldCell).forEach(function (b) { if (b && b.id != null) old[String(b.id)] = b; });
  (blocks || []).forEach(function (b) {
    if (!b) return;
    TS47_SHARE_FIELDS.forEach(function (k) { delete b[k]; });
    var o = old[String(b.id)];
    if (o) TS47_SHARE_FIELDS.forEach(function (k) { if (o[k]) b[k] = o[k]; });
  });
  return blocks || [];
}
function apiIssueConfirmShareLink(caseId, blockId) {
  return cs_withLock_(function () {
    try {
      var sh = cs_getSheet_(), row = ts47FindRow_(sh, caseId);
      if (!row) return { ok: false, error: '案件が見つかりません(先に保存してください)' };
      var cell = sh.getRange(row, 10), blocks = ts47Blocks_(cell.getValue()), block = null;
      for (var j = 0; j < blocks.length; j++) if (String(blocks[j].id) === String(blockId)) { block = blocks[j]; break; }
      if (!block) return { ok: false, error: '会場/日程が見つかりません(先に保存してください)' };
      var changed = false;
      if (!block.shareToken) { block.shareToken = Utilities.getUuid().replace(/-/g, ''); changed = true; }
      var iss = ts47IssuedAt_(block);
      if (!block.shareIssuedAt || String(block.shareIssuedAt) < iss) { block.shareIssuedAt = iss; changed = true; }
      if (changed) cell.setValue(JSON.stringify(blocks));
      console.log('[監査] TSCM共有リンク発行 ' + caseId + ' ' + blockId + ' ' + om_activeUserEmail_());
      return { ok: true, url: ts47ShareUrl_(caseId, blockId, block.shareToken) };
    } catch (e) { return { ok: false, error: '発行できませんでした。時間をおいて再度お試しください。' }; }
  });
}
function apiRevokeConfirmShareLink(caseId, blockId) {
  return cs_withLock_(function () {
    try {
      var sh = cs_getSheet_(), row = ts47FindRow_(sh, caseId);
      if (!row) return { ok: false, error: '案件が見つかりません' };
      var cell = sh.getRange(row, 10), blocks = ts47Blocks_(cell.getValue()), found = false;
      for (var j = 0; j < blocks.length; j++) if (String(blocks[j].id) === String(blockId)) { TS47_SHARE_FIELDS.forEach(function (k) { delete blocks[j][k]; }); found = true; break; }
      if (!found) return { ok: false, error: '会場/日程が見つかりません' };
      cell.setValue(JSON.stringify(blocks));
      console.log('[監査] TSCM共有リンク無効化 ' + caseId + ' ' + blockId + ' ' + om_activeUserEmail_());
      return { ok: true };
    } catch (e) { return { ok: false, error: '無効化できませんでした。時間をおいて再度お試しください。' }; }
  });
}
// アクセス履歴：共有ビューの監査ログのうち、この案件の分だけ（GPCMの案件は見せない）
function apiGetShareAccessLog47(caseId, limit) {
  caseId = String(caseId || '');
  if (!caseId) return [];
  limit = Math.min(Math.max(Number(limit) || 200, 1), 500);
  var ss = SpreadsheetApp.openById(TS47_AUDIT_LOG_SPREADSHEET_ID);
  var sh = ss.getSheetByName('log') || ss.getSheets()[0];
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var start = Math.max(2, lastRow - 5000 + 1);
  var rows = sh.getRange(start, 1, lastRow - start + 1, 5).getValues(), out = [];
  for (var i = rows.length - 1; i >= 0 && out.length < limit; i--) {
    var r = rows[i];
    if (String(r[1] || '') !== caseId) continue;
    out.push({ time: (r[0] instanceof Date) ? Utilities.formatDate(r[0], 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss') : String(r[0]), email: String(r[3] || ''), result: String(r[4] || '') });
  }
  return out;
}
`);
// 2) 保存：画面から来たトークンは捨て、保存済みのものを引き継ぐ（発行・無効化と同時に走らないように順番に）
const om=rw('OptionMaster.gs',s=>{
  s=R(s,`function saveCase(payloadJson) {
  var payload = JSON.parse(payloadJson);`,`function saveCase(payloadJson) {   // #47 共有リンクの発行・無効化と同時に書かないよう順番に
  return cs_withLock_(function () { return saveCaseLocked47_(payloadJson); });
}
function saveCaseLocked47_(payloadJson) {
  var payload = JSON.parse(payloadJson);`);
  s=R(s,`  var dataStr = JSON.stringify(payload.blocks || []);
  var venueName`,`  var dataStr = JSON.stringify(ts47KeepShare_(payload.blocks || [], ''));   // #47 新しい行は共有リンクなし
  var venueName`);
  s=R(s,`          var row = i + 2;
          // C:更新日時`,`          var row = i + 2;
          dataStr = JSON.stringify(ts47KeepShare_(payload.blocks || [], sh.getRange(row, 10).getValue()));   // #47 発行済みの共有リンクを引き継ぐ
          // C:更新日時`);
  return s;});
// 3) 画面：③のいちばん下に共有リンク（GPCMと同じ並び。絵文字は使わない）
const ix=rw('IndexScript.html',s=>{
  s=R(s,`    <div id="pdfResult" style="font-size:12px;color:#94a3b8;margin-top:8px"></div></div>\`;
  updatePayNote();`,`    <div id="pdfResult" style="font-size:12px;color:#94a3b8;margin-top:8px"></div></div>
  <div class="cfg"><h3>◆共有リンク（当日スタッフ閲覧用）</h3>
    <div style="font-size:12px;color:#6e6e73;margin-bottom:8px;line-height:1.6">この「③利用確認書」を共有できます（GPCMボードと同じ共有ビュー）。<b>閲覧・PDF保存・当日追加料金の試算のみ</b>で、編集や保存はできません。発行後にこの案件を保存すると、リンクの内容にもその場で反映されます。<b>公開期限はご利用日中まで</b>です。<br>閲覧には<b>Googleアカウントへのログイン</b>と、開いた方がご自身の<b>メールアドレスに届く確認コード</b>の入力が必要です（adval.jp のアカウントはコード不要）。発行時に伝えるパスワードはありません。</div>
    <button class="toolbtn" onclick="issueConfirmShareLink47_()">共有リンクを発行</button>
    <button class="toolbtn sec" onclick="revokeConfirmShareLink47_()">無効化して再発行できるようにする</button>
    <div id="confShareResult" role="status" aria-live="polite" style="font-size:12px;color:#6e6e73;margin-top:8px;word-break:break-all"></div>
    <div style="margin-top:10px"><button class="toolbtn sec" onclick="showShareAccessLog47_()">アクセス履歴を見る</button>
    <div id="confShareLogBox" style="font-size:11px;color:#1d1d1f;margin-top:8px;max-height:260px;overflow-y:auto"></div></div></div>\`;
  updatePayNote();`,'issueConfirmShareLink47_()');
  s=R(s,`function makeConfPdf(variant){`,`// #47 ③利用確認書の共有リンク（GPCMボードと同じ）。未保存なら先に保存してから発行する
function issueConfirmShareLink47_(){
  const box=document.getElementById('confShareResult');
  const show=(t,c)=>{if(box){box.textContent=t;box.style.color=c||'#6e6e73';}};
  const doIssue=()=>{
    show('発行中…');
    google.script.run.withSuccessHandler(function(r){
      if(!r||!r.ok){show('発行できませんでした：'+((r&&r.error)||'原因不明'),'#c62828');return;}
      if(!box)return;
      box.innerHTML='<div style="margin-bottom:4px;color:#1d1d1f">共有リンク（コピーしてお送りください）：</div>'+
        '<input type="text" id="confShareUrl47" readonly value="'+esc(r.url)+'" onclick="this.select()" aria-label="共有リンク" style="width:100%;font-size:12px;padding:8px;border:1px solid #d2d2d7;border-radius:8px;margin-bottom:8px">'+
        '<button type="button" class="toolbtn sec" id="confShareCopy47">リンクをコピー</button> <span id="confShareCopied47" style="font-size:12px;color:#1d1d1f"></span>';
      document.getElementById('confShareCopy47').onclick=function(){
        const u=document.getElementById('confShareUrl47'),m=document.getElementById('confShareCopied47');
        const ok=()=>{if(m)m.textContent='コピーしました';};
        if(navigator.clipboard)navigator.clipboard.writeText(u.value).then(ok,function(){u.select();try{document.execCommand('copy');ok();}catch(e){}});
        else{u.select();try{document.execCommand('copy');ok();}catch(e){}}
      };
    }).withFailureHandler(function(e){show('発行できませんでした：'+e,'#c62828');}).apiIssueConfirmShareLink(currentCaseId,activeBlock().id);
  };
  if(currentCaseId){doIssue();return;}
  const missing=metaMissingFields_();
  if(missing.length){alert('①ヒアリングシートの必須項目が未入力のため保存できません。\\n未入力項目: '+missing.join('、'));return;}
  snapshot();
  const b=activeBlock();
  const payload={caseId:null,venueName:b.venueName||'',venueAddress:b.venueAddress||'',company:q('会社名'),client:q('担当者'),blocks:blocksForSave_()};
  show('保存してから発行中…');
  google.script.run.withSuccessHandler(function(r){
    let res={};try{res=JSON.parse(r);}catch(e){}
    if(res.caseId)currentCaseId=res.caseId;
    if(!currentCaseId){show('保存できませんでした','#c62828');return;}
    doIssue();
  }).withFailureHandler(function(err){show('保存エラー: '+err,'#c62828');}).saveCase(JSON.stringify(payload));
}
function revokeConfirmShareLink47_(){
  if(!currentCaseId){alert('この案件はまだ保存されていないため、無効化するリンクがありません。');return;}
  if(!confirm('これまでの共有リンクを無効にします。よろしいですか？'))return;
  const box=document.getElementById('confShareResult');
  if(box){box.textContent='無効化中…';box.style.color='#6e6e73';}
  google.script.run.withSuccessHandler(function(r){
    if(!box)return;
    if(!r||!r.ok){box.textContent='無効化できませんでした：'+((r&&r.error)||'原因不明');box.style.color='#c62828';return;}
    box.textContent='これまでのリンクを無効化しました。「共有リンクを発行」を押すと新しいリンクを発行できます。';box.style.color='#1d1d1f';
  }).withFailureHandler(function(e){if(box){box.textContent='無効化できませんでした：'+e;box.style.color='#c62828';}}).apiRevokeConfirmShareLink(currentCaseId,activeBlock().id);
}
function showShareAccessLog47_(){
  const box=document.getElementById('confShareLogBox');if(!box)return;
  if(!currentCaseId){box.textContent='この案件はまだ保存されていません。';return;}
  box.textContent='読み込み中…';
  google.script.run.withSuccessHandler(function(rows){
    if(!rows||!rows.length){box.textContent='この案件のアクセス記録はまだありません。';return;}
    const L={success:'閲覧成功',success_sameday:'閲覧成功',otp_sent:'コード送信',wrong_code:'コード誤り',invalid_token:'無効なリンク',expired:'期限切れ',invalid_request:'不正なリクエスト',rate_limited:'試行回数超過(ロック)',pdf_staff:'スタッフ用PDF',pdf_sign:'サイン用PDF'};
    const bad=['wrong_code','invalid_token','expired','invalid_request','rate_limited'];
    box.innerHTML='<table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr style="text-align:left;color:#6e6e73"><th style="padding:3px 6px">日時</th><th style="padding:3px 6px">閲覧者</th><th style="padding:3px 6px">結果</th></tr></thead><tbody>'+
      rows.map(r=>'<tr style="border-top:1px solid #e5e5ea'+(bad.indexOf(r.result)>-1?';color:#c62828':'')+'"><td style="padding:3px 6px;white-space:nowrap">'+esc(r.time)+'</td><td style="padding:3px 6px">'+esc(r.email)+'</td><td style="padding:3px 6px">'+esc(L[r.result]||r.result)+'</td></tr>').join('')+'</tbody></table>';
  }).withFailureHandler(function(e){box.textContent='読み込みに失敗しました：'+e;}).apiGetShareAccessLog47(currentCaseId,200);
}
function makeConfPdf(variant){`,'function issueConfirmShareLink47_(');
  return s;});
console.log('Share47.gs 書いた','OptionMaster',om,'IndexScript',ix);
