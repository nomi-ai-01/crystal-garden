const g=window.cg,$=id=>document.getElementById(id),app=$('app'),home=$('home');
const el=(id,parent=app)=>{const d=document.createElement('div');d.id=id;parent.append(d);return d};
const wrap=(o,k,f)=>{const old=o[k].bind(o);o[k]=(...a)=>f(old,...a)};
const COL=['#ff2d6b','#1d86ff','#ffab14','#12c862','#9a3cff','#2b2633','#ff66e0'];
/* clear-progress bar with three stars */
const bar=el('starbar');bar.innerHTML='<i></i><b style="left:33%">★</b><b style="left:66%">★</b><b style="left:100%">★</b>';
let total=0;const progress=()=>{const n=g.grid.cells.size;total=Math.max(total,n);const p=total?1-n/total:0;bar.firstChild.style.width=p*100+'%';[...bar.querySelectorAll('b')].forEach((s,i)=>s.classList.toggle('got',p>=[.33,.66,1][i]-.001))};
wrap(g,'newLevel',(old,...a)=>{old(...a);total=g.grid.cells.size;progress()});
/* praise words for big pops */
const praise=el('praise');
wrap(g,'onImpact',(old,b)=>{const before=g.grid.cells.size+1;old(b);const n=before-g.grid.cells.size;progress();if(n>=5){praise.textContent=n>=14?'Magical!':n>=9?'Superb!':'Great!';praise.classList.remove('go');void praise.offsetWidth;praise.classList.add('go')}});
/* next orb and shot count circling the launcher */
const orbit=el('orbit',$('game-root'));orbit.innerHTML='<i></i><b></b>';
setInterval(()=>{const c=$('game-root'),o=g.shooter.origin,v=g.camera.position.clone().set(o.x,o.y,0).project(g.camera);
orbit.style.left=(v.x+1)/2*c.clientWidth+'px';orbit.style.top=(1-v.y)/2*c.clientHeight+'px';orbit.lastChild.textContent=g.shots;orbit.firstChild.style.setProperty('--c',COL[g.shooter.nextColor]||'#fff')},150);
/* winding stage map with a start card */
const map=el('saga');map.hidden=true;
const openMap=()=>{const cont=home.querySelector(':scope>button.primary'),top=+cont.dataset.l,stars=JSON.parse(localStorage.getItem('cg-plus')||'{}').stars||{},names=[...home.querySelectorAll('section b')].map(x=>x.textContent);
const count=top+8,H=count*96+220,x=i=>50+32*Math.sin(i*.9),y=i=>H-110-i*96;let path='',nodes='';
for(let i=0;i<count;i++){const n=i+1,lock=n>top,boss=n%10===0;path+=`${i?'L':'M'}${x(i)*4} ${y(i)} `;
nodes+=`<button class="node${lock?' lock':''}${boss?' boss':''}${n===top?' now':''}" style="left:${x(i)}%;top:${y(i)}px" data-n="${n}" ${lock?'disabled':''}>${boss?'♛':n}<small>${'★'.repeat(stars[n]||0)}</small></button>`;
if(i%3===0&&names.length)nodes+=`<span class="land" style="top:${y(i)-44}px;${x(i)>50?'left:6%':'right:6%'}">${names[(i/3)%names.length]}</span>`}
map.innerHTML=`<button class="close">← Back</button><div class="road" style="height:${H}px"><svg viewBox="0 0 400 ${H}" preserveAspectRatio="none" width="100%" height="${H}"><path d="${path}"/></svg>${nodes}</div>`;
map.hidden=false;map.querySelector('.now')?.scrollIntoView({block:'center'})};
map.onclick=e=>{const b=e.target.closest('button');if(!b)return;
if(b.classList.contains('close'))map.hidden=true;
else if(b.dataset.n){const n=+b.dataset.n,c=document.createElement('div');c.className='card';c.innerHTML=`<h2>Stage ${n}</h2><p>${n%10===0?'Boss stage: pop orbs to drain the boss.':n%3===0?'Free the 5 animals by popping their orbs.':'Clear every orb before your shots run out.'}</p><button class="go" data-go="${n}">Play</button><button class="no">Not now</button>`;map.append(c)}
else if(b.dataset.go){const cont=home.querySelector(':scope>button.primary');map.hidden=true;cont.dataset.l=b.dataset.go;cont.click()}
else if(b.classList.contains('no'))b.parentNode.remove()};
document.addEventListener('click',e=>{if(e.target.closest('[data-page=Map]')){e.stopPropagation();openMap()}},true);
progress();
