const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const L='/home/user/thu_vien_phim/';
const srv=http.createServer((q,r)=>{fs.readFile(path.join(__dirname,decodeURI(q.url)),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.html':'text/html'}[path.extname(q.url)]||'application/octet-stream');r.end(d)})});
(async()=>{await new Promise(z=>srv.listen(0,z));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${srv.address().port}/lib.html`);await p.waitForFunction('window.ready',null,{timeout:20000});
const w=(f,s)=>{fs.writeFileSync(L+f,Buffer.from(s,'base64'))};
for(const n of await p.evaluate('names')){w(`nhan_vat/${n}.glb`,await p.evaluate(`glb('${n}')`));w(`nhan_vat/${n}.png`,(await p.evaluate(`shot('${n}')`)).split(',')[1])}
fs.writeFileSync(L+'nhan_vat/nhan_vat.json',JSON.stringify(await p.evaluate('conf'),null,1));
for(const n of await p.evaluate('onames'))w(`do_vat/${n}.glb`,await p.evaluate(`oglb('${n}')`));
for(const n of await p.evaluate('Object.keys(B)'))try{w(`boi_canh/${n}.glb`,await p.evaluate(`sglb('${n}')`))}catch(e){console.log('FAIL',n,e.message.slice(0,200))}
await b.close();srv.close()})();
