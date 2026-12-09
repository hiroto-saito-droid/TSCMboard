// g249:start  操作ガイド（動画・PDF）。ドライブの共有リンクは使わず、ここで中身を渡す。社内アカウントだけ・1人10分で200回まで
var GUIDE249 = {"pdf":"1xXqniw-A8Swf8DAd1Tmq877LzMLT3Cob","pdfName":"TSCMボード_操作ガイド_202612.pdf","mp4":["1W5nEo3yVpC_s19tO9BBoqAcbEMXdbLze","1d5jiPQnrWGuaE53M-j4KV3KvGRo3brs4","1Bv-OZVhJXwr4SZfrm-UyEDlhXFcvlwXj","1lqg1FcEU6HCqPqy38UYDdRCJ5q0zURUP","1xswLcghUsOj32LV2xgUQ5YeoEOHYEPES","1rKvGBALgabOIiCgEjsNAaIW3XaOAtzJI","1U8nrcDFLgpYTAIEBgxQP741X2Tn0cLwB","1uaSVUg0W6lUKDE1oeEfwDT7fSvU_dJt4","13hfyIToIamjz8tCdFNZcTYQCg5a_RYo2","1LrKvmwmxB5_-U-jP8499AjT2d_e_BaoM","1XdSekZ3_rJb4fSm5j-yNTLgqv16zc9EB","11LhBCBRqgJYiOzygxVDRurCZcpKgDKYe","1fO7Twvu_xH00JIIhmH3WWJrvrAvnYLt8","1mrT3P61VwHg7JopnirE4JsML7jhKjHgf","18kR0xl-1Zg1EoeXYzbg35__qDBmRQeLX","1lqbPgWd23skQiCwPUjI6cwQrGrdr5NMb","1MJcSQY6cDtzzruTntn-J7NaQppzn-aao","1L-3NyiBbYxn5g7KYGAY_1QPRXtP_HeDJ"]};
function apiGuide249(kind, idx) {
  try {
    var em = String(Session.getActiveUser().getEmail() || '');
    if (!/@adval\.jp$/i.test(em)) return { ok: false, msg: '社内のアカウントで開いてください。' };
    var k = kind === 'mp4' ? 'mp4' : 'pdf', list = k === 'mp4' ? GUIDE249.mp4 : [GUIDE249.pdf];
    var n = Math.floor(Number(idx) || 0);
    if (n < 0 || n >= list.length) return { ok: false };
    var c = CacheService.getScriptCache(), ck = 'g249_' + Utilities.base64EncodeWebSafe(em).slice(0, 60), used = Number(c.get(ck) || 0);
    if (used >= 200) return { ok: false, msg: 'しばらく時間をおいてから、もう一度お試しください。' };
    c.put(ck, String(used + 1), 600);
    var bl = DriveApp.getFileById(list[n]).getBlob();
    if (n === 0) console.log('[監査] TSCMボード操作ガイド ' + k + ' ' + em);
    return { ok: true, n: list.length, name: k === 'pdf' ? GUIDE249.pdfName : '', data: Utilities.base64Encode(bl.getBytes()) };
  } catch (e) { return { ok: false }; }
}
// g249:end
