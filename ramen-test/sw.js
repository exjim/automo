// 이전 시험판이 설치한 서비스워커를 정리한다 (지금 화면은 서비스워커를 쓰지 않는다)
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ramen-test')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
