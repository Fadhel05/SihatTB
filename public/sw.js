const CACHE_NAME = 'sihat-tb-v1';
const STATIC_CACHE = 'sihat-tb-static-v1';
const API_CACHE = 'sihat-tb-api-v1';

// Resources to cache for offline use
const STATIC_RESOURCES = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png'
];

// API endpoints to cache
const API_ENDPOINTS = [
  '/api/patient/profile',
  '/api/patient/medications',
  '/api/patient/complaints',
  '/api/education'
];

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('SW: Installing...');
  
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('SW: Caching static resources');
        return cache.addAll(STATIC_RESOURCES);
      }),
      caches.open(API_CACHE).then((cache) => {
        console.log('SW: API cache created');
        return cache;
      })
    ])
  );
  
  // Force activation of new service worker
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('SW: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== API_CACHE) {
            console.log('SW: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Take control of all clients immediately
  self.clients.claim();
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful API responses
          if (response.ok && API_ENDPOINTS.some(endpoint => url.pathname.startsWith(endpoint))) {
            const responseClone = response.clone();
            caches.open(API_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Serve from cache when offline
          return caches.match(request);
        })
    );
    return;
  }
  
  // Handle static resources (CSS, JS, images, etc.)
  if (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'image' ||
    request.destination === 'font' ||
    url.pathname.includes('/assets/')
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return fetch(request).then((response) => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        });
      })
    );
    return;
  }
  
  // Handle navigation requests (pages)
  if (request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          return response;
        })
        .catch(() => {
          // Serve index.html for offline page navigation (SPA fallback)
          return caches.match('/');
        })
    );
    return;
  }
});

// Background sync for queued data
self.addEventListener('sync', (event) => {
  console.log('SW: Background sync', event.tag);
  
  if (event.tag === 'questionnaire-sync') {
    event.waitUntil(syncQuestionnaires());
  }
  
  if (event.tag === 'complaint-sync') {
    event.waitUntil(syncComplaints());
  }
});

// Sync queued questionnaires when back online
async function syncQuestionnaires() {
  const cache = await caches.open('questionnaire-queue');
  const requests = await cache.keys();
  
  for (const request of requests) {
    try {
      await fetch(request);
      await cache.delete(request);
      console.log('SW: Synced questionnaire');
    } catch (error) {
      console.log('SW: Failed to sync questionnaire', error);
    }
  }
}

// Sync queued complaints when back online  
async function syncComplaints() {
  const cache = await caches.open('complaint-queue');
  const requests = await cache.keys();
  
  for (const request of requests) {
    try {
      await fetch(request);
      await cache.delete(request);
      console.log('SW: Synced complaint');
    } catch (error) {
      console.log('SW: Failed to sync complaint', error);
    }
  }
}

// Push notification handler
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: data.tag || 'sihat-notification',
    actions: [
      {
        action: 'view',
        title: 'Lihat',
        icon: '/icon-192.png'
      },
      {
        action: 'dismiss',
        title: 'Tutup'
      }
    ],
    data: {
      url: data.url || '/'
    }
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'SihatTB', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // Check if a window is already open
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});