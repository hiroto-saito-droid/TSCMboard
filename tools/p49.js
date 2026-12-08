// #49 利用確認書・レイアウト図PDF：Drive のURL・ファイルIDを画面へ返さず、PDFの中身を返して元の名前で保存（GPCM #129/#130/#131 と同じ）
const fs=require('fs');const D=__dirname+'/../src/';
const rw=(F,fn)=>{let s=fs.readFileSync(D+F,'utf8');const cr=s.includes('\r\n');s=s.split('\r\n').join('\n');const s0=s;s=fn(s);if(s!==s0)fs.writeFileSync(D+F,cr?s.split('\n').join('\r\n'):s);return s!==s0;};
const R=(s,a,b,mark,n)=>{if(s.includes(mark||b))return s;const c=s.split(a).length-1;if(c!==(n||1))throw new Error('目印('+c+'):'+a.slice(0,70));return s.split(a).join(b);};
console.log('ConfirmationPdf',rw('ConfirmationPdf.gs',s=>{
  s=R(s,`    status: 'ok', variant: variant,
    fileId: file.getId(), fileName: file.getName(),
    fileUrl: file.getUrl(), url: file.getUrl()
  };`,`    status: 'ok', variant: variant,
    fileName: file.getName(), mime: 'application/pdf', b64: Utilities.base64Encode(pdf.getBytes())   // #49 Drive のURL・ファイルIDは返さない（GPCM #129）
  };`);
  s=R(s,`    status: 'ok',
    fileId: file.getId(), fileName: file.getName(),
    fileUrl: file.getUrl(), url: file.getUrl()
  };`,`    status: 'ok',
    fileName: file.getName(), mime: 'application/pdf', b64: Utilities.base64Encode(pdf.getBytes())   // #49
  };`);
  s=R(s,`  try { file.setSharing(DriveApp.Access.DOMAIN, DriveApp.Permission.VIEW); } catch (e) {}`,
`  // #49 控えは社内でリンクを知っている人だけ（ドメイン内の検索にも出さない。GPCM #131 と同じ）。画面へはPDFの中身を返す
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}`);
  return s;}));
console.log('IndexScript',rw('IndexScript.html',s=>{
  s=R(s,`  google.script.run.withSuccessHandler(function(r){
      if(box)box.innerHTML='作成しました：<a href="'+r.fileUrl+'" target="_blank" style="color:#2563eb">'+esc(r.fileName)+'</a>';
      window.open(r.fileUrl,'_blank');
    })`,`  google.script.run.withSuccessHandler(function(r){ts49Save_(r,box);})   // #49`,null,2);
  s=R(s,`function makeLayoutPdf(){`,`// #49 PDFの中身を受け取り、元の名前で保存する（DriveのURLは使わない。GPCM #129/#130 と同じ）
function ts49Save_(r,box){
  if(!r||!r.b64){if(box){box.textContent='PDF作成エラー';box.style.color='#c62828';}return;}
  const bin=atob(r.b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
  const url=URL.createObjectURL(new Blob([u],{type:r.mime||'application/pdf'})),name=r.fileName||'利用確認書.pdf';
  if(box){box.textContent='作成しました：';box.style.color='';const a=document.createElement('a');a.href=url;a.download=name;a.style.color='#0066cc';a.textContent=name;box.appendChild(a);box.appendChild(document.createTextNode(' （保存しました。ダウンロードから開けます）'));}
  const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
}
function makeLayoutPdf(){`,'function ts49Save_(');
  return s;}));
// 絵文字なし（デザイン統一）
console.log('ボタン',rw('IndexScript.html',s=>s.split('onclick="makeLayoutPdf()">📄 レイアウト図PDFを作成').join('onclick="makeLayoutPdf()">レイアウト図PDFを作成')));
// レイアウト図の画像は案件に保存されない（blocksForSave_ で除く）ので、取り込み時の案内を実際の動きに合わせる
console.log('案内',rw('IndexScript.html',s=>s.split("tk.ok('取り込みました（保存で案件に入ります）');").join("tk.ok('取り込みました（画像は案件に保存されません。PDFを作る直前に取り込んでください）');")));
