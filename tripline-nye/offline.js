// Cache only this edition's own assets. Refresh from the host when online.
const prefix='tripline-nye-'+self.registration.scope
const version=prefix+'-1'
const assets=['./','app.webmanifest','icon-192.png','icon-512.png','night.svg','chicago.svg',
  'events.css','print.css','holiday.css','mobile.css','gallery.js','event-data.js','events.js','mobile.js','calendar.js','print.js',
  "media/alla-vita-nye.svg",
  "media/alla-vita.jpeg",
  "media/alla-vita2.jpeg",
  "media/alston-nye.svg",
  "media/alston.jpg",
  "media/alston2.jpg",
  "media/bar-sol-nye.svg",
  "media/bar-sol.jpg",
  "media/bar-sol2.png",
  "media/lake-fireworks.jpg",
  "media/lake-fireworks2.jpg",
  "media/lena-brava0.jpg",
  "media/lena-brava7.jpg",
  "media/miru-nye.svg",
  "media/miru.jpg",
  "media/miru2.jpg",
  "media/naia-menu0.png",
  "media/naia-menu1.png",
  "media/naia.jpg",
  "media/offshore-nye.svg",
  "media/offshore.jpg",
  "media/offshore2.jpg",
  "media/pier.jpg",
  "media/portofino-nye.svg",
  "media/portofino.jpg",
  "media/tanta.webp",
  "media/tanta0.png",
  "media/tanta2.webp"]
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix+'-')&&key!==version)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
  let path=url.href.slice(self.registration.scope.length).split('?')[0]||'./'
  if(path==='index.html')path='./'
  if(!assets.includes(path))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(event.request)
      if(response.ok)await cache.put(path,response.clone())
      return response
    }catch(error){
      const saved=await cache.match(path)
      if(saved)return saved
      throw error
    }
  })())
})
