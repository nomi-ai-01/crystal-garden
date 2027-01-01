/* all hero animations: a live 3D hero on the menu, and little moves during play */
const g=window.cg,home=document.getElementById('home');
const ALL=['Wave','StaffSpin','StaffRaise','Throw','StaffSlam','StaffSwing','Laugh','Salute','Dizzy','Dance','Jump','Bow','Clap','MagicStaff','Spin','Look','Think','Stretch','Surprise','Yes','No','Run','Walk','Cheer','Sad'];
const box=document.createElement('canvas');box.style.cssText='display:block;flex:none;width:100%;height:240px;margin:0 auto;cursor:pointer;touch-action:manipulation';
const R=new g.back.constructor({canvas:box,antialias:true,alpha:true}),scene=new g.scene.constructor(),cam=new g.camera.constructor(30,1.5,.1,50);
R.setPixelRatio(Math.min(devicePixelRatio,1.5));cam.position.set(0,1.15,5);cam.lookAt(0,1.05,0);
g.scene.traverse(o=>{if(o.isLight)scene.add(o.clone())});
let mix,acts={},cur,i=0,wait=0;
const play=name=>{const a=acts[name];if(!a)return;a.reset().play();if(cur&&cur!==a)cur.crossFadeTo(a,.25,false);cur=a;wait=a.getClip().duration+(name==='Idle'?1:0)};
const next=()=>play(ALL[i++%ALL.length]);box.onclick=next;
window.cg3.load('./game/mage.glbz').then(r=>{const m=window.cg3.fit(r.scene,2);m.traverse(o=>o.frustumCulled=false);scene.add(m);
mix=new window.cg3.Mixer(r.scene);for(const c of r.animations){const a=mix.clipAction(c);if(c.name!=='Idle'){a.setLoop(2200,1);a.clampWhenFinished=true}acts[c.name]=a}play('Wave')}).catch(()=>{});
const attach=()=>{if(box.parentNode!==home)home.prepend(box)};new MutationObserver(attach).observe(home,{childList:true});attach();
let last=performance.now();const frame=t=>{requestAnimationFrame(frame);const d=Math.min((t-last)/1000,.05);last=t;if(home.hidden||!mix)return;
const w=box.clientWidth,h=box.clientHeight;if(!w)return;if(box.width!==Math.floor(w*R.getPixelRatio())){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
wait-=d;if(wait<=0){if(cur===acts.Idle)next();else play('Idle')}mix.update(d);R.render(scene,cam)};requestAnimationFrame(frame);

/* during play */
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
let quiet=0,popped=0;const act=n=>{quiet=0;g.hero?.play?.(n)},pick=l=>l[Math.random()*l.length|0];
setInterval(()=>{if(!home.hidden||!g.running||g.over||g.shooter.projectile)return;if(++quiet>=7)act(pick(['StaffSpin','StaffSwing','Salute','Wave','Look','Think','Stretch','Yes','Jump','MagicStaff']))},1000);
wrap(g,'burst',(old,...a)=>{popped++;old(...a)});
wrap(g,'onImpact',(old,b)=>{popped=0;quiet=0;old(b);if(g.over)return;if(popped>=9)act(pick(['Dance','Spin','StaffSlam','StaffRaise']));else if(popped>=5)act(pick(['Jump','Clap','StaffSpin','Laugh']))});
wrap(g,'newLevel',(old,...a)=>{old(...a);act('Wave')});
wrap(g,'end',(old,t,l)=>{old(t,l);act(l==='RETRY'?pick(['Sad','Dizzy']):pick(['Dance','StaffRaise','Bow']))});

/* the staff does magic: lantern sparkles, and a burst on every shot */
const lamp=()=>{const b=g.scene.getObjectByName('staff');return b&&b.localToWorld(b.position.clone().set(-.015,.22,.03))};
setInterval(()=>{const p=home.hidden&&g.running&&window.cgFx&&lamp();if(p)window.cgFx.burst(p.x,p.y,'#ffe58a',1,20,1)},600);
let hero;setInterval(()=>{if(!g.hero||g.hero===hero)return;hero=g.hero;wrap(hero,'cast',(old,...a)=>{old(...a);quiet=0;setTimeout(()=>{const p=lamp(),f=window.cgFx;if(!p||!f)return;f.burst(p.x,p.y,'#8ff6ff',5,110,1);f.ring(p.x,p.y,'#ffe58a')},260)})},500);
/* one hero on the menu: hide the older small preview circle under it */
const solo=document.createElement('style');solo.textContent='#home>#view3d{display:none!important}';document.head.append(solo);
