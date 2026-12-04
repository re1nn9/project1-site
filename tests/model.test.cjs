const {test}=require('node:test');
const assert=require('node:assert/strict');
const {filterFamilies,validatePerson}=require('../model.js');
require('../data.js');
test('Archive preserves five photos and ten settlement groups',()=>{assert.equal(SANAMER_DATA.photos.length,5);assert.equal(SANAMER_DATA.villages.length,10);assert.equal(new Set(SANAMER_DATA.villages.map(v=>v.id)).size,10);});
test('Surname search ignores case and ё and respects settlement',()=>{const v=[{id:'a',name:'A',families:['Микелёвы']},{id:'b',name:'B',families:['Поповы']}];assert.equal(filterFamilies(v,'a',' МИКЕЛЕ ').length,1);assert.equal(filterFamilies(v,'a','поп').length,0);});
test('Genealogy rejects impossible dates, missing parents and cycles',()=>{const a={id:'a',family:'a',name:'Имя',born:'1900',parents:[]};const b={id:'b',family:'a',name:'Ребёнок',born:'1930',parents:['a']};assert.equal(validatePerson(b,[a]),'');assert.ok(validatePerson({...a,parents:['b']},[a,b]));assert.ok(validatePerson({...b,died:'1920'},[a]));assert.ok(validatePerson({...b,parents:['x']},[a]));assert.ok(validatePerson({...b,parents:['a','a']},[a]));});
test('Genealogy rejects year zero',()=>{assert.ok(validatePerson({id:'a',family:'a',name:'Имя',born:'0',parents:[]},[]));});
