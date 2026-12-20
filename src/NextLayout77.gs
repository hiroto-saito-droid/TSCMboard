// ============================================================
// #77（アプリ不具合＆要望 No.53・12/20 追加指示。GPCM #313 と同じ考え方）次回（翌日）レイアウト図を、次に使う案件から入れる
//   ・同じ会場名で、同じ日のあとの時間帯の案件があればそれ（同日に2現場）。無ければ翌日の案件すべて（時間順）。キャンセル・失注は除く
//   ・事前レイアウト変更「あり」→ その案件の当日レイアウト図。「なし」→ 会場のデフォルト形式図面（ある会場だけ：秋葉原・池袋）
//   ・利用時間・来場人数・事前レイアウト変更の有無も返す（画面で「画像メモ（次回）」の先頭に入れる）
//   TSCM は次回の図が1枚なので、いちばん早い案件の図を入れる
// ============================================================
// 会場のデフォルト形式レイアウト図面（予約システム #163 と同じファイル。持ち主だけのフォルダ・共有リンクなし）。会場名に含まれる語で引く
var NL77_DEFAULT_SRC_ = [[/秋葉原/, '1J-mPJ4HiUy-whkg4bZwaAiGNYJ3r-fCn'], [/池袋/, '1tO5Fb89ZiUZS-9SqAb6kF9uv0qHZmXtX']];
function nl77Ymd_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-MM-dd');
  var m = /(\d{4})[\/\-年](\d{1,2})[\/\-月](\d{1,2})/.exec(String(v || ''));
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}
function nl77Venue_(s) { return String(s || '').replace(/[\s　]+/g, ''); }
function nl77Min_(t) { var m = /(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : -1; }
function nl77Default_(vn) {
  for (var i = 0; i < NL77_DEFAULT_SRC_.length; i++) {
    if (!NL77_DEFAULT_SRC_[i][0].test(vn)) continue;
    var key = 'NL77_DEF_' + NL77_DEFAULT_SRC_[i][1], c = CacheService.getScriptCache(), hit = c.get(key);
    if (hit) return { data: hit, name: 'デフォルト形式レイアウト.png' };
    var blob = DriveApp.getFileById(NL77_DEFAULT_SRC_[i][1]).getBlob(); if (blob.getContentType() !== 'image/png') return null;
    var data = 'data:image/png;base64,' + Utilities.base64Encode(blob.getBytes());
    if (data.length < 95000) c.put(key, data, 21600);
    return { data: data, name: 'デフォルト形式レイアウト.png' };
  }
  return null;
}
function apiNextDayLayout77(caseId, blockId, venueName, ymd, time) {
  try {
    caseId = String(caseId || ''); blockId = String(blockId == null ? '' : blockId);
    var vn = nl77Venue_(venueName); if (!vn) return { ok: false, error: '会場名が入っていません' };
    var d0 = nl77Ymd_(ymd); if (!d0) return { ok: false, error: '利用日が入っていません' };
    var p = d0.split('-'), myStart = nl77Min_(time);
    var nd = Utilities.formatDate(new Date(+p[0], +p[1] - 1, +p[2] + 1, 12), 'Asia/Tokyo', 'yyyy-MM-dd');
    var sh = cs_getSheet_(), last = sh.getLastRow(), same = [], next = [];
    if (last >= 2) sh.getRange(2, 1, last - 1, 10).getValues().forEach(function (r) {
      var cid = String(r[0] || ''), raw = String(r[9] || ''); if (!cid || !raw) return;
      var blocks; try { blocks = JSON.parse(raw) || []; } catch (e) { return; }
      (blocks || []).forEach(function (b) {
        if (!b || nl77Venue_(b.venueName || r[5]) !== vn) return;
        if (cid === caseId && String(b.id) === blockId) return;
        var v = (b.snap && b.snap.vals) || {};
        if (/キャンセル|失注|取消/.test(String(v['ステータス'] || ''))) return;
        var d = nl77Ymd_(v['利用日']), st = nl77Min_(v['利用時間']), x = { cid: cid, b: b, v: v, r: r, st: st };
        if (d === d0 && myStart >= 0 && st > myStart) same.push(x); else if (d === nd) next.push(x);
      });
    });
    var by = function (a, c) { return a.st - c.st; }; same.sort(by); next.sort(by);
    var pick = same.length ? [same[0]] : next, def;
    var list = pick.slice(0, 5).map(function (x) {
      var v = x.v, pre = /あり/.test(String(v['事前レイアウト'] || '')) ? 'あり' : 'なし', im = (x.b.layoutImgs || {}).day, img = null, from = '';
      if (pre === 'あり') { if (im && im.data) { img = { data: String(im.data), name: String(im.name || '') }; from = 'board'; } }
      else { if (def === undefined) def = nl77Default_(vn); if (def) { img = def; from = 'default'; } }
      return { company: String(v['会社名'] || x.r[7] || '（名前なし）'), date: nl77Ymd_(v['利用日']), time: String(v['利用時間'] || ''), pax: String(v['来場人数'] || ''),
        status: String(v['ステータス'] || ''), pre: pre, img: img, from: from, src: x.cid + '|' + String(x.b.id) };
    });
    var W = ['日', '月', '火', '水', '木', '金', '土'];
    var info = list.map(function (c) {
      var q = c.date.split('-'), dt = new Date(+q[0], +q[1] - 1, +q[2]);
      return '【次の利用】' + (+q[1]) + '/' + (+q[2]) + '(' + W[dt.getDay()] + ') ' + (c.time || '時間未定') + '　' + c.company + (c.pax ? '　' + String(c.pax).replace(/名?$/, '名') : '')
        + '　事前レイアウト変更：' + c.pre + (c.pre === 'あり' ? (c.img ? '（この案件の図面）' : '（図面はまだありません）') : (c.img ? '（デフォルト形式）' : '（デフォルト図面なし）'));
    }).join('\n');
    return { ok: true, day: same.length ? d0 : nd, sameDay: !!same.length, list: list, info: info };
  } catch (err) {
    return { ok: false, error: '次の案件を読み込めませんでした' };
  }
}
