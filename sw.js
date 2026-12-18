'use strict';
const prefix='yun-trip-shell-', version=prefix+'096b67850caa';
const base=new URL(self.registration.scope);
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const local=file=>new URL(file,base).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  try{
    for(const file of files){
      const response=await fetch(local(file),{cache:'reload'});
      if(!response.ok)throw Error('Incomplete package');
      if(file==='index.html' && !(await response.clone().text()).includes(version))throw Error('Waiting for matching HTML');
      await cache.put(local(file),response);
    }
    await self.skipWaiting();
  }catch(error){await caches.delete(version);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
  const file=url.pathname.slice(base.pathname.length)||'index.html';
  if(!files.includes(file))return;
  event.respondWith((async()=>{
    const cached=await (await caches.open(version)).match(local(file));
    return cached||fetch(event.request);
  })());
});
