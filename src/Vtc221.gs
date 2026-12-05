// ============================================================
// #221/#222 飲食有無「外注(VTC)」「外注(結)」の案件を、外注先との案件管理スプレッドシートへ反映し、報告文（LINE用）を作る
//   ・外注(VTC)（旧「外注」も含む）→「あどばる×VTC案件管理用」、外注(結) →「あどばる×結案件管理用」
//   ・ボードの「外注スプシに反映」ボタンから呼ぶ。月タブが無ければ「原本」を写して原本のすぐ右に作る（1月・2月…も自動）
//   ・A列の項目名で行を探す（行の並びが変わっても追従）。B列から右が案件1, 2, …（1行目の番号）。全部埋まっていたら右に列を足して番号を振る（21番以降）
//   ・同じ案件は同じ列を更新する（列の1行目のメモに案件IDを書く）。手で先に入れてある同じ日・同じ会場の列があればそこを使う
//   ・前回ボードが書いた値から人が書き換えたセル・人が入れたセルは上書きしない。書く直前に読み直し、入力中なら止める
//   ・プルダウンの欄はシートの選択肢そのものだけを書く（選択肢に無い値を書くとその処理の書き込みが全部消えるため）
//   ・金額はシートの選択肢に書かれている金額（例「プティ（4,400円）」）を使う。乾杯の単価は会場マスタの補足メモから
//   ・報告文（成約報告・1週間前確定・前日共有）は、そのとき外注スプシに入っている値（人の手直しも含む）から作る
// ============================================================
var EXT_PARTNERS_221 = {
  vtc: { key: 'vtc', label: 'VTC', ssId: '1FMPKVQIK9lykrivt7Ngqv-HwgS48ZMXQ9OPM2LGst0w', tabRe: /^(\d{4})\.(\d{1,2})$/, tabName: function (y, m) { return y + '.' + m; }, pk: 'vtc221:' },
  yui: { key: 'yui', label: '結', ssId: '1P2Iqv05QkIFL0rbItazVpu4t2f0RuzKyHUEMgKzOs3k', tabRe: /^(\d{4})年(\d{1,2})月$/, tabName: function (y, m) { return y + '年' + m + '月'; }, pk: 'yui222:' }
};
// 検証の入口は外注スプシの写しに書く（スクリプトのプロパティ EXT222_TEST_vtc / EXT222_TEST_yui）。本番の入口だけ本物に書く
function extPk222_(P) { var t = false; try { t = !rl_isProdDeploy_(); } catch (e) {} return (t ? 'test:' : '') + P.pk; }   // 検証の記録は本番と分ける
function extSs222_(P) {
  try { if (!rl_isProdDeploy_()) { var t = PropertiesService.getScriptProperties().getProperty('EXT222_TEST_' + P.key) || (typeof EXT222_TEST_IDS_ !== 'undefined' && EXT222_TEST_IDS_[P.key]) || ''; if (!t) throw new Error('検証用の写し（EXT222_TEST_' + P.key + '）が設定されていません'); return t; } } catch (e) { if (/検証用の写し/.test(String(e.message))) throw e; }
  return P.ssId;
}
var VTC_TEMPLATE_TAB_221 = '原本';
var VTC_NOTE_HEAD_221 = (typeof EXT222_BOARD_NAME_ !== 'undefined' ? EXT222_BOARD_NAME_ : 'GPCMボード') + 'から反映';

// 飲食有無 → 外注先（外注(VTC)・旧「外注」→ vtc、外注(結) → yui、それ以外は ''）
function extPartnerKey222_(inshoku) {
  var s = String(inshoku || ''); try { s = s.normalize('NFKC'); } catch (e) {}
  s = s.replace(/\s/g, '');
  if (!/^外注/.test(s)) return '';
  if (/結/.test(s)) return 'yui';
  return 'vtc';
}
function apiVtcSync221(json) {
  var p; try { p = JSON.parse(String(json || '')); } catch (e) { return { ok: false, error: '送られた内容を読めません' }; }
  return cs_withLock_(function () { return vtcSync221_(p); });
}
function extUrl222_(P, gid, col) {
  var L = extColLetter222_(col);
  return 'https://docs.google.com/spreadsheets/d/' + extSs222_(P) + '/edit?gid=' + gid + '#gid=' + gid + (col ? '&range=' + L + ':' + L : '');
}
function extColLetter222_(col) { var s = ''; col = Number(col) || 0; while (col > 0) { var m = (col - 1) % 26; s = String.fromCharCode(65 + m) + s; col = Math.floor((col - 1) / 26); } return s; }

function vtcNorm221_(s) { s = String(s == null ? '' : s); try { s = s.normalize('NFKC'); } catch (e) {} return s.replace(/[【】\s※]/g, ''); }
function vtcHash221_(v) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(v == null ? '' : v), Utilities.Charset.UTF_8);
  return Utilities.base64Encode(d).slice(0, 12);
}
function vtcYen221_(label) {   // 「プティ（4,400円）」→4400、「Bプラン（∔550円）」→550、「アルコールなし（-550円）」→-550
  var t = String(label || ''); try { t = t.normalize('NFKC'); } catch (e) {}
  var m = /([+\-∔]?)\s*([\d,]+)\s*円/.exec(t); if (!m) return null;
  var n = Number(m[2].replace(/,/g, '')); return m[1] === '-' ? -n : n;
}
function vtcFindCase221_(caseId) {
  var sh = cs_getSheet_(), last = sh.getLastRow(); if (last < 2) return false;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === caseId) return true;
  return false;
}
// その会場の住所：このシートの過去の月タブで同じスペースに書かれた住所（新しい月から探す）
function vtcSpace221_(x) { return vtcNorm221_(x).replace(/\d+F$/i, ''); }   // 「…新橋駅前 7F」の階は外して比べる
function vtcSameSpace221_(a, b) { a = vtcSpace221_(a); b = vtcSpace221_(b); return !!a && !!b && (a === b || a.indexOf(b) === 0 || b.indexOf(a) === 0); }
function extMonthTabs222_(ss, P) {
  return ss.getSheets().filter(function (s) { return P.tabRe.test(s.getName()); })
    .sort(function (a, b) { var x = P.tabRe.exec(a.getName()), y = P.tabRe.exec(b.getName()); return (Number(y[1]) * 12 + Number(y[2])) - (Number(x[1]) * 12 + Number(x[2])); });
}
function vtcAddress221_(ss, P, venueName) {
  var want = vtcSpace221_(venueName); if (!want) return '';
  var tabs = extMonthTabs222_(ss, P);
  for (var t = 0; t < tabs.length && t < 24; t++) {
    var sh = tabs[t], rows = vtcRows221_(sh); if (!rows['スペース'] || !rows['住所']) continue;
    var lc = sh.getLastColumn(); if (lc < 2) continue;
    var sp = sh.getRange(rows['スペース'], 2, 1, lc - 1).getDisplayValues()[0], ad = sh.getRange(rows['住所'], 2, 1, lc - 1).getDisplayValues()[0];
    for (var c = 0; c < sp.length; c++) { var f = vtcSpace221_(sp[c]); if (f && (f === want || want.indexOf(f) === 0) && String(ad[c]).trim()) return String(ad[c]).trim(); }
  }
  return '';
}
// A列の項目名 → 行番号（VTC と 結 で名前が違うものは同じ鍵へ）
function vtcRows221_(sh) {
  var last = sh.getLastRow(); if (last < 2) return {};
  var a = sh.getRange(1, 1, last, 1).getDisplayValues(), out = {};
  var EX = { '担当営業': '担当営業', 'ステータス': 'ステータス', '日時': '日時', 'スペース': 'スペース', '住所': '住所', '顧客名': '顧客名', '搬入時間': '搬入時間',
    'ケータリング提供時間': 'ケータリング提供時間', '撤収時間': '撤収時間', '飲食プラン': '飲食プラン', 'プラン': '飲食プラン', 'ドリンクプラン': 'ドリンクプラン',
    '飲み放題時間': '飲み放題時間', '飲み放題': '飲み放題時間', '利用人数': '利用人数', '備考': '備考', '当日の注意事項': '当日の注意事項' };
  a.forEach(function (r, i) {
    var n = vtcNorm221_(r[0]); if (!n) return;
    var k = EX[n];
    if (!k) {
      if (n.indexOf('特別プラン') === 0) k = '特別プラン';
      else if (n.indexOf('総売上') === 0) k = '総売上';
      else if (/^(貴社|結様)の売上/.test(n)) k = '先方売上';
      else if (/^当日(QR|現金)/i.test(n)) k = '当日回収';
      else if (n.indexOf('ご利用確認書') === 0) k = 'ご利用確認書';
    }
    if (k && !out[k]) out[k] = i + 1;
  });
  return out;
}
function vtcOptions221_(sh, row, col) {
  var dv = sh.getRange(row, col).getDataValidation(); if (!dv) return null;
  try { if (dv.getCriteriaType() !== SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) return null; return (dv.getCriteriaValues()[0] || []).map(String); } catch (e) { return null; }
}
function vtcPick221_(opts, re) { if (!opts) return ''; for (var i = 0; i < opts.length; i++) { var o = opts[i]; try { o = o.normalize('NFKC'); } catch (e) {} if (re.test(o)) return opts[i]; } return ''; }
// 案件の列の数（1行目が番号の列。B列から）
function extCaseCols222_(sh) {
  var lc = Math.max(sh.getLastColumn(), 2), h = sh.getRange(1, 2, 1, lc - 1).getDisplayValues()[0], n = 0;
  for (var i = 0; i < h.length; i++) { if (/^\d+$/.test(String(h[i]).trim())) n = i + 1; }
  return Math.max(n, 1);
}
// 全部の列が埋まっていたら右に1列足す（書式・プルダウン・売上の数式を写し、値とメモは消す。1行目に番号）
function extAddCol222_(sh, n) {
  var lastCol = n + 1, lr = Math.max(sh.getLastRow(), 2);
  sh.insertColumnAfter(lastCol);
  sh.getRange(1, lastCol, lr, 1).copyTo(sh.getRange(1, lastCol + 1, lr, 1));
  var rng = sh.getRange(1, lastCol + 1, lr, 1), f = rng.getFormulas();
  for (var r = 0; r < lr; r++) if (!f[r][0]) sh.getRange(r + 1, lastCol + 1).clearContent();
  rng.clearNote();
  sh.getRange(1, lastCol + 1).setValue(n + 1);
  return lastCol + 1;
}

function vtcSync221_(p) {
  var caseId = String(p.caseId || ''), blockId = String(p.blockId || '');
  if (!/^[\w\-]{6,80}$/.test(caseId)) return { ok: false, error: '案件を保存してから押してください' };
  if (!vtcFindCase221_(caseId)) return { ok: false, error: 'ボードの案件が見つかりません（保存してから押してください）' };
  var pkey = extPartnerKey222_(p.inshoku), P = EXT_PARTNERS_221[pkey];
  if (!P) return { ok: false, error: '飲食有無が「外注(VTC)」「外注(結)」の案件だけ反映できます' };
  var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(p.date || '')); if (!dm) return { ok: false, error: '日付が入っていません' };
  var tab = P.tabName(dm[1], Number(dm[2]));
  var ss = SpreadsheetApp.openById(extSs222_(P));
  var sh = ss.getSheetByName(tab), made = false;
  if (!sh) {
    var tp = ss.getSheetByName(VTC_TEMPLATE_TAB_221); if (!tp) return { ok: false, error: '「' + tab + '」タブも「原本」タブもありません' };
    if (p.dry) { sh = tp; } else {
      sh = tp.copyTo(ss).setName(tab);
      // 置き場所：新しい月ほど左（原本のすぐ右）。いまある月タブの並びの中で、この月より古いタブの手前へ
      var tabs = extMonthTabs222_(ss, P).filter(function (s) { return s.getName() !== tab; }), want = Number(dm[1]) * 12 + Number(dm[2]), pos = tp.getIndex() + 1;
      for (var ti = 0; ti < tabs.length; ti++) { var mm = P.tabRe.exec(tabs[ti].getName()); if (Number(mm[1]) * 12 + Number(mm[2]) < want) { pos = tabs[ti].getIndex(); break; } pos = tabs[ti].getIndex() + 1; }
      ss.setActiveSheet(sh); ss.moveActiveSheet(Math.max(1, pos));
    }
    made = true;
  }
  var R = vtcRows221_(sh);
  ['担当営業', '日時', 'スペース', '顧客名'].forEach(function (k) { if (!R[k]) throw new Error('「' + tab + '」タブのA列に【' + k + '】が見つかりません'); });
  var NC = extCaseCols222_(sh);
  // 列：この案件の列（1行目のメモ）→ 手で先に入れた同じ日・同じ会場の列 → 空いている列 → 右に足す
  var tag = 'case=' + caseId + '\nblock=' + blockId, col = 0;
  var notes = sh.getRange(1, 2, 1, NC).getNotes()[0];
  for (var c = 0; c < notes.length; c++) if (String(notes[c]).indexOf(tag) >= 0) { col = c + 2; break; }
  var isNew = !col, matched = false, added = false;
  if (!col && R['日時'] && R['スペース']) {
    var y = dm[1], mo = Number(dm[2]), da = Number(dm[3]);
    var keysD = [y + '/' + dm[2] + '/' + dm[3], y + '/' + mo + '/' + da, y + '-' + dm[2] + '-' + dm[3]];
    var dts = sh.getRange(R['日時'], 2, 1, NC).getDisplayValues()[0], sps = sh.getRange(R['スペース'], 2, 1, NC).getDisplayValues()[0];
    var hits = [];
    for (var c3 = 0; c3 < NC; c3++) {
      if (String(notes[c3]).indexOf('case=') >= 0) continue;   // 別の案件をボードが書いた列
      var dt = String(dts[c3]); try { dt = dt.normalize('NFKC'); } catch (e) {} dt = dt.replace(/\s/g, '');
      if (keysD.some(function (k) { return dt.indexOf(k) === 0; }) && vtcSameSpace221_(sps[c3], p.venueName)) hits.push(c3 + 2);
    }
    if (hits.length > 1) return { ok: false, error: '「' + tab + '」タブに同じ日・同じ会場の案件が ' + hits.length + ' 件あり、どれか決められません（手で入力してください）' };
    if (hits.length === 1) { col = hits[0]; matched = true; }
  }
  if (!col) {
    var lastR = Math.max(sh.getLastRow(), 2), blk = sh.getRange(2, 2, lastR - 1, NC), dvals = blk.getDisplayValues(), fmls = blk.getFormulas();
    for (var c2 = 0; c2 < NC; c2++) {
      if (String(notes[c2]).trim()) continue;
      if (dvals.every(function (row, i) { return fmls[i][c2] || !String(row[c2]).trim(); })) { col = c2 + 2; break; }   // 少しでも手入力がある列は使わない
    }
    if (!col) { if (p.dry) { col = NC + 2; added = true; } else { col = extAddCol222_(sh, NC); added = true; R = vtcRows221_(sh); } }
  }
  // 書く値
  var V = {}, notesOut = [], total = 0, priced = true;
  V['担当営業'] = String(p.sales || '').replace(/[（(][\d\-]+[）)]\s*$/, '').trim();   // シートの書き方（名前だけ）にそろえる
  V['ステータス'] = String(p.status || '');
  V['日時'] = String(p.dateText || '');
  V['スペース'] = String(p.venueName || '');
  V['住所'] = String(p.address || '').trim() || vtcAddress221_(ss, P, String(p.venueName || ''));   // TSCMボードは会場の住所を送ってくる
  // その外注先でまだ使ったことのない会場は、もう一方の外注先シートの住所を使う（読むだけ）
  if (!V['住所']) { Object.keys(EXT_PARTNERS_221).forEach(function (k) { var Q = EXT_PARTNERS_221[k]; if (V['住所'] || Q.key === P.key) return; try { V['住所'] = vtcAddress221_(SpreadsheetApp.openById(extSs222_(Q)), Q, String(p.venueName || '')); } catch (e) {} }); }
  V['顧客名'] = String(p.customer || '');
  var sv = /^(\d{1,2}):(\d{2})\s*[～~〜\-]\s*(\d{1,2}):(\d{2})$/.exec(String(p.serve || '').trim());
  var hm = function (min) { min = ((min % 1440) + 1440) % 1440; return Math.floor(min / 60) + ':' + ('0' + (min % 60)).slice(-2); };
  if (sv) {
    var s0 = (+sv[1]) * 60 + (+sv[2]), e0 = (+sv[3]) * 60 + (+sv[4]);
    V['搬入時間'] = hm(s0 - 60) + '～' + hm(s0 - 30);
    V['ケータリング提供時間'] = hm(s0) + '～' + hm(e0);
    V['撤収時間'] = hm(e0 + 30) + '～';
  }
  var mealN = Number(p.mealN) || 0, onlyN = Number(p.drinkOnlyN) || 0, people = Number(p.people) || (mealN + onlyN);
  var ocol = Math.min(col, NC + 1);   // 足す前の列で選択肢を読む（試し実行で列を足していないとき）
  var mealOpts = R['飲食プラン'] ? vtcOptions221_(sh, R['飲食プラン'], ocol) : null;
  var drinkOpts = R['ドリンクプラン'] ? vtcOptions221_(sh, R['ドリンクプラン'], ocol) : null;
  var extOpts = R['飲み放題時間'] ? vtcOptions221_(sh, R['飲み放題時間'], ocol) : null;
  var KW = ['フルセレクション', 'エレガント', 'クラシック', 'ベーシック', 'プティ', 'プレミアム', 'スタンダード', 'カジュアル', 'ミニ'];
  var mealOpt = function (name) {
    var n = String(name || ''); try { n = n.normalize('NFKC'); } catch (e) {}
    if (!n) return { opt: '', blank: true };   // 未選択は書かない（食事なし扱いにしない）
    if (n === 'なし' || /飲み放題のみ/.test(n)) return { opt: vtcPick221_(mealOpts, /^食事なし/), none: true };
    if (/^その他|特別|特注|限定/.test(n)) return { opt: vtcPick221_(mealOpts, /^(特注|特別)/), special: true };
    for (var i = 0; i < KW.length; i++) if (n.indexOf(KW[i]) >= 0) return { opt: vtcPick221_(mealOpts, new RegExp('^' + KW[i])) };
    return { opt: '' };
  };
  var onlyOpt = vtcPick221_(extOpts, /^飲み放題のみ/), onlyYen = vtcYen221_(onlyOpt);
  var mp = mealOpt(p.mealPlan);
  if (mp.blank) priced = false;
  V['飲食プラン'] = mp.opt;
  if (mp.special) { priced = false; notesOut.push('特別プラン：' + String(p.mealPlan || '') + (p.mealOther ? '\n' + String(p.mealOther) : '') + '\n（料金は手入力）'); }
  else if (mp.none) { var u0 = vtcYen221_(mp.opt); if (u0 == null) u0 = onlyYen; if (u0 != null && people) total += u0 * people; else if (people) priced = false; }
  else if (mp.opt) { var u = vtcYen221_(mp.opt); if (u != null) total += u * mealN; else priced = false; }
  else if (p.mealPlan) { priced = false; notesOut.push('飲食プラン：' + p.mealPlan + '（シートの選択肢に無いため手入力）'); }
  (p.mealExtras || []).forEach(function (x) {
    var m2 = mealOpt(x.p), n2 = Number(x.n) || 0;
    if (m2.special || !m2.opt) { priced = false; notesOut.push('追加プラン：' + x.p + (n2 ? ' ' + n2 + '名' : '') + '（料金は手入力）'); return; }
    var u2 = vtcYen221_(m2.opt); notesOut.push('追加プラン：' + m2.opt + (n2 ? '×' + n2 + '名' : ''));
    if (u2 != null && n2) total += u2 * n2; else priced = false;
  });
  // ドリンク（結のシートにはドリンクプランの行が無いので、Bプランは詳細欄に書いて金額に足す）
  var dp = String(p.drinkPlan || ''); try { dp = dp.normalize('NFKC'); } catch (e) {}
  var drinkN = mp.none ? people : mealN;
  if (R['ドリンクプラン']) {
    var dOpt = /Aプラン/.test(dp) ? vtcPick221_(drinkOpts, /^Aプラン/) : /Bプラン/.test(dp) ? vtcPick221_(drinkOpts, /^Bプラン/) : /旧プラン/.test(dp) ? vtcPick221_(drinkOpts, /^旧プラン/) : '';
    V['ドリンクプラン'] = dOpt;
    if (!dOpt && dp && dp !== 'なし') notesOut.push('ドリンクプラン：' + p.drinkPlan + '（シートの選択肢に無いため手入力）');
    if (dOpt) { var du = vtcYen221_(dOpt); if (du) total += du * drinkN; }
  } else if (/Bプラン/.test(dp)) {
    var bu = 550; notesOut.push('ドリンク：Bプラン（+' + bu + '円/1名）'); total += bu * drinkN;
  }
  var ext = Number(p.extMin) || 0, eOpt = '';
  if (ext > 0) { eOpt = vtcPick221_(extOpts, new RegExp('^' + ext + '分延長')); if (!eOpt) { notesOut.push('飲み放題延長：' + ext + '分（シートの選択肢に無いため手入力）'); priced = false; } }
  else if (mp.none && onlyOpt && !vtcYen221_(mp.opt)) eOpt = onlyOpt;   // 結：食事なし＝「飲み放題のみ（2,200円）」
  else if (dp && dp !== 'なし') eOpt = vtcPick221_(extOpts, /^通常/);
  V['飲み放題時間'] = eOpt;
  if (eOpt && ext > 0) { var eu = vtcYen221_(eOpt); if (eu) total += eu * (drinkN + (mp.none ? 0 : onlyN)); }
  if (onlyN && !mp.none) { var oOpt = vtcPick221_(mealOpts, /^食事なし/), ou = vtcYen221_(oOpt); if (ou == null) ou = onlyYen; notesOut.push('飲み放題のみ：' + onlyN + '名' + (ou ? '（' + ou.toLocaleString() + '円/1名）' : '')); if (ou) total += ou * onlyN; else priced = false; }
  (p.kampai || []).forEach(function (k) {
    var n3 = Number(k.n) || 0, u3 = Number(k.unit) || 0; if (!n3) return;
    notesOut.push(k.name + '：' + n3 + '名' + (u3 ? '（+' + u3.toLocaleString() + '円/1名）' : ''));
    if (u3) total += u3 * n3; else priced = false;
  });
  if (p.extraNote) notesOut.push(String(p.extraNote));
  V['特別プラン'] = notesOut.join('\n');
  V['利用人数'] = people ? people + '名' : '';
  V['総売上'] = priced && total > 0 ? total : '';
  // 書き込み（前回ボードが書いた値から人が直したセルは触らない）
  var PK = extPk222_(P) + caseId + ':' + blockId, props = PropertiesService.getScriptProperties();
  var prev = {}; try { prev = JSON.parse(props.getProperty(PK) || '{}') || {}; } catch (e) { prev = {}; }
  var ph = (prev.tab === tab && prev.col === col && prev.h) ? prev.h : {};
  var done = [], kept = [], skipped = [], hashes = {}, plan = [];
  Object.keys(V).forEach(function (k) {
    var row = R[k]; if (!row) { if (k !== 'ご利用確認書' && !(k === 'ドリンクプラン' && !V[k])) skipped.push(k + '（行が無い）'); return; }
    var cell = sh.getRange(row, Math.min(col, sh.getMaxColumns())), cur = (added && p.dry) ? '' : cell.getValue(), curS = String(cur == null ? '' : cur), nv = V[k], nvS = String(nv);
    if (nvS === '' && !curS) return;
    if (curS && ph[k] && vtcHash221_(curS) !== ph[k] && curS !== nvS) { kept.push(k); hashes[k] = ph[k]; return; }   // 人が直した
    if (curS && !ph[k] && curS !== nvS) { kept.push(k); return; }   // ボードが書いたことの無い値（人が入れたもの）
    if (nvS === '') { hashes[k] = ph[k] || ''; return; }   // 空では消さない
    var opts = vtcOptions221_(sh, row, ocol);
    if (opts && opts.indexOf(nvS) < 0) { skipped.push(k + '（選択肢に無い値：' + nvS + '）'); hashes[k] = ph[k] || ''; return; }   // 選択肢外は書かない（書くと全部消えるため）
    if (curS !== nvS) { plan.push({ k: k, cell: cell, cur: curS, nv: nv }); done.push(k); }
    hashes[k] = vtcHash221_(nvS);
  });
  var no = Number(String(sh.getRange(1, Math.min(col, sh.getMaxColumns())).getDisplayValue()).trim()) || (col - 1);
  if (added && p.dry) no = NC + 1;
  var info = { partner: P.label, tab: tab, no: no, col: extColLetter222_(col), url: p.dry && made ? '' : extUrl222_(P, sh.getSheetId(), col) };
  if (p.dry) return { ok: true, dry: true, partner: P.label, tab: tab, no: no, colL: info.col, made: made, added: added, isNew: isNew, matched: matched, done: done, kept: kept, skipped: skipped, priced: priced, total: V['総売上'], values: V };
  // 書く直前にもう一度読み、判定のあいだに人が入力していたら何も書かずに止める（同時書き込み防止）
  var changed = plan.filter(function (w) { var v = w.cell.getValue(); return String(v == null ? '' : v) !== w.cur; });
  if (changed.length) return { ok: false, error: 'いまシートで「' + changed.map(function (w) { return w.k; }).join('、') + '」が入力されたため止めました。少し待ってからもう一度押してください' };
  plan.forEach(function (w) { w.cell.setValue(w.nv); });
  var n1 = sh.getRange(1, col);
  n1.setNote(VTC_NOTE_HEAD_221 + '\n' + tag + '\n更新：' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') + ' ' + cs_activeUserEmail_());
  SpreadsheetApp.flush();
  props.setProperty(PK, JSON.stringify({ tab: tab, col: col, gid: sh.getSheetId(), h: hashes }));
  var moved = (prev.tab && (prev.tab !== tab || prev.col !== col)) ? ('前回は「' + prev.tab + '」の' + (prev.col - 1) + '番に書いています（不要なら手で消してください）') : '';
  vtcLog221_(caseId, blockId, P.label + ' ' + tab, col, done, kept);
  return { ok: true, partner: P.label, tab: tab, no: no, colL: info.col, url: info.url, made: made, added: added, isNew: isNew, matched: matched, done: done, kept: kept, skipped: skipped, priced: priced, total: V['総売上'], moved: moved };
}
function vtcLog221_(caseId, blockId, tab, col, done, kept) {
  try {
    var ss = SpreadsheetApp.openById(CASE_SPREADSHEET_ID), log = ss.getSheetByName('外注スプシ反映ログ');
    if (!log) { log = ss.insertSheet('外注スプシ反映ログ'); log.appendRow(['日時', '操作者', 'caseId', 'blockId', 'タブ', '番号', '書いた項目', '手入力のため触らなかった項目']); }
    log.appendRow([Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss'), cs_activeUserEmail_(), caseId, blockId, tab, col - 1, done.join('、'), kept.join('、')]);
  } catch (e) {}
}

// ===== #222 反映済みの場所（リンク表示用）と報告文 =====
function apiExtInfo222(json) {
  var p; try { p = JSON.parse(String(json || '')); } catch (e) { return { ok: false }; }
  var P = EXT_PARTNERS_221[extPartnerKey222_(p.inshoku)]; if (!P) return { ok: false };
  var caseId = String(p.caseId || ''), blockId = String(p.blockId || ''); if (!/^[\w\-]{6,80}$/.test(caseId)) return { ok: false };
  var at = extWhere222_(P, caseId, blockId); if (!at) return { ok: true, partner: P.label, none: true };
  return { ok: true, partner: P.label, tab: at.tab, no: at.no, colL: extColLetter222_(at.col), url: extUrl222_(P, at.gid, at.col) };
}
function extWhere222_(P, caseId, blockId) {
  var pr = {}; try { pr = JSON.parse(PropertiesService.getScriptProperties().getProperty(extPk222_(P) + caseId + ':' + blockId) || '{}') || {}; } catch (e) {}
  if (!pr.tab || !pr.col) return null;
  var gid = pr.gid, no = pr.col - 1;
  if (!gid) { try { gid = SpreadsheetApp.openById(extSs222_(P)).getSheetByName(pr.tab).getSheetId(); } catch (e) { return null; } }
  return { tab: pr.tab, col: pr.col, gid: gid, no: pr.no || no };
}
// kind: houkoku（成約報告＝依頼確定時）／isshukan（1週間前の最終確定共有）／zenjitsu（前日共有）
function apiExtReport222(json) {
  var p; try { p = JSON.parse(String(json || '')); } catch (e) { return { ok: false, error: '送られた内容を読めません' }; }
  var P = EXT_PARTNERS_221[extPartnerKey222_(p.inshoku)]; if (!P) return { ok: false, error: '飲食有無が「外注(VTC)」「外注(結)」のときだけ作れます' };
  var caseId = String(p.caseId || ''), blockId = String(p.blockId || ''), kind = String(p.kind || '');
  if (!/^[\w\-]{6,80}$/.test(caseId)) return { ok: false, error: '案件を保存してから押してください' };
  if (!vtcFindCase221_(caseId)) return { ok: false, error: 'ボードの案件が見つかりません' };
  var at = extWhere222_(P, caseId, blockId);
  if (!at) return { ok: false, error: 'まだ外注スプシに反映していません。先に「外注スプシに反映」を押してください' };
  var sh = SpreadsheetApp.openById(extSs222_(P)).getSheetByName(at.tab); if (!sh) return { ok: false, error: '「' + at.tab + '」タブが見つかりません（名前が変わった可能性があります）' };
  var R = vtcRows221_(sh), col = at.col;
  var get = function (k) { if (!R[k]) return ''; return String(sh.getRange(R[k], col).getDisplayValue() || '').trim(); };
  var link = function (k) {   // セルのリンク先（リッチテキスト）→ 無ければ文字そのもの
    if (!R[k]) return ''; var c = sh.getRange(R[k], col), u = '';
    try { var rt = c.getRichTextValue(); if (rt) { u = rt.getLinkUrl() || ''; if (!u) rt.getRuns().forEach(function (r) { if (!u && r.getLinkUrl()) u = r.getLinkUrl(); }); } } catch (e) {}
    return u || String(c.getDisplayValue() || '').trim();
  };
  var no = Number(String(sh.getRange(1, col).getDisplayValue()).trim()) || at.no;
  var url = extUrl222_(P, sh.getSheetId(), col), L = extColLetter222_(col);
  var staff = String(p.staff || get('担当営業') || '').replace(/[（(].*$/, '').trim() || '○○';
  var conf = link('ご利用確認書');
  // ご利用確認書の欄が空なら、1週間前確定・前日共有のときに前日共有リンク（ご利用確認書）を発行して欄に入れる（空欄のときだけ。人が入れたURLは触らない）
  if (!conf && kind !== 'houkoku') {
    try {
      var lk = apiIssueConfirmShareLink(caseId, blockId);
      if (lk && lk.ok && lk.url) { conf = lk.url; if (R['ご利用確認書']) { var cc = sh.getRange(R['ご利用確認書'], col); if (!String(cc.getValue() || '').trim()) { cc.setValue(lk.url); SpreadsheetApp.flush(); } } }
    } catch (e) {}
  }
  conf = conf || '未記載';
  var F = { 日時: get('日時'), スペース: get('スペース'), 住所: get('住所'), 顧客名: get('顧客名'), 搬入時間: get('搬入時間'), ケータリング提供時間: get('ケータリング提供時間'),
    撤収時間: get('撤収時間'), 飲食プラン: get('飲食プラン').replace(/[（(][^）)]*円[）)]/g, ''), 特別プラン: get('特別プラン'), ドリンクプラン: get('ドリンクプラン') || get('飲み放題時間'),
    利用人数: get('利用人数'), 先方売上: get('先方売上'), 当日回収: get('当日回収'), ご利用確認書: conf };
  var qr = F.当日回収 ? (/なし|無し|不要/.test(F.当日回収) ? '決済対応なし' : /あり|有り|対応/.test(F.当日回収) ? '決済対応あり' : F.当日回収) : '要確認';
  var warn = [];
  if (conf === '未記載' && kind !== 'houkoku') warn.push('ご利用確認書のURLを用意できませんでした（ボードで前日共有(リンク)を作ってから、もう一度押してください）');
  if (!F.先方売上 || /^¥?0$/.test(F.先方売上.replace(/[,\s]/g, ''))) warn.push('先方の売上が0円か空欄です（総売上を確認してください）');
  if (qr === '要確認' && kind !== 'houkoku') warn.push('当日QRカード決済回収対応がシートで判断できないため「要確認」にしています');
  var text = '';
  if (kind === 'houkoku') {
    text = ['いつもお世話になっております。', '株式会社あどばるの' + staff + 'でございます。', '', '新規案件が確定しましたのでスプシを更新いたしました。',
      '日時：' + F.日時, '会場：' + F.スペース, '提供時間：' + F.ケータリング提供時間, '※提供時間が前後する可能性があります。', '',
      at.tab + 'タブ' + no + '番', '＜スプシURL＞', url, '', 'ご確認の程よろしくお願いいたします。'].join('\n');
  } else if (kind === 'isshukan') {
    var special = /特注|特別/.test(get('飲食プラン')) && F.特別プラン ? '\n' + F.特別プラン.split('\n').filter(function (l) { return !/料金は手入力/.test(l); }).map(function (l) { return l.replace(/[（(][^）)]*円[^）)]*[）)]/g, '').replace(/\d[\d,]*\s*円/g, '').trim(); }).filter(String).join('\n') : '';
    text = ['お世話になっております。', 'あどばるの' + staff + 'です。', '', '下記案件の内容が最終確定しましたので、ご報告いたします。', 'スプレッドシートとあわせて、ご確認をお願いいたします。', '',
      '【最終確定報告】', '', '【日時】', F.日時, '', '【スペース】', F.スペース, '', '【住所】', F.住所, '', '【顧客名】', F.顧客名, '', '【搬入時間】', F.搬入時間, '',
      '【ケータリング提供時間】', F.ケータリング提供時間, '', '【撤収時間】', F.撤収時間, '', '【飲食プラン】', F.飲食プラン + special, '', '【ドリンクプラン】', F.ドリンクプラン, '',
      '【利用人数】', F.利用人数, '', '【対象案件】', at.tab + 'タブ' + no + '番（' + L + '列）', '', '＜スプシURL＞', url, '', '【貴社の売上（税込）】', F.先方売上, '',
      '【当日QRカード決済回収対応】', qr, '', '【ご利用確認書】', conf, '',
      '内容をご確認いただけましたら、確認済みの印として、本メッセージにスタンプでご反応いただけますと幸いです。', '当日はどうぞよろしくお願いいたします。'].join('\n');
    // 前日共有で比べるため、1週間前に出した中身を控える
    try { PropertiesService.getScriptProperties().setProperty('extwk222:' + extPk222_(P) + caseId + ':' + blockId, JSON.stringify({ at: new Date().toISOString(), F: F, qr: qr })); } catch (e) {}
  } else if (kind === 'zenjitsu') {
    var snap = null; try { snap = JSON.parse(PropertiesService.getScriptProperties().getProperty('extwk222:' + extPk222_(P) + caseId + ':' + blockId) || 'null'); } catch (e) {}
    var dmt = /(\d{4})[\/\-年](\d{1,2})[\/\-月](\d{1,2})/.exec(F.日時.normalize ? F.日時.normalize('NFKC') : F.日時), dl = F.日時;
    if (dmt) { var dd = new Date(Number(dmt[1]), Number(dmt[2]) - 1, Number(dmt[3])); dl = Number(dmt[2]) + '月' + Number(dmt[3]) + '日（' + '日月火水木金土'.charAt(dd.getDay()) + '）'; }
    var cust = F.顧客名.replace(/\s*様\s*$/, '');
    var head = ['お世話になっております。', 'あどばるの' + staff + 'です。', '', '明日の案件について、前日共有いたします。', '', '【対象案件】', dl + '／' + F.スペース + '／' + cust + '様', '', '【1週間前の共有からの変更】'];
    var tail = ['', '【ご利用確認書】', conf, ''];
    if (!snap || !snap.F) {
      warn.unshift('1週間前確定の文面をボードから作っていないため、変更の有無を「要確認」にしています（1週間前に送った文面と見比べてください）');
      text = head.concat(['要確認']).concat(tail).concat(['ご確認後、本メッセージにスタンプでご反応をお願いいたします。', '明日はどうぞよろしくお願いいたします。']).join('\n');
    } else {
      var diffs = [];
      ['日時', 'スペース', '住所', '顧客名', '搬入時間', 'ケータリング提供時間', '撤収時間', '飲食プラン', 'ドリンクプラン', '利用人数', '先方売上', 'ご利用確認書'].forEach(function (k) {
        var a = String(snap.F[k] || ''), b = String(F[k] || ''); if (a !== b) diffs.push('・' + (k === '先方売上' ? '貴社の売上（税込）' : k) + '：変更前' + (a || '（空欄）') + ' → 変更後' + (b || '（空欄）'));
      });
      if (String(snap.qr || '') !== qr) diffs.push('・当日QRカード決済回収対応：変更前' + (snap.qr || '（空欄）') + ' → 変更後' + qr);
      text = diffs.length
        ? head.concat(['あり', '', '【変更内容】']).concat(diffs).concat(tail).concat(['変更内容をご確認後、本メッセージにスタンプでご反応をお願いいたします。', '明日はどうぞよろしくお願いいたします。']).join('\n')
        : head.concat(['なし']).concat(tail).concat(['ご確認後、本メッセージにスタンプでご反応をお願いいたします。', '明日はどうぞよろしくお願いいたします。']).join('\n');
    }
  } else return { ok: false, error: '種類が違います' };
  return { ok: true, partner: P.label, tab: at.tab, no: no, colL: L, url: url, text: text, warn: warn };
}
