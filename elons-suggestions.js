/* Elon's Suggestions section (Grok Bot dashboard). Reads elons-suggestions.json (same folder). Renders with textContent only. */
(()=>{
const root=document.getElementById('elons-suggestions');if(!root)return;
const src=root.dataset.src||'elons-suggestions.json';
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>{const p=String(d||'').split('-').map(Number);return p.length===3&&p[1]?'%s %d, %d'.replace('%s',M[p[1]-1]).replace('%d',p[2]).replace('%d',p[0]):''};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safe=u=>{try{const x=new URL(u,location.href);return x.protocol==='https:'?'https:'===x.protocol&&x.href:false}catch(e){return false}};
let ITEMS=[],cat='All',q='';
const one=root.querySelector('.one'),sub=root.querySelector('.es-sub'),pills=root.querySelector('.es-pills'),list=root.querySelector('.es-list'),count=root.querySelector('.es-count'),input=root.querySelector('.es-search'),full=root.querySelector('.es-full');
function counts(){const m=new Map();ITEMS.forEach(i=>m.set(i.category,(m.get(i.category)||0)+1));return [...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
function drawPills(){pills.textContent='';[['All',ITEMS.length],...counts()].forEach(([c,n])=>{const b=el('button','es-pill',c);b.type='button';b.append(el('span','n','('+n+')'));b.setAttribute('aria-pressed',String(c===cat));b.addEventListener('click',()=>{cat=c;drawPills();drawList()});pills.append(b)})}
function drawList(){const s=q.trim().toLowerCase();
const rows=ITEMS.filter(i=>cat==='All'||i.category===cat).filter(i=>!s||[i.title,i.suggestion,i.context,i.category].some(v=>String(v||'').toLowerCase().includes(s))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
list.textContent='';count.textContent='Showing '+rows.length+' of '+ITEMS.length+' Suggestions, Newest First';
if(!rows.length){const li=el('li','es-empty','No Suggestions Match This Filter.');list.append(li);return}
rows.forEach(i=>{const li=el('li','es-item');li.append(el('h3','',i.title));
if(i.suggestion&&i.suggestion!==i.title)li.append(el('p','es-sug',i.suggestion));
if(i.context)li.append(el('p','es-ctx',i.context));
const meta=el('div','es-meta');meta.append(el('span','es-cat',i.category),el('span','es-date',fmt(i.date)));
const href=safe(i.source_url);if(href){const a=el('a','es-src',i.source_type==='X Post'?'View Post On X':'View Source');a.href=href;a.target='_blank';a.rel='noopener';meta.append(a)}
li.append(meta);list.append(li)})}
input.addEventListener('input',()=>{q=input.value;drawList()});
input.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
fetch(src+'?'+Date.now()).then(r=>r.json()).then(J=>{
ITEMS=Array.isArray(J)?J:(J.items||[]);
const n=ITEMS.length,upd=fmt(J.last_updated);
one.textContent=n+' Suggestion'+(n===1?'':'s')+(upd?' · Updated '+upd:'');
sub.textContent='A Living List Of Things Elon Musk Suggests People Do'+(upd?' · Updated '+upd:'');
const pu=safe(J.page_url);if(pu)full.href=pu;else full.hidden=true;
if(cat!=='All'&&!ITEMS.some(i=>i.category===cat))cat='All';
drawPills();drawList();
}).catch(()=>{one.textContent='Could Not Load Suggestions';});
})();
