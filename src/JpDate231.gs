// #231 日本の祝日と曜日表示（ボード・予約システム・飲食カレンダー共通。サーバー(GAS)・画面のどちらでも動く素のJS）
// 正本はこのファイル。各プロジェクトへは中身をそのまま写す（関数名は衝突しないよう jp231 で始める）。
// 祝日：国民の祝日に関する法律（2020年以降の日付）。振替休日・国民の休日を含む。春分・秋分は天文計算の近似式（2099年まで有効）。
function jp231Fixed_(y, m, d) {
  var dt = new Date(y, m - 1, d), w = dt.getDay(), nth = Math.floor((d - 1) / 7) + 1;
  var mmdd = m * 100 + d;
  switch (mmdd) {
    case 101: return '元日';
    case 211: return '建国記念の日';
    case 223: return '天皇誕生日';
    case 429: return '昭和の日';
    case 503: return '憲法記念日';
    case 504: return 'みどりの日';
    case 505: return 'こどもの日';
    case 811: return '山の日';
    case 1103: return '文化の日';
    case 1123: return '勤労感謝の日';
  }
  if (m === 1 && w === 1 && nth === 2) return '成人の日';
  if (m === 7 && w === 1 && nth === 3) return '海の日';
  if (m === 9 && w === 1 && nth === 3) return '敬老の日';
  if (m === 10 && w === 1 && nth === 2) return 'スポーツの日';
  var k = y - 1980, q = Math.floor(k / 4);
  if (m === 3 && d === Math.floor(20.8431 + 0.242194 * k - q)) return '春分の日';
  if (m === 9 && d === Math.floor(23.2488 + 0.242194 * k - q)) return '秋分の日';
  return '';
}
// 祝日名（祝日でなければ ''）。y, m, d は数値（m は 1〜12）
function jp231Holiday_(y, m, d) {
  var h = jp231Fixed_(y, m, d); if (h) return h;
  var dt = new Date(y, m - 1, d), w = dt.getDay();
  // 振替休日：日曜の祝日の後、最初の祝日でない日
  if (w !== 0) {
    var p = new Date(y, m - 1, d - 1);
    while (jp231Fixed_(p.getFullYear(), p.getMonth() + 1, p.getDate())) {
      if (p.getDay() === 0) return '振替休日';
      p = new Date(p.getFullYear(), p.getMonth(), p.getDate() - 1);
    }
  }
  // 国民の休日：前日と翌日が祝日の平日
  if (w !== 0) {
    var a = new Date(y, m - 1, d - 1), b = new Date(y, m - 1, d + 1);
    if (jp231Fixed_(a.getFullYear(), a.getMonth() + 1, a.getDate()) && jp231Fixed_(b.getFullYear(), b.getMonth() + 1, b.getDate())) return '国民の休日';
  }
  return '';
}
// 曜日の1文字。祝日は「祝」
function jp231Wd_(y, m, d) {
  if (jp231Holiday_(y, m, d)) return '祝';
  return '日月火水木金土'.charAt(new Date(y, m - 1, d).getDay());
}
// 文字列（2026-12-11 / 2026/12/11 / 2026年12月11日 など）から年月日を取り出す
function jp231Ymd_(s) {
  if (s instanceof Date) return isNaN(s) ? null : { y: s.getFullYear(), m: s.getMonth() + 1, d: s.getDate() };
  var r = /(\d{4})\s*[\-\/年.]\s*(\d{1,2})\s*[\-\/月.]\s*(\d{1,2})/.exec(String(s || ''));
  return r ? { y: +r[1], m: +r[2], d: +r[3] } : null;
}
// 表示用：2026/12/11（金）。full=false なら半角かっこ 2026/12/11(金)。読めない値はそのまま返す
function jp231Fmt_(s, half) {
  var t = jp231Ymd_(s); if (!t) return String(s == null ? '' : s);
  var w = jp231Wd_(t.y, t.m, t.d);
  return t.y + '/' + ('0' + t.m).slice(-2) + '/' + ('0' + t.d).slice(-2) + (half ? '(' + w + ')' : '（' + w + '）');
}
// 曜日部分だけ：（金）／(金)
function jp231WdText_(s, half) {
  var t = jp231Ymd_(s); if (!t) return '';
  var w = jp231Wd_(t.y, t.m, t.d); return half ? '(' + w + ')' : '（' + w + '）';
}

// #268 ファイル名に付ける利用日（曜日）と利用時間。例：2027-01-22(金) 18：00～21：00。読めない日付は空
function fn268_(date, time) {
  var t = jp231Ymd_(date); if (!t) return '';
  var s = t.y + '-' + ('0' + t.m).slice(-2) + '-' + ('0' + t.d).slice(-2) + '(' + jp231Wd_(t.y, t.m, t.d) + ')';
  var m = String(time == null ? '' : time).match(/(\d{1,2}):(\d{2})\s*[～〜~\-－]\s*(\d{1,2}):(\d{2})/);
  if (m) s += ' ' + m[1] + '：' + m[2] + '～' + m[3] + '：' + m[4];
  return s;
}
// ファイル名の「_日時」部分。日付として読めない値（定期利用など）はそのまま、空なら付けない
function fn268Part_(date, time) {
  var s = fn268_(date, time);
  if (!s && date) s = String(date).replace(/[\\\/:*?"<>|\r\n\t]/g, '').trim();
  return s ? '_' + s : '';
}
