/**
 * #53 TSCMボードから予約システム（本予約フォーム）へ本予約を作る。
 *   12/09 秋葉原・池袋の予約フォーム連携を GPCMボード（ReserveLink.gs）から移した。
 *   送り方・断り方は GPCM と同じ（予約システム側の doPost は変えていない）。
 *
 * 【メールはここからは送らない】予約システム側が sendMail を false で固定している。
 *   作られた予約は「要アドレス入力」で止まり、管理画面で担当者が送付する。
 *
 * 接続先と合鍵はコードに持たない。ScriptProperties に置く（GPCM と同じ形）。
 *   BOARD_TARGETS      … 検証用URL（HEAD）から使う。dev の管理用
 *   BOARD_TARGETS_PROD … 本番デプロイから使う。本番の管理用
 *   {"秋葉原":{"url":".../exec","key":"..."}, "池袋":{...}}
 * 合鍵は画面へ返さない。
 */
var RL53_VENUES_ = ['秋葉原', '池袋'];
var RL53_TEXT_MAX_ = 20000;
var RL53_PROD_ID_ = 'AKfycbxPRYx_2qBpq5OTJL7x8iZcseYcjp38jbNGDpxaV5CVjU_q_EhQGAVZzAP2LnfMId_Jig';

function rl53DeployIdOf_(url) {
  var m = String(url || '').match(/\/s\/([^\/]+)\//);
  return m ? m[1] : '';
}
/** 本番デプロイから動いているか。判断できないときは「本番ではない」（検証の送り先を使う） */
function rl53IsProd_() {
  try { return rl53DeployIdOf_(ScriptApp.getService().getUrl()) === RL53_PROD_ID_; } catch (e) { return false; }
}
function rl53Read_(prop) {
  try {
    var o = JSON.parse(PropertiesService.getScriptProperties().getProperty(prop) || '{}');
    return (o && typeof o === 'object') ? o : {};
  } catch (e) { return {}; }
}
function rl53Targets_() {
  if (rl53IsProd_()) return rl53Read_('BOARD_TARGETS_PROD');
  // 検証用。本番の管理用が混ざっていても、そこへは送らない
  var t = rl53Read_('BOARD_TARGETS'), prod = rl53Read_('BOARD_TARGETS_PROD'), ng = {}, out = {};
  Object.keys(prod).forEach(function (k) { var id = rl53DeployIdOf_((prod[k] || {}).url); if (id) ng[id] = true; });
  Object.keys(t).forEach(function (k) { var id = rl53DeployIdOf_((t[k] || {}).url); if (id && !ng[id]) out[k] = t[k]; });
  return out;
}

/** 送れる会場の一覧（合鍵は返さない） */
function apiRl53Targets() {
  var t = rl53Targets_();
  return RL53_VENUES_.map(function (v) {
    var c = t[v];
    return { venue: v, ready: !!(c && c.url && c.key) };
  });
}

/**
 * payloadJson: { venueName: '秋葉原' | '池袋', summary: '本予約サマリー（ボードURL・ブロック付き）' }
 */
function apiRl53Create(payloadJson) {
  var actor = '';
  try { actor = String(Session.getActiveUser().getEmail() || ''); } catch (e) { actor = ''; }
  var o;
  try { o = JSON.parse(payloadJson || '{}'); } catch (e) { return { ok: false, error: '入力を読み取れませんでした' }; }
  var venueName = String(o.venueName || '').trim();
  if (RL53_VENUES_.indexOf(venueName) < 0) return { ok: false, error: 'この会場はTSCMボードからは送れません' };
  var t = rl53Targets_()[venueName];
  if (!t || !t.url || !t.key) return { ok: false, error: venueName + ' の接続先が未設定です' };

  var body = String(o.summary || '');
  if (!body.replace(/\s/g, '')) return { ok: false, error: '送る中身がありません' };
  if (body.length > RL53_TEXT_MAX_) body = body.slice(0, RL53_TEXT_MAX_);

  var url = t.url + '?key=' + encodeURIComponent(t.key) + (actor ? '&actor=' + encodeURIComponent(actor) : '');
  var res;
  try {
    res = UrlFetchApp.fetch(url, {
      method: 'post', contentType: 'text/plain; charset=UTF-8', payload: body,
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true, followRedirects: true
    });
  } catch (e) {
    return { ok: false, error: '予約システムに繋がりませんでした: ' + e.message };
  }
  var code = res.getResponseCode(), r = {};
  try { r = JSON.parse(res.getContentText()); } catch (e) { r = {}; }
  if (code !== 200 || !r.success) return { ok: false, error: (r.error || ('予約システムが HTTP ' + code + ' を返しました')) };
  return {
    ok: true, id: r.id, updated: !!r.updated, locked: !!r.locked,
    venueName: r.venueName || venueName,
    adminUrl: r.adminUrl || '', sheetUrl: r.sheetUrl || '', boardFilled: r.boardFilled || 0, boardError: r.boardError || '',
    next: r.next || '管理画面でお客様のメールアドレスを入れて、フォームURLを送付してください。'
  };
}
