// #270 お知らせのベル（変更点と操作の動画）。中身は tools/news270_data.js から tools/nt270.js で作る（手で直さない）
// 動画はドライブのファイル（共有なし）。IDは画面に渡さず、サーバーが中身を渡す（操作ガイド Guide249.gs と同じ）
var NEWS270 = [{"id":"tscm-20261214-guide301","date":"2026-12-14","title":"共有ビューに「見方（動画・PDF）」ができました（iPhoneはLINEではなくSafariで開いて保存）","changes":["利用確認書の共有ビューの右上に「見方（動画・PDF）」ボタンができました。画面の見方と、PDF・案件ファイルの保存のしかたを、動画（約5分）とPDFで見られます。","iPhoneでは、LINEの中（アプリ内ブラウザ）で開くと保存できないことがあります。LINEのリンクを長押しして「コピー」し、Safariに貼り付けて開いてください。LINE Labs の「リンクをデフォルトのブラウザで開く」をオンにすると、毎回Safariで開きます。","同じPDF・動画は、操作マニュアルの共有フォルダにも入れました。"],"steps":["共有リンクをSafariで開く","右上の「見方（動画・PDF）」を押す","「動画で見る」か「PDFで見る（保存）」を押す"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261213-reqvenue299","date":"2026-12-13","title":"「アプリ不具合＆要望」シートに「会場」列ができました","changes":["「アプリ不具合＆要望」の各タブ（TS/GPCMボード・本予約フォーム・大型スペースカレンダー）の「内容」の左に「会場」列ができました。直したい会場を選べます。","会場に関係しない依頼は「全会場・共通」を選んでください。","ボードのお知らせ・修正の記録の書き込みは、今までどおり動きます。"],"steps":["シートに依頼を書くとき、「会場」の欄で会場を選ぶ","内容・優先度を書く"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261212-formlink36","date":"2026-12-12","title":"⑤フォーム連携（予約申込書PDF・注意事項）と⑥案件ファイルを追加しました","changes":["ステータスが「本予約」の案件に「⑤ フォーム連携」タブが出ます。最終確定金額（ジョブカンの共有リンク・見積書PDFから読み取り、または手入力）、お支払い方法と注意事項、ご利用にあたっての注意事項（GPCMボード・予約システムと同じ既定）を入れられます。","「予約申込書PDFを作成」で、予約システムと同じレイアウトの予約申込書をダウンロードできます。","グレイドパーク秋葉原・池袋は、ここの最終確定金額・注意事項・ご予約内容が、予約システムの最終確定・前日／1週間前のメールに使われます。予約フォームを使っていない案件は、ここからお客様へメールを送れます。","「⑥ 案件ファイル」タブで、タイムテーブル・進行台本などを日程ごとに複数アップロードできます（PDF・画像・Word・Excel・PowerPoint・テキスト/CSV、20MBまで、社内のみ）。"],"steps":["①でステータスを「本予約」にする","⑤フォーム連携で最終確定金額・お支払い・注意事項を確認する","「予約申込書PDFを作成」を押す","資料は⑥案件ファイルにアップロードする"],"note":"注意事項の「この内容を既定にする」は、GPCMボード・予約システムの既定も変わります。","mp4":[],"sec":0},{"id":"tscm-20261211-kkdesign","date":"2026-12-11","title":"現状確定請求金額の見た目をGPCMボードとそろえました","changes":["①ステータスを「本予約」にすると出る現状確定請求金額のBOXを、GPCMボードと同じ淡い赤の枠・並び（①最低保証／②会場費 単価×時間―無料時間＝金額／③OP料金／合計）にしました。","入れる金額・計算・メールや予約システムへの反映は今までと同じです。"],"steps":["①でステータスを「本予約」にする","BOXの①〜③に金額を入れ、合計に入れる行にチェックを付ける"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261211-autosave","date":"2026-12-11","title":"TSCMボードも自動保存になりました","changes":["入力・選択のあと、手を止めて約2.5秒で自動保存します（上部に「自動保存しました（時刻）」と出ます）。","①の必須項目が未入力の新規案件は保存せず、「自動保存待ち」と出ます。","開いた後にほかの人が同じ案件を保存していたら、上書きしないよう自動保存を止めてお知らせします。","別の案件を開く・新規案件・画面を閉じるときは、その前に未保存分を保存します。"],"steps":["いつもどおり入力する（💾保存は押さなくても大丈夫です）","自動保存が止まったと出たら、案件を開き直す（自分の内容で上書きするなら💾保存を押す）"],"note":"💾保存ボタンは今までどおり使えます。","mp4":[],"sec":0},{"id":"tscm-20261211-dairi","date":"2026-12-11","title":"支払方法に【代理店】GOBLIN・【代理店】会議室コンシェルジュを追加しました","changes":["③利用確認書の支払方法（事前・当日追加）に「【代理店】GOBLIN」「【代理店】会議室コンシェルジュ」を作りました。","選ぶとお支払い備考が「【代理店】請求については、ご予約サイトからご案内させていただきます。」になります（利用確認書PDFにも出ます）。"],"steps":["基本情報の予約サイトに「GOBLIN」か「会議室コンシェルジュ」と入れる","③利用確認書の支払方法で【代理店】を選ぶ","支払期日にご利用月の翌月末を入れて保存する"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261210-textout","date":"2026-12-10","title":"テキスト出力のボタンをGPCMボードと同じにしました","changes":["テキスト出力に「Gem用を生成」「確定メール」「前日共有(リンク)」「前日共有(テキスト)」「前日共有(Gカレ用)」が加わり、GPCMボードと同じ並びになりました。","前日共有(リンク)・(Gカレ用)は、案件を保存してから押すと、利用確認書の共有リンク（前日共有リンク）が入ります。","確定メールの予約内容には、ステータスの下の「現状確定請求金額」が入ります。","期限が切れた共有リンクは自動で消えます（GPCMボードと同じ）。"],"steps":["案件を保存する","テキスト出力を開き、使いたいボタン（例：前日共有(リンク)）を押す","「コピー」を押して、LINEやメールに貼り付ける"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261210-filename","date":"2026-12-10","title":"ダウンロードするファイル名に、利用日（曜日）と利用時間が付きます","changes":["利用確認書（サイン用・スタッフ用）とレイアウト図のファイル名に「2027-01-22(金) 18：00～21：00」の形で日時が付きます。これまで付いていなかった利用日も付きます。","祝日は「(祝)」、定期利用の案件は「定期利用」と付きます。"],"steps":[],"note":"操作は今までと同じです。","mp4":[],"sec":0},{"id":"tscm-20261209-weekday","date":"2026-12-09","title":"利用確認書とお客様への文面の日付に曜日が付きます","changes":["③利用確認書の「利用日」（画面・PDF）に曜日が付きます（例：2027/01/22(金)、祝日は(祝)）。","成約サマリーの「ご予約日時」にも曜日が付きます。","予約システムへ送るデータは今までどおりなので、連携には影響しません。"],"steps":[],"note":"操作は今までと同じです。","mp4":[],"sec":0},{"id":"tscm-20261209-nenkan","date":"2026-12-09","title":"年間行事を登録できるようになりました／営業担当に伊藤さんを追加","changes":["基本情報の「用途」の下に「＋年間行事を登録」ができました。押したときだけ年間行事の欄が開き、入れ終わったら閉じられます。","欄は、行事名・利用用途・想定人数・開催頻度・次回開催予定日・次回開催予定年・開催月・開催時期です（SalesforceのCustomerAnnualEventと同じ選択肢）。","「引継ぎ」セクションの用途の下からも入れられます。","営業担当の選択肢に「伊藤」を追加しました。"],"steps":["「用途」の下の「＋年間行事を登録」を押す","行事名（必須）と、開催頻度・開催月・開催時期などを入れる","「年間行事を閉じる」で閉じる（登録中の行事名がボタンに出ます）","保存する"],"note":"","mp4":["15C_1HvNDEZvjKx45g6sdDQvpfjC38mn3"],"sec":32},{"id":"tscm-20261209-hikitsugi","date":"2026-12-09","title":"ISからFSへの「引継ぎメモ」ができました","changes":["「引継ぎ」セクションのいちばん下に「引継ぎメモ（IS → FS）」の入力欄ができました（旧「備考メモ」）。","受電の内容は「引継ぎ」セクションに入れて「ボードに反映」を押すと、基本情報以下の欄に入ります。"],"steps":["IS：受電で受けた内容を「引継ぎ」セクションに入れ、「ボードに反映」を押す","IS：お客様の温度感・決裁者・競合・次に確認することを「引継ぎメモ（IS → FS）」に書く","IS：SalesforceのToDoの件名に次回アクション（例：【内見・試食会】GP新橋7F）を書き、コメントは「詳細はボード確認をお願いいたします」","FS：ToDoを見て、ボードの「引継ぎ」と「引継ぎメモ」で詳しい内容を確かめる"],"note":"","mp4":["1laDm13fX77ukVNnvTi47ecwX2rGNm-IA","1GTIzbZp0dn3SM7bQRiUVdl3kZ6uY-pZY"],"sec":58},{"id":"tscm-20261209-flow","date":"2026-12-09","title":"本予約フォームの送付から最終確定までの手順をまとめました","changes":["操作ガイドとマニュアルに、成約から最終確定後の対応までの順番を追加しました。"],"steps":["成約したらステータスを「本予約」にして保存","④本予約フォームから予約システムへ送る","お客様が入力・最終確定すると①ヒアリングシートに自動で入る","最終確定後：①ヒアリングシートを確認（代理は予約管理画面の「内容修正」）→ ジョブカンの見積書を修正 → ③・④のリンクを更新してダブルチェック → 予約管理画面で「承認」または「1週間前の内容を送付する」"],"note":"","mp4":["1Qr1hCO7iqkvJlJHm3l8gowiEZr-KOFy6"],"sec":27}];
// #273 修正から3日たったお知らせはベルの一覧から外す（アーカイブ）。シートのメモ欄のリンク（?news=ID）からは1件ずつ見られる
function nt273Live_(x) { var t = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'); return (Date.parse(t) - Date.parse(x.date)) / 864e5 < 3; }
function nt273Pub_(x) { return { id: x.id, date: x.date, title: x.title, changes: x.changes, steps: x.steps, note: x.note, video: x.mp4.length > 0, sec: x.sec }; }
// #277 シート「アプリ不具合＆要望」で、開いた人が入力者の依頼が「対応完了」になったら、ベルで知らせる（完了日から7日間）
var NT277_SS = '1JJ22Uo4lirWspfvkmJTbWeH1_HDegYtX7_gcOZr2FlQ';
var NT277_STAFF = {"安達":"mai-adachi@adval.jp","安達真衣":"mai-adachi@adval.jp","佐々木":"yuki-sasaki@adval.jp","佐々木優希":"yuki-sasaki@adval.jp","新井":"ryota-arai@adval.jp","新井良太":"ryota-arai@adval.jp","齋藤(洸)":"hiroto-saito@adval.jp","齋藤洸翔":"hiroto-saito@adval.jp","齋藤":"hiroto-saito@adval.jp","関口":"kana-sekiguchi@adval.jp","関口加奈":"kana-sekiguchi@adval.jp","齊藤(由)":"yuya-saitou@adval.jp","齊藤由也":"yuya-saitou@adval.jp","齊藤":"yuya-saitou@adval.jp","森山":"ryota-moriyama@adval.jp","森山遼太":"ryota-moriyama@adval.jp","山本":"tsubura-yamamoto@adval.jp","山本つぶら":"tsubura-yamamoto@adval.jp","山岸":"risa-yamagishi@adval.jp","山岸理彩":"risa-yamagishi@adval.jp","森田":"manami-morita@adval.jp","森田真菜美":"manami-morita@adval.jp","松本":"emi-matsumoto@adval.jp","松本恵実":"emi-matsumoto@adval.jp","清水":"kaho-shimizu@adval.jp","清水花穂":"kaho-shimizu@adval.jp","竹内":"kento-takeuchi@adval.jp","竹内健人":"kento-takeuchi@adval.jp","岡本":"kana-okamoto@adval.jp","岡本華奈":"kana-okamoto@adval.jp"};
function nt277Key_(s) { var t = String(s || ''); try { t = t.normalize('NFKC'); } catch (e) {} return t.replace(/s+/g, ''); }
// #299 列は3行目の見出しの名前で探す（列を足しても崩れない）。見つからない見出しは前の位置
function nt277Cols_(sh) {
  var H = { no: 'No.', date: '記入日', by: '営業', venue: '会場', title: '内容', url: '関連URL', prio: '優先度', done: '完了チェック', memo: 'メモ', img: '完了画像' };
  var D = { no: 1, date: 2, by: 3, venue: 0, title: 4, url: 5, prio: 6, done: 7, memo: 8, img: 9 };
  var w = Math.max(sh.getLastColumn(), 9), h = sh.getRange(3, 1, 1, w).getDisplayValues()[0], c = { width: w };
  Object.keys(H).forEach(function (k) { var i = -1; h.forEach(function (x, j) { if (i < 0 && String(x).trim().indexOf(H[k]) === 0) i = j; }); c[k] = i >= 0 ? i + 1 : D[k]; });
  return c;
}
// 1行を前の並び [No, 記入日, 営業, 内容, 関連URL, 優先度, 完了チェック, メモ, 完了画像, 会場] に並べ直す
function nt277Map_(r, c) { return [r[c.no - 1], r[c.date - 1], r[c.by - 1], r[c.title - 1], r[c.url - 1], r[c.prio - 1], r[c.done - 1], r[c.memo - 1], r[c.img - 1], c.venue ? r[c.venue - 1] : '']; }
function nt277Rows_() {
  var c = CacheService.getScriptCache(), raw = c.get('nt277rows'); if (raw) { try { return JSON.parse(raw); } catch (e) {} }
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'), rows = [], ss = SpreadsheetApp.openById(NT277_SS);
  ['TS/GPCMボード', '本予約フォーム', '大型スペースカレンダー'].forEach(function (tab) {
    var sh = ss.getSheetByName(tab); if (!sh) return; var last = sh.getLastRow(); if (last < 4) return;
    var C = nt277Cols_(sh); var v = sh.getRange(4, 1, last - 3, C.width).getValues().map(function (x) { return nt277Map_(x, C); }), gn = sh.getRange(4, C.done, last - 3, 1).getNotes(), dn = sh.getRange(4, C.title, last - 3, 1).getNotes();
    v.forEach(function (r, i) {
      var who = String(r[2]).trim(); if (!who || !(r[6] === true || /完了|済/.test(String(r[6])))) return;
      if (who === '齋藤' && /nt273:/.test(String(dn[i][0] || ''))) return;   // ボードが自分で書いた記録は知らせない
      var m = /nt273done:(d{4}-d{2}-d{2})/.exec(String(gn[i][0] || '')), d = m ? m[1] : today;
      if ((Date.parse(today) - Date.parse(d)) / 864e5 >= 7) return;
      rows.push({ id: 'req-' + tab + '-' + (4 + i) + '-' + d, who: nt277Key_(who), tab: tab, no: String(r[0]), date: d, title: String(r[3]), memo: String(r[7]).slice(0, 3000) });
    });
  });
  try { c.put('nt277rows', JSON.stringify(rows), 300); } catch (e) {}
  return rows;
}
function nt277Mine_(em) { try { em = String(em || '').toLowerCase(); return nt277Rows_().filter(function (x) { return NT277_STAFF[x.who] === em; }).map(function (x) { return { id: x.id, tab: x.tab, no: x.no, date: x.date, title: x.title, memo: x.memo }; }); } catch (e) { return []; } }
function apiNews270(op, id, idx) {
  try {
    var em = String(Session.getActiveUser().getEmail() || '');
    if (!/@adval\.jp$/i.test(em)) return { ok: false, msg: '社内のアカウントで開いてください。' };
    if (op === 'list') return { ok: true, items: NEWS270.filter(nt273Live_).map(nt273Pub_), mine: nt277Mine_(em) };
    if (op === 'one') { var o1 = NEWS270.filter(function (x) { return x.id === String(id); })[0]; return o1 ? { ok: true, item: nt273Pub_(o1) } : { ok: false, msg: 'お知らせが見つかりませんでした。' }; }
    if (op !== 'mp4') return { ok: false };
    var it = NEWS270.filter(function (x) { return x.id === String(id); })[0];
    var n = Math.floor(Number(idx) || 0);
    if (!it || n < 0 || n >= it.mp4.length) return { ok: false };
    var c = CacheService.getScriptCache(), ck = 'nt270_' + Utilities.base64EncodeWebSafe(em).slice(0, 60), used = Number(c.get(ck) || 0);
    if (used >= 200) return { ok: false, msg: 'しばらく時間をおいてから、もう一度お試しください。' };
    c.put(ck, String(used + 1), 600);
    if (n === 0) console.log('[監査] お知らせの動画 ' + it.id + ' ' + em);
    return { ok: true, n: it.mp4.length, data: Utilities.base64Encode(DriveApp.getFileById(it.mp4[n]).getBlob().getBytes()) };
  } catch (e) { return { ok: false }; }
}
