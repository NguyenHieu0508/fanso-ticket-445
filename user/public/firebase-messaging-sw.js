/* eslint-disable no-restricted-globals */
/* eslint-disable no-undef */
/* eslint-disable no-console */
// Firebase Cloud Messaging Service Worker
// This file MUST be in the public folder root for FCM to work

// Give the service worker access to Firebase Messaging.
importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js');

// Get config from URL params
const urlParams = new URLSearchParams(self.location.search);
const firebaseConfig = {
  apiKey: urlParams.get('apiKey') || '',
  authDomain: urlParams.get('authDomain') || '',
  projectId: urlParams.get('projectId') || '',
  messagingSenderId: urlParams.get('messagingSenderId') || '',
  appId: urlParams.get('appId') || ''
};

// Initialize Firebase if config is available
if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  try {
    firebase.initializeApp(firebaseConfig);

    firebase.messaging();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize Firebase:', error);
  }
} else {
  // eslint-disable-next-line no-console
  console.error('Firebase config is not available');
}

// Handle push event for data-only messages
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const payload = event.data.json();

    // For data-only messages, we need to show notification manually
    // FCM sends data in payload.data for data-only messages
    const data = payload.data || {};
    const title = data.title || 'New Notification';
    const body = data.body || '';
    const link = data.link || '/home';

    const notificationOptions = {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { link, ...data },
      tag: `notification-${Date.now()}`,
      requireInteraction: false
    };

    event.waitUntil(self.registration.showNotification(title, notificationOptions));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error handling push event:', error);
  }
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.link || '/home';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if there is already a window open
      for (let i = 0; i < windowClients.length; i += 1) {
        const client = windowClients[i];
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus();
          client.navigate(urlToOpen);
          return;
        }
      }
      if (clients.openWindow) {
        const rootUrl = new URL('/home', self.location.origin).href;
        const urlWithRedirect = `${rootUrl}?redirect_to=${urlToOpen}`;
        clients.openWindow(urlWithRedirect);
      }
    })
  );
});

// Activate immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});
