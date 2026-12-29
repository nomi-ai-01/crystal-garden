const g=window.cg,$=id=>document.getElementById(id),app=$('app'),root=$('game-root');
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
const add=(tag,parent,html='',id='')=>{const d=document.createElement(tag);d.innerHTML=html;if(id)d.id=id;parent.append(d);return d};
const img=n=>`<img src="./game/${n}.png" alt="">`;
const D=Object.assign({n:5,t:Date.now(),zap:2,spark:2,glass:2},JSON.parse(localStorage.getItem('cg-life')||'{}'));
const save=()=>localStorage.setItem('cg-life',JSON.stringify(D));
const WAIT=12e5;
const regen=()=>{if(D.n>=5){D.t=Date.now();return}const k=Math.floor((Date.now()-D.t)/WAIT);if(k>0){D.n=Math.min(5,D.n+k);D.t+=k*WAIT;save()}};
const style=add('style',document.head);style.textContent=`
#lives{position:absolute;left:10px;top:calc(8px + env(safe-area-inset-top));z-index:54;display:flex;align-items:center;gap:4px;padding:3px 10px;border-radius:14px;background:#0008;border:1px solid #f7dc9a;color:#fff;font:700 13px Fredoka,sans-serif}
#lives[hidden],#spells[hidden]{display:none}
#lives img{width:20px}
#spells{position:absolute;left:6px;bottom:96px;z-index:5;display:flex;flex-direction:column;gap:9px}
html #app #spells button{width:44px;height:44px;padding:0;border-radius:50%;position:relative;font-size:10px}
#spells img{width:28px}
#spells b{position:absolute;right:-5px;bottom:-5px;background:#3a1466;border:1px solid #f7dc9a;border-radius:9px;padding:0 5px}
.pet{position:absolute;z-index:2;width:22px;margin:-11px;pointer-events:none;transition:transform .8s,opacity .8s}
.pet.free{transform:translateY(-140px) scale(2);opacity:0}
#goal{position:absolute;right:8px;top:calc(62px + env(safe-area-inset-top));z-index:4;color:#fff;font:700 12px Fredoka,sans-serif;background:#3a1466;border:1px solid #f7dc9a;border-radius:12px;padding:3px 9px}
#goal:empty{display:none}
#cat{position:absolute;right:8px;bottom:90px;width:54px;z-index:2;pointer-events:none;animation:bob 2.4s ease-in-out infinite}
#orbit::after{content:"";position:absolute;left:-62px;top:22px;width:120px;height:34px;border-radius:50%;background:radial-gradient(#d67bffaa,#7a2bd655 55%,#0000 72%);z-index:-1}
#saga .card::before,#nolife .box::before{content:"";width:96px;height:96px;margin:-8px auto 0;background:url(./game/witch.png) center/contain no-repeat}
#nolife{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#000b}
#nolife .box{display:flex;flex-direction:column;gap:12px;width:250px;padding:20px;text-align:center;color:#fff;border-radius:22px;border:2px solid #f7dc9a;background:linear-gradient(#4a2286,#22104a)}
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
const setup=()=>{pets.forEach(p=>p.el.remove());pets=[];rescue=g.level%3===0&&g.level%10!==0;
if(rescue){const c=[...g.grid.cells.values()].filter(x=>x.r>1).sort(()=>Math.random()-.5).slice(0,5);c.forEach((cell,i)=>{const e=document.createElement('img');e.className='pet';e.src=`./game/${['frog','owl','bunny'][i%3]}.png`;root.append(e);pets.push({cell,el:e,free:false})})}track()};
const track=()=>{const live=new Set(g.grid.cells.values());for(const p of pets){if(p.free)continue;if(!live.has(p.cell)){p.free=true;p.el.classList.add('free');setTimeout(()=>p.el.style.display='none',900);continue}
const v=g.camera.position.clone().set(p.cell.x,p.cell.y,.3).project(g.camera);p.el.style.left=(v.x+1)/2*root.clientWidth+'px';p.el.style.top=(1-v.y)/2*root.clientHeight+'px'}
goal.textContent=rescue?`Rescue ${pets.filter(p=>p.free).length}/${pets.length}`:''};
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
add('img',root,'','cat').src='./game/cat.png';
draw();setup();showLives();
