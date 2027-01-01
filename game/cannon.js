/* the candy cannon: fixed stand, barrel that follows the aim and kicks back on each shot */
const g=window.cg,C=window.cg3,sh=g.shooter,can=sh.cannon,o=sh.origin;
const load=(n,size)=>C.load(`./game/candy_${n}.glbz`).then(r=>C.fit(r.scene.clone(),size));
Promise.all([load('tube',.95),load('stand',.62)]).then(([tube,stand])=>{
const old=[...can.children];tube.position.set(0,.29,0);can.add(tube);old.forEach(m=>m.visible=false);
stand.position.set(o.x,o.y-.33,-.75);g.scene.add(stand);
sh.decor?.forEach(d=>d.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.visible=false}));
let kick=0,last=performance.now();const old2=g.onImpact;
const cast=()=>kick=1;let hero;setInterval(()=>{if(g.hero&&g.hero!==hero){hero=g.hero;const f=hero.cast.bind(hero);hero.cast=(...a)=>{f(...a);cast()}}},400);
const tick=now=>{requestAnimationFrame(tick);const d=Math.min((now-last)/1000,.05);last=now;kick=Math.max(0,kick-d*5);const s=Math.sin(kick*Math.PI);tube.position.y=.29-.16*s;can.scale.set(1+.1*s,1-.08*s,1)};requestAnimationFrame(tick);
}).catch(e=>console.error('cannon',e));
