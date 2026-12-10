/************************************************************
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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return today;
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
// #65 期限切れの共有リンク（トークン）を毎晩消す（GPCMボード csvPurgeExpiredShareLinks と同じ）。
//   閲覧側（共有ビュー）でも期限は判定しているが、切れたトークンを案件データに残さない
function ts47IsExpired_(b) {
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  var d = (b && b.snap && b.snap.vals && b.snap.vals['利用日']) || '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && today > d) return true;
  var iss = String(b.shareIssuedAt || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(iss) && today > ts47AddDays_(iss, TS47_SHARE_MAX_AGE_DAYS)) return true;
  return false;
}
function ts47PurgeExpiredShareLinks() {
  return cs_withLock_(function () {
    var sh = cs_getSheet_(), last = sh.getLastRow(); if (last < 2) return 0;
    var range = sh.getRange(2, 10, last - 1, 1), values = range.getValues(), purged = 0, changed = false;
    for (var i = 0; i < values.length; i++) {
      var blocks = ts47Blocks_(values[i][0]), rowChanged = false;
      for (var j = 0; j < blocks.length; j++) {
        var b = blocks[j]; if (!b || !b.shareToken || !ts47IsExpired_(b)) continue;
        TS47_SHARE_FIELDS.forEach(function (k) { delete b[k]; }); rowChanged = true; purged++;
      }
      if (rowChanged) { values[i][0] = JSON.stringify(blocks); changed = true; }
    }
    if (changed) range.setValues(values);
    if (purged) console.log('[監査] TSCM期限切れ共有リンクを消した ' + purged + '件');
    return purged;
  });
}
// 持ち主だけ：毎日3時台のトリガーを置き直して、すぐに1回消す
function apiTs65SetupPurge() {
  try {
    var me = String(Session.getActiveUser().getEmail() || ''), owner = String(Session.getEffectiveUser().getEmail() || '');
    if (!me || me !== owner) return { ok: false };
    ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'ts47PurgeExpiredShareLinks') ScriptApp.deleteTrigger(t); });
    ScriptApp.newTrigger('ts47PurgeExpiredShareLinks').timeBased().everyDays(1).atHour(3).inTimezone('Asia/Tokyo').create();
    return { ok: true, purged: ts47PurgeExpiredShareLinks() };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
}
