// cache heavy files so the next visit loads fast
const C='cg-v11';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!/\.(glbz|jpg|png|mp3)$/.test(u.pathname)||e.request.headers.has('range'))return;
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request),net=fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r});if(hit){net.catch(()=>{});return hit}return net}))});
