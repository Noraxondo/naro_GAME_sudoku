// 오프라인 캐시 (서비스 워커). GitHub Pages 처럼 https 로 열 때만 등록된다.
// - 처음 열 때 게임에 필요한 파일을 모두 저장해 두어, 그 뒤로는 비행기 모드에서도 열린다.
// - 화면(index.html)은 인터넷이 되면 항상 새 버전을 받고, 안 되면(3초 안에 응답 없음) 저장본을 쓴다.
// - 그림·글꼴은 저장본을 바로 쓰고, 뒤에서 새 버전을 받아 둔다 (다음에 열 때 반영).
// 파일을 추가·이름 변경하면 아래 FILES 목록도 함께 고친다. 버전 숫자는 올릴 필요 없음.
const CACHE = 'naro-sudoku';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'fonts/Paperlogy-4Regular.woff2', 'fonts/Paperlogy-5Medium.woff2',
  'fonts/Paperlogy-6SemiBold.woff2', 'fonts/Paperlogy-7Bold.woff2',
  'icons/naro-pop.svg', 'icons/naro-word.svg',
  'icons/lv-easy.svg', 'icons/lv-normal.svg', 'icons/lv-hard.svg', 'icons/lv-expert.svg',
  'icons/lv-easy-s.svg', 'icons/lv-normal-s.svg', 'icons/lv-hard-s.svg', 'icons/lv-expert-s.svg',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (req, res) => {
  if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // 화면: 인터넷 우선, 3초 넘거나 실패하면 저장본
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => { if (done) return; done = true;
        caches.match(req, { ignoreSearch: true }).then(r => resolve(r || caches.match('index.html'))); };
      const timer = setTimeout(fallback, 3000);
      fetch(req).then(res => { save(req, res); if (!done) { done = true; clearTimeout(timer); resolve(res); } })
        .catch(() => { clearTimeout(timer); fallback(); });
    }));
    return;
  }
  // 그림·글꼴: 저장본 먼저, 뒤에서 새로 받아 둠
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => save(req, res)).catch(() => hit);
    return hit || net;
  }));
});
