// Firebase Messaging service worker template for Flutter Web.
// Replace the values below with your Firebase Web app configuration.
// This file must be served from the web root. Do not commit private server keys.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_WEB_APP_ID'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'Clinic Booking';
  self.registration.showNotification(title, {
    body: payload.notification?.body || 'You have an appointment update.',
    data: payload.data || {}
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const appointmentId = event.notification.data?.appointmentId || '';
  const target = `/?appointmentId=${encodeURIComponent(appointmentId)}`;
  event.waitUntil(clients.openWindow(target));
});
