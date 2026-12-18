const $=s=>document.querySelector(s),page=document.body.dataset.page,label={men:'Men',women:'Women',legends:'Legends'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let cat='men',team='',code='',hostUnlocked=false;
const title=s=>(s.name||'Jersey '+s.id.split('-')[1])+(s.number?' #'+s.number:'');
const logo=t=>t.logo?`<img class="team" src="${t.logo}" alt="">`:'';
const crest=(s,t)=>{const p=ASSETS.jerseys[s.id].logo;return t?.logo?`<img class="crest" src="${t.logo}" alt="" style="left:${p.x*100}%;top:${p.y*100}%;width:${p.w*100}%">`:''};
const face=(s,v,t)=>s[v]?`<div class="shirt"><img src="${s[v]}" alt="${v} of jersey" draggable="false">${v==='front'?crest(s,t):''}</div>`:'<div class="ph">No image yet</div>';
const views=(s,t)=>`<div class="views">${['front','back'].map(v=>`<figure>${face(s,v,t)}<figcaption>${v}</figcaption></figure>`).join('')}</div>`;
const btn=(act,text,arg='',extra='')=>`<button data-act="${act}" data-arg="${arg}" ${extra}>${text}</button>`;
function toast(m){$('#toast')?.remove();const e=document.createElement('div');e.id='toast';e.role='status';e.textContent=m;document.body.append(e);setTimeout(()=>e.remove(),3500)}
function ask(html,fields=[]){return new Promise(res=>{const d=document.createElement('dialog');d.innerHTML=`<form method="dialog">${html}${fields.map(([k,l,v])=>`<p><label>${l}<br><input name="${k}" value="${esc(v)}" maxlength="120"></label></p>`).join('')}<div class="row"><button value="ok" class="main">Confirm</button><button value="no">Cancel</button></div></form>`;document.body.append(d);d.onclose=()=>{res(d.returnValue==='ok'?Object.fromEntries(new FormData(d.firstChild)):null);d.remove()};d.showModal()})}
function commit(fn){const d=Store.load();try{fn(d);Store.save(d)}catch(e){toast(e.name==='QuotaExceededError'?'Storage is full. Export a backup, then delete or shrink some images.':e.message);return false}render();return true}
function pick(accept,multi,cb){const i=Object.assign(document.createElement('input'),{type:'file',accept,multiple:multi,onchange:()=>cb([...i.files])});i.click()}
async function shrink(f){if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>1e7)throw Error(f.name+': use a PNG, JPG or WebP under 10 MB.');
 const b=await createImageBitmap(f),k=Math.min(1,700/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;const x=c.getContext('2d');x.drawImage(b,0,0,c.width,c.height);
 let u=c.toDataURL('image/webp',.75);if(!u.startsWith('data:image/webp')){x.globalCompositeOperation='destination-over';x.fillStyle='#1b1815';x.fillRect(0,0,c.width,c.height);u=c.toDataURL('image/jpeg',.75)}return u}
function download(name,href){const a=Object.assign(document.createElement('a'),{download:name,href});a.click()}
const saveText=(name,text,type)=>{const u=URL.createObjectURL(new Blob([text],{type}));download(name,u);setTimeout(()=>URL.revokeObjectURL(u),1000)};
function csv(d){const q=v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;return[['Category','Slot','Jersey','Number','Franchise','Status','Revealed'],...Object.entries(d.slots).flatMap(([c,a])=>a.map(s=>{const x=d.alloc[s.id];return[label[c],s.id,s.name,s.number,d.teams.find(t=>t.id===x?.team)?.name||'',Allocator.status(d,s.id),x?.revealed?'Yes':'No']}))].map(r=>r.map(q).join()).join('\n')}
const tabs=()=>`<div class="row">${Object.keys(label).map(c=>btn('tab',label[c],c,c===cat?'class="on"':'')).join('')}</div>`;
const dl=s=>['front','back'].filter(v=>s[v]).map(v=>btn('dl','Download '+v,s.id+':'+v)).join('');
const backup=()=>btn('import','Import data');

const pages={
home:()=>`<header class="hero"><h1>GOKUL CUP 2027</h1><h2>Season 2 jersey launch</h2></header><div class="grid">${Object.entries(Store.CATS).map(([c,n])=>`<a class="card" href="audience.html#${c}"><b>${n}</b><h3>${label[c]}</h3>${n} jerseys</a>`).join('')}</div>`,
host(d){const slots=d.slots[cat],teams=d.teams.filter(t=>t.cat===cat),used=slots.filter(s=>d.alloc[s.id]).length;if(!teams.some(t=>t.id===team))team=teams[0]?.id||'';
 return`<h2>Host dashboard</h2>${tabs()}<p>${slots.length} jerseys · ${slots.length-used} available · ${used} assigned · ${teams.filter(t=>!Allocator.of(d,t.id)).length} franchises unassigned</p>
 <h3>Franchises (${teams.length}/${slots.length})</h3><div class="row">${btn('addTeam','Add franchise','',teams.length>=slots.length?'disabled':'')}</div>${teams.map(t=>`<div class="row">${logo(t)}<b>${esc(t.name)}</b><small>Owner code: ${esc(t.code)}</small>${btn('editTeam','Edit',t.id)}${btn('logo','Upload logo',t.id)}${btn('delTeam','Delete',t.id,'class="bad"')}</div>`).join('')||'<p>Add a franchise to start allocating.</p>'}
 <h3>Jerseys</h3><div class="row"><label>Allocate to <select id="team">${teams.map(t=>`<option value="${t.id}" ${t.id===team?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>${btn('revealOne','Reveal jersey','','class="main"')}${btn('revealCat','Reveal category')}${btn('revealAll','Reveal all assigned')}</div>
 <div class="row">${btn('bulk','Upload front images')}${btn('bulk','Upload back images','back')}</div>
 <div class="grid">${slots.map(s=>{const a=d.alloc[s.id],st=Allocator.status(d,s.id),t=d.teams.find(t=>t.id===a?.team);return`<article class="card"><span class="tag ${st}">${st}</span><h3>${esc(title(s))}</h3>${views(s,t)}<p>${t?logo(t)+' '+esc(t.name):esc(s.desc)}</p><div class="row">${btn('assign',a?'Reassign':'Assign',s.id,'class="main"'+(st==='LOCKED'?' disabled':''))}${a?btn('lock',a.locked?'Unlock':'Lock',s.id)+btn('unassign','Remove assignment',s.id):''}${btn('details','Edit details',s.id)}${btn('img','Front image',s.id+':front')}${btn('img','Back image',s.id+':back')}${btn('delImg','Delete images',s.id)}${dl(s)}</div></article>`}).join('')}</div>
 <h3>Reset and backup</h3><div class="row">${btn('reset','Reset '+label[cat],cat,'class="bad"')}${btn('reset','Reset all allocations','','class="bad"')}${btn('publish','Publish file for audience','','class="main"')}${btn('export','Export snapshot (JSON)')}${btn('csv','Export summary (CSV)')}${backup()}</div>`},
audience(d){const list=d.teams.filter(t=>t.cat===cat);return`<h2>Jersey gallery</h2>${tabs()}<div class="grid">${list.map(t=>{const id=Allocator.of(d,t.id),a=d.alloc[id],s=a?.revealed&&Allocator.slot(d,id);return`<article class="card"><h3>${logo(t)} ${esc(t.name)}</h3>${s?views(s,t)+`<p>${esc(title(s))}</p><div class="row">${btn('watch','Watch grand reveal',id,'class="main"')}${btn('view','View in 3D',id)}</div>`:'<div class="ph">Awaiting reveal</div>'}</article>`}).join('')||'<p>No franchises in this category yet. Check back soon.</p>'}</div>`},
owner(d){const t=d.teams.find(t=>t.code===code),id=t&&Allocator.of(d,t.id),s=id&&Allocator.slot(d,id);return`<h2>Owner view</h2><p>This access code is a local demonstration, not secure authentication. Anyone with the data file can read every code.</p><div class="row"><input id="code" placeholder="Access code" value="${esc(code)}">${btn('enter','View my jersey','','class="main"')}${backup()}</div>${t?`<article class="card" style="max-width:520px"><h3>${logo(t)} ${esc(t.name)}</h3>${s?views(s,t)+`<h3>${esc(title(s))}</h3><p>${label[t.cat]}. ${esc(s.desc)}</p><div class="row">${dl(s)}</div>`:'<p>No jersey allocated yet.</p>'}</article>`:code?'<p>That code doesn’t match a franchise on this browser.</p>':''}`}};
function render(){
 if(page==='host'&&!hostUnlocked){
  $('#app').innerHTML=`<section class="card" style="max-width:440px;margin:6vh auto"><h2>Host dashboard login</h2><form id="host-login"><label for="host-password">Password</label><div class="row"><input id="host-password" type="password" autocomplete="current-password" required autofocus><button class="main" type="submit">Log in</button></div><p id="host-login-error" role="alert" aria-live="polite"></p></form></section>`;
  $('#host-login').addEventListener('submit',e=>{
   e.preventDefault();
   const input=$('#host-password');
   if(input.value==='pratham@123'){hostUnlocked=true;render();return}
   $('#host-login-error').textContent='Incorrect password.';
   input.value='';
   input.focus();
  });
  return;
 }
 $('#app').innerHTML=pages[page](Store.load());const s=$('#team');if(s)s.onchange=()=>team=s.value
}

const showFrom=(id,instant)=>{const d=Store.load(),ids=d.slots[cat].map(s=>s.id).filter(k=>d.alloc[k]?.revealed);Reveal.show(ids,null,{start:ids.indexOf(id),instant})};
const markShown=id=>{const d=Store.load();d.alloc[id].revealed=true;try{Store.save(d)}catch{toast('Could not save reveal status.')}};
const acts={
watch:id=>showFrom(id),view:id=>showFrom(id,true),
tab:c=>{cat=c;team='';render()},
enter:()=>{code=$('#code').value.trim().toUpperCase();render()},
async addTeam(){const v=await ask('<h3>Add franchise</h3>',[['name','Franchise name','']]);if(v?.name.trim())commit(d=>{if(d.teams.filter(t=>t.cat===cat).length>=Store.CATS[cat])throw Error('All franchise slots are filled.');d.teams.push({id:'t'+Date.now().toString(36),name:v.name.trim(),cat,logo:'',code:Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X')})})},
async editTeam(id){const t=Store.load().teams.find(t=>t.id===id),v=await ask('<h3>Edit franchise</h3>',[['name','Name',t.name],['cat','Category (men, women, legends)',t.cat]]);if(!v)return;commit(d=>{const x=d.teams.find(t=>t.id===id),c=v.cat.trim().toLowerCase();if(!v.name.trim()||!(c in Store.CATS))throw Error('Enter a name and a valid category.');if(c!==x.cat){const old=Allocator.of(d,id);if(old)Allocator.remove(d,old);if(d.teams.filter(t=>t.cat===c).length>=Store.CATS[c])throw Error('That category is full.')}x.name=v.name.trim();x.cat=c})},
async delTeam(id){if(await ask('<p>Delete this franchise and its assignment?</p>'))commit(d=>{const k=Allocator.of(d,id);if(k)Allocator.remove(d,k);d.teams=d.teams.filter(t=>t.id!==id)})},
logo:id=>pick('image/*',false,async f=>{try{const u=await shrink(f[0]);commit(d=>d.teams.find(t=>t.id===id).logo=u)}catch(e){toast(e.message)}}),
img(arg){const[id,v]=arg.split(':');pick('image/*',false,async f=>{try{toast('Compressing image…');const u=await shrink(f[0]);if(commit(d=>Allocator.slot(d,id)[v]=u))toast('Image saved.')}catch(e){toast(e.message)}})},
bulk(side){const v=side||'front';pick('image/*',true,async files=>{try{toast('Compressing images…');const us=[];for(const f of files)us.push(await shrink(f));let n=0;if(commit(d=>{for(const s of d.slots[cat])if(!s[v]&&n<us.length)s[v]=us[n++]}))toast(`${n} of ${us.length} images added to empty ${v} slots.`)}catch(e){toast(e.message)}})},
async delImg(id){if(await ask('<p>Delete front and back images for this jersey?</p>'))commit(d=>{if(d.alloc[id]?.locked)throw Error('Unlock the assignment first.');Object.assign(Allocator.slot(d,id),{front:'',back:''})})},
async details(id){const s=Allocator.slot(Store.load(),id),v=await ask('<h3>Jersey details</h3>',[['name','Name',s.name],['number','Number',s.number],['desc','Description',s.desc]]);if(v)commit(d=>Object.assign(Allocator.slot(d,id),v))},
async assign(id){const d=Store.load(),t=d.teams.find(t=>t.id===team),s=Allocator.slot(d,id);if(!t)return toast('Add and select a franchise first.');const holder=d.teams.find(x=>x.id===d.alloc[id]?.team);
 if(await ask(`<h3>Assign ${esc(title(s))} to ${esc(t.name)}?</h3>${views(s,t)}${holder?`<p>This replaces ${esc(holder.name)}.</p>`:''}${Allocator.of(d,t.id)?'<p>The franchise’s current jersey will be released.</p>':''}`))commit(d=>Allocator.assign(d,id,t.id))},
async unassign(id){if(await ask('<p>Remove this assignment?</p>'))commit(d=>Allocator.remove(d,id))},
lock:id=>commit(d=>d.alloc[id].locked=!d.alloc[id].locked),
async reset(c){if(await ask(`<p>Reset ${c?label[c]:'all'} allocations? Locked assignments are kept.</p>`))commit(d=>Allocator.reset(d,c))},
revealOne(){const id=Allocator.of(Store.load(),team);Reveal.show(id?[id]:[],markShown)},
revealCat(){const d=Store.load();Reveal.show(d.slots[cat].map(s=>s.id).filter(k=>d.alloc[k]),markShown)},
revealAll(){const d=Store.load();Reveal.show(Object.values(d.slots).flat().map(s=>s.id).filter(k=>d.alloc[k]),markShown)},
async dl(arg){const[id,v]=arg.split(':'),d=Store.load(),slot=Allocator.slot(d,id),t=d.teams.find(t=>t.id===d.alloc[id]?.team);
 try{const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src}),j=await load(slot[v]),c=Object.assign(document.createElement('canvas'),{width:j.width,height:j.height}),x=c.getContext('2d');x.drawImage(j,0,0);
 if(v==='front'&&t?.logo){const l=await load(t.logo),p=ASSETS.jerseys[id].logo,w=c.width*p.w,h=w*l.height/l.width;x.shadowColor='#000a';x.shadowBlur=4;x.shadowOffsetY=2;x.drawImage(l,c.width*p.x-w/2,c.height*p.y-h/2,w,h)}
 download(`${id}-${v}.png`,c.toDataURL())}catch{toast('Download needs the site to be served from a web address, not opened as a file.')}},
publish(){const d=Store.load();for(const k in d.alloc)if(!d.alloc[k].revealed)delete d.alloc[k];d.teams.forEach(t=>t.code='');saveText('published.json',JSON.stringify(d),'application/json')},
export:()=>saveText('gokul-cup-2027.json',JSON.stringify(Store.load()),'application/json'),
csv:()=>saveText('gokul-cup-2027.csv','\ufeff'+csv(Store.load()),'text/csv'),
import:()=>pick('.json,application/json',false,async f=>{let n;try{n=JSON.parse(await f[0].text())}catch{}if(!Store.valid(n))return toast('That file is not a valid Gokul Cup export. Nothing changed.');
 if(!await ask('<p>Replace all data in this browser with the imported file?</p>'))return;try{Store.save(n);render();toast('Data imported.')}catch{toast('Not enough storage for this file. Nothing changed.')}})};
if(typeof document.addEventListener==='function'){if(location.hash.slice(1)in label)cat=location.hash.slice(1);
 document.addEventListener('click',e=>{if(page==='host'&&!hostUnlocked)return;const b=e.target.closest('[data-act]');if(b)acts[b.dataset.act](b.dataset.arg)});addEventListener('storage',render);render();
 if(page==='audience')fetch('published.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(p=>{if(p&&Store.valid(p)){Store.load=()=>structuredClone(p);render()}}).catch(()=>{})}
