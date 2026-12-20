// ============================================================
// #77（アプリ不具合＆要望 No.53 12/20・GPCM #313 と同じ考え方）翌日レイアウト図を、翌日の案件から取り込む
//   「次回レイアウト作成」が「あり」のとき、同じ会場名で利用日が翌日の案件（キャンセル・失注は除く）の当日レイアウト図を候補として返す
// ============================================================
function nl77Ymd_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-MM-dd');
  var m = /(\d{4})[\/\-年](\d{1,2})[\/\-月](\d{1,2})/.exec(String(v || ''));
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}
function nl77Venue_(s) { return String(s || '').replace(/[\s　]+/g, ''); }
function apiNextDayLayout77(caseId, blockId, venueName, ymd) {
  try {
    caseId = String(caseId || ''); blockId = String(blockId == null ? '' : blockId);
    var vn = nl77Venue_(venueName); if (!vn) return { ok: false, error: '会場名が入っていません' };
    var d0 = nl77Ymd_(ymd); if (!d0) return { ok: false, error: '利用日が入っていません' };
    var p = d0.split('-');
    var nd = Utilities.formatDate(new Date(+p[0], +p[1] - 1, +p[2] + 1, 12), 'Asia/Tokyo', 'yyyy-MM-dd');
    var sh = cs_getSheet_(), last = sh.getLastRow(), list = [];
    if (last < 2) return { ok: true, day: nd, list: list };
    sh.getRange(2, 1, last - 1, 10).getValues().forEach(function (r) {
      var cid = String(r[0] || ''); if (!cid) return;
      var raw = String(r[9] || ''); if (!raw) return;
      var blocks; try { blocks = JSON.parse(raw) || []; } catch (e) { return; }
      (blocks || []).forEach(function (b) {
        if (!b || nl77Venue_(b.venueName || r[5]) !== vn) return;
        if (cid === caseId && String(b.id) === blockId) return;
        var v = (b.snap && b.snap.vals) || {};
        if (/キャンセル|失注|取消/.test(String(v['ステータス'] || ''))) return;
        if (nl77Ymd_(v['利用日']) !== nd) return;
        var im = (b.layoutImgs || {}).day;
        list.push({ company: String(v['会社名'] || r[7] || '（名前なし）'), time: String(v['利用時間'] || ''), status: String(v['ステータス'] || ''),
          img: im && im.data ? { data: String(im.data), name: String(im.name || '') } : null, src: cid + '|' + String(b.id) });
      });
    });
    return { ok: true, day: nd, list: list.slice(0, 5) };
  } catch (err) {
    return { ok: false, error: '翌日の案件を読み込めませんでした' };
  }
}
