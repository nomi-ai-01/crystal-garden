/* candy decorations (static 3D) and peppermint coins on level win */
const g=window.cg,C=window.cg3;
const load=(n,size)=>C.load(`./game/candy_${n}.glbz`).then(r=>()=>C.fit(r.scene.clone(),size));
const put=(make,x,y,z,ry=0)=>{const m=make();m.position.set(x,y,z);m.rotation.y=ry;g.scene.add(m);return m};
load('tree',1.7).then(t=>{put(t,-2.55,-2.5,-.6,.3);put(t,2.75,-.9,-1.4,-.3)}).catch(()=>{});
load('cake',.85).then(c=>{put(c,-2.5,-5.15,.5,.4);put(c,2.6,-5.15,.5,-.4)}).catch(()=>{});
load('arch',1.25).then(a=>put(a,2.45,-2.75,-.7,-.35)).catch(()=>{});
let coin;load('coin',.42).then(c=>coin=c).catch(()=>{});
const falling=[],old=g.end.bind(g);
g.end=(t,l)=>{if(l==='NEXT LEVEL'&&coin)for(let i=0;i<16;i++){const m=put(coin,Math.random()*5-2.5,3+Math.random()*4,1.2);falling.push({m,v:0,s:3+Math.random()*6,life:2.8})}old(t,l)};
let last=performance.now();const fall=now=>{requestAnimationFrame(fall);const d=Math.min((now-last)/1000,.05);last=now;
for(let i=falling.length;i--;){const f=falling[i];f.life-=d;f.v-=3.5*d;f.m.position.y+=f.v*d;f.m.rotation.y+=f.s*d;if(f.life<=0){g.scene.remove(f.m);falling.splice(i,1)}}};requestAnimationFrame(fall);
