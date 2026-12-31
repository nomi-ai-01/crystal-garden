const g=window.cg,A='./game/',$=id=>document.getElementById(id);
const K='cg-plus',S=Object.assign({music:.4,sfx:.8,vib:1,aim:1,hd:1,coins:100,wins:0,pops:0,stars:{},inv:{},day:''},JSON.parse(localStorage.getItem(K)||'{}')),save=()=>localStorage.setItem(K,JSON.stringify(S));
window.cgS=S;window.cgSave=save;
const snd={};for(const n of['pop','shoot','boom','click','win','lose'])snd[n]=new Audio(A+n+'.mp3');
let last=0;const play=n=>{if(!S.sfx)return;const a=snd[n].cloneNode();a.volume=S.sfx;a.play().catch(()=>{})},buzz=ms=>S.vib&&navigator.vibrate?.(ms);
const music=new Audio(A+'music.mp3');music.loop=true;music.preload='none';
const mus=$('music'),btn=mus.cloneNode();mus.replaceWith(btn);
const sync=()=>{music.volume=S.music;btn.textContent=S.music?'♪ ON':'♪ OFF';S.music?music.play().catch(()=>{}):music.pause()};
btn.onclick=()=>{S.music=S.music?0:.4;save();sync()};addEventListener('pointerdown',sync,{once:true});
document.addEventListener('visibilitychange',()=>document.hidden?music.pause():sync());
addEventListener('click',e=>e.target.closest('button')&&play('click'));
g.beep=()=>{};
const arena=()=>{const sky=[['#ff9ecb','#6a3bb5','#1b0d45'],['#7fe6e0','#1c6ea8','#061b3d'],['#ffc073','#b8456a','#2b0c38'],['#9fb4ff','#3b3fb0','#0b0830']][Math.floor((g.level-1)/10)%4];$('app').style.setProperty('background',`linear-gradient(${sky[2]},${sky[1]} 45%,${sky[0]} 75%,${sky[1]})`,'important');g.back.domElement.style.filter='none';window.cgSky?.(Math.floor((g.level-1)/10)%4);g.dirty=true};
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
wrap(g,'newLevel',old=>{old();for(const k of[5,6])g.power[k]+=S.inv[k]||0;g.smarts+=S.inv.s||0;g.shots+=S.inv.m||0;S.inv={};save();g.powers();g.hud();arena()});
wrap(g.shooter,'shoot',(old,...a)=>{const r=old(...a);if(r){play('shoot');buzz(10)}return r});
wrap(g,'burst',(old,...a)=>{old(...a);S.pops++;if(performance.now()-last>60){last=performance.now();play('pop')}});
wrap(g,'onImpact',(old,b)=>{if(b.colorIndex===5){play('boom');buzz(80)}old(b)});
wrap(g,'end',(old,t,l)=>{if(l==='NEXT LEVEL'){const n=(t.match(/★/g)||[]).length,v=g.level-1;S.wins++;S.coins+=30+n*10;S.stars[v]=Math.max(n,S.stars[v]||0);play('win')}else play('lose');save();old(t,l)});
const page=document.createElement('div');page.id='page';page.hidden=true;$('app').append(page);
const img=n=>`<img src="${A}${n}.png" alt="">`,shop=[[5,'bomb','Bomb',60],[6,'rainbow','Rainbow ball',80],['s','target','Smart shot',50],['m','gift','+5 shots',40]];
const pages={
Shop:()=>`<p>${img('coin')} ${S.coins} coins. Items are added when your next stage starts.</p>`+shop.map(([k,i,n,c])=>`<button data-buy="${k}" ${S.coins<c?'disabled':''}>${img(i)}${n} (${S.inv[k]||0}) · ${c}</button>`).join(''),
Gift:()=>{const d=new Date().toDateString();return`${img('gift')}<button data-gift ${S.day===d?'disabled':''}>${S.day===d?'Come back tomorrow':'Claim 100 coins'}</button>`},
Trophies:()=>{const st=Object.values(S.stars).reduce((a,b)=>a+b,0);return[['First win',S.wins,1],['10 stages',S.wins,10],['50 stages',S.wins,50],['500 balls popped',S.pops,500],['30 stars',st,30]].map(([n,v,m])=>`<p>${v>=m?img('trophy'):'🔒'} ${n} (${Math.min(v,m)}/${m})</p>`).join('')},
Settings:()=>`<label>Music <input type="range" data-set="music" min="0" max="1" step=".1" value="${S.music}"></label><label>Sounds <input type="range" data-set="sfx" min="0" max="1" step=".1" value="${S.sfx}"></label><label>Aim guide <input type="checkbox" data-set="aim" ${S.aim?'checked':''}></label><label>HD graphics <input type="checkbox" data-set="hd" ${S.hd?'checked':''}></label><label>Vibration <input type="checkbox" data-set="vib" ${S.vib?'checked':''}></label><button data-full>Full screen</button><button data-help>How to play</button><button data-share>Share game</button><button data-reset>Reset all progress</button>`,
'How to play':()=>'<p>Drag to aim, release to shoot. Match 3 of one colour. A green ring means your shot will match.</p><p>Tap the shooter to swap balls. A boss appears every 10th stage.</p>',
Credits:()=>'<p>3D icons: Microsoft Fluent Emoji (MIT).</p><p>Sounds and music: CC0 packs from npm (game-sound-effects, Net Forge).</p><p>Arenas: Poly Haven (CC0) via aframe-enviropacks.</p>'};
let cur,sure;const show=n=>{cur=n;page.hidden=false;page.innerHTML=`<h2>${n}</h2>${pages[n]()}<button data-back>Back</button>`};
page.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
if('back' in d)return page.hidden=true;
if('full' in d)return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();if('help' in d)return show('How to play');if('share' in d)return navigator.share?navigator.share({title:'Crystal Garden',url:location.href}).catch(()=>{}):navigator.clipboard?.writeText(location.href);
if(d.buy){const c=shop.find(x=>x[0]==d.buy)[3];if(S.coins<c)return;S.coins-=c;S.inv[d.buy]=(S.inv[d.buy]||0)+(d.buy==='m'?5:1)}
if('gift' in d){S.coins+=100;S.day=new Date().toDateString()}
if('reset' in d){if(!sure){sure=1;e.target.textContent='Tap again to erase everything';return}localStorage.clear();return location.reload()}
save();show(cur)};
page.oninput=e=>{const k=e.target.dataset.set;S[k]=e.target.type==='checkbox'?+e.target.checked:+e.target.value;save();sync();gfx()};
function gfx(){const p=Math.min(devicePixelRatio,S.hd?3:1.25);if(g.renderer.getPixelRatio()!==p){g.renderer.setPixelRatio(p);g.back.setPixelRatio(p);dispatchEvent(new Event('resize'));g.dirty=true}}
const tr=g.shooter.trajectory;wrap(tr,'flow',(old,t)=>{old(t);if(!S.aim)tr.line.count=0});gfx();
const home=$('home'),nav=()=>{if(home.querySelector('nav'))return;const n=document.createElement('nav');n.innerHTML=[['Shop','cart'],['Gift','gift'],['Trophies','trophy'],['Settings','gear'],['How to play','book'],['Map','gem']].map(([p,i])=>`<button data-page="${p}">${img(i)}${p}</button>`).join('');const h=home.querySelector('[data-h]');[...home.querySelectorAll('[data-h]')].forEach(b=>{b.classList.toggle('on',b.textContent.startsWith('✓'))});n.onclick=e=>{const b=e.target.closest('button');if(b){e.stopPropagation();const p=b.dataset.page;p==='Map'?home.classList.add('maponly'):show(p)}};home.classList.remove('maponly');home.querySelector('p')?.after(n);const back=document.createElement('button');back.id='mapback';back.textContent='← Back';back.onclick=e=>{e.stopPropagation();home.classList.remove('maponly')};const cr=document.createElement('button');cr.id='credit';cr.textContent='Credits';cr.onclick=e=>{e.stopPropagation();show('Credits')};home.prepend(back);home.append(cr)};
new MutationObserver(nav).observe(home,{childList:true});nav();arena();sync();

// shot effects: one light 2D layer over the 3D scene
{const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';$('game-root').append(c);
const x=c.getContext('2d'),P=[],col=['#ff4670','#4d9bff','#ffc53d','#3df08a','#c46bff','#ffffff','#ff7ae0'];let on=0,t0=0;
const pt=(a,b)=>{const v=g.camera.position.clone().set(a,b,0).project(g.camera);return[(v.x+1)/2*c.clientWidth,(1-v.y)/2*c.clientHeight]};
const fx=(a,b,color,n,speed,ring)=>{const[u,v]=pt(a,b);for(let i=0;i<n&&P.length<220;i++){const r=Math.random()*7,s=speed*(.3+Math.random());P.push({u,v,du:Math.cos(r)*s,dv:Math.sin(r)*s,l:1,color})}if(ring)P.push({u,v,ring,l:1,color});if(!on){on=1;t0=performance.now();requestAnimationFrame(draw)}};
function draw(t){const d=Math.max(0,Math.min((t-t0)/1000,.05));t0=t;if(c.width!==c.clientWidth||c.height!==c.clientHeight){c.width=c.clientWidth;c.height=c.clientHeight}x.clearRect(0,0,c.width,c.height);x.globalCompositeOperation='lighter';
for(let i=P.length;i--;){const p=P[i];p.l-=d*2.2;if(p.l<=0){P.splice(i,1);continue}x.globalAlpha=p.l;x.beginPath();if(p.ring){x.strokeStyle=p.color;x.lineWidth=5*p.l;x.arc(p.u,p.v,p.ring*(1-p.l)+8,0,7);x.stroke()}else{p.u+=p.du*d;p.v+=p.dv*d;p.dv+=300*d;x.fillStyle=p.color;x.arc(p.u,p.v,4*p.l,0,7);x.fill()}}
P.length?requestAnimationFrame(draw):(on=0,x.clearRect(0,0,c.width,c.height))}
wrap(g.shooter,'shoot',(old,...a)=>{const color=col[g.shooter.currentColor],r=old(...a);if(r)fx(g.shooter.origin.x,g.shooter.origin.y,color,14,160,36);return r});
wrap(g,'onImpact',(old,b)=>{const k=b.colorIndex;fx(b.x,b.y,col[k],k===5?60:16,k===5?340:180,k===5?150:48);old(b)});
wrap(g,'burst',(old,b,...a)=>{fx(b.x,b.y,col[b.colorIndex],6,200,a[0]?0:30);old(b,...a)});}

navigator.serviceWorker?.register('./sw.js').catch(()=>{});

{const o=window.cg.newLevel.bind(window.cg),g=window.cg,add=()=>{g.shots+=15;g.hud()};g.newLevel=(...a)=>{o(...a);add()};add()}
