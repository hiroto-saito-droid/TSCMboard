// #53 予約システム連携（tools/rl53_module.js）を IndexScript.html に入れる。何度実行しても同じ形
const fs=require('fs'),path=require('path');const file=process.argv[2]||path.join(__dirname,'../src/IndexScript.html');
const mod=fs.readFileSync(path.join(__dirname,'rl53_module.js'),'utf8');
const block='// rl53:start\n'+mod.trim()+'\n// rl53:end\n';
if(block.indexOf('/*')>-1||block.indexOf('https:')>-1)throw new Error('block has /* or https:');
let s=fs.readFileSync(file,'utf8');const a=s.indexOf('// rl53:start'),b=s.indexOf('// rl53:end');
if(a>-1&&b>a)s=s.slice(0,a)+block+s.slice(b+'// rl53:end\n'.length);
else{const i=s.lastIndexOf('</script>');s=s.slice(0,i)+block+s.slice(i);}
fs.writeFileSync(file,s);console.log('ok',s.length);
