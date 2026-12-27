/* Ongoing Projects section (Grok Bot dashboard). Reads ongoing-projects.json (same folder). Renders with textContent only. */
(()=>{
const root=document.getElementById('ongoing-projects');if(!root)return;
const src=root.dataset.src||'ongoing-projects.json';
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>{const p=String(d||'').split('-').map(Number);return p.length===3&&p[1]?M[p[1]-1]+' '+p[2]+', '+p[0]:''};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safe=u=>{try{const x=new URL(u,location.href);return x.protocol==='https:'?x.href:false}catch(e){return false}};
const STAGES=['Active','Waiting','Planned','Suggested'];
let AGENTS=[],stage='All',view='agent',q='',hide=false,upd='';
const one=root.querySelector('.one'),sub=root.querySelector('.op-sub'),pills=root.querySelector('.op-pills'),input=root.querySelector('.op-search'),
 out=root.querySelector('.op-out'),count=root.querySelector('.op-count'),hideWrap=root.querySelector('.op-hide'),hideBox=root.querySelector('.op-hide input'),viewBtns=[...root.querySelectorAll('.op-view button')];
const allProjects=()=>AGENTS.flatMap(a=>a.projects.map(p=>({...p,agent:a.name})));
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function summaryText(){const ps=allProjects();const open=ps.filter(p=>p.stage!=='Suggested').length;
 return plural(open,'Project')+' · '+plural(AGENTS.length,'Agent')+(upd?' · Updated '+upd:'')}
function drawPills(){pills.textContent='';const ps=allProjects();
 [['All',ps.length],...STAGES.map(s=>[s,ps.filter(p=>p.stage===s).length])].forEach(([s,n])=>{const b=el('button','op-pill',s);b.type='button';if(s!=='All')b.dataset.stage=s;b.append(el('span','n','('+n+')'));b.setAttribute('aria-pressed',String(s===stage));b.addEventListener('click',()=>{stage=s;draw()});pills.append(b)})}
function matchProject(p,a,s){if(stage!=='All'&&p.stage!==stage)return false;if(!s)return true;
 return [p.title,p.summary,p.next,p.stage,a.name,a.role].some(v=>String(v||'').toLowerCase().includes(s))}
function agentTextHit(a,s){if(!s)return true;const r=a.routines||{};return [a.name,a.role,a.group,a.note,...(r.active||[]),...(r.paused||[])].some(v=>String(v||'').toLowerCase().includes(s))}
function projRow(p,showAgent){const li=el('li','op-proj');const t=el('div','op-pt');t.append(el('h4','',p.title));const st=el('span','op-stage',p.stage);st.dataset.stage=p.stage;t.append(st);
 if(showAgent)t.append(el('span','op-agent-tag',p.agent));li.append(t);
 if(p.summary)li.append(el('p','op-sum',p.summary));
 if(p.next){const n=el('p','op-next');n.append(el('b','','Next Step: '),document.createTextNode(p.next));li.append(n)}
 const href=p.link&&safe(p.link.url);if(href){const a=el('a','op-link',(p.link.label||'Open')+' ›');a.href=href;a.target='_blank';a.rel='noopener';li.append(a)}
 return li}
function routinesBlock(a){const r=a.routines;if(!r)return null;const act=r.active||[],pz=r.paused||[];
 if(!act.length&&!pz.length)return el('p','op-meta','No Routines Listed');
 const d=el('details','op-rt');const lab=plural(act.length,'Active Routine')+(pz.length?' · '+pz.length+' Paused':'');d.append(el('summary','',lab));
 const ul=el('ul');act.forEach(n=>ul.append(el('li','',n)));pz.forEach(n=>ul.append(el('li','pz',n+' (Paused)')));d.append(ul);
 if(r.updated)d.append(el('p','op-src','Routine List Updated '+r.updated));return d}
function agentCard(a,projs){const c=el('article','op-card');const h=el('div','op-card-h');h.append(el('h3','',a.name));if(a.role)h.append(el('span','op-role',a.role));c.append(h);
 const meta=el('div','op-meta');meta.append(el('span','',plural(a.projects.length,'Project')));const dh=a.dashboard&&safe(a.dashboard);if(dh){const l=el('a','op-dash','Dashboard ›');l.href=dh;l.target='_blank';l.rel='noopener';meta.append(l)}c.append(meta);
 const rb=routinesBlock(a);if(rb)c.append(rb);else c.append(el('p','op-meta','No Routine List Published'));
 if(a.note)c.append(el('p','op-note',a.note));
 if(projs.length){const ul=el('ul','op-list');projs.forEach(p=>ul.append(projRow(p,false)));c.append(ul)}
 else if(!a.projects.length&&!a.note)c.append(el('p','op-note','No Separate Projects Listed'));
 else if(a.projects.length)c.append(el('p','op-note','No Projects Match This Filter.'));
 return c}
function draw(){drawPills();const s=q.trim().toLowerCase();out.textContent='';
 hideWrap.hidden=view!=='agent';viewBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 if(view==='agent'){const wrap=el('div','op-agents');let shownA=0,shownP=0;
  AGENTS.forEach(a=>{if(hide&&!a.projects.length)return;
   const hit=agentTextHit(a,s);let projs=a.projects.filter(p=>matchProject(p,a,s));
   if(hit&&stage!=='All')projs=a.projects.filter(p=>p.stage===stage);
   if(hit&&stage==='All')projs=a.projects;
   if(!hit&&!projs.length)return;
   if(stage!=='All'&&!projs.length)return;
   if(s&&!hit&&!projs.length)return;
   wrap.append(agentCard(a,projs));shownA++;shownP+=projs.length});
  if(!shownA)wrap.append(el('p','op-empty','No Agents Or Projects Match This Filter.'));
  out.append(wrap);count.textContent='Showing '+plural(shownA,'Agent')+' · '+plural(shownP,'Project')}
 else{const wrap=el('div','op-stages');let shownP=0;const order=stage==='All'?STAGES:[stage];
  order.forEach(st=>{const rows=AGENTS.flatMap(a=>a.projects.filter(p=>p.stage===st&&(matchProject(p,a,s)||(s&&agentTextHit(a,s)&&p.stage===st))).map(p=>({...p,agent:a.name})));
   if(!rows.length)return;const g=el('section','op-sg');const h=el('h3','',st);const pill=el('span','op-stage',String(rows.length));pill.dataset.stage=st;h.append(pill);g.append(h);
   const ul=el('ul','op-list');rows.forEach(p=>ul.append(projRow(p,true)));g.append(ul);wrap.append(g);shownP+=rows.length});
  if(!shownP)wrap.append(el('p','op-empty','No Projects Match This Filter.'));
  out.append(wrap);count.textContent='Showing '+plural(shownP,'Project')+' By Stage'}}
viewBtns.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;draw()}));
input.addEventListener('input',()=>{q=input.value;draw()});
input.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
hideBox.addEventListener('change',()=>{hide=hideBox.checked;draw()});
fetch(src+'?'+Date.now()).then(r=>r.json()).then(J=>{AGENTS=J.agents||[];upd=fmt(J.last_updated);one.textContent=summaryText();
 sub.textContent='Every Agent And Its Projects, Grouped By Agent Or By Stage'+(upd?' · Updated '+upd:'');draw();
}).catch(()=>{one.textContent='Could Not Load Projects'});
})();
