// #231 TSCMボード：曜日・祝日の表示（GPCMボード engine/jpdate231.js と同じ）
const fs = require('fs');
const LIB = fs.readFileSync('C:/Users/hi_saitou/GPCMboard/engine/jpdate231.js', 'utf8').trim();
const F = 'C:/Users/hi_saitou/TSCMboard/src/IndexScript.html';
let s = fs.readFileSync(F, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
if (s.includes('function jp231Wd_(')) { console.log('当て済み'); process.exit(0); }
function rep(a, b, tag, all) { const n = s.split(a).length - 1; if (!n || (!all && n !== 1)) throw new Error(tag + ' ' + n); s = all ? s.split(a).join(b) : s.replace(a, b); console.log(tag, n); }
rep("const WEEKDAY_JP_=['日','月','火','水','木','金','土'];", "const WEEKDAY_JP_=['日','月','火','水','木','金','土'];\n" + LIB + "\nfunction jp231WdD_(d){return jp231Wd_(d.getFullYear(),d.getMonth()+1,d.getDate());}", 'lib');
rep('WEEKDAY_JP_[d.getDay()]', 'jp231WdD_(d)', 'd', true);
rep('WEEKDAY_JP_[new Date(+m[1],+m[2]-1,+m[3]).getDay()]', 'jp231WdD_(new Date(+m[1],+m[2]-1,+m[3]))', 'inline');
rep("return m?((+m[2])+'/'+(+m[3])):'';", "return m?((+m[2])+'/'+(+m[3])+jp231WdText_(iso,1)):'';", 'short');
rep("function renderAll(){renderVenueBar();renderHearing();renderLayout();renderConfirmation();}",
  "function renderAll(){renderVenueBar();renderHearing();renderLayout();renderConfirmation();try{jp231Tag_();}catch(e){}}\n" +
  "// #231 日付入力欄の横に曜日（祝日は祝）。値の形式（yyyy-MM-dd）は変えない\n" +
  "function jp231Tag_(root){(root||document).querySelectorAll('input[type=date]').forEach(function(el){var sp=el.nextElementSibling;if(!sp||!sp.classList||!sp.classList.contains('jp231wd')){sp=document.createElement('span');sp.className='jp231wd';sp.setAttribute('aria-live','polite');sp.style.cssText='margin-left:8px;font-size:14px;color:#1d1d1f;white-space:nowrap';el.insertAdjacentElement('afterend',sp);}var t=jp231WdText_(el.value);if(sp.textContent!==t)sp.textContent=t;});}\n" +
  "document.addEventListener('change',function(e){if(e.target&&e.target.type==='date'){try{jp231Tag_();}catch(x){}}},true);\n" +
  "document.addEventListener('input',function(e){if(e.target&&e.target.type==='date'){try{jp231Tag_();}catch(x){}}},true);", 'render');
fs.writeFileSync(F, crlf ? s.replace(/\n/g, '\r\n') : s);
