(() => {
  'use strict';
  const {villages, photos, eras, chapters} = SANAMER_DATA;
  const {filterFamilies, validatePerson} = SanamerModel;
  const $ = id => document.getElementById(id);
  const element = (tag, className, text) => {const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;};
  const allFamilies=filterFamilies(villages,'','');
  const storageKey='sanamer-family-tree-v1';
  let selectedFamily=allFamilies[0], records=[], selectedPersonId=null, editingId=null, photoIndex=0, toastTimer;
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,6500);}
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(!Array.isArray(saved)||saved.some(p=>!p||typeof p.id!=='string'||typeof p.name!=='string'||!allFamilies.some(f=>f.id===p.family)||!Array.isArray(p.parents)||['born','died','place','note'].some(k=>typeof p[k]!=='string'))||new Set(saved.map(p=>p.id)).size!==saved.length||saved.some(p=>validatePerson(p,saved)))throw new Error('Invalid records');
    records=saved;
  }catch{toast('Не удалось прочитать сохранённое древо. Старая запись не изменена; скачай новые данные перед закрытием.');}
  function persist(next){try{localStorage.setItem(storageKey,JSON.stringify(next));records=next;return true;}catch{toast('Браузер не разрешил сохранение. Разреши локальное хранилище и повтори попытку.');return false;}}
  $('village').append(new Option('Все поселения',''),...villages.map(v=>new Option(v.name,v.id)));
  $('village').value='sanamer';
  function renderFamilies(){
    const found=filterFamilies(villages,$('village').value,$('family-search').value);
    $('family-list').replaceChildren();$('family-count').textContent=`Найдено записей: ${found.length}`;
    if(!found.length){$('family-list').append(element('p','no-results','Такой фамилии пока нет в списке. Попробуй другую часть имени или выбери все поселения.'));return;}
    for(const f of found){const button=element('button','family-item');button.type='button';button.setAttribute('aria-pressed',String(f.id===selectedFamily.id));const name=element('span','',f.name);if(!$('village').value)name.append(element('small','',f.village));button.append(name);const mark=element('span','','♧');mark.setAttribute('aria-hidden','true');button.append(mark);button.onclick=()=>{selectedFamily=f;selectedPersonId=null;renderFamilies();renderTree();};$('family-list').append(button);}
  }
  $('family-search').oninput=renderFamilies;
  $('village').onchange=()=>{const found=filterFamilies(villages,$('village').value,'');if(found.length){selectedFamily=found[0];selectedPersonId=null;renderTree();}renderFamilies();};
  const years=p=>p.born||p.died?`${p.born||'?'} — ${p.died||'…'}`:'Даты пока не указаны';
  function personNode(p,current=false){const node=element('button',`person-node${current?' current':''}`);node.type='button';node.append(element('strong','',p.name),element('small','',years(p)));if(p.place)node.append(element('small','',p.place));node.onclick=()=>{selectedPersonId=p.id;const family=allFamilies.find(f=>f.id===p.family);if(family.id!==selectedFamily.id){selectedFamily=family;$('village').value=family.villageId;$('family-search').value='';renderFamilies();}renderTree();};return node;}
  function renderTree(){
    $('family-title').textContent=selectedFamily.name;$('family-village').textContent=selectedFamily.village;
    const view=$('tree-view');view.replaceChildren();const branch=records.filter(p=>p.family===selectedFamily.id);
    if(!branch.length){const empty=element('div','empty-tree');empty.innerHTML='<svg viewBox="0 0 360 140" aria-hidden="true"><rect x="30" y="12" width="115" height="42" rx="5" stroke-dasharray="5 5"/><rect x="215" y="12" width="115" height="42" rx="5" stroke-dasharray="5 5"/><path d="M88 54v22h184V54M180 76v25"/><rect x="122" y="101" width="116" height="35" rx="5" fill="white"/></svg>';empty.append(element('h4','','Здесь начинается твоя ветвь'),element('p','','В рукописи есть фамилия, но нет имён и связей. Добавь первого родственника, чтобы начать древо.'));view.append(empty);return;}
    const current=branch.find(p=>p.id===selectedPersonId)||branch[0];selectedPersonId=current.id;
    const picker=element('div','person-selector');const label=element('label','','Показать близких родственников');label.htmlFor='person-focus';const select=element('select');select.id='person-focus';branch.forEach(p=>select.append(new Option(p.name,p.id)));select.value=current.id;select.onchange=()=>{selectedPersonId=select.value;renderTree();};picker.append(label,select);view.append(picker);
    const parents=current.parents.map(id=>records.find(p=>p.id===id)).filter(Boolean);
    if(parents.length){view.append(element('div','relation-label','Родители'));const gen=element('div','generation');parents.forEach(p=>gen.append(personNode(p)));view.append(gen,element('div','relation-line'));}
    const central=element('div','generation');central.append(personNode(current,true));view.append(central);
    const children=records.filter(p=>p.parents.includes(current.id));
    if(children.length){view.append(element('div','relation-line'),element('div','relation-label','Дети'));const gen=element('div','generation');children.forEach(p=>gen.append(personNode(p)));view.append(gen);}
    if(current.note)view.append(element('p','person-details',current.note));
    const actions=element('div','person-actions');const edit=element('button','text-link','Изменить запись');edit.onclick=()=>openPerson(current);const remove=element('button','text-link','Удалить запись');remove.onclick=()=>{if(!confirm(`Удалить запись «${current.name}»? Связи с ней также будут удалены.`))return;const next=records.filter(p=>p.id!==current.id).map(p=>({...p,parents:p.parents.filter(id=>id!==current.id)}));if(persist(next)){selectedPersonId=null;renderTree();toast('Запись удалена.');}};actions.append(edit,remove);view.append(actions);
  }
  function openPerson(person){
    editingId=person?.id||null;$('person-form').reset();$('form-error').textContent='';$('person-form-title').textContent=person?'Изменить родственника':'Добавить родственника';$('person-family').textContent=`${selectedFamily.name} · ${selectedFamily.village}`;
    for(const [id,key] of [['person-name','name'],['person-born','born'],['person-died','died'],['person-place','place'],['person-note','note']])$(id).value=person?.[key]||'';
    for(const [index,id] of ['parent-one','parent-two'].entries()){const select=$(id);select.replaceChildren(new Option('Пока неизвестно',''));records.filter(p=>p.id!==editingId).forEach(p=>{const family=allFamilies.find(f=>f.id===p.family);select.append(new Option(`${p.name} (${family.village})`,p.id));});select.value=person?.parents[index]||'';}
    $('person-dialog').showModal();$('person-name').focus();
  }
  $('add-person').onclick=()=>openPerson();
  $('person-form').onsubmit=event=>{
    event.preventDefault();const p={id:editingId||crypto.randomUUID(),family:selectedFamily.id,name:$('person-name').value.trim(),born:$('person-born').value.trim(),died:$('person-died').value.trim(),place:$('person-place').value.trim(),note:$('person-note').value.trim(),parents:[$('parent-one').value,$('parent-two').value].filter(Boolean)};
    const next=editingId?records.map(r=>r.id===editingId?p:r):[...records,p];
    const error=validatePerson(p,next)||next.map(r=>validatePerson(r,next)).find(Boolean);
    if(error){$('form-error').textContent=error;return;}
    if(!persist(next)){ $('form-error').textContent='Запись не сохранена: локальное хранилище недоступно.';return;}
    selectedPersonId=p.id;$('person-dialog').close();renderTree();toast('Родственник сохранён в этом браузере.');
  };
  $('export').onclick=()=>{if(!records.length){toast('Сначала добавь хотя бы одного родственника.');return;}const content={project:'Санамер',version:1,exportedAt:new Date().toISOString(),families:allFamilies.filter(f=>records.some(p=>p.family===f.id)),people:records};const url=URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='sanamer-family-tree.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Скачана копия всех добавленных семейных ветвей.');};
  function showPhoto(index){photoIndex=(index+photos.length)%photos.length;const photo=photos[photoIndex];$('photo-title').textContent=photo.title;$('photo-note').textContent=photo.note+' Расшифровка на сайте предварительная.';$('photo-image').src=photo.file;$('photo-image').alt=`Оригинал рукописного списка: ${photo.title}`;$('photo-position').textContent=`${photoIndex+1} из ${photos.length}`;if(!$('photo-dialog').open)$('photo-dialog').showModal();$('photo-dialog').scrollTop=0;}
  $('open-source').onclick=()=>showPhoto(selectedFamily.photo);$('previous-photo').onclick=()=>showPhoto(photoIndex-1);$('next-photo').onclick=()=>showPhoto(photoIndex+1);
  photos.forEach((photo,index)=>{const button=element('button','archive-item');button.setAttribute('aria-label',`Открыть рукопись: ${photo.title}`);const frame=element('div','archive-image');const img=element('img');img.src=photo.file;img.alt=photo.title;img.loading='lazy';img.width=577;img.height=1280;frame.append(img);button.append(frame,element('strong','',photo.title),element('span','','Рукописный список · открыть'));button.onclick=()=>showPhoto(index);$('archive-grid').append(button);});
  document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}));
  function selectEra(index){const era=eras[index];Array.from($('era-tabs').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));const [x1,y1]=era.from,[x2,y2]=era.to;$('journey-path').setAttribute('d',`M${x1} ${y1} Q${(x1+x2)/2} ${Math.min(y1,y2)-135} ${x2} ${y2}`);$('route-start').setAttribute('cx',x1);$('route-start').setAttribute('cy',y1);$('route-end').setAttribute('cx',x2);$('route-end').setAttribute('cy',y2);const link=element('a','text-link','Читать исторический материал');link.href='#history';$('era-story').replaceChildren(element('p','date',era.date),element('h3','',era.title),element('p','',era.text),element('p','route',era.route),link);}
  eras.forEach((era,index)=>{const button=element('button','',era.label);button.onclick=()=>selectEra(index);$('era-tabs').append(button);});selectEra(0);
  chapters.forEach((chapter,index)=>{const details=element('details');const summary=element('summary','',chapter.title);const content=element('div','chapter-content');chapter.paragraphs.forEach(p=>content.append(element('p','',p)));if(chapter.items){const list=element('ul');chapter.items.forEach(item=>list.append(element('li','',item)));content.append(list);}details.append(summary,content);details.open=index===0;details.ontoggle=()=>{$('expand-history').textContent=Array.from($('chapters').children).every(d=>d.open)?'Свернуть все разделы':'Раскрыть все разделы';};$('chapters').append(details);});
  $('expand-history').onclick=()=>{const details=Array.from($('chapters').children);const open=!details.every(d=>d.open);details.forEach(d=>d.open=open);};
  renderFamilies();renderTree();
})();
