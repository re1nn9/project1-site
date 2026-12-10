(() => {
const data=globalThis.SANAMER_DATA;
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
const select=document.getElementById('village');
if(select){
 select.append(new Option('Все поселения',''),...data.villages.map(v=>new Option(v.name,v.id)));
 const search=document.getElementById('search'), results=document.getElementById('results');
 function render(){
 results.replaceChildren(); let count=0;
 data.villages.filter(v=>!select.value||v.id===select.value).forEach(v=>{
 const names=v.families.filter(n=>normalize(n).includes(normalize(search.value)));
 if(!names.length)return;count+=names.length;
 const section=el('details','');section.className='village';section.append(el('summary',v.name));
 const list=el('ul','');list.className='surnames';names.forEach(n=>list.append(el('li',n)));section.append(list);results.append(section);
 });
 document.getElementById('count').textContent='Найдено фамилий: '+count;
 if(!count)results.append(el('p','Фамилия не найдена. Измените запрос или сбросьте фильтр.'));
 }
 select.onchange=render;search.oninput=render;document.getElementById('clear').onclick=()=>{select.value='';search.value='';render();search.focus();};render();
 const chapters=document.getElementById('chapters');
 const georgia = data.chapters.find(c=>c.title==='Ранние связи и переселения XVIII–XIX веков');
 const introduction=el('article','');introduction.className='reading';introduction.append(el('h3','Откуда появились греки в Грузии'));georgia.paragraphs.slice(3).forEach(p=>introduction.append(el('p',p)));chapters.before(introduction);
 data.chapters.forEach(c=>{const d=el('details','');d.append(el('summary',c.title));const content=el('div','');content.className='reading';c.paragraphs.forEach(p=>content.append(el('p',p)));if(c.items){const ul=el('ul','');c.items.forEach(i=>ul.append(el('li',i)));content.append(ul);}d.append(content);chapters.append(d);});
 const expand=document.getElementById('expand');
 const update=()=>expand.textContent=[...chapters.children].every(d=>d.open)?'Свернуть все разделы':'Раскрыть все разделы';
 chapters.addEventListener('toggle',update,true);
 expand.onclick=()=>{const open=![...chapters.children].every(d=>d.open);[...chapters.children].forEach(d=>d.open=open);update();};
}
const eras=document.getElementById('eras');
if(eras)data.eras.forEach(e=>{const article=el('article','');article.append(el('p',e.date),el('h2',e.title),el('p',e.route),el('p',e.text));eras.append(article);});
})();

