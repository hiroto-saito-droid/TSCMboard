// #222 TSCMボード：外注スプシ反映（Vtc221.gs は GPCMボードと同じ中身）に要る部品
var EXT222_BOARD_NAME_ = 'TSCMボード';
// 検証の入口（HEAD）が書く外注スプシの写し（本番の入口は本物に書く）。スクリプトのプロパティ EXT222_TEST_vtc / _yui があればそちらを使う
var EXT222_TEST_IDS_ = { vtc: '1gvplxkzfiZFiVZ48H_iLk_PfbSsQB02kATn8p6BrMUU', yui: '1DtbTi8hpd32demAm04Wt1ZlzfPpqUOyKfZ7veqikhG0' };
function cs_withLock_(fn) { var lock = LockService.getScriptLock(); lock.waitLock(30000); try { return fn(); } finally { lock.releaseLock(); } }
function cs_activeUserEmail_() { try { return Session.getActiveUser().getEmail() || '(不明)'; } catch (e) { return '(不明)'; } }
// 本番の入口かどうか（URLのデプロイID部分だけで比べる。ドメイン入りの形でも判定できる）
function rl_isProdDeploy_() {
  try {
    var a = String(ScriptApp.getService().getUrl() || '').match(/\/s\/([^\/]+)\//), b = String(WEBAPP_BASE_URL || '').match(/\/s\/([^\/]+)\//);
    return !!(a && b && a[1] === b[1]);
  } catch (e) { return false; }
}
