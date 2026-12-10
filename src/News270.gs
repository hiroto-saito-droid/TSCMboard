// #270 お知らせのベル（変更点と操作の動画）。中身は tools/news270_data.js から tools/nt270.js で作る（手で直さない）
// 動画はドライブのファイル（共有なし）。IDは画面に渡さず、サーバーが中身を渡す（操作ガイド Guide249.gs と同じ）
var NEWS270 = [{"id":"tscm-20261210-textout","date":"2026-12-10","title":"テキスト出力のボタンをGPCMボードと同じにしました","changes":["テキスト出力に「Gem用を生成」「確定メール」「前日共有(リンク)」「前日共有(テキスト)」「前日共有(Gカレ用)」が加わり、GPCMボードと同じ並びになりました。","前日共有(リンク)・(Gカレ用)は、案件を保存してから押すと、利用確認書の共有リンク（前日共有リンク）が入ります。","確定メールの予約内容には、ステータスの下の「現状確定請求金額」が入ります。","期限が切れた共有リンクは毎晩自動で消えます（GPCMボードと同じ）。"],"steps":["案件を保存する","テキスト出力を開き、使いたいボタン（例：前日共有(リンク)）を押す","「コピー」を押して、LINEやメールに貼り付ける"],"note":"","mp4":[],"sec":0},{"id":"tscm-20261210-filename","date":"2026-12-10","title":"ダウンロードするファイル名に、利用日（曜日）と利用時間が付きます","changes":["利用確認書（サイン用・スタッフ用）とレイアウト図のファイル名に「2027-01-22(金) 18：00～21：00」の形で日時が付きます。これまで付いていなかった利用日も付きます。","祝日は「(祝)」、定期利用の案件は「定期利用」と付きます。"],"steps":[],"note":"操作は今までと同じです。","mp4":[],"sec":0},{"id":"tscm-20261209-weekday","date":"2026-12-09","title":"利用確認書とお客様への文面の日付に曜日が付きます","changes":["③利用確認書の「利用日」（画面・PDF）に曜日が付きます（例：2027/01/22(金)、祝日は(祝)）。","成約サマリーの「ご予約日時」にも曜日が付きます。","予約システムへ送るデータは今までどおりなので、連携には影響しません。"],"steps":[],"note":"操作は今までと同じです。","mp4":[],"sec":0},{"id":"tscm-20261209-nenkan","date":"2026-12-09","title":"年間行事を登録できるようになりました／営業担当に伊藤さんを追加","changes":["基本情報の「用途」の下に「＋年間行事を登録」ができました。押したときだけ年間行事の欄が開き、入れ終わったら閉じられます。","欄は、行事名・利用用途・想定人数・開催頻度・次回開催予定日・次回開催予定年・開催月・開催時期です（SalesforceのCustomerAnnualEventと同じ選択肢）。","「引継ぎ」セクションの用途の下からも入れられます。","営業担当の選択肢に「伊藤」を追加しました。"],"steps":["「用途」の下の「＋年間行事を登録」を押す","行事名（必須）と、開催頻度・開催月・開催時期などを入れる","「年間行事を閉じる」で閉じる（登録中の行事名がボタンに出ます）","保存する"],"note":"","mp4":["15C_1HvNDEZvjKx45g6sdDQvpfjC38mn3"],"sec":32},{"id":"tscm-20261209-hikitsugi","date":"2026-12-09","title":"ISからFSへの「引継ぎメモ」ができました","changes":["「引継ぎ」セクションのいちばん下に「引継ぎメモ（IS → FS）」の入力欄ができました（旧「備考メモ」）。","受電の内容は「引継ぎ」セクションに入れて「ボードに反映」を押すと、基本情報以下の欄に入ります。"],"steps":["IS：受電で受けた内容を「引継ぎ」セクションに入れ、「ボードに反映」を押す","IS：お客様の温度感・決裁者・競合・次に確認することを「引継ぎメモ（IS → FS）」に書く","IS：SalesforceのToDoの件名に次回アクション（例：【内見・試食会】GP新橋7F）を書き、コメントは「詳細はボード確認をお願いいたします」","FS：ToDoを見て、ボードの「引継ぎ」と「引継ぎメモ」で詳しい内容を確かめる"],"note":"","mp4":["1laDm13fX77ukVNnvTi47ecwX2rGNm-IA","1GTIzbZp0dn3SM7bQRiUVdl3kZ6uY-pZY"],"sec":58},{"id":"tscm-20261209-flow","date":"2026-12-09","title":"本予約フォームの送付から最終確定までの手順をまとめました","changes":["操作ガイドとマニュアルに、成約から最終確定後の対応までの順番を追加しました。"],"steps":["成約したらステータスを「本予約」にして保存","④本予約フォームから予約システムへ送る","お客様が入力・最終確定すると①ヒアリングシートに自動で入る","最終確定後：①ヒアリングシートを確認（代理は予約管理画面の「内容修正」）→ ジョブカンの見積書を修正 → ③・④のリンクを更新してダブルチェック → 予約管理画面で「承認」または「1週間前の内容を送付する」"],"note":"","mp4":["1Qr1hCO7iqkvJlJHm3l8gowiEZr-KOFy6"],"sec":27}];
// #273 修正から3日たったお知らせはベルの一覧から外す（アーカイブ）。シートのメモ欄のリンク（?news=ID）からは1件ずつ見られる
function nt273Live_(x) { var t = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'); return (Date.parse(t) - Date.parse(x.date)) / 864e5 < 3; }
function nt273Pub_(x) { return { id: x.id, date: x.date, title: x.title, changes: x.changes, steps: x.steps, note: x.note, video: x.mp4.length > 0, sec: x.sec }; }
function apiNews270(op, id, idx) {
  try {
    var em = String(Session.getActiveUser().getEmail() || '');
    if (!/@adval\.jp$/i.test(em)) return { ok: false, msg: '社内のアカウントで開いてください。' };
    if (op === 'list') return { ok: true, items: NEWS270.filter(nt273Live_).map(nt273Pub_) };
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
