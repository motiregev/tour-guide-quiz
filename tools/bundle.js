// Validates www/questions.json and writes www/questions.js (the copy bundled inside the app).
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','www');
const d=JSON.parse(fs.readFileSync(path.join(dir,'questions.json'),'utf8'));
const topics=new Set(d.topics.map(t=>t.id)),places=new Set(d.places.map(p=>p.id)),ids=new Set();
for(const q of d.questions){
  const bad=m=>{throw new Error(q.id+': '+m)};
  if(ids.has(q.id))bad('duplicate id');ids.add(q.id);
  if(!topics.has(q.topic))bad('unknown topic '+q.topic);
  (q.places||[]).forEach(p=>places.has(p)||bad('unknown place '+p));
  if(q.type==='mc'){if(!Array.isArray(q.options)||q.options.length<2||!(q.answer in q.options))bad('bad options')}
  else if(q.type==='tf'){if(typeof q.answer!=='boolean')bad('tf answer must be boolean')}
  else bad('unknown type');
  if(q.img&&!fs.existsSync(path.join(dir,q.img)))bad('missing image '+q.img);
}
fs.writeFileSync(path.join(dir,'questions.js'),'window.QDATA='+JSON.stringify(d)+';\n');
console.log(`OK v${d.version}: ${d.questions.length} questions`);
