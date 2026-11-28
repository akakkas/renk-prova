// Renk Prova — internetsiz çalışma.
// Kurulumun hemen aktif olması için ilk açılışta yalnız küçük dosyalar iner; büyük dosyalar arka planda (warm) iner.
const V='renk-prova-v17';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','mona.jpg','mona-hair.png'];
const BIG=['vision_bundle.mjs','wasm/vision_wasm_internal.js','wasm/vision_wasm_internal.wasm','models/hair.json','heif.mjs'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.t==='warm')e.waitUntil(caches.open(V).then(async c=>{for(const f of BIG){if(!(await c.match(f))){try{const r=await fetch(f);if(r.ok)await c.put(f,r)}catch(_){}}}}))});
const same=u=>new URL(u).origin===self.location.origin;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!same(r.url))return; // yazı tipleri vb. dış istekler önbelleğe alınmaz
  if(r.mode==='navigate'){
    // önce internet (en çok 3,5 sn), olmazsa önbellek; sadece sağlam yanıt saklanır
    const net=fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();e.waitUntil(caches.open(V).then(c=>c.put('index.html',cp)))}return res});
    const slow=new Promise(ok=>setTimeout(ok,3500)).then(()=>caches.match('index.html'));
    e.respondWith(Promise.race([net.catch(()=>caches.match('index.html')),slow.then(x=>x||net)]).then(x=>x||net));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,cp)))}return res})));
});
