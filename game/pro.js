/* pro pack: sounds, score popups, praise words, shake, magic meter, win bonus, low-shot warning */
const g=window.cg,root=document.getElementById('game-root'),S=()=>window.cgS||{};
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
const css=document.createElement('style');css.textContent=`
.pop-txt{position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,-50%);font:700 17px Fredoka,sans-serif;color:#fff;text-shadow:0 2px 0 #5a1d8c,0 0 10px #c98bff;animation:rise .8s ease-out forwards;white-space:nowrap}
.pop-txt.big{font-size:40px;color:#ffe58a;animation-duration:1.2s}
@keyframes rise{0%{opacity:0;scale:.4}25%{opacity:1;scale:1.25}100%{opacity:0;translate:0 -50px;scale:1}}
#magic{position:absolute;left:10px;top:calc(64px + env(safe-area-inset-top));z-index:4;width:96px;height:14px;border-radius:9px;background:#2a1050cc;border:2px solid #ffd87a;overflow:hidden;pointer-events:none}
#magic i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7ae0ff,#c46bff,#ff7ae0);transition:width .3s}
#danger{position:absolute;inset:0;z-index:3;pointer-events:none;box-shadow:inset 0 0 60px #ff2050;opacity:0}
#danger.on{animation:warn 1s infinite alternate}@keyframes warn{to{opacity:.8}}`;
document.head.append(css);
const el=(id,html='')=>{const d=document.createElement('div');d.id=id;d.innerHTML=html;root.append(d);return d};
const bar=el('magic','<i></i>').firstChild,danger=el('danger');

let ac;addEventListener('pointerdown',()=>{ac||=new (window.AudioContext||window.webkitAudioContext)();ac.resume()});
const tone=(f,dur=.12,wait=0,type='sine')=>{if(!ac||!S().sfx)return;const t=ac.currentTime+wait,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+dur);v.gain.setValueAtTime(.12*S().sfx,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+dur)};

const text=(msg,x,y,big)=>{const d=document.createElement('div');d.className='pop-txt'+(big?' big':'');d.textContent=msg;d.style.left=x;d.style.top=y;root.append(d);setTimeout(()=>d.remove(),1300)};
const screen=(a,b)=>{const v=g.camera.position.clone().set(a,b,0).project(g.camera);return[(v.x+1)*50+'%',(1-v.y)*50+'%']};
const shake=p=>{root.animate([{translate:'0 0'},{translate:`${p}px ${-p}px`},{translate:`${-p}px ${p/2}px`},{translate:'0 0'}],{duration:260});S().vib&&navigator.vibrate?.(p*5)};

let n=0,drops=0,magic=0,ready=false;
wrap(g,'burst',(old,b,drop)=>{old(b,drop);n++;if(drop)drops++;if(n>24)return;
const i=n;tone(380+i*45,.1,i*.045);setTimeout(()=>text(drop?'+100':'+50',...screen(b.x,b.y)),i*35)});
wrap(g,'onImpact',(old,b)=>{n=drops=0;const level=g.level;old(b);if(!n)return;
if(n>=5){const word=n>=14?'MAGICAL!':n>=9?'AMAZING!':'SWEET!';text(word,'50%','48%',true);shake(n>=9?9:5)}
if(drops>=3)tone(180,.35,.1,'triangle');
if(level===g.level){magic=Math.min(20,magic+n);if(magic>=20)ready=true;bar.style.width=magic*5+'%'}});
wrap(g,'newLevel',(old,...a)=>{old(...a);magic=0;ready=false;bar.style.width='0';text('LEVEL '+g.level,'50%','42%',true)});
wrap(g,'end',(old,t,l)=>{if(l==='NEXT LEVEL'){const bonus=Math.max(0,Math.min(g.shots,30));[523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.13,'triangle'));
if(bonus){window.cgS.coins+=bonus;window.cgSave();text(`Bonus +${bonus} coins`,'50%','36%',true)}}old(t,l)});
setInterval(()=>{danger.classList.toggle('on',g.running&&!g.over&&g.shots>0&&g.shots<=5);
if(ready&&g.running&&!g.over&&!g.shooter.projectile){ready=false;magic=0;bar.style.width='0';g.shooter.load(5);text('MAGIC BALL!','50%','60%',true);tone(880,.4)}},250);

/* real 3D: crystal shards on every pop, 3D friends rain on level win */
const flying=[];
wrap(g,'burst',(old,b,drop)=>{old(b,drop);if(drop||flying.length>90)return;
let src;b.mesh.traverse(o=>{if(!src&&o.isMesh)src=o});if(!src)return;
for(let i=0;i<5;i++){const m=src.clone(false);m.position.set(b.x,b.y,.6);const a=Math.random()*6.28,s=1.5+Math.random()*2.5;
m.scale.copy(src.getWorldScale(m.scale.clone())).multiply({x:.16,y:.38,z:.16});g.scene.add(m);
flying.push({m,vx:Math.cos(a)*s,vy:Math.sin(a)*s+1,spin:6+Math.random()*8,life:.8,size:m.scale.clone()})}});
const rain=()=>{['cat','fox','frog','husky','deer','cat','fox','frog'].forEach((k,i)=>window.cg3.load(`./game/pet_${k}.glbz`).then(r=>{
const m=window.cg3.fit(r.scene.clone(),.55);m.position.set(-2.4+i*.68,6+Math.random()*2,1.4);g.scene.add(m);
flying.push({m,vx:0,vy:-1,spin:4,life:2.6,size:m.scale.clone(),pet:true})}).catch(()=>{}))};
wrap(g,'end',(old,t,l)=>{if(l==='NEXT LEVEL')rain();old(t,l)});
let before=performance.now();const fly=now=>{requestAnimationFrame(fly);const d=Math.min((now-before)/1000,.05);before=now;
for(let i=flying.length;i--;){const f=flying[i];f.life-=d;if(f.life<=0){g.scene.remove(f.m);flying.splice(i,1);continue}
f.vy-=(f.pet?3:9)*d;f.m.position.x+=f.vx*d;f.m.position.y+=f.vy*d;f.m.rotation.y+=f.spin*d;if(!f.pet){f.m.rotation.z+=f.spin*d;f.m.scale.copy(f.size).multiplyScalar(Math.min(1,f.life*2))}}};
requestAnimationFrame(fly);
