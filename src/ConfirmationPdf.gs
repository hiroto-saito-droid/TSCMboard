/************************************************************
 * TSCM 利用確認書 PDF 生成 (Google Apps Script)
 *  generateConfirmationPdf(payload) :
 *     フロントの「スタッフ用作成」「サイン用作成」から呼ばれる。
 *     会場は自由入力(venueName/venueAddress)のため、GPCMのgetVenueMaster()
 *     依存(venues[data.venueId])は廃止し、payloadの値のみで組み立てる。
 *  ※ summary はフロントのテキスト出力（buildOutput）を使用。
 ************************************************************/

function generateConfirmationPdf(payload) {
  var data = (typeof payload === 'string') ? JSON.parse(payload) : (payload || {});
  var variant = (data.variant === 'sign') ? 'sign' : 'staff';
  var venue = { name: data.venueName || '', address: data.venueAddress || '' };

  var html = renderConfirmationHtml_(variant, data, venue);

  var baseName = (venue.name || 'TSCM') + '_' + (data.company || '') + fn268Part_(data.useDate, data.useTime) + '_利用確認書_' +
                 (variant === 'sign' ? 'サイン用' : 'スタッフ用');
  var blob = Utilities.newBlob(html, 'text/html', baseName + '.html');
  var pdf  = blob.getAs('application/pdf').setName(baseName + '.pdf');

  var file = saveConfPdf_(pdf);
  return {
    status: 'ok', variant: variant,
    fileName: file.getName(), mime: 'application/pdf', b64: Utilities.base64Encode(pdf.getBytes())   // #49 Drive のURL・ファイルIDは返さない（GPCM #129）
  };
}

/**
 * ②レイアウトタブでアップロードしたレイアウト図だけを、利用確認書とは別に
 * 単体のPDFとして書き出す。payload: { venueName, venueAddress, company, client,
 * useDate, useTime, layoutDayImg, layoutNextImg }（画像はdata URL文字列）
 */
function generateLayoutPdf(payload) {
  var data = (typeof payload === 'string') ? JSON.parse(payload) : (payload || {});
  var venueLabel = data.venueName || '';

  var html = renderLayoutHtml_(data, venueLabel);
  var baseName = (venueLabel || 'TSCM') + '_' + (data.company || '') + fn268Part_(data.useDate, data.useTime) + '_レイアウト図';
  var blob = Utilities.newBlob(html, 'text/html', baseName + '.html');
  var pdf = blob.getAs('application/pdf').setName(baseName + '.pdf');

  var file = saveConfPdf_(pdf);
  return {
    status: 'ok',
    fileName: file.getName(), mime: 'application/pdf', b64: Utilities.base64Encode(pdf.getBytes())   // #49
  };
}

function renderLayoutHtml_(d, venueLabel) {
  var css =
    "body{font-family:'Hiragino Kaku Gothic ProN','Meiryo','MS PGothic',sans-serif;font-size:11px;color:#111;line-height:1.6;margin:0;}" +
    ".page{page-break-after:always;padding:3mm 2mm;}.page:last-child{page-break-after:avoid;}" +
    ".doc-head{display:flex;justify-content:space-between;border-bottom:2px solid #1a2b4a;padding-bottom:4px;margin-bottom:6px;}" +
    ".doc-title{font-size:14px;font-weight:bold;}.doc-title .badge{font-size:10.5px;font-weight:normal;color:#555;}.doc-sub{font-size:10.5px;color:#555;}" +
    ".doc-meta{font-size:10px;text-align:right;color:#444;}" +
    ".row{display:flex;gap:8px;align-items:flex-start;}" +
    ".imgcol{flex:1;min-width:0;border:1px solid #b0b6bf;display:flex;align-items:center;justify-content:center;background:#fafafa;}" +
    ".imgcol img{max-width:100%;max-height:155mm;display:block;}" +
    ".memocol{width:38mm;flex:none;}.memocol h4{font-size:10px;font-weight:bold;color:#444;margin:0 0 4px;}" +
    ".memocol .txt{white-space:pre-wrap;font-size:9.5px;border:1px solid #b0b6bf;background:#fbfbfd;padding:6px 7px;min-height:60mm;max-height:155mm;overflow:hidden;}" +
    ".empty{color:#888;border:1px dashed #b0b6bf;padding:14px;text-align:center;}" +
    "@page{size:A4 landscape;margin:8mm;}";

  var page = function (label, img, memo) {
    var hasMemo = !!(memo && String(memo).trim());
    var memoCol = hasMemo ? '<div class="memocol"><h4>メモ</h4><div class="txt">' + ce_(memo) + '</div></div>' : '';
    return '<div class="page"><div class="doc-head"><div>' +
      '<div class="doc-title">レイアウト図 <span class="badge">【' + ce_(label) + '】</span></div>' +
      '<div class="doc-sub">' + ce_(venueLabel || '') + '</div>' +
    '</div><div class="doc-meta">会社名：' + ce_(d.company || '') + ' ／ ' + ce_(d.client || '') + ' 様' +
      '<br>利用日：' + ce_((d.useDate ? jp231Fmt_(d.useDate, 1) : '')) + '　利用時間：' + ce_(d.useTime || '') + '</div></div>' +
      '<div class="row"><div class="imgcol"><img src="' + img + '"></div>' + memoCol + '</div></div>';
  };

  var pages = '';
  if (d.layoutDayImg) pages += page('当日レイアウト', d.layoutDayImg, d.layoutDayMemo);
  if (d.layoutNextImg) pages += page('次回レイアウト', d.layoutNextImg, d.layoutNextMemo);
  if (!pages) pages = '<div class="page"><div class="empty">レイアウト図が未アップロードです</div></div>';

  return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>' + css + '</style></head><body>' +
    pages +
    '</body></html>';
}

/**
 * PDFの保存先フォルダ。「TSCM_共通マスタ」フォルダのIDを直接使う
 * (共通マスタSSファイルの親フォルダ参照より確実なため、GPCMと異なりIDを固定値で指定)。
 */
var TSCM_MASTER_FOLDER_ID = '1ERHY0dOkMjwzp6DBHfn2d8cRJYmCYM8e';

function saveConfPdf_(pdf) {
  var file;
  try {
    var folder = DriveApp.getFolderById(TSCM_MASTER_FOLDER_ID);
    file = folder.createFile(pdf);
  } catch (e) {
    file = DriveApp.createFile(pdf);
  }
  // 生成スクリプトはUSER_DEPLOYING(=デプロイ者本人)として実行されるため、
  // 何もしないと他の担当者は生成したPDFを開けない。ファイル単位で
  // 社内(adval.jpドメイン)閲覧権限のみ付与する(フォルダ全体は公開しない)。
  // #49 控えは社内でリンクを知っている人だけ（ドメイン内の検索にも出さない。GPCM #131 と同じ）。画面へはPDFの中身を返す
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return file;
}

// 属性値にも使えるよう " と ' も処理する(脆弱性診断 No.3)。
function ce_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** サマリー/共有事項が2ページにまたがる際、行の途中で不自然に切れないよう、
 *  各行を独立したブロック要素にして返す(page-break-inside:avoidと組み合わせて
 *  使う。改ページは必ず行と行の間で発生するようになり、空行はその高さを保つ)。
 *  GPCMボードから移植。 */
function wrapLines_(text) {
  var lines = String(text == null ? '' : text).split('\n');
  return lines.map(function (line) {
    return '<div class="ln">' + (line === '' ? '&nbsp;' : ce_(line)) + '</div>';
  }).join('');
}

/** 数字だけ入力すればPDF上で¥表記になるようにする(数値でなければそのまま表示)。 */
function money_(v) {
  if (v === '' || v == null) return '';
  var s = String(v).replace(/[,¥\s]/g, '');
  var n = Number(s);
  return isNaN(n) ? ce_(v) : '¥' + n.toLocaleString();
}

/** 成約サマリー・立会スタッフ共有事項の編集内容(太字・文字色付きHTML)を、許可したタグのみに絞って通す */
// 成約サマリー・立会スタッフ共有事項(太字・文字色付きHTML)を、許可したタグだけに作り直す。
// 以前の置換方式は属性の区切りが空白以外の書き方や閉じていないタグを想定しておらず
// すり抜ける余地があったため、タグを1つずつ取り出して作り直す(脆弱性診断 No.3)。
var RICH_ALLOWED_ = ['b', 'strong', 'i', 'em', 'u', 'br', 'div', 'span'];
function sanitizeRichHtml_(html) {
  html = String(html == null ? '' : html);
  html = html.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
  var re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*)>/g, out = '', last = 0, m;
  while ((m = re.exec(html))) {
    out += richText_(html.slice(last, m.index)) + richTag_(m[1], m[2].toLowerCase(), m[3]);
    last = re.lastIndex;
  }
  return out + richText_(html.slice(last));
}
function richText_(s) { return s.replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function richTag_(close, tag, attrs) {
  if (RICH_ALLOWED_.indexOf(tag) < 0) return '';
  if (tag === 'br') return close ? '' : '<br>';
  if (close) return '</' + tag + '>';
  if (tag === 'span') {
    var c = /color\s*:\s*(#[0-9a-fA-F]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))/i.exec(attrs || '');
    return c ? '<span style="color:' + c[1] + '">' : '<span>';
  }
  return '<' + tag + '>';
}

function confPayNote_(v) {
  v = v || '';
  if (/^【代理店】/.test(v)) return '【代理店】請求については、ご予約サイトからご案内させていただきます。';   // No.22 代理店
  if (/GMO/.test(v))       return 'GMO銀行振込・カード決済の場合：領収書を希望される際は、マイページからダウンロードするようご案内をお願いします。';
  if (/みずほ/.test(v))    return 'みずほ銀行振込の場合：領収書を希望される際は、後日PDFにて発行する旨をお伝えください。';
  if (/後払い/.test(v))    return 'ご利用月締めの翌月末払いにて請求書を発行いたします。請求書は翌月３営業日以内にビジネスアカウントのマイページよりダウンロード可能となります。';
  if (/予約サイト/.test(v))return '予約サイトを通じてのお支払いとなります。お支払い方法は予約サイトを通じて、ご確認ください。';
  if (/当日/.test(v))      return '領収書は後日PDFにて発行いたします。※ジョブカン領収書は「但書：スペース利用に関する費用として」固定です。';
  return '';
}

/**
 * 標準/自由記述オプションの当日追加料金行を1行分HTML化する。
 * o: { name, price, qty, unit, taxType, kind } （kind==='percentage'の行=維持管理費は
 * この関数では描画せず、confMaintRow_()で別途描画する）
 */
function confFeeRowHtml_(o) {
  var price = (o.price !== '' && o.price != null) ? ('¥' + Number(o.price).toLocaleString()) : '<span style="color:#c0392b">要確認（当日）</span>';
  var qty = (o.qty !== '' && o.qty != null && o.qty !== 0) ? ce_(String(o.qty)) : '';
  var taxBadge = (o.taxType === '税込')
    ? '<span style="background:#eef2ff;color:#3730a3;border:1px solid #a5b4fc;border-radius:4px;padding:0 5px;font-size:9.5px">税込</span>'
    : '<span style="background:#fff7ed;color:#9a3412;border:1px solid #fdba74;border-radius:4px;padding:0 5px;font-size:9.5px">税別</span>';
  var unit = o.unit ? ('（' + ce_(o.unit) + '）') : '';
  var hasBoth = (o.price !== '' && o.price != null && o.qty !== '' && o.qty != null);
  var sub = hasBoth ? '¥' + (om_num_(o.price) * om_num_(o.qty)).toLocaleString() : '';
  return '<tr><td>' + ce_(o.name) + unit + ' ' + taxBadge + '</td><td class="r">' + price + '</td><td class="r">' + qty + '</td><td class="r">' + sub + '</td></tr>';
}

/** 維持管理費(5%)算出前の、標準+自由記述オプションの単純合計(税抜・税込問わず)。 */
function confComputeFeeSubtotal_(standardFees, freeFees) {
  var subtotal = 0;
  (standardFees || []).forEach(function (o) {
    if (o.code === 'MAINT' || o.kind === 'percentage') return;
    subtotal += om_num_(o.price) * (om_num_(o.qty) || 0);
  });
  (freeFees || []).forEach(function (o) {
    subtotal += om_num_(o.price) * (om_num_(o.qty) || 0);
  });
  return subtotal;
}

/** 利用確認書HTMLをサーバー描画（variant: 'staff' | 'sign'）。会場は自由入力のため住所も表示する。 */
function renderConfirmationHtml_(variant, d, venue) {
  var isStaff = (variant !== 'sign');
  var venueName = venue.name || '';
  var venueAddress = venue.address || '';

  var standardFees = d.standardFees || [];
  var freeFees = d.freeFees || [];
  var stdRows = standardFees.filter(function (o) { return o.code !== 'MAINT' && o.kind !== 'percentage'; }).map(confFeeRowHtml_).join('');
  var freeRows = freeFees.map(confFeeRowHtml_).join('');
  // 維持管理費はボード側の「維持管理費 あり/なし」トグル(d.mgmtFee)で表示自体を
  // 省略できる。表示する場合も、当日実際の数量確定後に手計算・記入するため
  // 自動計算した金額は印字せず空欄「¥」のまま出力する(GPCMボードと同方針)。
  var mgmtFeeOn = d.mgmtFee !== 'なし';
  // (A)未精算額はフロント側(cf.balance)も自動計算しているが、単一の真値を保つため
  // ここでもd.preConfirmed/d.prePaidから独立して再計算する(渡された値は信頼しない)。
  var balanceVal = om_num_(d.preConfirmed) - om_num_(d.prePaid);

  // 支払方法が「当日QRカード決済」の場合のみ、QR決済端末の照合用にオーダーID・
  // 決済名義を追記する。事前確定分・追加分がどちらもQRカード決済の場合は
  // 同じ1回の決済のため、オーダーID・決済名義は1組だけ出す(重複表示を避ける)。
  // サイン用(お客様控)のみに記載する(スタッフ用には出さない。GPCMボードから移植)。
  var cardRowsInner = '';
  if (!isStaff) {
    var preQr = d.prePayMethod === '【当日】QRカード決済';
    var addQr = d.addPayMethod === '【当日】QRカード決済';
    if (preQr && addQr) {
      cardRowsInner += '<tr><th class="k">オーダーID</th><td>' + ce_(d.preCardOrderId || '') + '</td></tr><tr><th class="k">決済名義</th><td>' + ce_(d.preCardName || '') + '</td></tr>';
    } else {
      if (preQr) {
        cardRowsInner += '<tr><th class="k">事前確定分 オーダーID</th><td>' + ce_(d.preCardOrderId || '') + '</td></tr><tr><th class="k">事前確定分 決済名義</th><td>' + ce_(d.preCardName || '') + '</td></tr>';
      }
      if (addQr) {
        cardRowsInner += '<tr><th class="k">追加分 オーダーID</th><td>' + ce_(d.addCardOrderId || '') + '</td></tr><tr><th class="k">追加分 決済名義</th><td>' + ce_(d.addCardName || '') + '</td></tr>';
      }
    }
  }
  // 領収書欄と同系統の枠囲みデザイン(見出し色違い)。オーダーID・決済名義は当日
  // その場でスタッフが記入する短い文字列のため、領収書欄よりセルの高さを抑える。
  var cardBlock = (cardRowsInner)
    ? '<div class="sec card">◆QRカード決済確認</div>' +
      '<div class="card-box"><table class="card-table">' + cardRowsInner + '</table></div>'
    : '';

  var payNote = confPayNote_(d.prePayMethod);
  var addNote = confPayNote_(d.addPayMethod);
  if (addNote && addNote !== payNote) payNote = '【事前確定分】' + payNote + '\n【追加分】' + addNote;

  var staffShareBody = (d.staffShareHtml != null && d.staffShareHtml !== '')
    ? sanitizeRichHtml_(d.staffShareHtml)
    : '';
  var staffShare = isStaff
    ? '<div class="sec">◆立会スタッフ共有事項（スタッフ用のみ）</div><div class="share">' +
      staffShareBody + '</div>'
    : '';

  // 見積書PDF(ジョブカン)から自動抽出した品目内訳(一人あたりの金額＝単価を含む)。
  // 社内参考情報のためスタッフ用PDFにのみ出す(お客様控には含めない。GPCMボードから移植)。
  var mitsumoriItems = d.mitsumoriItems || [];
  var mitsumoriBlock = (isStaff && mitsumoriItems.length)
    ? '<div class="sec">◆見積書内訳（スタッフ用参考・見積書PDFより自動取得）</div>' +
      '<table class="fee"><thead><tr><th>品目</th><th style="width:50px">数量</th><th style="width:45px">単位</th><th style="width:90px">単価(一人あたり等)</th><th style="width:90px">金額</th></tr></thead><tbody>' +
      mitsumoriItems.map(function (it) {
        // 見積書の「備考」欄や表下の「※～」注記(note:true)は、品目行とは別の1行の注記として表示する。
        if (it.note) {
          return '<tr><td colspan="5" style="color:#64748b;font-size:11px">備考：' + ce_(it.name || '') + '</td></tr>';
        }
        return '<tr><td>' + ce_(it.name || '') + '</td><td style="text-align:right">' + ce_(it.qty || '') +
          '</td><td>' + ce_(it.unit || '') + '</td><td style="text-align:right">' + money_(it.unitPrice) +
          '</td><td style="text-align:right">' + money_(it.amount) + '</td></tr>';
      }).join('') +
      '</tbody></table>'
    : '';

  var signBlock = !isStaff
    ? '<div class="sec sign">担当者確認欄</div>' +
      '<div class="sign"><div class="st">ご確認・ご署名</div>' +
      '<div style="font-size:11px">上記内容にてご利用内容を確認いたしました。当日精算分の領収書は：</div>' +
      '<div class="chk"><label>☐ 当日お渡し済</label>　<label>☐ 後日PDF送付</label>　<label>☐ 希望なし・当日精算なし</label></div>' +
      '<div class="sign-row"><div class="sign-cell"><div class="lbl">ご署名</div><div class="sign-line"></div></div>' +
      '<div class="sign-cell" style="max-width:200px"><div class="lbl">日付</div><div class="sign-line"></div></div></div></div>'
    : '';

  // 領収書欄はお客様控(サイン用)にのみ必要な情報のため、担当者確認欄と同様
  // サイン用限定・同系統の枠囲みで表示し、見た目でも区別できるようにする。
  // 宛名・送付先が未入力の場合は当日その場で手書きできるよう、欄に十分な高さを確保する。
  var receiptBlock = !isStaff
    ? '<div class="sec receipt">◆領収書</div>' +
      '<div class="receipt-box"><table class="receipt-table">' +
        '<tr><th class="k">宛名</th><td class="name">' + ce_(d.receiptName || '') + '</td></tr>' +
        '<tr><th class="k">送付先</th><td class="addr">' + ce_(d.receiptAddress || '') + '</td></tr></table>' +
      '<div style="font-size:10px;color:#7a4a12;margin-top:6px">※恐れ入りますが、領収書の宛名を「上様」とすることはご遠慮いただいております。<br>※発行後の領収書を分割してのご発行も承っておりませんので、あらかじめご了承ください。</div></div>'
    : '';

  var css =
    "*{box-sizing:border-box;}" +
    "body{font-family:'Hiragino Kaku Gothic ProN','Meiryo','MS PGothic',sans-serif;font-size:9.5px;color:#111;line-height:1.32;margin:0;}" +
    ".doc-head{display:flex;justify-content:space-between;border-bottom:2px solid #1a2b4a;padding-bottom:4px;margin-bottom:4px;}" +
    ".doc-title{font-size:15px;font-weight:bold;}.doc-title .badge{font-size:10px;}.doc-sub{font-size:9.5px;color:#555;}" +
    ".doc-meta{font-size:9.5px;text-align:right;color:#444;}" +
    ".sec{background:#1a2b4a;color:#fff;font-size:10px;font-weight:bold;padding:2.5px 8px;margin:5px 0 2px;page-break-after:avoid;}.sec.sign{background:#0e7a5f;}.sec.receipt{background:#9a6a1e;}.sec.card{background:#1d4ed8;}" +
    ".receipt-box{border:2px solid #9a6a1e;padding:6px 9px;margin-top:2px;page-break-inside:avoid;}" +
    ".receipt-table td{height:15mm;vertical-align:top;font-size:11px;}.receipt-table td.name{height:12mm;}.receipt-table td.addr{height:8mm;}" +
    ".card-box{border:2px solid #1d4ed8;padding:5px 8px;margin-top:2px;page-break-inside:avoid;}" +
    ".card-table td{height:6mm;vertical-align:top;font-size:10.5px;}" +
    "table{width:100%;border-collapse:collapse;font-size:9px;margin-bottom:2px;}" +
    "tr{page-break-inside:avoid;}" +
    "th,td{border:1px solid #b0b6bf;padding:1.5px 5px;vertical-align:top;}th{background:#e8ecf2;font-weight:bold;}th.k{width:110px;}" +
    // サマリー/共有事項は長文になると2ページにまたがることがあるが、行の途中で
    // 不自然に切れて見えないよう、各行(.ln)単位でしか改ページしないようにする
    // (box-decoration-break:cloneで、ページをまたいだ場合も枠線・背景を
    // それぞれのページで完結した箱として見せる)。
    ".summary{white-space:pre-wrap;border:1px solid #b0b6bf;background:#fbfbfd;padding:5px 8px;font-size:9.5px;box-decoration-break:clone;-webkit-box-decoration-break:clone;}" +
    ".share{white-space:pre-wrap;border:1px solid #b0b6bf;background:#fffdf5;padding:5px 8px;font-size:9px;box-decoration-break:clone;-webkit-box-decoration-break:clone;}" +
    ".summary .ln,.summary div,.share .ln,.share div{page-break-inside:avoid;}" +
    ".fee .r{text-align:right;}.paynote{white-space:pre-wrap;border:1px solid #b0b6bf;background:#f4f8ff;padding:4px 7px;font-size:9px;margin-top:2px;}" +
    ".maintnote{font-size:8.5px;color:#666;margin:2px 0 4px;}" +
    // お支払い状況・領収書・署名欄は、お客様が最終的に確認・署名する一連の内容のため、
    // ページまたぎでバラバラに分割されないよう1つの塊としてまとめて改ページ判定する。
    ".pay-group{page-break-inside:avoid;}" +
    ".pay-total{font-size:15px;font-weight:bold;background:#eef4ff;border:1.5px solid #1d4ed8;color:#1d4ed8;}" +
    ".pay-total th{background:#dbe6ff;color:#1a2b4a;}" +
    ".sign{border:2px solid #0e7a5f;padding:6px 9px;margin-top:4px;page-break-inside:avoid;}.sign .st{font-weight:bold;color:#0e7a5f;margin-bottom:3px;}" +
    ".chk{margin:3px 0;}.sign-row{display:flex;gap:22px;margin-top:8px;}.sign-cell{flex:1;}.sign-cell .lbl{font-size:8.5px;color:#555;}.sign-line{border-bottom:1.5px solid #333;height:20px;}" +
    ".layout-block{margin-bottom:6px;}.layout-cap{font-size:9.5px;font-weight:bold;color:#444;margin-bottom:2px;}" +
    ".layout-img{max-width:100%;max-height:260px;border:1px solid #b0b6bf;display:block;}" +
    ".foot{border-top:1px solid #ccc;margin-top:5px;padding-top:3px;font-size:8px;color:#777;text-align:center;}" +
    "@page{size:A4 portrait;margin:7mm;}";

  return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>' + css + '</style></head><body>' +
    '<div class="doc-head"><div>' +
      '<div class="doc-title">利用確認書 <span class="badge">【' + (isStaff ? 'スタッフ用' : 'サイン用') + '】</span></div>' +
      '<div class="doc-sub">' + ce_(venueName) + (venueAddress ? '　' + ce_(venueAddress) : '') + '</div>' +
    '</div><div class="doc-meta">発行日：' + ce_(d.issueDate || '') +
      '<br>立会担当：' + ce_(d.attendant || '') + '<br>営業担当：' + ce_(d.salesRep || '') + '</div></div>' +
    '<div class="sec">ご利用内容</div><table>' +
      '<tr><th class="k">会場</th><td>' + ce_(venueName) + '</td><th class="k">会場住所</th><td>' + ce_(venueAddress) + '</td></tr>' +
      '<tr><th class="k">会社名・ご担当</th><td>' + ce_(d.company || '') + ' ／ ' + ce_(d.client || '') + ' 様</td>' +
      '<th class="k">予約サイト</th><td>' + ce_(d.site || '') + '</td></tr>' +
      '<tr><th class="k">利用日</th><td>' + ce_((d.useDate ? jp231Fmt_(d.useDate, 1) : '')) + '</td><th class="k">利用時間</th><td>' + ce_(d.useTime || '') + '</td></tr>' +
      '<tr><th class="k">ご利用人数</th><td colspan="3">' + ce_(d.headcount || '') + '</td></tr></table>' +
    '<div class="sec">ご成約内容サマリー</div><div class="summary">' +
      (d.summaryHtml != null ? sanitizeRichHtml_(d.summaryHtml) : wrapLines_(d.summary || '')) + '</div>' +
    staffShare +
    mitsumoriBlock +
    '<div class="sec">◆追加料金</div>' +
    '<div style="font-size:10px;color:#666;margin-bottom:3px">スペース延長系は単価未確定(当日手入力)。数量・税抜合計は当日記入。当日追加分合計・維持管理費・消費税・合計金額は当日実際の数量確定後に手計算・記入するため空欄で出力されます。</div>' +
    '<table class="fee"><thead><tr><th>品目</th><th style="width:90px">単価</th><th style="width:55px">数量</th><th style="width:100px">税抜合計</th></tr></thead><tbody>' +
      ((stdRows + freeRows) || '<tr><td colspan="4" style="text-align:center;color:#888">データなし</td></tr>') +
      '</tbody><tfoot>' +
      '<tr><td colspan="3" style="text-align:right;font-weight:bold">①当日追加料金合計（税抜）</td><td style="text-align:left;font-weight:bold">¥</td></tr>' +
      (mgmtFeeOn
        ? '<tr><td colspan="3" style="text-align:right">②維持管理費（①×0.05）</td><td style="text-align:left">¥</td></tr>' +
          '<tr><td colspan="3" style="text-align:right">③消費税（(①＋②)×0.1）</td><td style="text-align:left">¥</td></tr>' +
          '<tr><td colspan="3" style="text-align:right;font-weight:bold">④合計（①＋②＋③）※税込・小数点以下切り捨て</td><td style="text-align:left;font-weight:bold">¥</td></tr>'
        : '<tr><td colspan="3" style="text-align:right">②消費税（①×0.1）</td><td style="text-align:left">¥</td></tr>' +
          '<tr><td colspan="3" style="text-align:right;font-weight:bold">③合計（①＋②）※税込・小数点以下切り捨て</td><td style="text-align:left;font-weight:bold">¥</td></tr>') +
      '</tfoot></table>' +
    '<div class="pay-group">' +
    '<div class="sec">◆お支払い状況</div><table>' +
      '<tr><th class="k">事前確定金額</th><td>' + money_(d.preConfirmed) + '</td><th class="k">事前支払額</th><td>' + money_(d.prePaid) + '</td></tr>' +
      '<tr><th class="k">(A)未精算額</th><td>' + money_(balanceVal) + '</td><th class="k">支払期限</th><td>' + ce_(d.payDue || '') + '</td></tr>' +
      '<tr><th class="k">事前確定分 支払方法</th><td>' + ce_(d.prePayMethod || '') + '</td><th class="k">追加分 支払方法</th><td>' + ce_(d.addPayMethod || '') + '</td></tr>' +
      '<tr class="pay-total"><th class="k">合計お支払い金額</th><td colspan="3">追加料金合計金額 ¥＿＿＿＿＿＿＿＿　＋　<span style="color:#c0392b">(A)事前確定分未精算額 ¥' + balanceVal.toLocaleString() + '</span><br>＝　¥＿＿＿＿＿＿＿＿</td></tr></table>' +
    (payNote ? '<div class="paynote">■ お支払いに関するご案内\n' + ce_(payNote) + '</div>' : '') +
    cardBlock +
    receiptBlock +
    signBlock +
    '</div>' +
    '<div class="foot">本書はTSCM管理ボードの入力内容をもとに自動生成されました（' +
      (isStaff ? 'スタッフ用・社内' : 'サイン用・お客様控') + '）。<br>' + ce_(venueName) +
      '／株式会社あどばる</div>' +
    '</body></html>';
}
