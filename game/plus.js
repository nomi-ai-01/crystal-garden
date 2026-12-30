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
const m=src.clone(false);m.material=src.material.clone();m.material.map=m.material.emissiveMap=null;m.material.color.set(color);m.material.emissive?.set(color);m.material.transparent=true;m.material.opacity=opacity;m.material.depthWrite=false;m.scale.setScalar(1.18);m.position.z=.06;cell.mesh.add(m);return m};
const setup=()=>{special.clear();combo=shots=0;const cells=[...g.grid.cells.values()].filter(c=>c.colorIndex<5&&c.r>1&&!c.mesh.children.some(o=>o.type==='Group')).sort(()=>Math.random()-.5);
if(g.level>=2)cells.splice(0,Math.min(3+(g.level>>3),8)).forEach(c=>special.set(c,{type:'ice',m:shell(c,'#bff1ff',.4)}));
if(g.level>=4){cells.splice(0,4).forEach(c=>special.set(c,{type:'lock',m:shell(c,'#8b8f9c',.7)}));const k=cells[0];if(k){special.set(k,{type:'key'});model('key',.34).then(m=>{m.position.set(0,-.14,.3);k.mesh.add(m)})}}};
const free=c=>{const s=special.get(c);s?.m&&c.mesh.remove(s.m);special.delete(c)};
let falling=false;wrap(g.grid,'dropUnsupported',(old,...a)=>{falling=true;try{return old(...a)}finally{falling=false}});
wrap(g.grid,'remove',(old,list)=>{const out=list.filter(c=>{const s=special.get(c);if(!s)return true;if(falling){if(s.type==='key')special.forEach((v,k)=>v.type==='lock'&&free(k));special.delete(c);return true}if(s.type==='key'){special.forEach((v,k)=>{if(v.type==='lock'){window.cgFx.burst(k.x,k.y,'#ffd86b',18,220,1);window.cgFx.ring(k.x,k.y,'#ffd86b');free(k)}});say('Unlocked!');special.delete(c);return true}
if(s.type==='ice'){shatter(c);return true}return false});
if(!falling)for(const c of[...out])for(const[r,col]of g.grid.neighbors(c.r,c.c)){const n=g.grid.get(r,col);if(n&&!out.includes(n)&&special.get(n)?.type==='ice'){shatter(n);g.burst(n);out.push(n)}}
old(out)});
const shatter=c=>{free(c);const f=window.cgFx;f.burst(c.x,c.y,'#e8fbff',16,260,1);f.burst(c.x,c.y,'#7fdcff',10,160);f.ring(c.x,c.y,'#bff1ff')};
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

/* tall board: rows above scroll down as the bottom is cleared */
const ot=window.cgOt,G=g.grid,place=top=>{ot.boardTop=top;for(const c of G.cells.values()){c.setPosition(c.x,G.yFor(c.r));c.mesh.visible=c.y<6.6}};
const target=()=>{let r=0;for(const c of G.cells.values())r=Math.max(r,c.r);return Math.max(5.2,.8+r*ot.spacing*.866)};
const more=()=>{g.shots=Math.max(g.shots,90);g.hud()};
wrap(g,'newLevel',(old,...a)=>{old(...a);place(target());more()});place(target());more();
let prev=performance.now();const scroll=t=>{requestAnimationFrame(scroll);const d=Math.min((t-prev)/1000,.1);prev=t;if(g.shooter.projectile)return;const to=target(),now=ot.boardTop;if(Math.abs(to-now)>.005)place(now+(to-now)*Math.min(1,d*5));else for(const c of G.cells.values())c.mesh.visible=c.y<6.6};requestAnimationFrame(scroll);

/* painted backdrop: 10 scene styles, seeded by stage so no two stages match */
const THEMES=[['#2a1466','#b85fd0','#ffd2a1','crystal'],['#0b3b6e','#35b6c4','#d9fff2','coral'],['#3a1152','#e0607e','#ffe08a','mushroom'],['#132a5c','#6fa8e8','#f4fbff','peaks'],['#173b2c','#5fbf7a','#f6ffb0','pines'],['#4a1d0f','#f0933c','#fff0a8','gold'],['#0d0b33','#5b46b8','#c9f0ff','islands'],['#5b1f6f','#ff9ec4','#fff5d6','candy'],['#10243f','#2f7f8f','#ffcf6b','lanterns'],['#220a3c','#7b2f9e','#9dffcf','spires']];
const art={};
const paint=L=>{if(art[L])return art[L];let s=L*9301+49297;const R=()=>(s=(s*9301+49297)%233280)/233280;
const[top,mid,glow,kind]=THEMES[(L-1)%10],c=document.createElement('canvas'),W=c.width=720,H=c.height=1520,x=c.getContext('2d');
x.filter=`hue-rotate(${((L-1)/10|0)*47}deg)`;
const fill=(style,draw)=>{x.fillStyle=style;x.beginPath();draw();x.fill()},dot=(u,v,r)=>x.arc(u,v,r,0,7);
const radial=(u,v,r,a,b)=>{const g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,a);g.addColorStop(1,b);fill(g,()=>dot(u,v,r))};
const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,top);sky.addColorStop(.55,mid);sky.addColorStop(1,top);x.fillStyle=sky;x.fillRect(0,0,W,H);
const sx=120+R()*480,sy=330+R()*260;radial(sx,sy,420,glow+'cc',glow+'00');radial(sx,sy,75+R()*50,'#ffffff',glow+'00');
for(let i=0;i<9;i++){const a=R()*6.28;fill('#ffffff0d',()=>{x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*1300,sy+Math.sin(a)*1300);x.lineTo(sx+Math.cos(a+.13)*1300,sy+Math.sin(a+.13)*1300)})}
for(let i=0;i<110;i++)fill('#ffffff'+(R()<.5?'55':'99'),()=>dot(R()*W,R()*H*.6,R()*2.4+.5));
for(let layer=0;layer<3;layer++){const base=760+layer*190,col=[mid+'99',top+'bb',top][layer],n=4+(R()*4|0);
for(let i=0;i<n;i++){const u=(i+R())*W/n,h=(130+R()*260)*(1-layer*.18),w=45+R()*75;
if(kind==='crystal'||kind==='spires'){const t=kind==='spires'?.25:.6;for(const[o,k]of[[0,1],[-w*.8,.6],[w*.8,.7]])fill(col,()=>{x.moveTo(u+o-w*t,base+90);x.lineTo(u+o-w*t*.7,base-h*k*.7);x.lineTo(u+o,base-h*k);x.lineTo(u+o+w*t*.7,base-h*k*.7);x.lineTo(u+o+w*t,base+90)});fill(glow+'44',()=>{x.moveTo(u,base-h);x.lineTo(u+w*t*.7,base-h*.7);x.lineTo(u,base)})}
else if(kind==='mushroom'){fill(col,()=>x.rect(u-w*.18,base-h*.7,w*.36,h));fill(col,()=>x.ellipse(u,base-h*.7,w*1.2,w*.75,0,3.14,6.28));for(let k=0;k<4;k++)fill(glow+'66',()=>dot(u+(R()-.5)*w*1.4,base-h*.7-R()*w*.45,4+R()*7))}
else if(kind==='peaks'){fill(col,()=>{x.moveTo(u-w*2.4,base+90);x.lineTo(u,base-h);x.lineTo(u+w*2.4,base+90)});fill(glow+'99',()=>{x.moveTo(u-w*.6,base-h*.74);x.lineTo(u,base-h);x.lineTo(u+w*.6,base-h*.74);x.lineTo(u,base-h*.8)})}
else if(kind==='pines'){for(let k=0;k<4;k++)fill(col,()=>{const y=base-h+k*h*.22,a=w*(.45+k*.22);x.moveTo(u,y);x.lineTo(u+a,y+h*.38);x.lineTo(u-a,y+h*.38)})}
else if(kind==='coral'){x.strokeStyle=col;x.lineCap='round';const branch=(a,b,an,len,d)=>{const e=a+Math.cos(an)*len,f=b+Math.sin(an)*len;x.lineWidth=d*7;x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke();if(d>1){branch(e,f,an-.4-R()*.3,len*.75,d-1);branch(e,f,an+.4+R()*.3,len*.75,d-1)}};branch(u,base+80,-1.57,h*.4,4);for(let k=0;k<3;k++){x.strokeStyle='#ffffff55';x.lineWidth=2;x.beginPath();dot(u+R()*90,base-h-R()*200,5+R()*14);x.stroke()}}
else if(kind==='gold'||kind==='candy'){fill(col,()=>x.ellipse(u,base+90,w*2.6,h*.7,0,3.14,6.28));for(let k=0;k<14;k++)fill(kind==='gold'?'#ffd76699':['#ff8fb899','#8fe3ff99','#fff09a99'][k%3],()=>dot(u+(R()-.5)*w*3,base+80-R()*h*.5,6+R()*9))}
else if(kind==='islands'){const y=base-h;fill(col,()=>{x.moveTo(u-w*1.2,y);x.lineTo(u+w*1.2,y);x.lineTo(u+w*.2,y+w*1.5);x.lineTo(u-w*.4,y+w)});fill(glow+'55',()=>x.ellipse(u,y,w*1.2,w*.25,0,0,7));fill(glow+'33',()=>x.rect(u-5,y+w,10,h*.7))}
else{x.fillStyle=col;x.fillRect(u-4,0,3,base-h-200);radial(u,base-h-170,w*1.4,'#ffcf6baa','#ffcf6b00');fill('#ffb347',()=>x.ellipse(u,base-h-170,w*.4,w*.55,0,0,7));fill(col,()=>x.ellipse(u,base+80,w*2,h*.6,0,3.14,6.28))}}}
for(let i=0;i<26;i++)radial(R()*W,R()*H,8+R()*34,glow+'55',glow+'00');
return art[L]=c.toDataURL('image/jpeg',.86)};
const backdrop=()=>{app.style.setProperty('background',`url(${paint(g.level)}) center/cover`,'important');g.back.domElement.style.filter='saturate(.9)'};
wrap(g,'newLevel',(old,...a)=>{old(...a);backdrop()});backdrop();
