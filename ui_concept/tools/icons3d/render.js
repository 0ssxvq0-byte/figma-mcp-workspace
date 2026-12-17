const pw=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');
const out=process.argv[2],only=process.argv[3]?process.argv[3].split(','):null;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('C',m.text())});
await p.goto('http://localhost:8765/run.html?s=768');await p.waitForFunction('window.READY',null,{timeout:60000});
const L=await p.evaluate(()=>window.LIST);fs.writeFileSync(out+'/list.json',JSON.stringify(L,null,1));
for(const i of L){if(only&&!only.includes(i.key))continue;try{const d=await p.evaluate(k=>window.draw(k),i.key);fs.writeFileSync(out+'/'+i.key+'.png',Buffer.from(d.split(',')[1],'base64'))}catch(e){console.log('FAIL',i.key,e.message.slice(0,200))}}
await b.close();console.log('done',L.length)})();
