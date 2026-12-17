const http=require('http'),fs=require('fs'),path=require('path');
const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=u.startsWith('/node_modules')?path.join('/tmp/t3',u):path.join('/tmp/t3/web',u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8765);
