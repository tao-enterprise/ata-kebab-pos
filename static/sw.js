// ─── Hidden Note Service Worker ────────────────────────────────────────────────
// Strategy:
//   • App shell (HTML, CSS, JS, fonts) → Cache-first, network fallback
//   • API calls → Network-first, silent fail (no stale data served)
//   • Avatar / product images → Stale-while-revalidate
// ─────────────────────────────────────────────────────────────────────────────

const CACHE_NAME    = 'hiddennote-v2'; // BUG-10 FIX: bumped; bump on every release
// BUG-10 FIX: HTML routes removed — they must always be fetched from the network so
// users see updated UI after deploys. Only cache truly static assets.
const SHELL_ASSETS  = [
    '/static/style.css',
    '/static/patron.js',
    '/static/i18n.js',
    '/static/default-avatar.png',
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;700&family=Inter:wght@400;500;700&display=swap',
    'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js',
];

// ── Install: pre-cache the app shell ─────────────────────────────────────────
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(SHELL_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// ── Activate: evict old caches ────────────────────────────────────────────────
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(k => k !== CACHE_NAME)
                    .map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

// ── Fetch: routing logic ───────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // 1. Skip non-GET and cross-origin requests (SSE, SendGrid, etc.)
    if (request.method !== 'GET') return;
    if (url.origin !== self.location.origin &&
        !url.hostname.includes('fonts.g') &&
        !url.hostname.includes('cdn.jsdelivr')) return;

    // 2. API calls → Network-first (never serve stale API data)
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(
            fetch(request).catch(() =>
                new Response(JSON.stringify({ error: 'offline' }), {
                    status: 503,
                    headers: { 'Content-Type': 'application/json' }
                })
            )
        );
        return;
    }

    // 3. Avatar / product images → Stale-while-revalidate
    if (url.pathname.startsWith('/static/avatars/') ||
        url.pathname.startsWith('/static/product_images/')) {
        event.respondWith(
            caches.open(CACHE_NAME).then(cache =>
                cache.match(request).then(cached => {
                    const networkFetch = fetch(request).then(response => {
                        if (response.ok) cache.put(request, response.clone());
                        return response;
                    });
                    return cached || networkFetch;
                })
            )
        );
        return;
    }

    // 4. Everything else → Cache-first, network fallback
    event.respondWith(
        caches.match(request).then(cached => {
            if (cached) return cached;
            return fetch(request).then(response => {
                if (response.ok) {
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(request, response.clone()));
                }
                return response;
            });
        })
    );
});