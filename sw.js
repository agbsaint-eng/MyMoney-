// آفلاین‌کردن برنامه: بعد از یک بار باز شدن، بدون اینترنت یا وقتی گیت‌هاب قطعه هم باز می‌شه.
// اگه فایل‌های برنامه (مثل آیکون‌ها) عوض شد، عدد نسخه رو یکی بالا ببر.
var V="money-v1",CORE=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png"],EXT=["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js", "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800&display=swap"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}).concat(EXT.map(function(u){return fetch(u,{mode:/fonts\.googleapis/.test(u)?"no-cors":"cors"}).then(function(r){return c.put(u,r)}).catch(function(){})})));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function fromCache(){return caches.match("index.html").then(function(m){return m||caches.match("./")})}
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  if(r.mode==="navigate"){
    // صفحهٔ اصلی: اول اینترنت (برای آپدیت)، اگه نبود یا خطا داد نسخهٔ ذخیره‌شده
    e.respondWith(new Promise(function(ok){
      var done=false,fin=function(x){if(!done){done=true;ok(x)}};
      var t=setTimeout(function(){fromCache().then(function(m){if(m)fin(m)})},5000);
      fetch(r).then(function(res){clearTimeout(t);if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put("index.html",cp)});fin(res)}else fromCache().then(function(m){fin(m||res)})}).catch(function(){clearTimeout(t);fromCache().then(function(m){fin(m||Response.error())})});
    }));
    return;
  }
  // بقیه (آیکون‌ها، کتابخونه‌ها، فونت): اول ذخیره‌شده، وگرنه اینترنت و ذخیره
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque")){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res})}));
});
