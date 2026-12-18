const Allocator={
status(d,id){const a=d.alloc[id];return a?(a.locked?'LOCKED':'ASSIGNED'):'AVAILABLE'},
slot(d,id){return Object.values(d.slots).flat().find(s=>s.id===id)},
of(d,team){return Object.keys(d.alloc).find(k=>d.alloc[k].team===team)},
assign(d,id,team){const t=d.teams.find(t=>t.id===team);if(!t||!d.slots[t.cat].some(s=>s.id===id))throw Error('Choose a franchise from this category.');
 const old=this.of(d,team);if(d.alloc[id]?.locked||d.alloc[old]?.locked)throw Error('Unlock the assignment first.');
 if(old)delete d.alloc[old];d.alloc[id]={team,locked:false,revealed:false}},
remove(d,id){if(d.alloc[id]?.locked)throw Error('Unlock the assignment first.');delete d.alloc[id]},
reset(d,cat){for(const k in d.alloc)if((!cat||k.startsWith(cat+'-'))&&!d.alloc[k].locked)delete d.alloc[k]}};
