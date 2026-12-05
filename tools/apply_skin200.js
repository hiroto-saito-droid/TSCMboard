// TSCMboard #35（GPCMboard #200〜#202 と同じ部品）: ボードの見た目を本予約フォームにそろえる層（tools/_skin200.html）を src/Index.html の </body> の前に入れる。入っていれば差し替える。
// ロゴと絵文字の判定は予約システムの管理画面（_ap221admin.html）と同じものを使う。
//   node tools/apply_skin200.js
const fs = require('fs');
const SRC = 'C:/Users/hi_saitou/TSCMboard/src/Index.html';
const ADM = 'C:/Users/hi_saitou/ReserveSupportForSales/tools/_ap221admin.html';
const adm = fs.readFileSync(ADM, 'utf8').replace(/\r\n/g, '\n');
const a = adm.indexOf("  var LOGO = '"), b = adm.indexOf("PARTY &amp; EVENT SPACE</text></svg>';", a);
if (a < 0 || b < 0) throw new Error('ロゴが見つからない');
let logo = adm.slice(a + "  var LOGO = ".length, b + "PARTY &amp; EVENT SPACE</text></svg>'".length);
logo = logo.replace(' xmlns="http://www.w3.org/2000/svg"', '').replace(/ap221afade/g, 'sk200fade').replace('class="ap-logo"', 'class="sk-logo"');
const e = adm.match(/  var EMO = (\/.*\/gu);/);
if (!e) throw new Error('絵文字の判定が見つからない');
// #38 TSCMボードのロゴは TIME SHARING（tools/_ts_logo.webp を data URI で埋め込む。URL文字列は入れない）
logo = "'<img class=\"sk-logo sk-logo-ts\" alt=\"TIME SHARING\" src=\"data:image/webp;base64," + fs.readFileSync(__dirname + '/_ts_logo.webp').toString('base64') + "\">'";
let skin = fs.readFileSync(__dirname + '/_skin200.html', 'utf8').replace(/\r\n/g, '\n').trim();
skin = skin.replace('__LOGO__', () => logo).replace('__EMO__', () => e[1]);
if (/\/\*|http:\/\/|https:\/\//.test(skin)) throw new Error('「/*」やURL文字列が入っている（GASで行が消える）');
let s = fs.readFileSync(SRC, 'utf8'); const crlf = /\r\n/.test(s); s = s.replace(/\r\n/g, '\n');
s = s.replace(/\n?<!-- skin200:start[\s\S]*?<!-- skin200:end -->\n?/, '\n');
const k = s.lastIndexOf('</body>'); if (k < 0) throw new Error('</body>が無い');
s = s.slice(0, k) + skin + '\n' + s.slice(k);
if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync(SRC, s);
console.log('OK Index.html ' + s.length + '文字（層 ' + skin.length + '文字）');
