// sw.js — MyScreenPal Background Focus Check-in Service Worker
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", (event) => {
  const action = event.action;
  const data = event.notification.data || {};
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      if (action === "green" || action === "yellow" || action === "red") {
        if (clientList.length > 0) {
          clientList.forEach((client) => {
            client.postMessage({
              type: "MYSCREENPAL_CHECKIN_RESPONSE",
              status: action,
              activity: data.activity || "",
              categoryId: data.categoryId || ""
            });
          });
          return;
        }
        return self.clients.openWindow("./?checkin_action=" + encodeURIComponent(action));
      }

      for (const client of clientList) {
        if ("focus" in client) {
          client.postMessage({ type: "MYSCREENPAL_FOCUS_MODAL" });
          return client.focus();
        }
      }
      return self.clients.openWindow("./");
    })
  );
});