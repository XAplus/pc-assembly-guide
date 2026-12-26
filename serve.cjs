const http=require('node:http'),fs=require('node:fs'),os=require('node:os')
const lan=process.argv.includes('--lan'),port=4782
http.createServer((req,res)=>{if(!['/','/index.html'].includes(req.url)){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('dist/index.html'))}).listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{console.log('http://127.0.0.1:'+port);if(lan)for(let x of Object.values(os.networkInterfaces()).flat())if(x.family==='IPv4'&&!x.internal)console.log('http://'+x.address+':'+port)})
