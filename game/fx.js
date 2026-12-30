const g=window.cg,$=id=>document.getElementById(id),app=$('app'),root=$('game-root');
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
/* clear sky: clean gradient instead of the photo, town dimmed behind the orbs */
const SKY=['#2b1055,#5b3a8e','#062a4a,#1c6d8c','#3a0d3f,#8a2f6b','#0b2e26,#2e7a5a','#1a1446,#3f4fa8','#3d1408,#a0522d','#101a3a,#33507a'];
const sky=()=>{app.style.setProperty('background',`linear-gradient(${SKY[g.level%SKY.length]})`,'important');g.back.domElement.style.filter=`hue-rotate(${(g.level-1)*47%360}deg) brightness(.95) saturate(.85)`};
wrap(g,'newLevel',(old,...a)=>{old(...a);sky()});sky();
/* soft shadows + effects layers */
const layer=z=>{const c=document.createElement('canvas');c.style.cssText=`position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z}`;root.append(c);return c};
const c=layer(4),x=c.getContext('2d'),P=[],bolts=[],rings=[];
const at=(a,b)=>{const v=g.camera.position.clone().set(a,b,0).project(g.camera);return[(v.x+1)/2*c.clientWidth,(1-v.y)/2*c.clientHeight]};
const burst=(a,b,color,n,s,star)=>{const[u,v]=at(a,b);for(let i=0;i<n&&P.length<260;i++){const r=Math.random()*7,k=s*(.3+Math.random());P.push({u,v,du:Math.cos(r)*k,dv:Math.sin(r)*k,l:1,color,star})}};
const COL=['#ff1f3d','#1668ff','#ffbf00','#0fb83a','#a21cff','#ffffff','#ff7ae0'];
wrap(g,'burst',(old,b,...a)=>{burst(b.x,b.y,COL[b.colorIndex],7,150,1);if(rings.length<40)rings.push({x:b.x,y:b.y,c:COL[b.colorIndex],l:1});old(b,...a)});
wrap(g,'end',(old,t,l)=>{if(l==='NEXT LEVEL')for(let i=0;i<8;i++)setTimeout(()=>burst(Math.random()*5-2.5,Math.random()*5,COL[i%5],26,230,1),i*220);old(t,l)});
document.addEventListener('click',e=>{if(e.target.closest('[data-s=zap]')){const y=Math.min(...[...g.grid.cells.values()].map(k=>k.y));bolts.push({y,l:1})}},true);
window.cgFx={burst,ring:(x,y,c)=>rings.length<40&&rings.push({x,y,c,l:1})};
const feet=[[-1.3,-4.82],[1.35,-4.82]];let last=performance.now();
const frame=t=>{requestAnimationFrame(frame);const d=Math.min((t-last)/1000,.05);last=t;
const r3=Math.min(devicePixelRatio,1.5),W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*r3)||c.height!==Math.round(H*r3)){c.width=Math.round(W*r3);c.height=Math.round(H*r3)}x.setTransform(r3,0,0,r3,0,0);x.clearRect(0,0,W,H);
if(!$('home').hidden)return;x.globalCompositeOperation='source-over';x.globalAlpha=.3;x.fillStyle='#000';for(const f of feet){const[u,v]=at(...f);x.beginPath();x.ellipse(u,v,W*.07,W*.018,0,0,7);x.fill()}
for(const m of window.cgSaved||[]){const[u,v]=at(m.position.x,m.position.y+.12),r=W*.056;x.globalAlpha=1;
const gl=x.createRadialGradient(u-r*.35,v-r*.35,0,u,v,r);gl.addColorStop(0,'#ffffff55');gl.addColorStop(.7,'#9fe8ff22');gl.addColorStop(1,'#bff1ff99');
x.fillStyle=gl;x.strokeStyle='#e8fbff';x.lineWidth=2.5;x.beginPath();x.arc(u,v,r,0,7);x.fill();x.stroke();
x.fillStyle='#bff1ff66';x.fillRect(u-r*.32,v-r*1.3,r*.64,r*.34);x.fillStyle='#b9793a';x.fillRect(u-r*.4,v-r*1.55,r*.8,r*.28);
x.strokeStyle='#ffd87a';x.lineWidth=4;x.beginPath();x.moveTo(u-r*.38,v-r*.98);x.lineTo(u+r*.38,v-r*.98);x.stroke();
x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(u,v,r*.75,3.4,4.3);x.stroke()}
x.globalCompositeOperation='lighter';
for(let i=rings.length;i--;){const o=rings[i];o.l-=d*3;if(o.l<=0){rings.splice(i,1);continue}const[u,v]=at(o.x,o.y);x.globalAlpha=o.l;x.strokeStyle=o.c;x.lineWidth=5*o.l;x.beginPath();x.arc(u,v,W*(.03+.07*(1-o.l)),0,7);x.stroke()}
const m=g.shooter.projectile?.bubble.mesh;if(m){const[u,v]=at(m.position.x,m.position.y);P.push({u,v,du:(Math.random()-.5)*50,dv:(Math.random()-.5)*50,l:.8,color:'#fff3b0',star:1})}
for(let i=P.length;i--;){const p=P[i];p.l-=d*1.8;if(p.l<=0){P.splice(i,1);continue}p.u+=p.du*d;p.v+=p.dv*d;p.dv+=160*d;x.globalAlpha=p.l;x.fillStyle=p.color;x.beginPath();const r=6*p.l+1;
if(p.star)for(let k=0;k<8;k++){const q=k*.785,w=k%2?r*.35:r*1.4;x.lineTo(p.u+Math.cos(q)*w,p.v+Math.sin(q)*w)}else x.arc(p.u,p.v,r,0,7);x.fill()}
for(let i=bolts.length;i--;){const b=bolts[i];b.l-=d*2;if(b.l<=0){bolts.splice(i,1);continue}const v=at(0,b.y)[1];x.globalAlpha=b.l;x.strokeStyle='#bfe9ff';x.lineWidth=5;x.shadowColor='#4ac8ff';x.shadowBlur=18;x.beginPath();x.moveTo(0,v);for(let u=20;u<=W+20;u+=20)x.lineTo(u,v+(Math.random()-.5)*26);x.stroke();x.shadowBlur=0}};
requestAnimationFrame(frame);
import('./pro.js');
import('./menu.js');
