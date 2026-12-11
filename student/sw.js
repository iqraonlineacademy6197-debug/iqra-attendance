/* IQRA ONLINE ACADEMY - daily reminder service worker.
   Shows the reminder sent by the academy server through Firebase Cloud Messaging. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCjS2cmRR-1-kGpFb3BZrDTyKtyLzhMRqA",
  authDomain: "iqra-push-demo.firebaseapp.com",
  projectId: "iqra-push-demo",
  storageBucket: "iqra-push-demo.firebasestorage.app",
  messagingSenderId: "32571238921",
  appId: "1:32571238921:web:ac4b1098b4723aba8426d8"
});

var messaging = firebase.messaging();

/* The academy server sends a notification payload, so the SDK shows it with the
   app icon and the IQRA badge. Nothing else is needed here. */

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    if (clients.openWindow) return clients.openWindow('./');
  }));
});
