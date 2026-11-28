const CACHE_NAME = 'jmg-remic-cache-v1';
const DATA_CACHE_NAME = 'jmg-remic-data-cache-v1';
const QUEUE_DB_NAME = 'sync-queue-db';
const QUEUE_STORE_NAME = 'actions';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/index.css',
  '/vite.svg'
];

// Open IndexedDB
function getDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(QUEUE_DB_NAME, 1);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      db.createObjectStore(QUEUE_STORE_NAME, { keyPath: 'id', autoIncrement: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.onerror);
  });
}

// Add to queue
async function addToQueue(request) {
  const db = await getDb();
  const tx = db.transaction(QUEUE_STORE_NAME, 'readwrite');
  const store = tx.objectStore(QUEUE_STORE_NAME);
  
  const body = await request.clone().text();
  store.add({
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    body: body,
    timestamp: Date.now()
  });
  return tx.complete;
}

// Sync queue
async function syncQueue() {
  const db = await getDb();
  const tx = db.transaction(QUEUE_STORE_NAME, 'readwrite');
  const store = tx.objectStore(QUEUE_STORE_NAME);
  const request = store.getAll();
  
  request.onsuccess = async () => {
    const actions = request.result;
    for (const action of actions) {
      try {
        await fetch(action.url, {
          method: action.method,
          headers: action.headers,
          body: action.body
        });
        store.delete(action.id);
      } catch (e) {
        console.error('[Service Worker] Sync failed:', e);
      }
    }
  };
}

self.addEventListener('message', (event) => {
  if (event.data.type === 'SYNC_ACTIONS') {
    syncQueue();
  }
});

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS).catch(err => {
        console.warn('[Service Worker] Pre-cache failed (expected in dev mode, skipping):', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME && key !== DATA_CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Helper to determine if an API endpoint is critical asset or audit data
function isCriticalApi(url) {
  const path = url.pathname;
  return (
    path.startsWith('/api/fedwire') ||
    path.startsWith('/api/vault/status') ||
    path.startsWith('/api/fiduciary/transactions') ||
    path.startsWith('/api/cloudflare/security-logs') ||
    path.startsWith('/api/cloudflare/firewall/blocked-ips') ||
    path.startsWith('/api/increase/') ||
    path.startsWith('/api/v1/gs1/validate') ||
    path.startsWith('/api/assets/transfer') // Example transfer endpoint
  );
}

// Fetch Event
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Handle POST for transfer APIs specifically
  if (event.request.method === 'POST' && url.pathname.includes('/transfer')) {
    event.respondWith(
      fetch(event.request).catch(async () => {
        await addToQueue(event.request);
        return new Response(JSON.stringify({ queued: true }), {
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Handle API Requests (Network-First, with cache fallback)
  if (url.pathname.startsWith('/api/') || isCriticalApi(url)) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
              const headers = new Headers(cachedResponse.headers);
              headers.append('X-From-Cache', 'true');
              headers.append('X-Offline-Status', 'offline');
              
              return new Response(cachedResponse.body, {
                status: cachedResponse.status,
                statusText: cachedResponse.statusText,
                headers: headers
              });
            }

            if (url.pathname === '/api/vault/status') {
              return new Response(JSON.stringify({
                success: true,
                status: "OFFLINE_FALLBACK",
                last_sync: new Date().toISOString(),
                load: "0%",
                nodes: 0,
                security_level: "SECURE_OFFLINE_MODE",
                gateway: "OFFLINE_CACHE",
                latency: "N/A"
              }), {
                headers: { 'Content-Type': 'application/json', 'X-Offline-Status': 'offline' }
              });
            }

            return new Response(JSON.stringify({ error: "Core node unreachable", offline: true }), {
              status: 503,
              headers: { 'Content-Type': 'application/json', 'X-Offline-Status': 'offline' }
            });
          });
        })
    );
    return;
  }

  // Bypass cache for Vite dev modules, hot updates, and JS files
  if (url.pathname.includes('/@vite/') || url.pathname.includes('/node_modules/') || url.pathname.endsWith('.tsx') || url.pathname.endsWith('.ts') || url.pathname.endsWith('.jsx')) {
    return;
  }

  // Handle Static Asset Requests (Stale-While-Revalidate)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
      });

      return cachedResponse || fetchPromise;
    })
  );
});
