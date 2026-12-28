/* Aplicativo no celular: busca sempre a versão nova na internet e usa a cópia guardada só quando não há conexão. */
const CACHE='estudos-v1';
const BASICO=['./','estilo.css','ui.js','app.js','nuvem.js','concurso.js','importados.js','sync.js','noticias.js','importar.js','mapas.js','podcast.js','audios.js','mais.js','comunidade.js','lista.js','reta.js','estudar.js',
 'dados/topicos.js','dados/cronograma.js','dados/q2019.js','dados/q2021.js','dados/qpf2021.js','dados/qpf2018.js','dados/resumos.js','dados/mapas.js','dados/mapas2.js','dados/extras.js','marca.svg','rodovia.svg','orgaos.svg','estudos.svg','icone-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(BASICO.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 /* só os arquivos da própria página; login, histórico e áudios nunca são guardados aqui */
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return;
 e.respondWith(fetch(r).then(res=>{
  if(res.ok&&res.status===200){const copia=res.clone();caches.open(CACHE).then(c=>c.put(r.url.split('?')[0],copia))}
  return res;
 }).catch(()=>caches.match(r,{ignoreSearch:true}).then(c=>c||(r.mode==='navigate'?caches.match('./'):Response.error()))));
});
