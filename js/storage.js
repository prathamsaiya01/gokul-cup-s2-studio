const Store={KEY:'gokulCup2027_v2',CATS:{men:10,women:6,legends:3},
blank(){const slots={};for(const[c,n]of Object.entries(this.CATS))slots[c]=Array.from({length:n},(_,i)=>({id:c+'-'+(i+1),name:'',number:'',desc:'',front:'',back:''}));for(const s of Object.values(slots).flat())Object.assign(s,{front:ASSETS.jerseys[s.id].front,back:ASSETS.jerseys[s.id].back});
 const teams=ASSETS.teams.map(t=>({...t,code:Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X')}));return{app:'gokul-cup',v:1,tn:1,slots,teams,alloc:{}}},
valid(d){const str=v=>typeof v==='string',img=v=>v===''||/^assets\/[a-z]+(\/[a-z]+)?\/[\w-]+\.webp$/.test(v)||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
 try{if(d.app!=='gokul-cup'||d.v!==1)return false;
 for(const[c,n]of Object.entries(this.CATS))if(d.slots[c].length!==n||!d.slots[c].every((s,i)=>s.id===c+'-'+(i+1)&&[s.name,s.number,s.desc].every(str)&&img(s.front)&&img(s.back)))return false;
 const ids=new Set;for(const t of d.teams){if(!/^t\w+$/.test(t.id)||ids.has(t.id)||!str(t.name)||!str(t.code)||!(t.cat in this.CATS)||!img(t.logo))return false;ids.add(t.id)}
 const used=new Set;for(const[k,a]of Object.entries(d.alloc)){const t=d.teams.find(t=>t.id===a.team);if(!t||used.has(t.id)||!d.slots[t.cat].some(s=>s.id===k))return false;used.add(t.id)}
 return true}catch{return false}},
load(){try{const d=JSON.parse(localStorage.getItem(this.KEY));if(this.valid(d)){if(!d.tn)this.addNinjas(d);return d}}catch{}const b=this.blank();try{if(!localStorage.getItem(this.KEY))this.save(b)}catch{}return b},
addNinjas(d){const n=ASSETS.teams.find(t=>t.id==='t19'),have=d.teams.find(t=>t.name.trim().toLowerCase()==='tech ninjas');
 if(have){have.logo||=n.logo}else if(d.teams.filter(t=>t.cat==='men').length<this.CATS.men)d.teams.push({...n,code:Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X')});else return;
 d.tn=1;try{this.save(d)}catch{}},
save(d){localStorage.setItem(this.KEY,JSON.stringify(d))}};
