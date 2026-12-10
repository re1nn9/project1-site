const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = __dirname;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const allowed = new Set(['index.html', 'journeys.html', 'feedback.html', 'feedback.js', 'privacy.html', 'styles.css', 'app.js', 'data.js', 'model.js', 'map.svg', ...['', ' (2)', ' (3)', ' (4)', ' (5)'].map(s=>`photo_2026-12-03_20-31-07${s}.jpg`)]);
function createServer(){
  return http.createServer(async(req,res)=>{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
    let name;
    try { name = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'') || 'index.html'; }
    catch {res.writeHead(400);return res.end('Bad request');}
    if(!allowed.has(name)){res.writeHead(404);return res.end('Not found');}
    try{const content=await fs.readFile(path.join(root,name));res.writeHead(200,{'Content-Type':types[path.extname(name)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content);}
    catch{res.writeHead(404);res.end('Not found');}
  });
}
if(require.main===module)createServer().listen(Number(process.env.PORT)||5173,'127.0.0.1',()=>console.log('Санамер: http://127.0.0.1:5173'));
module.exports={createServer};
