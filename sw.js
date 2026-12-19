/* =====================================================================
   서비스 워커: 앱 파일을 휴대폰에 저장해 두고, 인터넷이 없어도 앱이 열리게 합니다.
   - 인터넷이 되면: 항상 GitHub에서 최신 파일을 받아 쓰고, 받은 파일을 저장해 둠 (새 버전 자동 반영)
   - 인터넷이 안 되면: 저장해 둔 파일로 엽니다
   ※ 가계부 데이터(거래내역·예산 등)는 여기가 아니라 IndexedDB에 있으며, 밖으로 보내지 않습니다.
   ===================================================================== */
const CACHE = 'gagyebu-v1.4.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

// 처음 설치될 때 앱 파일을 저장
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

// 예전 버전 저장분 정리
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// 파일 요청: 인터넷 먼저 → 실패하면 저장분
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   // 다른 사이트 요청은 건드리지 않음
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
