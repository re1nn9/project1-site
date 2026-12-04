const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('../server.cjs');
test('Preview serves required assets and rejects private paths and writes',async()=>{
  const server=createServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  try{
    for(const file of ['','styles.css','app.js','data.js','model.js','map.svg','photo_2026-12-03_20-31-07.jpg',...[' (2)',' (3)',' (4)',' (5)'].map(s=>`photo_2026-12-03_20-31-07${s}.jpg`)]){const r=await fetch(`${base}/${encodeURIComponent(file)}`);assert.equal(r.status,200,file);assert.ok((await r.arrayBuffer()).byteLength>0);}
    for(const file of ['.git/config','package.json','server.cjs','../package.json','%ZZ']){const r=await fetch(`${base}/${file}`);assert.ok([400,404].includes(r.status));}
    assert.equal((await fetch(base,{method:'POST'})).status,405);
  }finally{await new Promise(resolve=>server.close(resolve));}
});
