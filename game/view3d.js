/* one small live 3D stage, moved between the menu, stage card and Friends page */
const g=window.cg,$=id=>document.getElementById(id);
const R=new g.renderer.constructor({alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(130,130);R.domElement.id='view3d';
const scene=new g.scene.constructor();g.scene.children.filter(o=>o.isLight).forEach(o=>scene.add(o.clone()));
const cam=g.camera.clone();cam.fov=30;cam.aspect=1;cam.position.set(0,.8,3.3);cam.lookAt(0,.52,0);cam.updateProjectionMatrix();
const keys=Object.keys(window.cg3.urls),url=n=>window.cg3.urls[keys.find(k=>k.toLowerCase().endsWith(n))];
const cache={};const load=k=>cache[k]||=window.cg3.load(k.startsWith('pet_')?`./game/${k}.glbz`:url(k)).then(r=>window.cg3.fit(r.scene,k.startsWith('pet_')?.8:1.1));
let shown,want;const show=async k=>{want=k;try{const m=await load(k);if(want!==k)return;if(shown)scene.remove(shown);shown=m;scene.add(m)}catch(e){console.warn(e)}};
const PETS=['cat','frog','fox','blob_bird','deer','husky'];let pet=0;
R.domElement.onclick=e=>{e.stopPropagation();if($('nolife')?.querySelector('[data-c]')){pet=(pet+1)%PETS.length;show('pet_'+PETS[pet])}};
let last=0;const loop=t=>{requestAnimationFrame(loop);if(t-last<33)return;last=t;
const friends=$('nolife')?.querySelector('[data-c]')?.parentNode,card=$('saga')&&!$('saga').hidden?$('saga').querySelector('.card'):null,home=$('home').hidden||($('saga')&&!$('saga').hidden)?null:$('home').querySelector('h1');
const host=friends||card||home;if(!host||!$('page')?.hidden){R.domElement.remove();return}
if(R.domElement.parentNode!==host.parentNode&&host===home){home.before(R.domElement);show('mage')}else if(host!==home&&R.domElement.parentNode!==host){host.prepend(R.domElement);show(friends?'pet_'+PETS[pet]:'mage')}
if(shown){shown.rotation.y=Math.sin(t/900)*.9;shown.position.y=Math.abs(Math.sin(t/600))*.04}R.render(scene,cam)};
requestAnimationFrame(loop);
