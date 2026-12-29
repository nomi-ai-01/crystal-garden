/* combo fireball, 3D treasure chests, ice/lock orbs, colour-changing orbs, daily + wheel, worlds. 3D models: KayKit (CC0) */
const g=window.cg,$=id=>document.getElementById(id),app=$('app');
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
const coins=n=>{window.cgS.coins+=n;window.cgSave()},say=t=>g.juice.text(t,'big');
const models={},model=(n,s)=>(models[n+s]||=window.cg3.load(`./game/${n}.glbz`).then(r=>window.cg3.fit(r.scene,s))).then(m=>m.clone());
const D=Object.assign({day:'',pops:0,done:0,spin:''},JSON.parse(localStorage.getItem('cg-daily')||'{}')),save=()=>localStorage.setItem('cg-daily',JSON.stringify(D));
const today=()=>new Date().toDateString(),roll=()=>{if(D.day!==today()){D.day=today();D.pops=D.done=0;save()}};
/* chests catch falling orbs */
const chests=[];for(const x of[-2.55,2.55])model('chest_gold',.75).then(m=>{m.position.set(x,-3.1,-.3);g.scene.add(m);chests.push(m)});
const bounce=m=>{const t0=performance.now(),s=m.scale.x/(m.userData.k||1);const f=t=>{const k=Math.min(1,(t-t0)/300);m.userData.k=1+Math.sin(k*3.14)*.35;m.scale.setScalar(s*m.userData.k);k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)};
wrap(g,'burst',(old,b,drop)=>{old(b,drop);roll();D.pops++;if(D.pops>=60&&!D.done){D.done=1;coins(100);say('Daily done +100')}save();
if(drop){g.score+=100;g.ui.setScore(g.score,g.best);const c=chests[b.x<0?0:1]||chests[0];c&&bounce(c)}});
/* ice and locks */
const special=new Map;let shots=0,combo=0;
const shell=(cell,color,opacity)=>{const src=cell.mesh.children[0]?.isMesh?cell.mesh.children[0]:cell.mesh.children[0]?.children[0];if(!src?.material)return;
const m=src.clone(false);m.material=src.material.clone();m.material.color.set(color);m.material.emissive?.set(color);m.material.transparent=true;m.material.opacity=opacity;m.material.depthWrite=false;m.scale.setScalar(1.18);m.position.z=.06;cell.mesh.add(m);return m};
const setup=()=>{special.clear();combo=shots=0;const cells=[...g.grid.cells.values()].filter(c=>c.colorIndex<5&&c.r>1&&!c.mesh.children.some(o=>o.type==='Group')).sort(()=>Math.random()-.5);
if(g.level>=2)cells.splice(0,Math.min(3+(g.level>>3),8)).forEach(c=>special.set(c,{type:'ice',m:shell(c,'#bff1ff',.55)}));
if(g.level>=4){cells.splice(0,4).forEach(c=>special.set(c,{type:'lock',m:shell(c,'#8b8f9c',.7)}));const k=cells[0];if(k){special.set(k,{type:'key'});model('key',.34).then(m=>{m.position.set(0,-.14,.3);k.mesh.add(m)})}}};
const free=c=>{const s=special.get(c);s?.m&&c.mesh.remove(s.m);special.delete(c)};
let falling=false;wrap(g.grid,'dropUnsupported',(old,...a)=>{falling=true;try{return old(...a)}finally{falling=false}});
wrap(g.grid,'remove',(old,list)=>{const out=list.filter(c=>{const s=special.get(c);if(!s)return true;if(falling){if(s.type==='key')special.forEach((v,k)=>v.type==='lock'&&free(k));special.delete(c);return true}if(s.type==='key'){special.forEach((v,k)=>v.type==='lock'&&free(k));say('Unlocked!');special.delete(c);return true}
if(s.type==='ice'){free(c);return false}return false});old(out)});
wrap(g,'newLevel',(old,...a)=>{old(...a);setup();world()});
/* combo fireball + colour-changing orbs */
wrap(g,'onImpact',(old,b)=>{const n=g.grid.cells.size;old(b);combo=g.grid.cells.size<n?combo+1:0;if(combo>1&&combo<4)say('Combo x'+combo);
if(combo>=4&&!g.over&&g.grid.cells.size){combo=0;g.shooter.load(5);say('Fireball!')}
if(++shots%6===0&&g.level>=3&&!g.over){const pool=[...g.grid.cells.values()].filter(c=>c.colorIndex<5&&!special.has(c)&&c.mesh.children.length===1).sort(()=>Math.random()-.5).slice(0,4);
for(const c of pool){const{r,c:col,colorIndex}=c;c.dispose();g.grid.add(r,col,(colorIndex+1)%Math.min(2+g.level,5))}g.shooter.keepValid(g.grid)}});
/* a new 3D world every 10 stages */
const WORLDS=[['tree','pine','mill','tree'],['pumpkin','crypt','tree_dead_large','grave'],['castle','tower','pillar','torch'],['solar','lander','drill','rock']];let scenery=[],wid=0;
const world=()=>{const id=++wid;scenery.forEach(m=>g.scene.remove(m));scenery=[];WORLDS[Math.floor((g.level-1)/10)%4].forEach((n,i)=>model(n,i<2?1.3:.8).then(m=>{if(id!==wid)return;m.position.set(i%2?3:-3,i<2?-2.4:-1.2,-2.2);g.scene.add(m);scenery.push(m)}).catch(()=>{}))};
/* daily + lucky wheel */
const PRIZE=[20,50,10,100,30,200];
const open=()=>{roll();const o=document.createElement('div');o.id='nolife';
o.innerHTML=`<div class="box"><h2>Daily</h2><p>Pop 60 orbs: ${Math.min(D.pops,60)}/60 ${D.done?'✔':''}</p><div style="position:relative;margin:auto;width:180px"><b style="position:absolute;left:82px;top:-12px;z-index:1;font-size:22px">▼</b><div data-w style="width:180px;height:180px;border-radius:50%;border:6px solid #ffe08a;box-shadow:0 8px 0 #8a5a10,0 14px 18px #000a,inset 0 0 18px #0008;transition:transform 3s cubic-bezier(.15,.8,.2,1);background:radial-gradient(circle at 35% 25%,#fff9,#0000 45%),conic-gradient(#ff4670 0 60deg,#4d9bff 0 120deg,#ffc53d 0 180deg,#3df08a 0 240deg,#c46bff 0 300deg,#ff7ae0 0)">${PRIZE.map((p,i)=>`<i style="position:absolute;left:74px;top:80px;width:32px;font-style:normal;transform:rotate(${i*60+30}deg) translateY(-62px)">${p}</i>`).join('')}</div></div><button data-spin ${D.spin===today()?'disabled':''}>Spin</button><button data-x>Back</button></div>`;
o.onclick=e=>{if(e.target.closest('[data-x]'))o.remove();else if(e.target.closest('[data-spin]')&&D.spin!==today()){const i=Math.random()*6|0;D.spin=today();save();coins(PRIZE[i]);e.target.disabled=true;o.querySelector('[data-w]').style.transform=`rotate(${1800-i*60-30}deg)`;setTimeout(()=>e.target.textContent=`You won ${PRIZE[i]} coins`,3100)}};app.append(o)};
const tile=()=>{const n=$('home').querySelector('nav');if(n&&!n.querySelector('[data-daily]')){const b=document.createElement('button');b.dataset.daily=1;b.innerHTML='<img src="./game/coin.png" alt="">Daily';n.append(b)}};
new MutationObserver(tile).observe($('home'),{childList:true,subtree:true});tile();
document.addEventListener('click',e=>{if(e.target.closest('[data-daily]')){e.stopPropagation();open()}},true);
setup();world();

/* coloured 3D boxes for rescued friends */
['#ff8fa3','#7cc0ff','#ffe07a','#86e0a4','#c3a0f5'].forEach((color,i)=>window.cg3.load('./game/crate.glbz').then(r=>{const m=window.cg3.fit(r.scene,.55);m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.map=null;o.material.color.set(color);o.material.roughness=.25}});m.position.set((i-2)*.74,-5.95,.6);m.rotation.y=.35;g.scene.add(m)}));
/* tall board: rows above scroll down as the bottom is cleared */
const ot=window.cgOt,G=g.grid,place=top=>{ot.boardTop=top;for(const c of G.cells.values()){c.setPosition(c.x,G.yFor(c.r));c.mesh.visible=c.y<6.6}};
const target=()=>{let r=0;for(const c of G.cells.values())r=Math.max(r,c.r);return Math.max(5.2,.3+r*ot.spacing*.866)};
const more=()=>{g.shots=Math.max(g.shots,60);g.hud()};
wrap(g,'newLevel',(old,...a)=>{old(...a);place(target());more()});place(target());more();
let prev=performance.now();const scroll=t=>{requestAnimationFrame(scroll);const d=Math.min((t-prev)/1000,.1);prev=t;if(g.shooter.projectile)return;const to=target(),now=ot.boardTop;if(Math.abs(to-now)>.005)place(now+(to-now)*Math.min(1,d*5));else for(const c of G.cells.values())c.mesh.visible=c.y<6.6};requestAnimationFrame(scroll);
