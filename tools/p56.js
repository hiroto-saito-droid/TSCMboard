// #56 現状確定請求金額（tools/kk56_module.js）を IndexScript.html の rl53 の前に入れる。何度実行しても同じ形
const fs=require('fs'),path=require('path');const file=process.argv[2]||path.join(__dirname,'../src/IndexScript.html');
const mod=fs.readFileSync(path.join(__dirname,'kk56_module.js'),'utf8');
const block='// kk56:start\n'+mod.trim()+'\n// kk56:end\n';
if(block.indexOf('/*')>-1||block.indexOf('https:')>-1)throw new Error('block has /* or https:');
let s=fs.readFileSync(file,'utf8');const a=s.indexOf('// kk56:start'),b=s.indexOf('// kk56:end');
if(a>-1&&b>a)s=s.slice(0,a)+block+s.slice(b+'// kk56:end\n'.length);
else{const i=s.indexOf('// rl53:start');if(i<0)throw new Error('rl53 marker');s=s.slice(0,i)+block+s.slice(i);}
fs.writeFileSync(file,s);console.log('ok',s.length);
