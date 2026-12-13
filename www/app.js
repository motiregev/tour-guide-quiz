{
const REMOTE='https://raw.githubusercontent.com/motiregev/tour-guide-quiz/main/www/questions.json';
const $=s=>document.querySelector(s);
// Images added after this APK was built aren't in its assets: load them from GitHub instead.
window.imgErr=i=>{if(i.dataset.r)return;i.dataset.r=1;i.src=REMOTE.replace('questions.json','')+i.getAttribute('src')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const COLORS=['#b5462b','#2f6b4f','#c98d5c','#7a3b22','#5b6e8c','#8a6d2f','#a9512f','#3f7f6e','#9c4f6b','#6b8f6a','#7e5a9b','#3b7aa0','#8c5a3c'];

let D=window.QDATA, cached=ls.get('qdata',null);
if(cached&&cached.version>D.version)D=cached;
let st=ls.get('stats',{});        // id -> {c,w,l}  l=last answer correct (1/0)
let prefs=ls.get('prefs',{n:10,t:'all'});
let best=ls.get('best',0);
let Q=null;                       // current quiz

const qs=()=>D.questions;
const byId=id=>qs().find(q=>q.id===id);
const tname=id=>(D.topics.find(t=>t.id===id)||{}).name||'';
const pname=id=>(D.places.find(t=>t.id===id)||{}).name||'';
const mastered=list=>list.filter(q=>st[q.id]&&st[q.id].l===1).length;
const mistakes=()=>qs().filter(q=>st[q.id]&&st[q.id].l===0);
const typeOk=q=>prefs.t==='all'||q.type===prefs.t;

function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,3500)}
function head(title,back){$('#ttl').textContent=title;$('#back').hidden=!back}
function streakPill(){const e=$('#streak');if(Q&&Q.streak>=3){e.hidden=false;e.textContent='רצף '+Q.streak}else e.hidden=true}

function home(){
 head('חזרה למורי דרך',false);Q&&Q.done&&(Q=null);streakPill();
 const all=qs(),seen=all.filter(q=>st[q.id]).length,m=mastered(all);
 const tot=Object.values(st).reduce((a,s)=>a+s.c+s.w,0),cor=Object.values(st).reduce((a,s)=>a+s.c,0);
 const mk=mistakes().length;
 $('#app').innerHTML=`
 <div class="hero"><div><b>${all.length}</b><span>שאלות במאגר</span></div><div><b>${m}</b><span>שאלות שולטות</span></div><div><b>${tot?Math.round(cor/tot*100)+'%':'–'}</b><span>דיוק כללי</span></div></div>
 <div class="modes">
  <button class="mode" data-go="all"><span class="dot" style="background:${COLORS[0]}">כ</span><div><b>כללי: כל החומר</b><small>שאלות מעורבבות מכל הנושאים והמקומות</small></div></button>
  <button class="mode" data-go="topics"><span class="dot" style="background:${COLORS[1]}">נ</span><div><b>לפי נושא</b><small>${D.topics.length} נושאים, מגאולוגיה ועד ארכיאולוגיה</small></div></button>
  <button class="mode" data-go="places"><span class="dot" style="background:${COLORS[2]}">מ</span><div><b>לפי מקום</b><small>${D.places.length} אתרים וסיורים</small></div></button>
  <button class="mode" data-go="pics"><span class="dot" style="background:${COLORS[4%COLORS.length]}">ת</span><div><b>זהה מהתמונה</b><small>${all.filter(q=>q.img).length} שאלות על תמונות, תרשימים ומפות</small></div></button>
  <button class="mode" data-go="mist"><span class="dot" style="background:${COLORS[3]}">ט</span><div><b>הטעויות שלי</b><small>${mk?mk+' שאלות לחזור עליהן':'אין טעויות פתוחות'}</small></div></button>
 </div>
 <div class="lbl">מספר שאלות בסבב</div>
 <div class="seg" id="segn">${[10,20,30,0].map(n=>`<button data-n="${n}" aria-pressed="${prefs.n===n}">${n||'הכל'}</button>`).join('')}</div>
 <div class="lbl">סוג שאלות</div>
 <div class="seg" id="segt">${[['all','הכל'],['mc','אמריקאיות'],['tf','נכון / לא נכון']].map(([k,v])=>`<button data-t="${k}" aria-pressed="${prefs.t===k}">${v}</button>`).join('')}</div>
 <p class="foot">ראית ${seen} מתוך ${all.length} שאלות · שיא רצף ${best} · מאגר מעודכן ל-${esc(D.updated)}</p>`;
 $('#app').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n!==undefined){prefs.n=+b.dataset.n;ls.set('prefs',prefs);return home()}
  if(b.dataset.t){prefs.t=b.dataset.t;ls.set('prefs',prefs);return home()}
  const g=b.dataset.go;
  if(g==='all')start(qs(),'כל החומר');
  else if(g==='pics')start(qs().filter(q=>q.img),'זהה מהתמונה');
  else if(g==='mist'){const l=mistakes();l.length?start(l,'הטעויות שלי',true):toast('אין כרגע טעויות לתרגל')}
  else location.hash=g;
 };
}

function groups(kind){
 const isT=kind==='topics',src=isT?D.topics:D.places,ord=[...new Set(src.map(g=>g.group))],list=[...src].sort((a,b)=>ord.indexOf(a.group)-ord.indexOf(b.group));
 head(isT?'לפי נושא':'לפי מקום',true);
 let lastG=null;
 $('#app').innerHTML=`<div class="list">${list.map((g,i)=>{
  const qq=qs().filter(q=>isT?q.topic===g.id:(q.places||[]).includes(g.id)),m=mastered(qq);
  if(!qq.length)return'';
  const hdr=g.group&&g.group!==lastG?`<h2>${esc(g.group)}</h2>`:'';lastG=g.group||lastG;
  return hdr+`<button class="row" data-id="${esc(g.id)}"><b>${esc(g.name)}</b><small>${m}/${qq.length}</small><span class="bar"><i style="width:${qq.length?m/qq.length*100:0}%"></i></span></button>`}).join('')}</div>
  <p class="foot">הפס מראה כמה שאלות ענית עליהן נכון בפעם האחרונה</p>`;
 $('#app').onclick=e=>{const b=e.target.closest('.row');if(!b)return;
  const id=b.dataset.id,qq=qs().filter(q=>isT?q.topic===id:(q.places||[]).includes(id));
  start(qq,isT?tname(id):pname(id))};
}

function pick(pool,n,keepAll){
 const w=q=>{const s=st[q.id];return !s?3:s.l===0?4:s.c>2?0.6:1.4};
 const a=pool.map(q=>({q,k:Math.random()**(1/w(q))})).sort((x,y)=>y.k-x.k).map(x=>x.q);
 return keepAll||!n?a:a.slice(0,n);
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function start(pool,title,keepAll){
 let p=pool.filter(typeOk);if(!p.length)p=pool;
 const items=pick(p,prefs.n,keepAll&&!prefs.n).map(q=>q.type==='mc'?{q,opts:shuffle(q.options.map((t,i)=>({t,ok:i===q.answer})))}:{q});
 Q={title,items,i:0,right:0,streak:0,wrong:[],done:false};
 location.hash==='#quiz'?quiz():location.hash='quiz';
}

function quiz(){
 if(!Q||Q.done)return location.replace('#home');
 const it=Q.items[Q.i],q=it.q;head(Q.title,true);streakPill();
 const tags=[tname(q.topic),...(q.places||[]).map(pname)].filter(Boolean).join(' · ');
 $('#app').innerHTML=`
 <div class="meta"><span>שאלה ${Q.i+1} מתוך ${Q.items.length}</span><span>${Q.right} נכונות</span></div>
 <div class="prog"><i style="width:${Q.i/Q.items.length*100}%"></i></div>
 <div class="q"><span class="tag">${esc(tags)}</span><p>${esc(q.q)}</p>${q.img?`<figure class="fig"><img src="${esc(q.img)}" alt="" onerror="imgErr(this)" onclick="this.closest('figure').classList.toggle('big')"><figcaption>הקישו על התמונה להגדלה</figcaption></figure>`:''}</div>
 ${q.type==='tf'
  ?`<div class="opts tf"><button class="opt" data-v="1">נכון</button><button class="opt" data-v="0">לא נכון</button></div>`
  :`<div class="opts">${it.opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>`}
 <div id="after"></div>`;
 $('#app').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;answer(b)};
}

function answer(b){
 const it=Q.items[Q.i],q=it.q,btns=[...document.querySelectorAll('.opt')];
 let ok,correctText;
 if(q.type==='tf'){ok=(b.dataset.v==='1')===q.answer;correctText=q.answer?'נכון':'לא נכון';
  btns.forEach(x=>{const isC=(x.dataset.v==='1')===q.answer;x.disabled=true;x.classList.add(isC?'ok':(x===b?'no':'dim'))})}
 else{ok=it.opts[+b.dataset.i].ok;correctText=it.opts.find(o=>o.ok).t;
  btns.forEach((x,i)=>{x.disabled=true;x.classList.add(it.opts[i].ok?'ok':(x===b?'no':'dim'))})}
 b.classList.add('picked');
 const s=st[q.id]||{c:0,w:0,l:0};ok?s.c++:s.w++;s.l=ok?1:0;st[q.id]=s;ls.set('stats',st);
 if(ok){Q.right++;Q.streak++;if(Q.streak>best){best=Q.streak;ls.set('best',best)}}else{Q.streak=0;Q.wrong.push({q,correctText})}
 streakPill();
 const last=Q.i===Q.items.length-1;
 $('#after').innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'נכון!':'לא נכון'}</b>${ok?'':'התשובה: '+esc(correctText)+'. '}${esc(q.explain||'')}</div>
 <button class="cta" id="next">${last?'לסיכום':'לשאלה הבאה'}</button>`;
 $('#next').onclick=()=>{if(last){Q.done=true;result()}else{Q.i++;quiz();scrollTo(0,0)}};
 $('#next').focus({preventScroll:true});$('#after').scrollIntoView({block:'nearest',behavior:'smooth'});
}

function result(){
 head('סיכום הסבב',true);$('#streak').hidden=true;
 const n=Q.items.length,p=Math.round(Q.right/n*100);
 const msg=p===100?'מושלם! אתה מוכן לסיור.':p>=80?'יפה מאוד, כמעט שם.':p>=60?'כיוון טוב, עוד קצת חזרה.':'שווה לעבור שוב על החומר הזה.';
 $('#app').innerHTML=`<div class="score"><b>${Q.right}/${n}</b><span>${p}% · ${msg}</span></div>
 <button class="cta" id="again">סבב נוסף באותו נושא</button>
 ${Q.wrong.length?`<button class="cta alt" id="redo">תרגל רק את ${Q.wrong.length} הטעויות</button>`:''}
 <button class="cta alt" id="home">למסך הבית</button>
 ${Q.wrong.length?`<h2>מה כדאי לחזור עליו</h2>${Q.wrong.map(w=>`<div class="mist">${w.q.img?`<img class="thumb" src="${esc(w.q.img)}" alt="" onerror="imgErr(this)">`:''}<p>${esc(w.q.q)}</p><div class="a">${esc(w.correctText)}</div><small>${esc(w.q.explain||'')}</small></div>`).join('')}`:''}`;
 const pool=Q.items.map(x=>x.q),title=Q.title,wr=Q.wrong.map(w=>w.q);
 $('#app').onclick=null;
 $('#again').onclick=()=>{const t=title;start(samePool(pool),t)};
 $('#home').onclick=()=>location.hash='home';
 const r=$('#redo');r&&(r.onclick=()=>start(wr,'תרגול טעויות',true));
 history.replaceState(null,'','#result');
}
function samePool(pool){
 const t=new Set(pool.map(q=>q.topic));
 if(t.size===1)return qs().filter(q=>q.topic===[...t][0]);
 const pl=pool.map(q=>q.places||[]).reduce((a,b)=>a.filter(x=>b.includes(x)));
 if(pl.length===1)return qs().filter(q=>(q.places||[]).includes(pl[0]));
 return qs();
}

function route(){
 const h=location.hash.slice(1)||'home';
 if(h==='topics'||h==='places')groups(h);
 else if(h==='quiz')quiz();
 else if(h==='result'&&Q&&Q.done)result();
 else home();
 scrollTo(0,0);
}
$('#back').onclick=()=>history.length>1?history.back():location.hash='home';
addEventListener('hashchange',route);
window.goBack=()=>{if((location.hash.slice(1)||'home')==='home')return 'exit';history.back();return 'ok'};
route();

// pull newer questions (works when the repository is public)
if(navigator.onLine!==false&&location.protocol!=='blob:'){
 fetch(REMOTE+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
  if(!d||!d.questions||!(d.version>D.version))return;
  const added=d.questions.length-D.questions.length;D=d;ls.set('qdata',d);
  toast(added>0?`המאגר עודכן: נוספו ${added} שאלות חדשות`:'המאגר עודכן');
  if((location.hash.slice(1)||'home')==='home')home();
 }).catch(()=>{});
}
}
