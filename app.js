const $=s=>document.querySelector(s),KEY='taskflow_pro_v4';
const TABS=[['today','Today'],['pending','Pending'],['upcoming','Upcoming'],['calendar','Calendar'],['insights','Analysis']],PO={high:0,medium:1,low:2};
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}S=S||{tasks:[]};S.opts=Object.assign({sound:true,showDone:true},S.opts);delete S.opts.compact;
let page='today',Q='',pri='medium',editId=null,cm=new Date(),ANIM=true;cm.setDate(1);
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const T=()=>iso(new Date()),addD=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
let sel=T();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const due=t=>new Date(t.date+'T'+(t.time||'23:59'));
const fmt=s=>s==T()?'Today':s==addD(T(),-1)?'Yesterday':s==addD(T(),1)?'Tomorrow':new Date(s+'T00:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'});
const tm12=s=>{const[h,m]=s.split(':');return new Date(2000,0,1,h,m).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const key=t=>t.date+(t.time||'99:99');
const F=ts=>ts.filter(t=>!Q||t.title.toLowerCase().includes(Q)).sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:PO[a.pri]-PO[b.pri]);
const defDate=()=>page=='calendar'?sel:page=='upcoming'?addD(T(),1):T();
function card(t){const od=!t.done&&due(t)<new Date();
 return `<div class="task glass ${t.done?'done':''} p-${t.pri}" data-id="${t.id}"><button class="chk" data-a="tog" aria-label="Mark done"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><div class="tb"><b>${esc(t.title)}</b><div class="meta"><span class="pill ${t.pri}">${t.pri}</span><span>${fmt(t.date)}${t.time?' · '+tm12(t.time):''}</span>${od?(t.date<T()?'<span class="od">Pending</span><button class="mv" data-a="mv">Move to today</button>':'<span class="od">Time passed</span>'):''}</div></div><button class="ic" data-a="more" aria-label="Task options" aria-haspopup="menu">⋯</button></div>`}
const list=(ts,msg)=>ts.length?'<div class="tl2">'+ts.map((t,i)=>card(t).replace('class="task','style="--i:'+i+'" class="task')).join('')+'</div>':`<div class="empty"><b>✨</b>${msg||'Nothing here yet.'}${page=='insights'||page=='pending'?'':'<br><button class="btn main" data-a="focus" style="margin-top:16px">Add a task</button>'}</div>`;
const views={
today(){const t0=T(),od=F(S.tasks.filter(t=>!t.done&&t.date<t0)),td=F(S.tasks.filter(t=>t.date==t0));td.sort((a,b)=>a.done-b.done);
 return (od.length?`<div class="banner glass"><span>⏳ <b>${od.length}</b> pending task${od.length>1?'s':''} from earlier days</span><button class="btn" data-p="pending">View pending</button></div>`:'')+'<h3>Today</h3>'+list(S.opts.showDone?td:td.filter(t=>!t.done),'A clear day. Enjoy it, or add something above.')},
pending(){const g={};F(S.tasks.filter(t=>!t.done&&t.date<T())).forEach(t=>(g[t.date]=g[t.date]||[]).push(t));const ks=Object.keys(g).sort();
 return (ks.length?'<div class="banner glass"><span>These tasks were not finished on their day. Complete them or reschedule.</span><button class="btn main" data-a="mvall">Move all to today</button></div>':'')+(ks.map(d=>`<h3 class="late">${fmt(d)}</h3>`+list(g[d])).join('')||list([],'Nothing pending. You are all caught up! 🎉'))},
upcoming(){const g={};F(S.tasks.filter(t=>!t.done&&t.date>T())).forEach(t=>(g[t.date]=g[t.date]||[]).push(t));
 return Object.keys(g).sort().map(d=>`<h3>${fmt(d)}</h3>`+list(g[d])).join('')||list([],'Nothing planned ahead. Add a task for a future date.')},
calendar(){const y=cm.getFullYear(),m=cm.getMonth(),f=cm.getDay(),n=new Date(y,m+1,0).getDate();
 let h=`<div class="calhead"><b>${cm.toLocaleString(undefined,{month:'long',year:'numeric'})}</b><div class="cn"><button class="btn" data-a="pm" aria-label="Previous month">‹</button><button class="btn" data-a="td">Today</button><button class="btn" data-a="nm" aria-label="Next month">›</button></div></div><div class="grid">`+'SMTWTFS'.split('').map(d=>`<i>${d}</i>`).join('')+'<div></div>'.repeat(f);
 for(let d=1;d<=n;d++){const s=iso(new Date(y,m,d)),c=S.tasks.some(t=>t.date==s&&!t.done);h+=`<button class="day ${s==T()?'now':''} ${s==sel?'sel':''}" data-day="${s}">${d}${c?'<em>•</em>':''}</button>`}
 return h+`</div><h3>${fmt(sel)}</h3>`+list(F(S.tasks.filter(t=>t.date==sel)),'No tasks on this day.')},
settings(){const np='Notification'in window?Notification.permission:'unsupported';
 const row=(k,t,d)=>`<label class="tgl"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" data-opt="${k}" ${S.opts[k]?'checked':''}><i class="sw"><i class="knob"></i></i></label>`;
 const nd=np=='granted'?'On. You get a popup when a reminder is due.':np=='denied'?'Blocked. Allow notifications for this site in your browser settings.':np=='unsupported'?'Not supported in this browser.':'Get a popup even when this tab is in the background.';
 return `<div class="card glass sett"><h3>Reminders</h3>`+row('sound','Sound alerts','Play a beep when a reminder goes off.')+`<div class="tgl static"><span><b>Desktop notifications</b><small>${nd}</small></span>${np=='default'?'<button class="btn main" data-a="notif">Enable</button>':`<span class="pillst ${np}">${np=='granted'?'On':np=='denied'?'Blocked':'N/A'}</span>`}</div><h3>Tasks</h3>`+row('showDone','Show done tasks today','Keep finished tasks visible on the Today page.')+'</div>'},
insights(){const all=S.tasks,dn=all.filter(t=>t.done),tot=all.length,t0=T(),has=x=>dn.some(t=>t.doneAt==x);
 const w=[...Array(7)].map((_,i)=>{const day=addD(t0,i-6);return [new Date(day+'T00:00').toLocaleDateString(undefined,{weekday:'short'}),dn.filter(t=>t.doneAt==day).length]}),mx=Math.max(1,...w.map(x=>x[1]));
 const wk=w.reduce((s,x)=>s+x[1],0),prev=[...Array(7)].reduce((s,_,i)=>s+dn.filter(t=>t.doneAt==addD(t0,-7-i)).length,0);
 const rate=tot?Math.round(dn.length/tot*100):0,ontime=dn.length?Math.round(dn.filter(t=>t.doneAt<=t.date).length/dn.length*100):0;
 let st=0,d=t0;if(!has(d))d=addD(d,-1);while(has(d)){st++;d=addD(d,-1)}
 const wd={};dn.forEach(t=>{if(t.doneAt){const k=new Date(t.doneAt+'T00:00').toLocaleDateString(undefined,{weekday:'long'});wd[k]=(wd[k]||0)+1}});const best=Object.entries(wd).sort((a,b)=>b[1]-a[1])[0];
 const stat=(v,l)=>`<div class="card glass"><b>${v}</b><small>${l}</small></div>`;
 const msg=!dn.length?'Complete your first task and your insights will appear here.':`This week you completed <b>${wk}</b> task${wk==1?'':'s'}${prev?` (${wk>=prev?'up':'down'} ${Math.abs(wk-prev)} from last week)`:''}.${best?` Your most productive day is <b>${best[0]}</b>.`:''}`;
 const pr=['high','medium','low'].map(p=>{const x=all.filter(t=>t.pri==p),c=x.filter(t=>t.done).length;return `<div class="cat"><span>${p[0].toUpperCase()+p.slice(1)}</span><u><i class="${p}" style="width:${x.length?c/x.length*100:0}%"></i></u><span>${c}/${x.length}</span></div>`}).join('');
 const rec=F(dn).sort((a,b)=>(b.doneAt||'')>(a.doneAt||'')?1:-1).slice(0,8);
 return `<div class="banner glass"><span>📊 ${msg}</span></div><div class="stats">${stat(dn.length,'Tasks completed')}${stat(rate+'%','Completion rate')}${stat(ontime+'%','Finished on time')}${stat(st+(st==1?' day':' days'),'Current streak')}${stat(all.filter(t=>!t.done&&t.date<t0).length,'Pending')}</div><h3>Completed in the last 7 days</h3><div class="card glass"><div class="w7">${w.map(([l,c])=>`<div>${c}<i style="height:${c/mx*80}%"></i>${l}</div>`).join('')}</div></div><h3>Completed by priority</h3><div class="card glass">${pr}</div><h3>Recently completed</h3>`+(rec.length?'<button class="btn" data-a="clr">Clear all completed</button><div style="height:14px"></div>':'')+list(rec,'Finished tasks will show up here.')}};
function render(){
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.p==page));
 glide();
 const t0=T(),all=S.tasks.filter(t=>t.date==t0),d=all.filter(t=>t.done).length,pc=all.length?Math.round(d/all.length*100):0;
 document.querySelectorAll('.cnt').forEach(c=>c.textContent=S.tasks.filter(t=>!t.done&&t.date==t0).length||'');document.querySelectorAll('.pcnt').forEach(c=>c.textContent=S.tasks.filter(t=>!t.done&&t.date<t0).length||'');
 $('#pl').textContent=all.length?(d==all.length?'All done today. Great job! 🎉':`${d} of ${all.length} done today`):'No tasks today yet';$('#pp').textContent=pc+'%';$('#pf').style.width=pc+'%';
 $('#sstat').innerHTML=`<b>${S.tasks.filter(t=>t.done).length}</b> done · <b>${S.tasks.filter(t=>!t.done&&t.date<T()).length}</b> pending`;
 $('#composer').hidden=page=='insights'||page=='settings';$('.search').hidden=page=='settings';
 if(!editId&&!$('#da').value)$('#da').value=defDate();syncUI();
 $('#view').className=ANIM?'anim':'';ANIM=false;$('#view').innerHTML=views[page]();
}
function reset(){editId=null;$('#ti').value='';$('#tm').value='';$('#da').value=defDate();setPri('medium');$('#go').textContent='Add task';$('#cancel').hidden=true;syncUI()}
function setPri(p){pri=p;document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.pri==p))}
function toast(m,a,fn){const d=document.createElement('div');d.className='toast';d.innerHTML=`<span>${esc(m)}</span>`;if(a){const b=document.createElement('button');b.textContent=a;b.onclick=()=>{fn();d.remove()};d.append(b)}$('#toasts').append(d);setTimeout(()=>d.remove(),5000)}
function beep(){try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.15,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.6);o.start();o.stop(a.currentTime+.6)}catch(e){}}
function tick(){const n=new Date();let c=0;S.tasks.forEach(t=>{if(!t.done&&t.time&&!t.alerted&&due(t)<=n&&n-due(t)<864e5){t.alerted=true;c++;toast('⏰ '+t.title);if(S.opts.sound)beep();if('Notification'in window&&Notification.permission=='granted')new Notification('TaskFlow reminder',{body:t.title})}});if(c){save();render()}}
$('#composer').onsubmit=e=>{e.preventDefault();const title=$('#ti').value.trim();if(!title){$('#ti').focus();return}
 const o={title,date:$('#da').value||T(),time:$('#tm').value,pri,alerted:false};
 if(editId){Object.assign(S.tasks.find(t=>t.id==editId),o);toast('Task updated')}else{S.tasks.push({id:uid(),done:false,doneAt:null,...o});toast('Task added')}
 if(o.time&&'Notification'in window&&Notification.permission=='default')Notification.requestPermission();
 save();reset();render()};
$('#cancel').onclick=()=>{reset();render()};
$('#chips').onclick=e=>{const c=e.target.closest('.chip');if(c)setPri(c.dataset.pri)};
$('#q').oninput=e=>{Q=e.target.value.toLowerCase();render()};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.chip,.tab');if(!b)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,p=document.createElement('span');p.className='rip';p.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.append(p);setTimeout(()=>p.remove(),600)});
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu'))closeMenu();
 const el=e.target.closest('[data-a],[data-p],[data-day]');if(!el)return;
 const {a,p,day}=el.dataset,id=el.closest('.task')?.dataset.id||menuId;if(a!='more')closeMenu();
 if(p){page=p;ANIM=true;closeSide();if(!editId)$('#da').value=defDate()}else if(day){sel=day;if(!editId)$('#da').value=day}
 else if(a=='tog'){const t=S.tasks.find(x=>x.id==id);t.done=!t.done;t.doneAt=t.done?T():null;save();if(t.done){const dy=S.tasks.filter(x=>x.date==T());if(t.date==T()&&dy.every(x=>x.done)){burst(e.clientX,e.clientY);toast('All done for today! 🎉')}else toast('Task completed','Undo',()=>{t.done=false;t.doneAt=null;save();render()})}}
 else if(a=='edit'){startEdit(id);return}
 else if(a=='del'){delTask(id);return}
 else if(a=='focus'){$('#ti').focus();return}else if(a=='notif'){Notification.requestPermission().then(()=>render());return}else if(a=='mvall'){S.tasks.forEach(t=>{if(!t.done&&t.date<T()){t.date=T();t.alerted=false}});save();toast('All pending tasks moved to today')}else if(a=='more'){openMenu(el);return}else if(a=='tmr'){const t=S.tasks.find(x=>x.id==id);t.date=addD(T(),1);t.alerted=false;save();toast('Moved to tomorrow')}else if(a=='mv'){const t=S.tasks.find(x=>x.id==id);t.date=T();t.alerted=false;save();toast('Moved to today')}else if(a=='td'){cm=new Date();cm.setDate(1);sel=T();if(!editId)$('#da').value=T()}else if(a=='pm')cm.setMonth(cm.getMonth()-1);else if(a=='nm')cm.setMonth(cm.getMonth()+1);
 else if(a=='clr'&&confirm('Remove all finished tasks?')){S.tasks=S.tasks.filter(t=>!t.done);save()}
 render();if(a=='tog')document.querySelector(`[data-id="${id}"] .chk`)?.classList.add('pop')});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){closeMenu();closeSide();if(editId){reset();render()}}
 if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)||e.ctrlKey||e.metaKey)return;
 if(e.key=='n'&&!$('#composer').hidden){e.preventDefault();$('#ti').focus()}if(e.key=='/'){e.preventDefault();$('#q').focus()}});
const h=new Date().getHours();$('#hi').textContent=`Good ${h<12?'morning':h<18?'afternoon':'evening'} 👋`;
$('#date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const ICO={today:'☀',pending:'⏳',upcoming:'🗓',calendar:'▦',insights:'📊',settings:'⚙️'};
['tabs','snav'].forEach(id=>{$('#'+id).innerHTML='<i class="ind"></i>'+(id=='snav'?[...TABS,['settings','Settings']]:TABS).map(([k,n])=>`<button class="tab" data-p="${k}">${id=='snav'?`<em>${ICO[k]}</em>`:''}${n}${k=='today'?'<small class="cnt"></small>':k=='pending'?'<small class="pcnt warn"></small>':''}</button>`).join('')});
$('#da').value=T();setInterval(tick,15000);render();tick();addEventListener('resize',render);

function syncUI(){$('#composer').classList.toggle('open',!!($('#ti').value||editId));document.querySelectorAll('#dchips .chip').forEach(c=>c.classList.toggle('on',addD(T(),+c.dataset.d)==$('#da').value))}
function burst(x,y){for(let i=0;i<22;i++){const p=document.createElement('i');p.className='pt';p.style.cssText=`left:${x}px;top:${y}px;--dx:${(Math.random()-.5)*240}px;--dy:${-Math.random()*160-20}px;background:${['#7b5cff','#00d4ff','#ff5f8f','#ffc15e','#4ce3b0'][i%5]}`;document.body.append(p);setTimeout(()=>p.remove(),900)}}
$('#dchips').addEventListener('click',e=>{const c=e.target.closest('.chip');if(c){$('#da').value=addD(T(),+c.dataset.d);syncUI()}});
$('#da').oninput=syncUI;$('#ti').oninput=syncUI;syncUI();

let menuId=null;
function startEdit(id){const t=S.tasks.find(x=>x.id==id);editId=id;$('#ti').value=t.title;$('#da').value=t.date;$('#tm').value=t.time;setPri(t.pri);$('#go').textContent='Save changes';$('#cancel').hidden=false;syncUI();$('#composer').scrollIntoView?.({behavior:'smooth'});$('#ti').focus()}
function delTask(id){document.querySelector(`.task[data-id="${id}"]`)?.classList.add('out');setTimeout(()=>{const i=S.tasks.findIndex(x=>x.id==id),t=S.tasks.splice(i,1)[0];save();render();toast('Task deleted','Undo',()=>{S.tasks.splice(i,0,t);save();render()})},280)}
/* origin-aware popover: scales out from the exact button that opened it */
function openMenu(btn){const m=$('#menu');menuId=btn.closest('.task').dataset.id;m.hidden=false;m.classList.remove('show');
 const r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,left=Math.min(Math.max(8,r.right-w),innerWidth-w-8),below=r.bottom+8+h<innerHeight,top=below?r.bottom+8:Math.max(8,r.top-8-h);
 m.style.left=left+'px';m.style.top=top+'px';m.style.transformOrigin=`${r.left+r.width/2-left}px ${r.top+r.height/2-top}px`;void m.offsetWidth;m.classList.add('show')}
function closeMenu(){const m=$('#menu');m.classList.remove('show');menuId=null;setTimeout(()=>{if(!m.classList.contains('show'))m.hidden=true},220)}
/* gliding pill with squash and stretch, for the sidebar and the bottom bar */
function glide(){document.querySelectorAll('.navbox').forEach(n=>{const a=n.querySelector('.tab.on'),i=n.querySelector('.ind');if(!a||!a.offsetWidth)return;const moved=i.dataset.k&&i.dataset.k!=page;
 [['x',a.offsetLeft],['y',a.offsetTop],['w',a.offsetWidth],['h',a.offsetHeight]].forEach(([k,v])=>i.style.setProperty('--'+k,v+'px'));
 if(moved){i.classList.remove('go');void i.offsetWidth;i.classList.add('go')}i.dataset.k=page})}
/* side menu: drawer opens as a circle growing from the burger button */
function openSide(){const b=$('#burger').getBoundingClientRect(),s=$('#side');s.style.setProperty('--ox',b.left+b.width/2+'px');s.style.setProperty('--oy',b.top+b.height/2+'px');document.body.classList.add('sopen')}
function closeSide(){document.body.classList.remove('sopen')}
$('#burger').onclick=openSide;$('#scrim').onclick=$('#closeSide').onclick=closeSide;
document.addEventListener('change',e=>{const i=e.target.closest?.('[data-opt]');if(i){S.opts[i.dataset.opt]=i.checked;save()}});
render();
