const CACHE_NAME = 'sihat-tb-v1';
const STATIC_CACHE_NAME = 'sihat-tb-static-v1';
const DYNAMIC_CACHE_NAME = 'sihat-tb-dynamic-v1';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // Add other static assets as needed
];

// API endpoints that should use network-first strategy
const API_ENDPOINTS = [
  '/api/patient/',
  '/api/doctor/',
  '/api/auth/'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Failed to cache static assets:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE_NAME && 
                cacheName !== DYNAMIC_CACHE_NAME &&
                cacheName !== CACHE_NAME) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        return self.clients.claim();
      })
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-HTTP requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Handle API requests with network-first strategy
  if (isAPIRequest(request.url)) {
    event.respondWith(networkFirstStrategy(request));
    return;
  }

  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  // Handle static assets with cache-first strategy
  if (isStaticAsset(request.url)) {
    event.respondWith(cacheFirstStrategy(request));
    return;
  }

  // Default: network-first for everything else
  event.respondWith(networkFirstStrategy(request));
});

// Check if request is an API call
function isAPIRequest(url) {
  return API_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

// Check if request is for a static asset
function isStaticAsset(url) {
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.svg', '.woff', '.woff2'];
  return staticExtensions.some(ext => url.includes(ext)) || 
         url.includes('/manifest.json') ||
         url.includes('/icon-');
}

// Network-first strategy for API calls and dynamic content
async function networkFirstStrategy(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Only cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for navigation requests if available
    if (request.mode === 'navigate') {
      const offlinePage = await caches.match('/');
      if (offlinePage) {
        return offlinePage;
      }
    }
    
    throw error;
  }
}

// Cache-first strategy for static assets
async function cacheFirstStrategy(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('[SW] Failed to fetch static asset:', request.url, error);
    throw error;
  }
}

// Handle navigation requests (SPA routing)
async function handleNavigationRequest(request) {
  try {
    const networkResponse = await fetch(request);
    return networkResponse;
  } catch (error) {
    console.log('[SW] Navigation network failed, serving cached app shell');
    
    // Serve the cached app shell (index.html)
    const cachedResponse = await caches.match('/');
    if (cachedResponse) {
      return cachedResponse;
    }
    
    throw error;
  }
}

// Background sync for offline actions (optional enhancement)
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'medication-log') {
    event.waitUntil(syncMedicationLogs());
  } else if (event.tag === 'complaint-submission') {
    event.waitUntil(syncComplaintSubmissions());
  }
});

// Sync medication logs when back online
async function syncMedicationLogs() {
  try {
    // Retrieve queued medication logs from IndexedDB
    const queuedLogs = await getQueuedMedicationLogs();
    
    for (const log of queuedLogs) {
      try {
        const response = await fetch('/api/patient/medication-logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(log),
        });
        
        if (response.ok) {
          await removeQueuedMedicationLog(log.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync medication log:', error);
      }
    }
  } catch (error) {
    console.error('[SW] Background sync failed for medication logs:', error);
  }
}

// Sync complaint submissions when back online
async function syncComplaintSubmissions() {
  try {
    const queuedComplaints = await getQueuedComplaints();
    
    for (const complaint of queuedComplaints) {
      try {
        const response = await fetch('/api/patient/complaints', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(complaint),
        });
        
        if (response.ok) {
          await removeQueuedComplaint(complaint.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync complaint:', error);
      }
    }
  } catch (error) {
    console.error('[SW] Background sync failed for complaints:', error);
  }
}

// IndexedDB helpers for offline queue (simplified implementation)
async function getQueuedMedicationLogs() {
  // Simplified - in production, implement proper IndexedDB operations
  return [];
}

async function removeQueuedMedicationLog(id) {
  // Simplified - in production, implement proper IndexedDB operations
  return Promise.resolve();
}

async function getQueuedComplaints() {
  // Simplified - in production, implement proper IndexedDB operations
  return [];
}

async function removeQueuedComplaint(id) {
  // Simplified - in production, implement proper IndexedDB operations
  return Promise.resolve();
}

// Push notification handling (for medication reminders)
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received:', event);
  
  if (!event.data) {
    return;
  }
  
  try {
    const data = event.data.json();
    const options = {
      body: data.body || 'Pengingat dari SihatTB',
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      vibrate: [200, 100, 200],
      data: data.data || {},
      actions: [
        {
          action: 'mark-taken',
          title: 'Sudah Minum',
          icon: '/icon-192x192.png'
        },
        {
          action: 'remind-later',
          title: 'Ingatkan Nanti'
        }
      ],
      requireInteraction: true,
      tag: data.tag || 'medication-reminder'
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'SihatTB', options)
    );
  } catch (error) {
    console.error('[SW] Failed to show push notification:', error);
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification clicked:', event);
  
  event.notification.close();
  
  const action = event.action;
  const data = event.notification.data;
  
  if (action === 'mark-taken') {
    // Handle medication taken action
    event.waitUntil(handleMedicationTaken(data));
  } else if (action === 'remind-later') {
    // Schedule reminder for later
    event.waitUntil(scheduleReminderLater(data));
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then((clientList) => {
        // If app is already open, focus it
        for (const client of clientList) {
          if (client.url.includes('/patient') && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Open the app if not already open
        if (clients.openWindow) {
          return clients.openWindow('/patient');
        }
      })
    );
  }
});

async function handleMedicationTaken(data) {
  try {
    // Send medication taken status to server
    const response = await fetch('/api/patient/medication-logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        medicationId: data.medicationId,
        takenAt: new Date().toISOString(),
        scheduledFor: data.scheduledFor
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to log medication');
    }
    
    console.log('[SW] Medication taken logged successfully');
  } catch (error) {
    console.error('[SW] Failed to log medication taken:', error);
    // Queue for later sync if offline
  }
}

async function scheduleReminderLater(data) {
  // Schedule a new reminder for 30 minutes later
  setTimeout(() => {
    self.registration.showNotification('Pengingat Obat - SihatTB', {
      body: 'Jangan lupa minum obat Anda',
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      data: data,
      tag: 'medication-reminder-later'
    });
  }, 30 * 60 * 1000); // 30 minutes
}

// Message handling for communication with main app
self.addEventListener('message', (event) => {
  console.log('[SW] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

console.log('[SW] Service Worker loaded successfully');
