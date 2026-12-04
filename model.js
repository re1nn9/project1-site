(function(root){
  const normalize = value => String(value).toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  function filterFamilies(villages, villageId, query){
    return villages.filter(v=>!villageId||v.id===villageId).flatMap(v=>v.families.map((name,index)=>({id:`${v.id}-${index}`,name,village:v.name,villageId:v.id,photo:v.photo}))).filter(f=>normalize(f.name).includes(normalize(query)));
  }
  function validatePerson(person, records){
    if(!person.name?.trim())return 'Впиши имя родственника.';
    if(person.name.length>120)return 'Имя должно быть короче 120 символов.';
    if(!person.family)return 'Выбери семейную ветвь.';
    for(const field of ['born','died'])if(person[field]&&(!/^\d{1,4}$/.test(person[field])||Number(person[field])<1))return 'Укажи год числом от 1 до 9999.';
    if(person.born&&person.died&&Number(person.died)<Number(person.born))return 'Год смерти не может быть раньше года рождения.';
    const parents=person.parents||[];
    if(parents.length>2||new Set(parents).size!==parents.length)return 'Выбери не более двух разных родителей.';
    const byId=new Map(records.map(r=>[r.id,r]));
    const reaches=(id,target,seen=new Set())=>{if(id===target)return true;if(seen.has(id))return false;seen.add(id);return (byId.get(id)?.parents||[]).some(p=>reaches(p,target,seen));};
    for(const parent of parents){
      if(!byId.has(parent))return 'Сначала добавь родителя в древо.';
      if(reaches(parent,person.id))return 'Эта связь создаёт замкнутую цепочку родства.';
      if(person.born&&byId.get(parent).born&&Number(person.born)<=Number(byId.get(parent).born))return 'Родитель должен родиться раньше ребёнка.';
    }
    return '';
  }
  const api={normalize,filterFamilies,validatePerson};
  if(typeof module!=='undefined')module.exports=api;else root.SanamerModel=api;
})(globalThis);
