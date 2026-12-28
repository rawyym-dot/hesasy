// حصصي — Service Worker
// غيّر رقم الإصدار مع كل تحديث علشان الكاش القديم يتمسح
const CACHE = 'hesasy-v1.7.0';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './exams-g1a.js', './exams-g1b.js', './exams-g2a.js', './exams-g2b.js', './exams-ss3a.js', './exams-ss3b.js', './exams-ar5a.js', './exams-ar5b.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// النت الضعيف: لو الصفحة ما وصلتش في ٣ ثواني نفتح النسخة المحفوظة على طول
function withTimeout(p, ms) { return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(r => { clearTimeout(t); res(r); }, e => { clearTimeout(t); rej(e); }); }); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    const net = fetch(req).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return res; });
    e.respondWith(withTimeout(net, 3000).catch(() => caches.match('./index.html').then(hit => hit || net)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => hit)));
});

/* الضغط على إشعار التذكير يفتح المجموعة */
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w){w.navigate(url);return w.focus();}}return clients.openWindow(url);}));});
