var CACHE='jadwal-tati-v2';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./12-icon.png'];

self.addEventListener('install',function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); })
      .then(function(){ return self.skipWaiting(); })
      .catch(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k===CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'){ return; }
  e.respondWith((async function(){
    var cache=await caches.open(CACHE);
    var hit=await cache.match(req,{ignoreSearch:true});
    if(hit){ return hit; }
    if(req.mode==='navigate'){
      var page=await cache.match('./index.html');
      if(page){ return page; }
    }
    try{
      var res=await fetch(req);
      try{
        if(res && res.status===200 && res.type==='basic'){ cache.put(req,res.clone()); }
      }catch(_){}
      return res;
    }catch(err){
      var fallback=await cache.match('./index.html');
      if(fallback){ return fallback; }
      throw err;
    }
  })());
});
