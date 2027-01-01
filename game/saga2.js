const g=window.cg,$=id=>document.getElementById(id),app=$('app'),root=$('game-root');
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
const add=(tag,parent,html='',id='')=>{const d=document.createElement(tag);d.innerHTML=html;if(id)d.id=id;parent.append(d);return d};
const img=n=>`<img src="./game/${n}.png" alt="">`;
const D=Object.assign({n:5,t:Date.now(),zap:2,spark:2,glass:2},JSON.parse(localStorage.getItem('cg-life')||'{}'));
const save=()=>localStorage.setItem('cg-life',JSON.stringify(D));
const WAIT=12e5;
const regen=()=>{if(D.n>=5){D.t=Date.now();return}const k=Math.floor((Date.now()-D.t)/WAIT);if(k>0){D.n=Math.min(5,D.n+k);D.t+=k*WAIT;save()}};
const style=add('style',document.head);style.textContent=`
#lives{position:absolute;left:10px;top:calc(8px + env(safe-area-inset-top));z-index:54;display:flex;align-items:center;gap:4px;padding:3px 10px;border-radius:14px;background:#0008;border:1px solid #e6dcff;color:#fff;font:700 13px Fredoka,sans-serif}
#lives[hidden],#spells[hidden]{display:none}
#lives img{width:20px}
#spells{position:absolute;left:6px;bottom:96px;z-index:5;display:flex;flex-direction:column;gap:9px}
html #app #spells button{width:44px;height:44px;padding:0;border-radius:50%;position:relative;font-size:10px}
#spells img{width:28px}
#spells b{position:absolute;right:-5px;bottom:-5px;background:#3a1466;border:1px solid #e6dcff;border-radius:9px;padding:0 5px}
.pet{position:absolute;z-index:2;width:22px;margin:-11px;pointer-events:none;transition:transform .8s,opacity .8s}
.pet.free{transform:translateY(-140px) scale(2);opacity:0}
#goal{position:absolute;right:8px;top:calc(62px + env(safe-area-inset-top));z-index:4;color:#fff;font:700 12px Fredoka,sans-serif;background:#3a1466;border:1px solid #e6dcff;border-radius:12px;padding:3px 9px}
#goal:empty{display:none}
#cat{position:absolute;right:8px;bottom:90px;width:54px;z-index:2;pointer-events:none;animation:bob 2.4s ease-in-out infinite}
#orbit::after{content:"";position:absolute;left:-62px;top:22px;width:120px;height:34px;border-radius:50%;background:radial-gradient(#d67bffaa,#7a2bd655 55%,#0000 72%);z-index:-1}
#saga .card::before,#nolife .box::before{content:"";width:96px;height:96px;margin:-8px auto 0;background:url(./game/witch.png) center/contain no-repeat}
#nolife{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#000b}
#nolife .box{display:flex;flex-direction:column;gap:12px;width:250px;padding:20px;text-align:center;color:#fff;border-radius:22px;border:2px solid #e6dcff;background:linear-gradient(#4a2286,#22104a)}
html #app #nolife button{padding:10px}`;
/* lives */
const lives=add('div',app,'','lives');
const showLives=()=>{regen();const m=Math.max(0,Math.ceil((D.t+WAIT-Date.now())/6e4));lives.innerHTML=img('heart')+D.n+(D.n<5?` · ${m} min`:'');lives.hidden=$('home').hidden&&!($('saga')&&!$('saga').hidden)};
setInterval(showLives,500);
const noLife=()=>{const o=add('div',app,`<div class="box"><p>No lives left. One returns every 20 minutes.</p><button data-fill>Refill all · 100 coins (${window.cgS.coins})</button><button data-x>Wait</button></div>`,'nolife');
o.onclick=e=>{if(e.target.closest('[data-fill]')){if(window.cgS.coins<100){e.target.textContent='Not enough coins';return}window.cgS.coins-=100;window.cgSave();D.n=5;save();o.remove()}else if(e.target.closest('[data-x]'))o.remove()}};
document.addEventListener('click',e=>{regen();if(D.n<1&&e.target.closest('#home [data-l],#saga .go,#restart')){e.stopPropagation();noLife()}},true);
/* rescue stages: every third stage */
const goal=add('div',root,'','goal');let pets=[],rescue=false;
const KINDS=['cat','fox','deer','bunny','penguin','monster'],models={};
const model=k=>models[k]||=window.cg3.load(`./game/pet_${k}.glbz`).then(r=>{const m=window.cg3.fit(r.scene,.46),_=m.clips=r.animations;m.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.roughness=.16;o.material.metalness=.2;if(o.material.emissive&&o.material.map){o.material.emissive.set('#fff');o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=.22}}});return m});
const P=JSON.parse(localStorage.getItem('cg-pets')||'{}');
/* animated copy of a rigged pet: its own bones and its own random moves */
const herd=new Set();
const living=src=>{const m=src.clone();m.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.bind(new o.skeleton.constructor(o.skeleton.bones.map(b=>m.getObjectByName(b.name)),o.skeleton.boneInverses),o.bindMatrix)}});
if(src.clips?.length)herd.add({m,mix:new window.cg3.Mixer(m),clips:src.clips,wait:0,a:null,age:0});return m};
let then=performance.now();const tick=now=>{requestAnimationFrame(tick);const d=Math.min((now-then)/1000,.05);then=now;
for(const h of herd){h.age+=d;if(!h.m.parent){if(h.age>5)herd.delete(h);continue}h.wait-=d;if(h.wait<=0){const c=h.clips[Math.random()*h.clips.length|0],a=h.mix.clipAction(c);a.reset().play();if(h.a&&h.a!==a)h.a.crossFadeTo(a,.2,false);h.a=a;h.wait=c.duration}h.mix.update(d)}};requestAnimationFrame(tick);
window.cgSaved=[];const clearSaved=()=>{window.cgSaved.forEach(m=>g.scene.remove(m));window.cgSaved=[]};
const fly=m=>{const i=window.cgSaved.push(m)-1,s=m.position.clone(),tx=2.62,ty=-2.2+(i%6)*.85,t0=performance.now();
const step=t=>{if(!window.cgSaved.includes(m))return;const k=Math.max(0,Math.min(1,(t-t0)/900));m.position.set(s.x+(tx-s.x)*k,s.y+(ty-s.y)*k*k+Math.sin(k*3.14)*1.2,1);m.rotation.y=k*12.566;m.scale.setScalar(.9+Math.sin(k*3.14)*.8);
if(k<1)requestAnimationFrame(step);else{m.position.y=ty+Math.abs(Math.sin(t/350+i))*.07;m.rotation.y=Math.sin(t/800+i)*.4;requestAnimationFrame(step)}};requestAnimationFrame(step)};
const setup=()=>{clearSaved();pets=[];rescue=g.level%3===0&&g.level%10!==0;
const c=[...g.grid.cells.values()].filter(x=>x.r>1).sort(()=>Math.random()-.5).slice(0,rescue?5:3),off=(g.level*5)%KINDS.length;
c.forEach((cell,i)=>{const kind=KINDS[(off+i)%KINDS.length],p={cell,kind,free:false,m:null};pets.push(p);model(kind).then(src=>{if(!pets.includes(p)||p.free)return;p.m=living(src);p.m.scale.multiplyScalar(.75);p.m.position.set(0,-.15,.25);cell.mesh.add(p.m)}).catch(()=>{})});track()};
const track=()=>{const live=new Set(g.grid.cells.values());for(const p of pets){if(p.free||live.has(p.cell))continue;p.free=true;P[p.kind]=(P[p.kind]||0)+1;localStorage.setItem('cg-pets',JSON.stringify(P));
g.juice.text('Saved!','big');model(p.kind).then(src=>{const m=living(src);m.position.set(p.cell.x,p.cell.y,1);g.scene.add(m);fly(m)})}
const t=pets.length?`${rescue?'Rescue':'Friends'} ${pets.filter(p=>p.free).length}/${pets.length}`:'';if(goal.textContent!==t)goal.textContent=t};
setInterval(track,120);
const saved=()=>rescue&&pets.length&&pets.every(p=>p.free);
const win=()=>{const stars=g.shots>12?3:g.shots>5?2:1,word=rescue?'Friends rescued ':'Level cleared ';g.grid.remove([...g.grid.cells.values()]);g.juice.confetti();g.hero?.cheer?.();g.level++;g.end(word+'★'.repeat(stars),'NEXT LEVEL')};
wrap(g,'newLevel',(old,...a)=>{old(...a);setup()});
wrap(g,'end',(old,t,l)=>{track();if(l==='RETRY'){if(saved())return win();regen();D.n=Math.max(0,D.n-1);save()}old(t,l)});
wrap(g,'onImpact',(old,b)=>{const lv=g.level;old(b);track();if(g.level===lv&&!g.over&&saved())win()});
/* spells */
const spells=add('div',app,'','spells'),NAMES={zap:'Lightning: clears the lowest row',spark:'Colour burst: clears your orb colour',glass:'Five extra shots'};
const draw=()=>{spells.innerHTML=Object.keys(NAMES).map(k=>`<button data-s="${k}" aria-label="${NAMES[k]}">${img(k)}<b>${D[k]||'+'}</b></button>`).join('')};
spells.onclick=e=>{const k=e.target.closest('button')?.dataset.s,h=g.shooter;if(!k||!g.running||g.over||h.projectile)return;
if(!D[k]){if(window.cgS.coins<60)return g.juice.text('Need 60 coins','big');window.cgS.coins-=60;window.cgSave();D[k]=1;save();return draw()}
const cells=[...g.grid.cells.values()];let hit=[];
if(k==='zap'){const low=Math.min(...cells.map(c=>c.y));hit=cells.filter(c=>c.y<low+.05)}
if(k==='spark')hit=cells.filter(c=>c.colorIndex===h.currentColor);
if(k==='glass'){g.shots+=5;g.hud()}else{if(!hit.length)return;hit.forEach(c=>g.burst(c));g.grid.remove(hit);g.grid.dropUnsupported(c=>g.burst(c,true));g.score+=hit.length*50;g.ui.setScore(g.score,g.best)}
D[k]--;save();draw();g.juice.flash('#c98bff');track();
if(!g.grid.cells.size||saved())win();else{h.keepValid(g.grid);g.next()}};
setInterval(()=>spells.hidden=!$('home').hidden,300);
/* collection page */
const friends=()=>{const claimed=P.claimed||0,total=KINDS.reduce((a,k)=>a+(P[k]||0),0),o=add('div',app,`<div class="box"><h2>Friends</h2>${KINDS.map(k=>`<p>${k.replace('blob_','')}: ${P[k]||0}</p>`).join('')}<button data-c ${total>claimed?'':'disabled'}>Claim ${(total-claimed)*10} coins</button><button data-x>Back</button></div>`,'nolife');
o.onclick=e=>{if(e.target.closest('[data-c]')){window.cgS.coins+=(total-claimed)*10;window.cgSave();P.claimed=total;localStorage.setItem('cg-pets',JSON.stringify(P));o.remove();friends()}else if(e.target.closest('[data-x]'))o.remove()}};
const tile=()=>{const n=$('home').querySelector('nav');if(n&&!n.querySelector('[data-friends]'))add('button',n,`<img src="./game/bunny.png" alt="">Friends`).dataset.friends=1};
new MutationObserver(tile).observe($('home'),{childList:true,subtree:true});tile();
document.addEventListener('click',e=>{if(e.target.closest('[data-friends]')){e.stopPropagation();friends()}},true);
draw();setup();showLives();
