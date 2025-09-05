var CACHE_NAME = 'ponche-android-v7_1';
var PRECACHE = ['index.html','manifest.webmanifest','sw.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE_NAME).then(function(c){ return c.addAll(PRECACHE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){ return Promise.all(keys.filter(function(k){return k!==CACHE_NAME;}).map(function(k){return caches.delete(k);})); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req=e.request; if(req.method!=='GET') return;
  e.respondWith(caches.open(CACHE_NAME).then(function(cache){
    return cache.match(req).then(function(cached){
      if(cached) return cached;
      return fetch(req).then(function(fresh){
        try{
          if(fresh && fresh.ok && new URL(req.url).origin===location.origin){ cache.put(req,fresh.clone()); }
        }catch(_){}
        return fresh;
      }).catch(function(err){
        if(req.mode==='navigate') return cache.match('index.html');
        throw err;
      });
    });
  }));
});