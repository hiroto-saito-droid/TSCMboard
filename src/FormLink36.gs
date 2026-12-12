/**
 * #71（安達 12/12 No.36）⑤フォーム連携・⑥案件ファイル（GPCMボード #111・#126〜#129 と同じ仕組み）
 *   ・注意事項の既定は GPCM ボードの案件データの「注意事項」タブを読む（予約システム #128 と同じ既定。TSCMで別に持たない）
 *   ・予約申込書PDF（予約システムの申込書と同じレイアウト ApplicationForm.html）
 *   ・予約フォームを使っていない案件へのメール送信は、予約システムの接続先がある会場（秋葉原・池袋）だけ
 *   ・案件ファイルは TSCM の案件データと同じフォルダの「TSCM_案件ファイル」に保存。社内のみ（リンクを知っているあどばる社員）。
 *     画面へは Drive の URL を返さず中身を返す。開く・削除はその案件の日程に登録されたファイルだけ。
 */
var FL36_GPCM_CASE_SS_ = '1Qcyc3l1QMd-Ml4t1UVxqL7R7Fk_G7qFcoH5ZM5zEHQk';
var FL36_NOTES_TAB_ = '注意事項';
var FL36_NOTE_MAX_ = 20000;
var FL36_FILES_FOLDER_ = 'TSCM_案件ファイル';
var FL36_APP_FOLDER_ = 'TSCM_予約申込書';
var FL36_MAX_BYTES_ = 20 * 1024 * 1024;
var FL36_EXT_MIME_ = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', heic: 'image/heic', heif: 'image/heif',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain', csv: 'text/csv' };
var FL36_SAFE_MIME_ = /^(application\/pdf|image\/(png|jpeg|gif|webp|bmp|heic|heif)|text\/(plain|csv)|application\/(msword|vnd\.ms-excel|vnd\.ms-powerpoint|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)))$/;

function fl36Who_() { try { return String(Session.getActiveUser().getEmail() || ''); } catch (e) { return ''; } }
function fl36Log_(what, caseId, blockId, fileId) { console.log('[監査] ' + what + ' ' + (caseId || '') + ' ' + (blockId || '') + ' ' + (fileId || '') + ' ' + fl36Who_()); }

// ---------- 注意事項（GPCM の「注意事項」タブ。予約システムと同じ既定） ----------
function fl36NotesSheet_() { return SpreadsheetApp.openById(FL36_GPCM_CASE_SS_).getSheetByName(FL36_NOTES_TAB_); }
/** { common:{key,label,text}, venues:[{key,label,text}] } */
function apiFormLinkNotes36() {
  var out = { common: null, venues: [] };
  var sh = fl36NotesSheet_(); if (!sh) return out;
  var n = Math.max(sh.getLastRow() - 1, 0);
  (n ? sh.getRange(2, 1, n, 3).getValues() : []).forEach(function (r) {
    var o = { key: String(r[0] || '').trim(), label: String(r[1] || '').trim(), text: String(r[2] || '') };
    if (!o.key) return;
    if (o.key === '共通') out.common = o; else out.venues.push(o);
  });
  return out;
}
/** 既定を書き換える（GPCM・予約システムの既定も同じものが変わる）。キーは既にある行だけ */
function apiSaveFormLinkNote36(key, text) {
  key = String(key || '').trim();
  text = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
  if (!key) return { ok: false, error: 'キーがありません' };
  if (text.length > FL36_NOTE_MAX_) return { ok: false, error: '長すぎます（' + FL36_NOTE_MAX_ + '文字まで）' };
  var sh = fl36NotesSheet_(); if (!sh) return { ok: false, error: '注意事項タブがありません' };
  var n = Math.max(sh.getLastRow() - 1, 0), keys = n ? sh.getRange(2, 1, n, 1).getValues() : [];
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i][0] || '').trim() !== key) continue;
    var safe = /^[=+\-@]/.test(text) ? "'" + text : text;
    sh.getRange(i + 2, 3, 1, 3).setValues([[safe, Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy/MM/dd HH:mm'), fl36Who_() + '（TSCM）']]);
    fl36Log_('注意事項の既定を変更', key, '', '');
    return { ok: true };
  }
  return { ok: false, error: '「' + key + '」の行が注意事項タブにありません' };
}

// ---------- 保存先フォルダ（TSCM の案件データと同じフォルダの下） ----------
function fl36Folder_(name) {
  var parents = DriveApp.getFileById(CASE_SPREADSHEET_ID).getParents();
  if (!parents.hasNext()) return null;
  var p = parents.next(), it = p.getFoldersByName(name);
  return it.hasNext() ? it.next() : p.createFolder(name);
}
function fl36InFolder_(file, name) {
  try { var ps = file.getParents(); while (ps.hasNext()) { if (ps.next().getName() === name) return true; } } catch (e) {}
  return false;
}
function fl36ShareInternal_(file) { try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {} }

// ---------- 予約申込書PDF ----------
function apiMakeApplicationPdf36(payloadJson) {
  var d;
  try { d = JSON.parse(payloadJson || '{}') || {}; } catch (e) { return { ok: false, error: '入力を読み取れませんでした' }; }
  Object.keys(d).forEach(function (k) {
    if (k === 'FINAL_ITEMS') { d[k] = (Array.isArray(d[k]) ? d[k] : []).slice(0, 200).map(function (it) { return { note: !!it.note, name: String(it.name || '').slice(0, 300), qty: String(it.qty || '').slice(0, 20), unit: String(it.unit || '').slice(0, 20), unitPrice: String(it.unitPrice || '').slice(0, 30), amount: String(it.amount || '').slice(0, 30) }; }); return; }
    d[k] = String(d[k] == null ? '' : d[k]).slice(0, 8000);
  });
  var tpl = HtmlService.createTemplateFromFile('ApplicationForm');
  tpl.data = d;
  var html = tpl.evaluate().getContent();
  var name = _pdfFileName_(d) + '_予約申込書.pdf';
  var blob = Utilities.newBlob(html, 'text/html', 'application.html').getAs('application/pdf').setName(name);
  var folder = null; try { folder = fl36Folder_(FL36_APP_FOLDER_); } catch (e) { folder = null; }
  var file = folder ? folder.createFile(blob) : DriveApp.createFile(blob);
  fl36ShareInternal_(file);
  fl36Log_('予約申込書PDF作成', '', '', '');
  return { ok: true, name: name, mime: 'application/pdf', b64: Utilities.base64Encode(blob.getBytes()) };   // Drive のURL・ファイルIDは返さない
}
// ApplicationForm.html の <title> とファイル名（利用日（曜日）と時間_会場／会社名）
function _pdfFileName_(d) {
  d = d || {};
  var vn = String(d.VENUE_NAME || '').replace(/^グレイドパーク\s*/, 'GP').replace(/^TIME\s*SHARING\s*/i, 'TS').replace(/\s.*$/, '');
  var co = String(d.COMPANY || '').trim();
  if (!co) co = String(d.CLIENT || '').trim().replace(/\s*様$/, '');
  var dt = ''; try { dt = fn268_(d.DATE, d.DATE); } catch (e) { dt = ''; }
  var name = [dt, vn].filter(function (x) { return x; }).join('_') + (co ? '／' + co : '');
  name = name.replace(/[\\\/:*?"<>|\r\n\t]/g, '').trim().slice(0, 120);
  return name || '予約申込書';
}

// ---------- 予約フォームを使っていない案件へのメール（予約システムの接続先がある会場だけ） ----------
function apiFl36Targets() { try { return apiRl53Targets(); } catch (e) { return []; } }
function apiSendNotesMail36(payloadJson) {
  var o;
  try { o = JSON.parse(payloadJson || '{}'); } catch (e) { return { ok: false, error: '入力を読み取れませんでした' }; }
  var to = String(o.to || '').trim();
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(to)) return { ok: false, error: 'メールアドレスの形式が正しくありません' };
  var text = String(o.text || '');
  if (!text.replace(/\s/g, '')) return { ok: false, error: '送る中身がありません' };
  if (text.length > RL53_TEXT_MAX_) return { ok: false, error: '本文が長すぎます' };
  var venueName = String(o.venueName || '').trim();
  if (RL53_VENUES_.indexOf(venueName) < 0) return { ok: false, error: 'この会場は予約システムからメールを送れません' };
  var t = rl53Targets_()[venueName];
  if (!t || !t.url || !t.key) return { ok: false, error: venueName + ' の接続先が未設定です' };
  var actor = fl36Who_();
  var url = t.url + '?key=' + encodeURIComponent(t.key) + '&action=notesMail' +
    '&to=' + encodeURIComponent(to) + '&name=' + encodeURIComponent(String(o.name || '').slice(0, 120)) +
    '&vn=' + encodeURIComponent(String(o.venueLabel || '').slice(0, 60)) + (actor ? '&actor=' + encodeURIComponent(actor) : '');
  var res;
  try {
    res = UrlFetchApp.fetch(url, { method: 'post', contentType: 'text/plain; charset=UTF-8', payload: text,
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true, followRedirects: true });
  } catch (e) { return { ok: false, error: '予約システムに繋がりませんでした: ' + e.message }; }
  var r = {}; try { r = JSON.parse(res.getContentText()); } catch (e) { r = {}; }
  if (res.getResponseCode() !== 200 || !r.success) return { ok: false, error: r.error || ('予約システムが HTTP ' + res.getResponseCode() + ' を返しました') };
  fl36Log_('注意事項メール送信', '', '', '');
  return { ok: true, at: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy/MM/dd HH:mm'), to: to };
}

// ---------- 案件ファイル ----------
function fl36Sniff_(bytes, type) {
  var n = bytes.length;
  var at = function (i) { return (bytes[i] + 256) % 256; };
  var starts = function (arr, off) { off = off || 0; if (n < off + arr.length) return false; for (var i = 0; i < arr.length; i++) if (at(off + i) !== arr[i]) return false; return true; };
  type = String(type || '').toLowerCase();
  if (type === 'application/pdf') return starts([0x25, 0x50, 0x44, 0x46]);
  if (type === 'image/png') return starts([0x89, 0x50, 0x4E, 0x47]);
  if (type === 'image/jpeg') return starts([0xFF, 0xD8, 0xFF]);
  if (type === 'image/gif') return starts([0x47, 0x49, 0x46, 0x38]);
  if (type === 'image/webp') return starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8);
  if (type === 'image/bmp') return starts([0x42, 0x4D]);
  if (type === 'image/heic' || type === 'image/heif') return starts([0x66, 0x74, 0x79, 0x70], 4);
  if (/openxmlformats/.test(type)) return starts([0x50, 0x4B, 0x03, 0x04]);
  if (/msword|ms-excel|ms-powerpoint/.test(type)) return starts([0xD0, 0xCF, 0x11, 0xE0]);
  if (/^text\//.test(type)) {
    var lim = Math.min(n, 65536), head = '';
    for (var i = 0; i < lim; i++) { var c = at(i); if (c === 0) return false; if (i < 1024 && c < 128) head += String.fromCharCode(c); }
    return !/<\s*(script|html|svg|iframe|!doctype)/i.test(head);   // テキストを名乗る HTML は受け付けない
  }
  return false;
}
function apiUploadCaseFile36(name, mime, dataUrl) {
  try {
    var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(String(dataUrl || ''));
    if (!m || !m[2]) return { ok: false, error: 'ファイルを読み込めませんでした' };
    name = String(name || 'file').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, '_').slice(0, 120);
    var ext = ((/\.([A-Za-z0-9]+)$/.exec(name) || [])[1] || '').toLowerCase();
    var type = FL36_EXT_MIME_[ext] || '';
    if (!type || !FL36_SAFE_MIME_.test(type)) { fl36Log_('案件ファイル入稿・拒否(種類)', '', '', ''); return { ok: false, error: 'PDF・画像・Word・Excel・PowerPoint・テキスト/CSV のみアップロードできます' }; }
    if (m[3].length > Math.ceil(FL36_MAX_BYTES_ * 4 / 3) + 8) return { ok: false, error: '20MBまでです' };
    var bytes = Utilities.base64Decode(m[3]);
    if (!bytes.length || bytes.length > FL36_MAX_BYTES_) return { ok: false, error: '20MBまでです' };
    if (!fl36Sniff_(bytes, type)) { fl36Log_('案件ファイル入稿・拒否(中身)', '', '', ''); return { ok: false, error: 'ファイルの中身が拡張子と合いません（' + name + '）' }; }
    var store = 'casefile_' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMddHHmmss') + '_' + Utilities.getUuid().slice(0, 8) + '.' + ext;   // 元のファイル名は保存名に使わない
    var folder = fl36Folder_(FL36_FILES_FOLDER_);
    if (!folder) return { ok: false, error: '保存先フォルダを用意できませんでした' };
    var file = folder.createFile(Utilities.newBlob(bytes, type, store));
    fl36ShareInternal_(file);
    fl36Log_('案件ファイル入稿', '', '', file.getId());
    return { ok: true, id: file.getId(), name: name, mime: type, at: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') };
  } catch (err) { return { ok: false, error: '保存に失敗しました' }; }
}
// その案件・日程に登録されているファイルか（保存前に上げた直後のファイルは、画面がまだ保存していないので「登録待ち」として許す：案件ファイル用フォルダの中で、作って1時間以内のもの）
function fl36Listed_(caseId, blockId, fileId) {
  try {
    var sh = cs_getSheet_(), n = Math.max(sh.getLastRow() - 1, 0);
    if (!n) return false;
    var ids = sh.getRange(2, 1, n, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) !== String(caseId)) continue;
      var blocks = []; try { blocks = JSON.parse(String(sh.getRange(i + 2, 10).getValue() || '[]')) || []; } catch (e) { blocks = []; }
      return blocks.some(function (b) { return (!blockId || String(b.id) === String(blockId)) && (b.timetableFiles || []).some(function (f) { return f && f.driveFileId === fileId; }); });
    }
  } catch (e) {}
  return false;
}
function fl36Fresh_(file) { try { return (new Date().getTime() - file.getDateCreated().getTime()) < 3600 * 1000; } catch (e) { return false; } }
function apiCaseFile36(caseId, blockId, fileId) {
  try {
    fileId = String(fileId || '');
    if (!/^[A-Za-z0-9_-]{10,}$/.test(fileId)) return { ok: false, error: 'ファイルが見つかりません' };
    var file = DriveApp.getFileById(fileId);
    if (!fl36InFolder_(file, FL36_FILES_FOLDER_)) return { ok: false, error: 'このファイルは開けません' };
    if (!fl36Listed_(caseId, blockId, fileId) && !fl36Fresh_(file)) return { ok: false, error: 'この案件のファイルではありません' };
    var blob = file.getBlob();
    if (blob.getBytes().length > FL36_MAX_BYTES_) return { ok: false, error: '大きすぎて開けません' };
    fl36Log_('案件ファイル閲覧', caseId, blockId, fileId);
    return { ok: true, mime: blob.getContentType() || 'application/octet-stream', name: file.getName(), b64: Utilities.base64Encode(blob.getBytes()) };
  } catch (e) { return { ok: false, error: '開けませんでした' }; }
}
function apiTrashCaseFile36(caseId, blockId, fileId) {
  try {
    fileId = String(fileId || '');
    if (!/^[A-Za-z0-9_-]{10,}$/.test(fileId)) return { ok: false };
    var file = DriveApp.getFileById(fileId);
    if (!fl36InFolder_(file, FL36_FILES_FOLDER_)) return { ok: false };
    if (!fl36Listed_(caseId, blockId, fileId) && !fl36Fresh_(file)) return { ok: false };
    file.setTrashed(true);
    fl36Log_('案件ファイル削除', caseId, blockId, fileId);
    return { ok: true };
  } catch (e) { return { ok: false }; }
}
