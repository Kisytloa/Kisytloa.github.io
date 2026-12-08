/* L'appli installable a été retirée. Ce fichier ne sert plus qu'à désinstaller
   l'ancien service worker chez ceux qui l'avaient : il vide le cache et se retire. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.registration.unregister())));
