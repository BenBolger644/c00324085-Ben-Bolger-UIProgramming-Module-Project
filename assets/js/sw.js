const cacheName = "Labsheet 5";
const filesToCache = [
    './',
    'index.html',
    'gameplay.html',
    'manifest.json',
    'assets/css/style.css',
    'assets/js/initial.js',
    'assets/js/script.js',
    'assets/img/Green-16x18-spritesheet.png',
    'assets/img/fruitnveg64wh37.png',
    'assets/media/wink-sound-effect.mp3',
    'assets/img/icon-192-192.png',
    'assets/img/icon-256-256.png',
    'assets/img/icon-384-384.png',
    'assets/img/icon-512-512.png'
];

self.addEventListener('install', async e => {
    const cache = await caches.open(cacheName);
    await cache.addAll(filesToCache);
    return self.skipWaiting();
});

self.addEventListener('activate', e => {
    self.clients.claim();
});

self.addEventListener('fetch', async e => {
    const req = e.request;
    const url = new URL(req.url);

    if (url.origin === location.origin) {
        e.respondWith(cacheFirst(req));
    } else {
        e.respondWith(networkAndCache(req));
    }
});

async function cacheFirst(req) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(req.url);
    return checked || fetch(req);
}

async function networkAndCache(req) {
    const cache = await caches.open(cacheName);
    try {
        const fresh = await fetch(req);
        await cache.put(req, fresh.clone());
        return fresh;
    } catch (e) {
        const cached = await cache.match(req);
        return cached;
    }
}