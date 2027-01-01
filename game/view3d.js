/* one small live 3D stage, moved between the menu, stage card and Friends page */
const g=window.cg,$=id=>document.getElementById(id);
const R=new g.renderer.constructor({alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(130,130);R.domElement.id='view3d';
const scene=new g.scene.constructor();g.scene.children.filter(o=>o.isLight).forEach(o=>scene.add(o.clone()));
const cam=g.camera.clone();cam.fov=30;cam.aspect=1;cam.position.set(0,.8,3.3);cam.lookAt(0,.52,0);cam.updateProjectionMatrix();
const keys=Object.keys(window.cg3.urls),url=n=>window.cg3.urls[keys.find(k=>k.toLowerCase().endsWith(n))];
const cache={};const load=k=>cache[k]||=window.cg3.load(k.startsWith('pet_')?`./game/${k}.glbz`:url(k)).then(r=>{const m=window.cg3.fit(r.scene,k.startsWith('pet_')?.8:1.1);if(r.animations.length){const mx=new window.cg3.Mixer(r.scene),a=r.animations.find(c=>c.name==='Wave'||c.name==='Happy')||r.animations[0];r.scene.traverse(o=>o.frustumCulled=false);mx.clipAction(a).play();let t=performance.now();const f=n=>{requestAnimationFrame(f);mx.update(Math.min(.05,(n-t)/1000));t=n};requestAnimationFrame(f)}else if(!k.startsWith('pet_'))relax(m);return m});
const relax=m=>{m.updateMatrixWorld(true);const arms=[];m.traverse(o=>{if(o.isBone&&/^upper_?arm[._]?[lr]$/i.test(o.name))arms.push(o)});for(const o of arms){const c=o.children[0];if(!c)continue;const V=o.position.constructor,Q=o.quaternion.constructor,d=c.getWorldPosition(new V()).sub(o.getWorldPosition(new V())).normalize(),q=new Q().setFromUnitVectors(d,new V(Math.sign(d.x)*.4,-.92,0).normalize()),p=o.parent.getWorldQuaternion(new Q()),w=o.getWorldQuaternion(new Q());o.quaternion.copy(p.invert().multiply(q.multiply(w)));m.updateMatrixWorld(true)}};
const hero=()=>$('home').querySelector('[data-h].on')?.textContent.match(/mage|knight|barbarian|rogue/i)?.[0].toLowerCase()||'mage';
let shown,want;const show=async k=>{want=k;try{const m=await load(k);if(want!==k)return;if(shown)scene.remove(shown);shown=m;scene.add(m)}catch(e){console.warn(e)}};
const PETS=['cat','fox','deer','bunny','penguin','monster'];let pet=0;
R.domElement.onclick=e=>{e.stopPropagation();if($('nolife')?.querySelector('[data-c]')){pet=(pet+1)%PETS.length;show('pet_'+PETS[pet])}};
let last=0;const loop=t=>{requestAnimationFrame(loop);if(t-last<33)return;last=t;
const friends=$('nolife')?.querySelector('[data-c]')?.parentNode,card=$('saga')&&!$('saga').hidden?$('saga').querySelector('.card'):null,home=$('home').hidden||($('saga')&&!$('saga').hidden)?null:$('home').querySelector('h1');
const host=friends||card||home;if(!host||!$('page')?.hidden){R.domElement.remove();return}
if(R.domElement.parentNode!==host.parentNode&&host===home){home.before(R.domElement);show(hero())}else if(host!==home&&R.domElement.parentNode!==host){host.prepend(R.domElement);show(friends?'pet_'+PETS[pet]:hero())}
if(host===home&&want!==hero())show(hero());
if(shown){shown.rotation.y=Math.sin(t/900)*.9;shown.position.y=Math.abs(Math.sin(t/600))*.04}R.render(scene,cam)};
requestAnimationFrame(loop);
