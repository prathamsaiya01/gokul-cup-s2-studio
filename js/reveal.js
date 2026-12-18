const Reveal={muted:false,sound(f,dur,type='sine',to=f){if(this.muted)return;try{const a=this.ac||=new AudioContext,o=a.createOscillator(),g=a.createGain(),n=a.currentTime;a.resume();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+dur);g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(g).connect(a.destination);o.start();o.stop(n+dur)}catch{}},
show(ids,onShow,{start=0,instant=false}={}){if(!ids.length)return toast('No assigned jerseys to reveal.');let i=0,timers=[];const el=document.createElement('div');el.className='stage';el.tabIndex=-1;document.body.append(el);
 const clear=()=>{timers.forEach(clearTimeout);timers=[]},q=s=>el.querySelector(s);
 const close=()=>{clear();el.remove();removeEventListener('keydown',key);if(document.fullscreenElement)document.exitFullscreen();render()};
 const flip=back=>{q('.spin').classList.toggle('flipped',back);this.sound(300,.5,'sine',90)};
 const phase=n=>{for(let k=1;k<=n;k++)el.classList.add('p'+k)};
 const finish=()=>{clear();phase(5);q('.spin').classList.remove('flipped')};
 const play=()=>{clear();el.className='stage';void el.offsetWidth;q('.spin').classList.remove('flipped');
  [[100,()=>{phase(1);this.sound(55,2,'sawtooth',110)}],[1800,()=>{phase(2);this.sound(220,.8,'triangle',660)}],[3600,()=>{phase(3);this.sound(90,1.2,'sine',45)}],[5000,()=>{phase(4);this.sound(880,.6)}],[7000,()=>flip(true)],[9200,()=>flip(false)],[10400,()=>{phase(5);[523,659,784].forEach(f=>this.sound(f,1.4,'triangle'))}]].forEach(([ms,f])=>timers.push(setTimeout(f,ms)))};
 const go=n=>{clear();i=(n+ids.length)%ids.length;const d=Store.load(),id=ids[i],s=Allocator.slot(d,id),t=d.teams.find(t=>t.id===d.alloc[id].team);onShow?.(id);
  const b=(a,l)=>`<button data-r="${a}">${l}</button>`,dust=Array.from({length:36},()=>`<i style="left:${Math.random()*100}%;animation-delay:-${Math.random()*9}s;animation-duration:${6+Math.random()*7}s"></i>`).join('');
  el.innerHTML=`<div class="lights"></div><div class="pitch"></div><div class="dust">${dust}</div><div class="pwr" aria-label="Powered by AuctionOS"><span>Powered by</span><img src="assets/auctionos.webp" alt="AuctionOS"></div><p class="brand">GOKUL CUP 2027<small>SEASON 2</small></p><div class="herologo">${logo(t)}</div>
  <div class="scene"><div class="tilt"><div class="spin"><div class="face">${face(s,'front',t)}</div><div class="face rear">${face(s,'back',t)}</div></div></div><div class="plinth"></div></div>
  <h2 class="fname">${esc(t.name)}</h2><p class="done">${esc(title(s))}. Reveal complete.</p>
  <div class="row">${b('prev','Previous')}<span>${i+1} / ${ids.length}</span>${b('next','Next')}${b('flip','Front / back')}${b('zoom','Zoom')}${b('skip','Skip')}${b('replay','Replay')}${b('mute',this.muted?'Unmute':'Mute')}${b('full','Full screen')}${b('close','Close')}</div>`;
  const tilt=q('.tilt'),sc=q('.scene');let x0=null;
  sc.onpointerdown=e=>{x0=e.clientX};
  sc.onpointermove=e=>{const r=sc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.style.transform=`rotateY(${x*22}deg) rotateX(${-y*12}deg)`;el.style.setProperty('--px',x*-30+'px')};
  sc.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50){finish();flip(!q('.spin').classList.contains('flipped'))}x0=null};
  sc.onpointerleave=sc.onpointercancel=()=>{tilt.style.transform='';x0=null};
  const acts={prev:()=>go(i-1),next:()=>go(i+1),skip:finish,replay:play,close,zoom:()=>{finish();el.classList.toggle('zoom')},
   flip:()=>{const back=!q('.spin').classList.contains('flipped');finish();flip(back)},
   mute:e=>{this.muted=!this.muted;if(this.muted)this.ac?.suspend();e.textContent=this.muted?'Unmute':'Mute'},
   full:()=>document.fullscreenElement?document.exitFullscreen():el.requestFullscreen?el.requestFullscreen():toast('Full screen is not supported on this device.')};
  el.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>acts[x.dataset.r](x));
  if(instant){el.className='stage';phase(5)}else play()};
 const key=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};addEventListener('keydown',key);go(Math.max(start,0));el.focus()}};
